from fastapi import APIRouter, Depends, Query, HTTPException
from database import supabase
from auth.dependencies import get_current_user, optional_user
from schemas import ScholarshipResponse, ScholarshipBookmarkCreate, ScholarshipProgressUpdate, ScholarshipProfileUpdate, ScholarshipReminderCreate
from scrapers.utils import safe_filter_value
from typing import Optional, List
from datetime import date, datetime
import traceback

router = APIRouter(prefix="/api/scholarships", tags=["Scholarships"])


def _compute_status(s: dict) -> str:
    """Compute scholarship status from dates."""
    today = date.today()
    deadline_str = s.get("deadline")
    start_str = s.get("application_start")

    if deadline_str:
        try:
            deadline = date.fromisoformat(str(deadline_str))
            if deadline < today:
                return "Closed"
            days = (deadline - today).days
            if days <= 7:
                return "Closing Soon"
        except (ValueError, TypeError):
            pass

    if start_str:
        try:
            start = date.fromisoformat(str(start_str))
            if start > today:
                return "Opening Soon"
            if (today - start).days <= 30:
                return "Recently Opened"
        except (ValueError, TypeError):
            pass

    return "Open"


def _scholarship_from_row(s: dict, is_bookmarked: bool = False, applied: bool = False) -> dict:
    """Build scholarship response dict from database row."""
    status = s.get("status") or _compute_status(s)
    return {
        "id": s["id"],
        "name_en": s.get("name_en") or s.get("name", ""),
        "name_hi": s.get("name_hi", ""),
        "provider_en": s.get("provider_en", ""),
        "provider_hi": s.get("provider_hi", ""),
        "scholarship_type": s.get("scholarship_type", "Government"),
        "category": s.get("category", "General"),
        "amount": s.get("amount", ""),
        "amount_numeric": s.get("amount_numeric", 0),
        "description_en": s.get("description_en", ""),
        "description_hi": s.get("description_hi", ""),
        "benefits_en": s.get("benefits_en", ""),
        "benefits_hi": s.get("benefits_hi", ""),
        "eligibility_en": s.get("eligibility_en", ""),
        "eligibility_hi": s.get("eligibility_hi", ""),
        "state": s.get("state", "All India"),
        "gender": s.get("gender", "All"),
        "income_limit": s.get("income_limit", ""),
        "education_level": s.get("education_level", ""),
        "course": s.get("course", ""),
        "application_start": str(s.get("application_start")) if s.get("application_start") else None,
        "deadline": str(s.get("deadline")) if s.get("deadline") else None,
        "result_date": str(s.get("result_date")) if s.get("result_date") else None,
        "renewal_date": s.get("renewal_date", ""),
        "renewal_info_en": s.get("renewal_info_en", ""),
        "renewal_info_hi": s.get("renewal_info_hi", ""),
        "official_website": s.get("official_website", ""),
        "apply_link": s.get("apply_link", ""),
        "contact_details": s.get("contact_details", ""),
        "contact_details_hi": s.get("contact_details_hi", ""),
        "required_documents": s.get("required_documents") or [],
        "application_process_en": s.get("application_process_en", ""),
        "application_process_hi": s.get("application_process_hi", ""),
        "faqs": s.get("faqs") or [],
        "tags": s.get("tags") or [],
        "status": status,
        "is_active": s.get("is_active", True),
        "is_bookmarked": is_bookmarked,
        "applied": applied,
        "view_count": s.get("view_count", 0),
        "last_updated_at": str(s.get("last_updated_at")) if s.get("last_updated_at") else None,
        "created_at": str(s.get("created_at")) if s.get("created_at") else None,
    }


@router.get("")
def list_scholarships(
    category: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    education_level: Optional[str] = Query(None),
    course: Optional[str] = Query(None),
    gender: Optional[str] = Query(None),
    scholarship_type: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
    current_user: Optional[dict] = Depends(optional_user),
):
    query = supabase.table("scholarships").select("*").eq("is_active", True)

    safe_state = safe_filter_value(state)
    safe_gender = safe_filter_value(gender)
    safe_search = safe_filter_value(search)
    safe_education = safe_filter_value(education_level)

    if safe_state and state != "All India":
        query = query.or_(f"state.eq.All India,state.eq.{safe_state}")
    if safe_education:
        query = query.eq("education_level", safe_education)
    if course:
        query = query.ilike("course", f"%{course}%")
    if safe_gender and gender != "All":
        query = query.or_(f"gender.eq.All,gender.eq.{safe_gender}")
    if scholarship_type and scholarship_type != "All":
        query = query.eq("scholarship_type", scholarship_type)
    if status:
        query = query.eq("status", status)
    if safe_search:
        query = query.or_(
            f"name_en.ilike.%{safe_search}%,name_hi.ilike.%{safe_search}%,"
            f"provider_en.ilike.%{safe_search}%,provider_hi.ilike.%{safe_search}%"
        )

    if sort == "amount_high":
        query = query.order("amount_numeric", desc=True)
    elif sort == "amount_low":
        query = query.order("amount_numeric", desc=False)
    elif sort == "newest":
        query = query.order("created_at", desc=True)
    else:
        query = query.order("deadline", desc=False)

    result = query.execute()
    scholarships = result.data or []

    # Get user bookmarks and applications
    bookmark_ids = set()
    applied_ids = set()
    if current_user:
        user_id = current_user["id"]
        try:
            bm = supabase.table("scholarship_bookmarks").select("scholarship_id").eq("user_id", user_id).execute()
            bookmark_ids = {b["scholarship_id"] for b in (bm.data or [])}
        except Exception:
            pass
        try:
            apps = supabase.table("scholarship_applications").select("scholarship_id, applied").eq("user_id", user_id).execute()
            applied_ids = {a["scholarship_id"] for a in (apps.data or []) if a.get("applied")}
        except Exception:
            pass

    return [_scholarship_from_row(s, s["id"] in bookmark_ids, s["id"] in applied_ids) for s in scholarships]


@router.get("/count")
def scholarship_count(current_user: Optional[dict] = Depends(optional_user)):
    result = supabase.table("scholarships").select("id", count="exact").eq("is_active", True).execute()
    return {"count": result.count or 0}


@router.get("/upcoming")
def upcoming_scholarships(
    days: int = Query(30),
    current_user: Optional[dict] = Depends(optional_user),
):
    today = date.today()
    result = supabase.table("scholarships").select("*").eq("is_active", True).gte("deadline", str(today)).order("deadline").limit(20).execute()
    scholarships = result.data or []
    return [_scholarship_from_row(s) for s in scholarships]


@router.get("/closing-soon")
def closing_soon(current_user: Optional[dict] = Depends(optional_user)):
    today = date.today()
    from datetime import timedelta
    week_later = today + timedelta(days=7)
    result = supabase.table("scholarships").select("*").eq("is_active", True).gte("deadline", str(today)).lte("deadline", str(week_later)).order("deadline").execute()
    scholarships = result.data or []
    return [_scholarship_from_row(s) for s in scholarships]


@router.get("/calendar")
def scholarship_calendar(
    month: Optional[int] = Query(None),
    year: Optional[int] = Query(None),
    current_user: Optional[dict] = Depends(optional_user),
):
    today = date.today()
    m = month or today.month
    y = year or today.year

    from calendar import monthrange
    _, last_day = monthrange(y, m)
    month_start = f"{y}-{m:02d}-01"
    month_end = f"{y}-{m:02d}-{last_day:02d}"

    result = supabase.table("scholarships").select("*").eq("is_active", True).execute()
    scholarships = result.data or []

    events = []
    for s in scholarships:
        deadline = s.get("deadline")
        start = s.get("application_start")
        result_date = s.get("result_date")

        if deadline and month_start <= str(deadline) <= month_end:
            events.append({
                "id": s["id"],
                "title": s.get("name_en") or s.get("name", ""),
                "title_hi": s.get("name_hi", ""),
                "date": str(deadline),
                "type": "deadline",
                "color": "#F44336",
                "scholarship": _scholarship_from_row(s),
            })
        if start and month_start <= str(start) <= month_end:
            events.append({
                "id": s["id"],
                "title": s.get("name_en") or s.get("name", ""),
                "title_hi": s.get("name_hi", ""),
                "date": str(start),
                "type": "opening",
                "color": "#4CAF50",
                "scholarship": _scholarship_from_row(s),
            })
        if result_date and month_start <= str(result_date) <= month_end:
            events.append({
                "id": s["id"],
                "title": s.get("name_en") or s.get("name", ""),
                "title_hi": s.get("name_hi", ""),
                "date": str(result_date),
                "type": "result",
                "color": "#2196F3",
                "scholarship": _scholarship_from_row(s),
            })

    events.sort(key=lambda e: e["date"])
    return events


@router.get("/{scholarship_id}")
def get_scholarship(
    scholarship_id: int,
    current_user: Optional[dict] = Depends(optional_user),
):
    result = supabase.table("scholarships").select("*").eq("id", scholarship_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Scholarship nahi mili")

    s = result.data[0]

    # Increment view count
    try:
        supabase.table("scholarships").update({"view_count": (s.get("view_count", 0) or 0) + 1}).eq("id", scholarship_id).execute()
    except Exception:
        pass

    is_bookmarked = False
    applied = False
    progress = None

    if current_user:
        user_id = current_user["id"]
        try:
            bm = supabase.table("scholarship_bookmarks").select("id").eq("user_id", user_id).eq("scholarship_id", scholarship_id).execute()
            is_bookmarked = len(bm.data) > 0
        except Exception:
            pass
        try:
            app = supabase.table("scholarship_applications").select("applied").eq("user_id", user_id).eq("scholarship_id", scholarship_id).execute()
            if app.data:
                applied = app.data[0].get("applied", False)
        except Exception:
            pass
        try:
            prog = supabase.table("scholarship_progress").select("*").eq("user_id", user_id).eq("scholarship_id", scholarship_id).execute()
            if prog.data:
                progress = prog.data[0]
        except Exception:
            pass

    data = _scholarship_from_row(s, is_bookmarked, applied)
    data["progress"] = progress
    return data


@router.post("/{scholarship_id}/apply")
def toggle_apply(scholarship_id: int, current_user: dict = Depends(get_current_user)):
    existing = supabase.table("scholarship_applications").select("*").eq("user_id", current_user["id"]).eq("scholarship_id", scholarship_id).execute()
    if existing.data:
        new_applied = not existing.data[0]["applied"]
        supabase.table("scholarship_applications").update({
            "applied": new_applied,
            "applied_date": datetime.now().date().isoformat() if new_applied else None
        }).eq("id", existing.data[0]["id"]).execute()
    else:
        supabase.table("scholarship_applications").insert({
            "user_id": current_user["id"],
            "scholarship_id": scholarship_id,
            "applied": True,
            "applied_date": datetime.now().date().isoformat()
        }).execute()
        new_applied = True
    return {"success": True, "applied": new_applied}


# ---- Bookmark endpoints ----
@router.get("/bookmarks/list")
def list_bookmarks(current_user: dict = Depends(get_current_user)):
    result = supabase.table("scholarship_bookmarks").select("scholarship_id, created_at").eq("user_id", current_user["id"]).order("created_at", desc=True).execute()
    if not result.data:
        return []

    scholarship_ids = [b["scholarship_id"] for b in result.data]
    s_result = supabase.table("scholarships").select("*").in_("id", scholarship_ids).execute()
    s_map = {s["id"]: s for s in (s_result.data or [])}

    bookmarks = []
    for b in result.data:
        s = s_map.get(b["scholarship_id"])
        if s:
            data = _scholarship_from_row(s, is_bookmarked=True)
            data["bookmark_created_at"] = str(b.get("created_at", ""))
            bookmarks.append(data)
    return bookmarks


@router.post("/bookmarks")
def add_bookmark(data: ScholarshipBookmarkCreate, current_user: dict = Depends(get_current_user)):
    existing = supabase.table("scholarship_bookmarks").select("id").eq("user_id", current_user["id"]).eq("scholarship_id", data.scholarship_id).execute()
    if existing.data:
        return {"message": "Pehle se bookmarked hai", "bookmarked": True}

    supabase.table("scholarship_bookmarks").insert({
        "user_id": current_user["id"],
        "scholarship_id": data.scholarship_id,
    }).execute()
    return {"message": "Bookmark mein add hua!", "bookmarked": True}


@router.delete("/bookmarks/{scholarship_id}")
def remove_bookmark(scholarship_id: int, current_user: dict = Depends(get_current_user)):
    supabase.table("scholarship_bookmarks").delete().eq("user_id", current_user["id"]).eq("scholarship_id", scholarship_id).execute()
    return {"message": "Bookmark hataya", "bookmarked": False}


# ---- Progress endpoints ----
@router.get("/progress/list")
def list_progress(current_user: dict = Depends(get_current_user)):
    result = supabase.table("scholarship_progress").select("*").eq("user_id", current_user["id"]).execute()
    if not result.data:
        return []

    scholarship_ids = [p["scholarship_id"] for p in result.data]
    s_result = supabase.table("scholarships").select("*").in_("id", scholarship_ids).execute()
    s_map = {s["id"]: s for s in (s_result.data or [])}

    progress_list = []
    for p in result.data:
        s = s_map.get(p["scholarship_id"])
        if s:
            entry = _scholarship_from_row(s)
            entry["progress"] = p
            progress_list.append(entry)
    return progress_list


@router.post("/progress")
def upsert_progress(data: ScholarshipProgressUpdate, current_user: dict = Depends(get_current_user)):
    existing = supabase.table("scholarship_progress").select("id").eq("user_id", current_user["id"]).eq("scholarship_id", data.scholarship_id).execute()

    update_data = {"updated_at": datetime.now().isoformat()}
    if data.status is not None:
        update_data["status"] = data.status
    if data.documents_ready is not None:
        update_data["documents_ready"] = data.documents_ready
    if data.application_started is not None:
        update_data["application_started"] = data.application_started
    if data.submitted is not None:
        update_data["submitted"] = data.submitted
    if data.under_verification is not None:
        update_data["under_verification"] = data.under_verification
    if data.approved is not None:
        update_data["approved"] = data.approved
    if data.scholarship_released is not None:
        update_data["scholarship_released"] = data.scholarship_released
    if data.notes is not None:
        update_data["notes"] = data.notes

    if existing.data:
        supabase.table("scholarship_progress").update(update_data).eq("id", existing.data[0]["id"]).execute()
    else:
        update_data["user_id"] = current_user["id"]
        update_data["scholarship_id"] = data.scholarship_id
        if data.status:
            update_data["status"] = data.status
        supabase.table("scholarship_progress").insert(update_data).execute()

    return {"success": True}


# ---- Profile endpoints ----
@router.get("/profile/me")
def get_profile(current_user: dict = Depends(get_current_user)):
    result = supabase.table("scholarship_profiles").select("*").eq("user_id", current_user["id"]).execute()
    if result.data:
        return result.data[0]
    return {}


@router.post("/profile")
def upsert_profile(data: ScholarshipProfileUpdate, current_user: dict = Depends(get_current_user)):
    existing = supabase.table("scholarship_profiles").select("id").eq("user_id", current_user["id"]).execute()

    update_data = {"updated_at": datetime.now().isoformat()}
    for field in ["state", "category", "gender", "annual_income", "education_level", "course", "academic_year", "college_type", "disability_status"]:
        val = getattr(data, field, None)
        if val is not None:
            update_data[field] = val

    if existing.data:
        supabase.table("scholarship_profiles").update(update_data).eq("id", existing.data[0]["id"]).execute()
    else:
        update_data["user_id"] = current_user["id"]
        supabase.table("scholarship_profiles").insert(update_data).execute()

    return {"success": True}


# ---- Eligibility check ----
@router.get("/eligibility/check")
def check_eligibility(current_user: dict = Depends(get_current_user)):
    profile_result = supabase.table("scholarship_profiles").select("*").eq("user_id", current_user["id"]).execute()
    profile = profile_result.data[0] if profile_result.data else {}

    scholarships_result = supabase.table("scholarships").select("*").eq("is_active", True).execute()
    scholarships = scholarships_result.data or []

    results = []
    for s in scholarships:
        eligibility = "eligible"
        reasons = []

        if s.get("state") and s["state"] != "All India" and profile.get("state") and profile["state"] != s["state"]:
            eligibility = "not_eligible"
            reasons.append("State mismatch")

        if s.get("gender") and s["gender"] != "All" and profile.get("gender") and profile["gender"] != "All" and profile["gender"] != s["gender"]:
            eligibility = "not_eligible"
            reasons.append("Gender mismatch")

        if s.get("category") and s["category"] != "General" and profile.get("category") and profile["category"] != s["category"]:
            if eligibility != "not_eligible":
                eligibility = "possibly_eligible"
            reasons.append("Category may vary")

        if s.get("education_level") and profile.get("education_level") and profile["education_level"] != s["education_level"]:
            if eligibility != "not_eligible":
                eligibility = "possibly_eligible"
            reasons.append("Education level may vary")

        data = _scholarship_from_row(s)
        data["eligibility_status"] = eligibility
        data["eligibility_reasons"] = reasons
        results.append(data)

    eligible = [r for r in results if r["eligibility_status"] == "eligible"]
    possible = [r for r in results if r["eligibility_status"] == "possibly_eligible"]
    not_eligible = [r for r in results if r["eligibility_status"] == "not_eligible"]

    return {
        "eligible": eligible,
        "possibly_eligible": possible,
        "not_eligible": not_eligible,
        "total": len(results),
        "profile": profile,
    }


# ---- Reminder endpoints ----
@router.post("/reminders")
def create_reminder(data: ScholarshipReminderCreate, current_user: dict = Depends(get_current_user)):
    existing = supabase.table("scholarship_reminders").select("id").eq("user_id", current_user["id"]).eq("scholarship_id", data.scholarship_id).eq("reminder_type", data.reminder_type).execute()
    if existing.data:
        return {"message": "Reminder pehle se hai", "reminder_id": existing.data[0]["id"]}

    result = supabase.table("scholarship_reminders").insert({
        "user_id": current_user["id"],
        "scholarship_id": data.scholarship_id,
        "reminder_type": data.reminder_type,
        "reminder_date": data.reminder_date,
    }).execute()
    return {"success": True, "reminder_id": result.data[0]["id"] if result.data else None}


@router.delete("/reminders/{scholarship_id}")
def remove_reminder(scholarship_id: int, current_user: dict = Depends(get_current_user)):
    supabase.table("scholarship_reminders").delete().eq("user_id", current_user["id"]).eq("scholarship_id", scholarship_id).execute()
    return {"success": True}


@router.get("/reminders/list")
def list_reminders(current_user: dict = Depends(get_current_user)):
    result = supabase.table("scholarship_reminders").select("*").eq("user_id", current_user["id"]).eq("is_sent", False).execute()
    return result.data or []


# ---- Admin endpoints ----
@router.post("/admin/create")
def create_scholarship(data: dict, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    result = supabase.table("scholarships").insert(data).execute()
    return {"success": True, "id": result.data[0]["id"] if result.data else None}


@router.put("/admin/{scholarship_id}")
def update_scholarship(scholarship_id: int, data: dict, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    data["last_updated_at"] = datetime.now().isoformat()
    supabase.table("scholarships").update(data).eq("id", scholarship_id).execute()
    return {"success": True}


@router.delete("/admin/{scholarship_id}")
def delete_scholarship(scholarship_id: int, current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    supabase.table("scholarships").update({"is_active": False}).eq("id", scholarship_id).execute()
    return {"success": True}
