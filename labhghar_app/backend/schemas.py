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
    start_date: Optional[str] = None
    last_date_to_apply: Optional[str] = None
    status: str = "open"
    scheme_level: str = "central"
    last_updated_at: Optional[str] = None
    source: str = ""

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


# ---- Scholarship Schemas ----
class ScholarshipResponse(BaseModel):
    id: int
    name_en: Optional[str] = ""
    name_hi: Optional[str] = ""
    provider_en: Optional[str] = ""
    provider_hi: Optional[str] = ""
    scholarship_type: Optional[str] = "Government"
    category: Optional[str] = "General"
    amount: Optional[str] = ""
    amount_numeric: Optional[int] = 0
    description_en: Optional[str] = ""
    description_hi: Optional[str] = ""
    benefits_en: Optional[str] = ""
    benefits_hi: Optional[str] = ""
    eligibility_en: Optional[str] = ""
    eligibility_hi: Optional[str] = ""
    state: Optional[str] = "All India"
    gender: Optional[str] = "All"
    income_limit: Optional[str] = ""
    education_level: Optional[str] = ""
    course: Optional[str] = ""
    application_start: Optional[str] = None
    deadline: Optional[str] = None
    result_date: Optional[str] = None
    renewal_date: Optional[str] = ""
    renewal_info_en: Optional[str] = ""
    renewal_info_hi: Optional[str] = ""
    official_website: Optional[str] = ""
    apply_link: Optional[str] = ""
    contact_details: Optional[str] = ""
    contact_details_hi: Optional[str] = ""
    required_documents: List[str] = []
    application_process_en: Optional[str] = ""
    application_process_hi: Optional[str] = ""
    faqs: List[dict] = []
    tags: List[str] = []
    status: Optional[str] = "Open"
    is_active: bool = True
    is_bookmarked: bool = False
    applied: bool = False
    view_count: int = 0
    last_updated_at: Optional[str] = None
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class ScholarshipBookmarkCreate(BaseModel):
    scholarship_id: int


class ScholarshipProgressUpdate(BaseModel):
    scholarship_id: int
    status: Optional[str] = None
    documents_ready: Optional[bool] = None
    application_started: Optional[bool] = None
    submitted: Optional[bool] = None
    under_verification: Optional[bool] = None
    approved: Optional[bool] = None
    scholarship_released: Optional[bool] = None
    notes: Optional[str] = None


class ScholarshipProfileUpdate(BaseModel):
    state: Optional[str] = None
    category: Optional[str] = None
    gender: Optional[str] = None
    annual_income: Optional[str] = None
    education_level: Optional[str] = None
    course: Optional[str] = None
    academic_year: Optional[str] = None
    college_type: Optional[str] = None
    disability_status: Optional[str] = None


class ScholarshipReminderCreate(BaseModel):
    scholarship_id: int
    reminder_type: str = "deadline"
    reminder_date: str


# ---- Nearby Services & Camps Schemas ----
class NearbyServiceResponse(BaseModel):
    id: str
    category: str
    name: str
    name_hi: Optional[str] = None
    phone: Optional[str] = None
    hours: Optional[str] = None
    hours_hi: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    address: Optional[str] = None
    latitude: float
    longitude: float
    is_active: bool = True
    distance: Optional[float] = None
    estimated_time: Optional[float] = None # in minutes
    rating: Optional[float] = None
    is_favorite: Optional[bool] = False
    reviews_count: Optional[int] = 0
    created_at: datetime

    class Config:
        from_attributes = True


class CampResponse(BaseModel):
    id: str
    title: str
    title_hi: Optional[str] = None
    description: Optional[str] = None
    description_hi: Optional[str] = None
    latitude: float
    longitude: float
    start_date: str
    end_date: str
    is_active: bool = True
    created_at: datetime

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    rating: int
    review: str = ""
    wrong_location: bool = False
    closed_office: bool = False
    waiting_time: int = 0 # in minutes


class ReviewResponse(BaseModel):
    id: str
    user_id: int
    user_name: str
    rating: int
    review: str
    wrong_location: bool
    closed_office: bool
    waiting_time: int
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Calendar Event Schemas ----
class CalendarEventCreate(BaseModel):
    title: str
    title_hi: str = ""
    description: str = ""
    description_hi: str = ""
    event_type: str
    category: str = "General"
    sub_type: str = ""
    sub_type_hi: str = ""
    start_date: str
    end_date: Optional[str] = None
    last_date: Optional[str] = None
    event_time: str = ""
    status: str = "upcoming"
    department: str = ""
    department_hi: str = ""
    organization: str = ""
    source: str = ""
    source_url: str = ""
    eligibility: str = ""
    eligibility_hi: str = ""
    documents: List[str] = []
    official_link: str = ""
    apply_link: str = ""
    result_link: str = ""
    notification_link: str = ""
    venue: str = ""
    venue_hi: str = ""
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    state: str = "national"
    district: str = ""
    target_audience: List[str] = ["all"]
    is_featured: bool = False
    priority: int = 0


class CalendarEventResponse(BaseModel):
    id: int
    title: str
    title_hi: Optional[str] = ""
    description: Optional[str] = ""
    description_hi: Optional[str] = ""
    event_type: str
    category: str = "General"
    sub_type: Optional[str] = ""
    sub_type_hi: Optional[str] = ""
    start_date: str
    end_date: Optional[str] = None
    last_date: Optional[str] = None
    event_time: Optional[str] = ""
    status: str = "upcoming"
    department: Optional[str] = ""
    department_hi: Optional[str] = ""
    organization: Optional[str] = ""
    source: Optional[str] = ""
    source_url: Optional[str] = ""
    eligibility: Optional[str] = ""
    eligibility_hi: Optional[str] = ""
    documents: List[str] = []
    official_link: Optional[str] = ""
    apply_link: Optional[str] = ""
    result_link: Optional[str] = ""
    notification_link: Optional[str] = ""
    venue: Optional[str] = ""
    venue_hi: Optional[str] = ""
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    state: Optional[str] = "national"
    district: Optional[str] = ""
    target_audience: List[str] = ["all"]
    is_active: bool = True
    is_featured: bool = False
    priority: int = 0
    is_bookmarked: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


class CalendarBookmarkCreate(BaseModel):
    event_id: int
    reminder_date: Optional[str] = None
    reminder_set: bool = False


class CalendarBookmarkResponse(BaseModel):
    id: int
    event_id: int
    event: Optional[CalendarEventResponse] = None
    reminder_date: Optional[str] = None
    reminder_set: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


# ---- Certificate Schemas ----
class CertificateResponse(BaseModel):
    id: str
    name: str
    name_hi: Optional[str] = ""
    category: str
    description: str
    description_hi: Optional[str] = ""
    short_description: Optional[str] = ""
    short_description_hi: Optional[str] = ""
    issuing_authority: Optional[str] = ""
    issuing_authority_hi: Optional[str] = ""
    purpose: Optional[str] = ""
    purpose_hi: Optional[str] = ""
    benefits: List[str] = []
    benefits_hi: List[str] = []
    eligibility: Optional[str] = ""
    eligibility_hi: Optional[str] = ""
    required_documents: List[str] = []
    required_documents_hi: List[str] = []
    how_to_apply: List[dict] = []
    application_fee: Optional[str] = "Free"
    application_fee_amount: Optional[float] = None
    processing_time: Optional[str] = ""
    processing_time_hi: Optional[str] = ""
    validity: Optional[str] = "Never expires"
    validity_hi: Optional[str] = "कभी समाप्त नहीं होता"
    official_website: Optional[str] = ""
    faqs: List[dict] = []
    contact_department: Optional[str] = ""
    contact_department_hi: Optional[str] = ""
    contact_helpline: Optional[str] = ""
    contact_email: Optional[str] = ""
    contact_address: Optional[str] = ""
    contact_address_hi: Optional[str] = ""
    related_schemes: List[dict] = []
    status: str = "active"
    is_bookmarked: bool = False
    created_at: Optional[str] = None

    class Config:
        from_attributes = True


class CertificateBookmarkCreate(BaseModel):
    user_id: Optional[str] = None
    certificate_id: str

