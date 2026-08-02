from fastapi import APIRouter, Depends, HTTPException, Query
from typing import Optional
from datetime import date, datetime, timedelta
from database import supabase
from auth.dependencies import get_current_user, optional_user
from scrapers.utils import safe_filter_value

router = APIRouter(prefix="/api/calendar", tags=["calendar"])


def _compute_event_status(event):
    """Compute dynamic status based on dates."""
    today = date.today()
    start = event.get("start_date")
    end = event.get("end_date")
    last = event.get("last_date")

    if event.get("status") == "cancelled":
        return "cancelled"
    if end and end < str(today):
        return "completed"
    if last and last < str(today):
        return "completed"
    if last and last == str(today):
        return "closing_soon"
    if last:
        try:
            last_dt = datetime.strptime(last, "%Y-%m-%d").date()
            if today <= last_dt <= today + timedelta(days=3):
                return "closing_soon"
        except ValueError:
            pass
    if start:
        try:
            start_dt = datetime.strptime(start, "%Y-%m-%d").date()
            if start_dt == today:
                return "open"
            if start_dt == today + timedelta(days=1):
                return "starting_soon"
            if start_dt > today and start_dt <= today + timedelta(days=7):
                return "upcoming"
        except ValueError:
            pass
    if start and start <= str(today):
        return "open"
    return "upcoming"


@router.get("")
def get_calendar_events(
    month: Optional[int] = Query(None, ge=1, le=12),
    year: Optional[int] = Query(None, ge=2020, le=2030),
    event_type: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    view: Optional[str] = Query("monthly"),
    date_from: Optional[str] = Query(None),
    date_to: Optional[str] = Query(None),
    current_user: dict = Depends(optional_user),
):
    today = date.today()
    query = supabase.table("calendar_events").select("*").eq("is_active", True)

    if month and year:
        start_date = f"{year}-{month:02d}-01"
        if month == 12:
            end_date = f"{year + 1}-01-01"
        else:
            end_date = f"{year}-{month + 1:02d}-01"
        query = query.gte("start_date", start_date).lt("start_date", end_date)
    elif view == "weekly":
        week_start = today - timedelta(days=today.weekday())
        week_end = week_start + timedelta(days=7)
        query = query.gte("start_date", str(week_start)).lte("start_date", str(week_end))
    elif view == "upcoming":
        query = query.gte("start_date", str(today))
    elif date_from:
        query = query.gte("start_date", date_from)
        if date_to:
            query = query.lte("start_date", date_to)

    if event_type:
        types = [t.strip() for t in event_type.split(",")]
        query = query.in_("event_type", types)
    if category:
        query = query.eq("category", category)
    if status:
        statuses = [s.strip() for s in status.split(",")]
        query = query.in_("status", statuses)
    safe_state = safe_filter_value(state)
    safe_search = safe_filter_value(search)
    if safe_state:
        query = query.or_(f"state.eq.{safe_state},state.eq.national")
    if safe_search:
        search_pattern = f"%{safe_search}%"
        query = query.or_(
            f"title.ilike.{search_pattern},"
            f"title_hi.ilike.{search_pattern},"
            f"department.ilike.{search_pattern},"
            f"organization.ilike.{search_pattern},"
            f"category.ilike.{search_pattern}"
        )

    query = query.order("start_date", desc=False).order("priority", desc=True).limit(200)
    result = query.execute()
    events = result.data or []

    for e in events:
        e["status"] = _compute_event_status(e)

    user_bookmarks = set()
    if current_user:
        try:
            bm = (
                supabase.table("calendar_bookmarks")
                .select("event_id")
                .eq("user_id", current_user["id"])
                .execute()
            )
            user_bookmarks = {b["event_id"] for b in (bm.data or [])}
        except Exception:
            pass

    for e in events:
        e["is_bookmarked"] = e["id"] in user_bookmarks

    return {"events": events, "count": len(events)}


@router.get("/today")
def get_today_events(current_user: dict = Depends(optional_user)):
    today = str(date.today())
    result = (
        supabase.table("calendar_events")
        .select("*")
        .eq("is_active", True)
        .lte("start_date", today)
        .or_(f"end_date.gte.{today},end_date.is.null")
        .order("start_date", desc=False)
        .limit(50)
        .execute()
    )
    events = result.data or []
    for e in events:
        e["status"] = _compute_event_status(e)
    return {"events": events, "count": len(events)}


@router.get("/upcoming")
def get_upcoming_events(
    days: int = Query(30, ge=1, le=365),
    current_user: dict = Depends(optional_user),
):
    today = date.today()
    end = today + timedelta(days=days)
    result = (
        supabase.table("calendar_events")
        .select("*")
        .eq("is_active", True)
        .gte("start_date", str(today))
        .lte("start_date", str(end))
        .order("start_date", desc=False)
        .limit(100)
        .execute()
    )
    events = result.data or []
    for e in events:
        e["status"] = _compute_event_status(e)
    return {"events": events, "count": len(events)}


@router.get("/deadlines")
def get_deadline_events(current_user: dict = Depends(optional_user)):
    today = date.today()
    end = today + timedelta(days=14)
    result = (
        supabase.table("calendar_events")
        .select("*")
        .eq("is_active", True)
        .not_.is_("last_date", "null")
        .gte("last_date", str(today))
        .lte("last_date", str(end))
        .order("last_date", desc=False)
        .limit(50)
        .execute()
    )
    events = result.data or []
    for e in events:
        e["status"] = _compute_event_status(e)
    return {"events": events, "count": len(events)}


@router.get("/holidays")
def get_holidays(
    year: Optional[int] = Query(None),
    state: Optional[str] = Query(None),
):
    today = date.today()
    yr = year or today.year
    query = (
        supabase.table("calendar_events")
        .select("*")
        .eq("is_active", True)
        .eq("event_type", "holiday")
        .gte("start_date", f"{yr}-01-01")
        .lte("start_date", f"{yr}-12-31")
        .order("start_date", desc=False)
    )
    safe_state = safe_filter_value(state)
    if safe_state:
        query = query.or_(f"state.eq.{safe_state},state.eq.national")
    result = query.limit(50).execute()
    return {"events": result.data or [], "count": len(result.data or [])}


@router.get("/search")
def search_events(
    q: str = Query(..., min_length=2),
    current_user: dict = Depends(optional_user),
):
    today = str(date.today())
    safe_q = safe_filter_value(q)
    if not safe_q:
        return {"events": [], "count": 0}
    search_pattern = f"%{safe_q}%"
    result = (
        supabase.table("calendar_events")
        .select("*")
        .eq("is_active", True)
        .or_(f"end_date.gte.{today},end_date.is.null")
        .or_(
            f"title.ilike.{search_pattern},"
            f"title_hi.ilike.{search_pattern},"
            f"department.ilike.{search_pattern},"
            f"organization.ilike.{search_pattern},"
            f"category.ilike.{search_pattern},"
            f"sub_type.ilike.{search_pattern},"
            f"description.ilike.{search_pattern}"
        )
        .order("start_date", desc=False)
        .limit(100)
        .execute()
    )
    events = result.data or []
    for e in events:
        e["status"] = _compute_event_status(e)
    return {"events": events, "count": len(events)}


@router.get("/{event_id}")
def get_event_detail(
    event_id: int,
    current_user: dict = Depends(optional_user),
):
    result = (
        supabase.table("calendar_events")
        .select("*")
        .eq("id", event_id)
        .execute()
    )
    if not result.data:
        raise HTTPException(status_code=404, detail="Event not found")

    event = result.data[0]
    event["status"] = _compute_event_status(event)

    if current_user:
        bm = (
            supabase.table("calendar_bookmarks")
            .select("id")
            .eq("user_id", current_user["id"])
            .eq("event_id", event_id)
            .execute()
        )
        event["is_bookmarked"] = len(bm.data or []) > 0
    else:
        event["is_bookmarked"] = False

    return event


@router.post("/bookmark")
def bookmark_event(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    event_id = body.get("event_id")
    reminder_date = body.get("reminder_date")
    reminder_set = body.get("reminder_set", False)

    if not event_id:
        raise HTTPException(status_code=400, detail="event_id required")

    existing = (
        supabase.table("calendar_bookmarks")
        .select("id")
        .eq("user_id", current_user["id"])
        .eq("event_id", event_id)
        .execute()
    )
    if existing.data:
        supabase.table("calendar_bookmarks").delete().eq(
            "id", existing.data[0]["id"]
        ).execute()
        return {"bookmarked": False, "message": "Bookmark removed"}

    supabase.table("calendar_bookmarks").insert({
        "user_id": current_user["id"],
        "event_id": event_id,
        "reminder_date": reminder_date,
        "reminder_set": reminder_set,
    }).execute()
    return {"bookmarked": True, "message": "Event bookmarked"}


@router.get("/bookmarks/list")
def get_bookmarked_events(current_user: dict = Depends(get_current_user)):
    result = (
        supabase.table("calendar_bookmarks")
        .select("*, calendar_events(*)")
        .eq("user_id", current_user["id"])
        .order("created_at", desc=True)
        .execute()
    )
    bookmarks = result.data or []
    events = []
    for bm in bookmarks:
        ev = bm.get("calendar_events")
        if ev:
            ev["status"] = _compute_event_status(ev)
            ev["is_bookmarked"] = True
            ev["reminder_date"] = bm.get("reminder_date")
            ev["reminder_set"] = bm.get("reminder_set", False)
            events.append(ev)
    return {"events": events, "count": len(events)}


@router.get("/categories/list")
def get_event_categories():
    result = (
        supabase.table("calendar_events")
        .select("category")
        .eq("is_active", True)
        .execute()
    )
    cats = sorted(set(r["category"] for r in (result.data or []) if r.get("category")))
    return {"categories": cats}


@router.get("/stats/summary")
def get_calendar_stats(current_user: dict = Depends(optional_user)):
    today = str(date.today())
    total = (
        supabase.table("calendar_events")
        .select("id", count="exact")
        .eq("is_active", True)
        .gte("start_date", today)
        .execute()
    )
    by_type = (
        supabase.table("calendar_events")
        .select("event_type")
        .eq("is_active", True)
        .gte("start_date", today)
        .execute()
    )
    type_counts = {}
    for r in (by_type.data or []):
        t = r["event_type"]
        type_counts[t] = type_counts.get(t, 0) + 1

    deadlines = (
        supabase.table("calendar_events")
        .select("id", count="exact")
        .eq("is_active", True)
        .not_.is_("last_date", "null")
        .gte("last_date", today)
        .lte("last_date", str(date.today() + timedelta(days=7)))
        .execute()
    )

    return {
        "total_upcoming": total.count or 0,
        "by_type": type_counts,
        "deadlines_this_week": deadlines.count or 0,
    }
