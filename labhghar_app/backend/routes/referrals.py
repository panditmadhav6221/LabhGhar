from fastapi import APIRouter, Depends, Body
from database import supabase
from auth.dependencies import get_current_user
import random
import string

router = APIRouter(prefix="/api/referrals", tags=["Referrals"])

def generate_code():
    return "LABH" + ''.join(random.choices(string.ascii_uppercase + string.digits, k=6))

@router.get("")
def get_referral(current_user: dict = Depends(get_current_user)):
    existing = supabase.table("referrals").select("*").eq("user_id", current_user["id"]).execute()
    if existing.data:
        return existing.data[0]
    code = generate_code()
    while supabase.table("referrals").select("id").eq("referral_code", code).execute().data:
        code = generate_code()
    result = supabase.table("referrals").insert({"user_id": current_user["id"], "referral_code": code}).execute()
    return result.data[0] if result.data else {}

@router.post("/claim")
def claim_referral(data: dict = Body(...), current_user: dict = Depends(get_current_user)):
    referral_code = data.get("referral_code", "")
    referrer = supabase.table("referrals").select("*").eq("referral_code", referral_code).execute()
    if not referrer.data:
        return {"success": False, "error": "Invalid code"}
    if referrer.data[0]["user_id"] == current_user["id"]:
        return {"success": False, "error": "Cannot refer yourself"}
    new_count = (referrer.data[0].get("referral_count") or 0) + 1
    rewards = referrer.data[0].get("rewards") or []
    if new_count == 1: rewards.append({"reward": "Premium Access 1 Week", "status": "Claimed"})
    elif new_count == 5: rewards.append({"reward": "Premium Access 1 Month", "status": "Claimed"})
    elif new_count == 10: rewards.append({"reward": "Premium Access 3 Months", "status": "Claimed"})
    supabase.table("referrals").update({"referral_count": new_count, "rewards": rewards}).eq("id", referrer.data[0]["id"]).execute()
    return {"success": True}
