from fastapi import APIRouter, Depends, Query
from database import supabase
from auth.dependencies import get_current_user
from typing import Optional

router = APIRouter(prefix="/api/scholarships", tags=["Scholarships"])

@router.get("")
def list_scholarships(category: Optional[str] = None, current_user: dict = Depends(get_current_user)):
    query = supabase.table("scholarships").select("*").eq("is_active", True)
    if category and category != "All":
        query = query.eq("category", category)
    result = query.order("deadline").execute()
    scholarships = result.data or []
    user_apps = supabase.table("scholarship_applications").select("scholarship_id, applied").eq("user_id", current_user["id"]).execute()
    app_map = {a["scholarship_id"]: a["applied"] for a in (user_apps.data or [])}
    for s in scholarships:
        s["applied"] = app_map.get(s["id"], False)
    return scholarships

@router.post("/{scholarship_id}/apply")
def toggle_apply(scholarship_id: str, current_user: dict = Depends(get_current_user)):
    existing = supabase.table("scholarship_applications").select("*").eq("user_id", current_user["id"]).eq("scholarship_id", scholarship_id).execute()
    if existing.data:
        new_applied = not existing.data[0]["applied"]
        supabase.table("scholarship_applications").update({"applied": new_applied, "applied_date": "now()" if new_applied else None}).eq("id", existing.data[0]["id"]).execute()
    else:
        supabase.table("scholarship_applications").insert({"user_id": current_user["id"], "scholarship_id": scholarship_id, "applied": True, "applied_date": "now()"}).execute()
    return {"success": True}
