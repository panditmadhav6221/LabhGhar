from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from datetime import datetime
from database import supabase
from auth.dependencies import get_current_user, optional_user, require_admin

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("")
def get_notifications(current_user: dict = Depends(get_current_user)):
    result = (
        supabase.table("notifications")
        .select("*")
        .eq("user_id", current_user["id"])
        .order("created_at", desc=True)
        .limit(50)
        .execute()
    )
    notifications = result.data or []
    unread = sum(1 for n in notifications if not n.get("is_read", False))
    return {"notifications": notifications, "unread_count": unread}


@router.put("/read-all")
def mark_all_read(current_user: dict = Depends(get_current_user)):
    supabase.table("notifications").update({"is_read": True}).eq(
        "user_id", current_user["id"]
    ).eq("is_read", False).execute()
    return {"success": True}


@router.put("/{notification_id}/read")
def mark_read(notification_id: int, current_user: dict = Depends(get_current_user)):
    result = (
        supabase.table("notifications")
        .update({"is_read": True})
        .eq("id", notification_id)
        .eq("user_id", current_user["id"])
        .execute()
    )
    return {"success": True}


@router.delete("/{notification_id}")
def delete_notification(notification_id: int, current_user: dict = Depends(get_current_user)):
    supabase.table("notifications").delete().eq("id", notification_id).eq(
        "user_id", current_user["id"]
    ).execute()
    return {"success": True}


@router.post("/register-push")
def register_push_token(
    body: dict,
    current_user: dict = Depends(get_current_user),
):
    token = body.get("token", "")
    platform = body.get("platform", "android")
    if not token:
        raise HTTPException(status_code=400, detail="Push token required")

    existing = (
        supabase.table("push_tokens")
        .select("id")
        .eq("user_id", current_user["id"])
        .eq("token", token)
        .execute()
    )
    if existing.data:
        return {"success": True, "already_registered": True}

    supabase.table("push_tokens").insert(
        {
            "user_id": current_user["id"],
            "token": token,
            "platform": platform,
            "created_at": datetime.now().isoformat(),
        }
    ).execute()
    return {"success": True}


@router.post("/auto-generate")
def auto_generate_notifications(_admin: dict = Depends(require_admin)):
    try:
        schemes = (
            supabase.table("schemes")
            .select("id, title, title_hi, department, department_hi")
            .eq("is_active", True)
            .order("id", desc=True)
            .limit(5)
            .execute()
        )
        users = supabase.table("users").select("id").execute()
        user_ids = [u["id"] for u in (users.data or [])]

        notifications_created = 0
        for scheme in (schemes.data or []):
            existing = (
                supabase.table("notifications")
                .select("id")
                .eq("type", "scheme")
                .eq("reference_id", scheme["id"])
                .limit(1)
                .execute()
            )
            if existing.data:
                continue

            for uid in user_ids:
                supabase.table("notifications").insert(
                    {
                        "user_id": uid,
                        "title": f"New Scheme: {scheme['title']}",
                        "title_hi": f"नई योजना: {scheme.get('title_hi', scheme['title'])}",
                        "message": f"{scheme.get('department', '')} has launched a new scheme. Check if you're eligible!",
                        "message_hi": f"{scheme.get('department_hi', scheme.get('department', ''))} ne nayi scheme launch ki hai. Dekhein aap eligible hain ya nahi!",
                        "type": "scheme",
                        "reference_id": scheme["id"],
                        "is_read": False,
                        "created_at": datetime.now().isoformat(),
                    }
                ).execute()
                notifications_created += 1

        return {"success": True, "notifications_created": notifications_created}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
