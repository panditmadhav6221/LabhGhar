import random
import string
from fastapi import APIRouter, HTTPException, Depends
from passlib.context import CryptContext
from pydantic import BaseModel
from database import supabase
from schemas import UserSignup, UserLogin, UserResponse, TokenResponse, PasswordReset, UpdateProfile, ChangePassword
from auth.token_manager import token_manager
from auth.dependencies import get_current_user, require_admin


router = APIRouter(prefix="/api/auth", tags=["auth"])

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def user_from_row(row: dict) -> UserResponse:
    return UserResponse(
        id=row["id"],
        name=row["name"],
        email=row["email"],
        phone=row.get("phone"),
        category=row.get("category") or "General",
        age=row.get("age") or 0,
        state=row.get("state") or "national",
        language=row.get("language") or "en",
        role=row.get("role") or "user",
        gender=row.get("gender") or "All",
        income=row.get("income") or "",
        education=row.get("education") or "",
        employment=row.get("employment") or "",
        scheme_type=row.get("scheme_type") or "",
        minority=row.get("minority") or "No",
        disability=row.get("disability") or "No",
        marital_status=row.get("marital_status") or "Any",
        children=row.get("children") or "Any",
        family_income=row.get("family_income") or "LIG",
        urban_rural=row.get("urban_rural") or "Any",
        farmer_type=row.get("farmer_type") or "Any",
        occupation=row.get("occupation") or "Any",
        pin_verified=bool(row.get("pin_verified")),
        created_at=row["created_at"],
    )


def get_user_by_email(email: str):
    result = supabase.table("users").select("*").eq("email", email).execute()
    return result.data[0] if result.data else None


def get_user_by_id(user_id: int):
    result = supabase.table("users").select("*").eq("id", user_id).execute()
    return result.data[0] if result.data else None


@router.post("/signup", response_model=TokenResponse)
def signup(data: UserSignup):
    existing = get_user_by_email(data.email)
    if existing:
        raise HTTPException(status_code=400, detail="Email pehle se registered hai")

    user_data = {
        "name": data.name,
        "email": data.email,
        "phone": data.phone,
        "password_hash": hash_password(data.password),
        "category": data.category,
        "age": data.age,
        "state": data.state,
        "gender": data.gender,
        "language": "en",
    }

    result = supabase.table("users").insert(user_data).execute()
    user = result.data[0]

    token = token_manager.create_token(user["id"], role=user.get("role", "user"))
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=user_from_row(user),
    )


@router.post("/login", response_model=TokenResponse)
def login(data: UserLogin):
    user = get_user_by_email(data.email)
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Galat email ya password")

    token = token_manager.create_token(user["id"], role=user.get("role", "user"))
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=user_from_row(user),
    )


@router.get("/me", response_model=UserResponse)
def get_me(current_user: dict = Depends(get_current_user)):
    return user_from_row(current_user)


@router.get("/token-info")
def get_token_info(current_user: dict = Depends(get_current_user)):
    from fastapi import Request
    return {"user_id": current_user["id"], "role": current_user.get("role", "user")}


@router.post("/forgot-password")
def forgot_password(data: PasswordReset):
    user = get_user_by_email(data.email)
    if not user:
        raise HTTPException(status_code=404, detail="Is email se koi account nahi mila")

    supabase.table("users").update({"password_hash": hash_password(data.new_password)}).eq("id", user["id"]).execute()
    return {"message": "Password successfully badal diya!"}


@router.put("/update-profile", response_model=UserResponse)
def update_profile(data: UpdateProfile, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    updates = {}
    if data.name is not None:
        updates["name"] = data.name
    if data.phone is not None:
        updates["phone"] = data.phone
    if data.category is not None:
        updates["category"] = data.category
    if data.age is not None:
        updates["age"] = data.age
    if data.state is not None:
        updates["state"] = data.state
    if data.language is not None:
        updates["language"] = data.language
    if data.gender is not None:
        updates["gender"] = data.gender
    if data.income is not None:
        updates["income"] = data.income
    if data.education is not None:
        updates["education"] = data.education
    if data.employment is not None:
        updates["employment"] = data.employment
    if data.scheme_type is not None:
        updates["scheme_type"] = data.scheme_type
    if data.minority is not None:
        updates["minority"] = data.minority
    if data.disability is not None:
        updates["disability"] = data.disability
    if data.marital_status is not None:
        updates["marital_status"] = data.marital_status
    if data.children is not None:
        updates["children"] = data.children
    if data.family_income is not None:
        updates["family_income"] = data.family_income
    if data.urban_rural is not None:
        updates["urban_rural"] = data.urban_rural
    if data.farmer_type is not None:
        updates["farmer_type"] = data.farmer_type
    if data.occupation is not None:
        updates["occupation"] = data.occupation

    if updates:
        supabase.table("users").update(updates).eq("id", user_id).execute()

    updated_user = get_user_by_id(user_id)
    return user_from_row(updated_user)


@router.post("/change-password")
def change_password(data: ChangePassword, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]

    if not verify_password(data.old_password, current_user["password_hash"]):
        raise HTTPException(status_code=400, detail="Purana password galat hai")

    supabase.table("users").update({"password_hash": hash_password(data.new_password)}).eq("id", user_id).execute()
    return {"message": "Password successfully badal diya!"}


# ---- Verification PIN ----
class PinResponse(BaseModel):
    pin: str
    message: str


class PinVerifyRequest(BaseModel):
    pin: str


class PinVerifyResponse(BaseModel):
    verified: bool
    message: str


def _generate_unique_pin(length: int = 6) -> str:
    """Generate a random numeric PIN."""
    return "".join(random.choices(string.digits, k=length))


@router.post("/generate-pin", response_model=PinResponse)
def generate_pin(current_user: dict = Depends(get_current_user)):
    pin = _generate_unique_pin()
    supabase.table("users").update({
        "verification_pin": pin,
        "pin_verified": False,
    }).eq("id", current_user["id"]).execute()
    return PinResponse(pin=pin, message="PIN generate ho gaya hai")


@router.post("/verify-pin", response_model=PinVerifyResponse)
def verify_pin(data: PinVerifyRequest, current_user: dict = Depends(get_current_user)):
    stored_pin = current_user.get("verification_pin")
    if not stored_pin:
        raise HTTPException(status_code=400, detail="Pehle PIN generate karo")

    if data.pin != stored_pin:
        raise HTTPException(status_code=401, detail="Galat PIN hai")

    supabase.table("users").update({"pin_verified": True}).eq("id", current_user["id"]).execute()
    return PinVerifyResponse(verified=True, message="PIN sahi hai, document verification ke liye ready hai")
