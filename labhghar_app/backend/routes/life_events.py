from fastapi import APIRouter
from database import supabase

router = APIRouter(prefix="/api/life-events", tags=["Life Events"])

@router.get("")
def list_events():
    result = supabase.table("life_events").select("*").eq("is_active", True).order("sort_order").execute()
    events = result.data or []
    for event in events:
        scheme_ids = event.get("scheme_ids", [])
        if scheme_ids:
            schemes_result = supabase.table("schemes").select("id, title, title_hi, benefit, benefit_hi").in_("id", scheme_ids).execute()
            event["schemes"] = schemes_result.data or []
        else:
            event["schemes"] = []
    return events
