from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from database import supabase
from auth.dependencies import get_current_user

router = APIRouter(prefix="/api/application-tracking", tags=["Application Tracking"])

class ApplicationCreate(BaseModel):
    scheme_id: Optional[str] = None
    scheme_name: str
    notes: str = ""
    status: str = "pending"

class ApplicationUpdate(BaseModel):
    scheme_name: Optional[str] = None
    notes: Optional[str] = None
    status: Optional[str] = None

@router.get("")
def list_applications(current_user: dict = Depends(get_current_user)):
    result = supabase.table("application_tracking").select("*").eq("user_id", current_user["id"]).order("created_at", desc=True).execute()
    return result.data or []

@router.post("")
def add_application(data: ApplicationCreate, current_user: dict = Depends(get_current_user)):
    result = supabase.table("application_tracking").insert({
        "user_id": current_user["id"],
        "scheme_id": data.scheme_id,
        "scheme_name": data.scheme_name,
        "notes": data.notes,
        "status": data.status,
    }).execute()
    return result.data[0] if result.data else {}

@router.put("/{app_id}")
def update_application(app_id: str, data: ApplicationUpdate, current_user: dict = Depends(get_current_user)):
    updates = {k: v for k, v in data.dict().items() if v is not None}
    updates["last_updated"] = datetime.now().isoformat()
    result = supabase.table("application_tracking").update(updates).eq("id", app_id).eq("user_id", current_user["id"]).execute()
    return {"success": True}

@router.delete("/{app_id}")
def delete_application(app_id: str, current_user: dict = Depends(get_current_user)):
    supabase.table("application_tracking").delete().eq("id", app_id).eq("user_id", current_user["id"]).execute()
    return {"success": True}
