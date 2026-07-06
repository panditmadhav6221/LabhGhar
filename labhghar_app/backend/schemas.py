from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ---- Auth Schemas ----
class UserSignup(BaseModel):
    name: str
    email: EmailStr
    phone: Optional[str] = None
    password: str
    category: str
    age: int
    state: str
    gender: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class PasswordReset(BaseModel):
    email: EmailStr
    new_password: str


class UpdateProfile(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    category: Optional[str] = None
    age: Optional[int] = None
    state: Optional[str] = None
    language: Optional[str] = None
    gender: Optional[str] = None
    income: Optional[str] = None
    education: Optional[str] = None
    employment: Optional[str] = None
    scheme_type: Optional[str] = None
    minority: Optional[str] = None
    disability: Optional[str] = None
    marital_status: Optional[str] = None
    children: Optional[str] = None
    family_income: Optional[str] = None
    urban_rural: Optional[str] = None
    farmer_type: Optional[str] = None
    occupation: Optional[str] = None


class ChangePassword(BaseModel):
    old_password: str
    new_password: str


class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    phone: Optional[str]
    category: str
    age: int
    state: str
    language: str
    role: str = "user"
    gender: Optional[str] = "All"
    income: Optional[str] = ""
    education: Optional[str] = ""
    employment: Optional[str] = ""
    scheme_type: Optional[str] = ""
    minority: Optional[str] = "No"
    disability: Optional[str] = "No"
    marital_status: Optional[str] = "Any"
    children: Optional[str] = "Any"
    family_income: Optional[str] = "LIG"
    urban_rural: Optional[str] = "Any"
    farmer_type: Optional[str] = "Any"
    occupation: Optional[str] = "Any"
    pin_verified: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ---- Scheme Schemas ----
class SchemeResponse(BaseModel):
    id: int
    title: str
    title_hi: Optional[str]
    category: str
    state: str
    benefit: str
    benefit_hi: Optional[str]
    department: str
    department_hi: Optional[str]
    max_age: int
    gender: Optional[str] = "All"
    income: Optional[str] = ""
    education: Optional[str] = ""
    employment: Optional[str] = ""
    scheme_type: Optional[str] = ""
    minority: Optional[str] = "No"
    disability: Optional[str] = "No"
    marital_status: Optional[str] = "Any"
    children: Optional[str] = "Any"
    family_income: Optional[str] = "LIG"
    urban_rural: Optional[str] = "Any"
    farmer_type: Optional[str] = "Any"
    occupation: Optional[str] = "Any"
    description: str
    description_hi: Optional[str]
    documents: List[str]
    official_link: Optional[str]
    apply_link: Optional[str] = None
    is_bookmarked: bool = False

    class Config:
        from_attributes = True


# ---- Bookmark Schemas ----
class BookmarkCreate(BaseModel):
    scheme_id: int


class BookmarkResponse(BaseModel):
    id: int
    scheme: SchemeResponse
    created_at: datetime

    class Config:
        from_attributes = True
