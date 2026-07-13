from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import Optional
from database import supabase
from auth.dependencies import get_current_user

router = APIRouter(prefix="/api/feedback", tags=["Feedback"])

class FeedbackCreate(BaseModel):
    type: str = "feedback"
    message: str
    email: Optional[str] = None
    rating: int = 0

@router.post("")
def submit_feedback(data: FeedbackCreate, current_user: dict = Depends(get_current_user)):
    result = supabase.table("feedback").insert({
        "user_id": current_user["id"],
        "type": data.type,
        "message": data.message,
        "email": data.email,
        "rating": data.rating,
    }).execute()
    return {"success": True, "id": result.data[0]["id"] if result.data else None}

@router.get("/faq")
def list_faqs():
    result = supabase.table("faq_items").select("*").eq("is_active", True).order("sort_order").execute()
    return result.data or []
