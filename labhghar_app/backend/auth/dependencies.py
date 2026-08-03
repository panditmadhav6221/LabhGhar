from fastapi import Depends, HTTPException, Query, Header
from typing import Optional
from .token_manager import token_manager
from database import supabase


def _extract_token(
    authorization: Optional[str] = Header(None),
    token: Optional[str] = Query(None),
) -> str:
    if authorization and authorization.startswith("Bearer "):
        return authorization[7:]
    if token:
        return token
    raise HTTPException(status_code=401, detail="Token diya nahi gaya")


def get_current_user(
    raw_token: str = Depends(_extract_token),
) -> dict:
    auth_data = token_manager.verify_token(raw_token)
    user_id = auth_data["user_id"]
    result = supabase.table("users").select("*").eq("id", user_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="User nahi mila")
    return {**result.data[0], "role": auth_data.get("role") or result.data[0].get("role") or "user"}


def require_admin(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Sirf admin access kar sakta hai")
    return current_user


def optional_user(
    authorization: Optional[str] = Header(None),
    token: Optional[str] = Query(None),
) -> Optional[dict]:
    raw_token = None
    if authorization and authorization.startswith("Bearer "):
        raw_token = authorization[7:]
    elif token:
        raw_token = token

    if not raw_token:
        return None

    try:
        auth_data = token_manager.verify_token(raw_token)
        user_id = auth_data["user_id"]
        result = supabase.table("users").select("*").eq("id", user_id).execute()
        if result.data:
            return {**result.data[0], "role": auth_data.get("role") or result.data[0].get("role") or "user"}
    except HTTPException:
        pass

    return None
