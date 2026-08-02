from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional, List
from database import supabase
from schemas import SchemeResponse
from auth.dependencies import optional_user
from scrapers.utils import safe_filter_value
from datetime import date, timedelta
import time

router = APIRouter(prefix="/api/schemes", tags=["schemes"])

_schemes_cache = None
_cache_time = 0
CACHE_TTL = 300  # 5 minutes


def compute_scheme_status(s: dict) -> str:
    """Dynamically compute status based on dates."""
    today = date.today()
    last_date_str = s.get("last_date_to_apply")
    start_date_str = s.get("start_date")

    if last_date_str:
        try:
            last_date = date.fromisoformat(str(last_date_str))
            if last_date < today:
                return "closed"
            if (last_date - today).days <= 14:
                return "closing_soon"
        except (ValueError, TypeError):
            pass

    if start_date_str:
        try:
            start_date = date.fromisoformat(str(start_date_str))
            if (today - start_date).days <= 30:
                return "recently_launched"
        except (ValueError, TypeError):
            pass

    return "open"


def scheme_from_row(s: dict, is_bookmarked: bool = False) -> SchemeResponse:
    status = s.get("status") or compute_scheme_status(s)
    return SchemeResponse(
        id=s["id"],
        title=s["title"],
        title_hi=s.get("title_hi"),
        category=s["category"],
        state=s.get("state", "national"),
        benefit=s["benefit"],
        benefit_hi=s.get("benefit_hi"),
        department=s["department"],
        department_hi=s.get("department_hi"),
        max_age=s["max_age"],
        gender=s.get("gender", "All"),
        income=s.get("income", ""),
        education=s.get("education", ""),
        employment=s.get("employment", ""),
        scheme_type=s.get("scheme_type", ""),
        minority=s.get("minority", "No"),
        disability=s.get("disability", "No"),
        marital_status=s.get("marital_status", "Any"),
        children=s.get("children", "Any"),
        family_income=s.get("family_income", "LIG"),
        urban_rural=s.get("urban_rural", "Any"),
        farmer_type=s.get("farmer_type", "Any"),
        occupation=s.get("occupation", "Any"),
        description=s["description"],
        description_hi=s.get("description_hi"),
        documents=s.get("documents") or [],
        official_link=s.get("official_link"),
        apply_link=s.get("apply_link"),
        is_bookmarked=is_bookmarked,
        start_date=str(s.get("start_date")) if s.get("start_date") else None,
        last_date_to_apply=str(s.get("last_date_to_apply")) if s.get("last_date_to_apply") else None,
        status=status,
        scheme_level=s.get("scheme_level", "central"),
        last_updated_at=str(s.get("last_updated_at")) if s.get("last_updated_at") else None,
        source=s.get("source", ""),
    )


@router.get("", response_model=list[SchemeResponse])
def get_schemes(
    category: Optional[str] = Query(None),
    state: Optional[str] = Query(None),
    age: Optional[int] = Query(None),
    search: Optional[str] = Query(None),
    gender: Optional[str] = Query(None),
    income: Optional[str] = Query(None),
    education: Optional[str] = Query(None),
    employment: Optional[str] = Query(None),
    scheme_type: Optional[str] = Query(None),
    minority: Optional[str] = Query(None),
    disability: Optional[str] = Query(None),
    marital_status: Optional[str] = Query(None),
    children: Optional[str] = Query(None),
    family_income: Optional[str] = Query(None),
    urban_rural: Optional[str] = Query(None),
    farmer_type: Optional[str] = Query(None),
    occupation: Optional[str] = Query(None),
    sort: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None),
    scheme_level: Optional[str] = Query(None),
    current_user: Optional[dict] = Depends(optional_user),
):
    global _schemes_cache, _cache_time

    has_filters = any([category, state, age, search, gender, income, education,
                       employment, scheme_type, minority, disability, marital_status,
                       children, family_income, urban_rural, farmer_type, occupation,
                       sort, status_filter, scheme_level])

    if not has_filters and _schemes_cache and (time.time() - _cache_time) < CACHE_TTL:
        schemes = _schemes_cache
    else:
        query = supabase.table("schemes").select("*").eq("is_active", True)

        # Never show closed schemes in the main list
        query = query.neq("status", "closed")

        safe_or = {}
        for f_name, f_value in [
            ("state", state), ("gender", gender), ("minority", minority),
            ("disability", disability), ("marital_status", marital_status),
            ("children", children), ("family_income", family_income),
            ("urban_rural", urban_rural), ("farmer_type", farmer_type),
            ("occupation", occupation),
        ]:
            cleaned = safe_filter_value(f_value)
            if cleaned:
                safe_or[f_name] = cleaned
        safe_search = safe_filter_value(search)

        if category:
            query = query.eq("category", category)
        if safe_or.get("state"):
            query = query.or_(f"state.eq.national,state.eq.{safe_or['state']}")
        if age is not None:
            query = query.gte("max_age", age)
        if safe_or.get("gender") and gender != "All":
            query = query.or_(f"gender.eq.All,gender.eq.{safe_or['gender']}")
        if education:
            query = query.eq("education", education)
        if employment:
            query = query.eq("employment", employment)
        if scheme_type:
            query = query.eq("scheme_type", scheme_type)
        if safe_or.get("minority") and minority != "No":
            query = query.or_(f"minority.eq.No,minority.eq.{safe_or['minority']}")
        if safe_or.get("disability") and disability != "No":
            query = query.or_(f"disability.eq.Any,disability.eq.{safe_or['disability']}")
        if safe_or.get("marital_status") and marital_status != "Any":
            query = query.or_(f"marital_status.eq.Any,marital_status.eq.{safe_or['marital_status']}")
        if safe_or.get("children") and children != "Any":
            query = query.or_(f"children.eq.Any,children.eq.{safe_or['children']}")
        if safe_or.get("family_income"):
            query = query.or_(f"family_income.eq.Any,family_income.eq.{safe_or['family_income']}")
        if safe_or.get("urban_rural") and urban_rural != "Any":
            query = query.or_(f"urban_rural.eq.Any,urban_rural.eq.{safe_or['urban_rural']}")
        if safe_or.get("farmer_type") and farmer_type != "Any":
            query = query.or_(f"farmer_type.eq.Any,farmer_type.eq.{safe_or['farmer_type']}")
        if safe_or.get("occupation") and occupation != "Any":
            query = query.or_(f"occupation.eq.Any,occupation.eq.{safe_or['occupation']}")
        if safe_search:
            query = query.or_(
                f"title.ilike.%{safe_search}%,title_hi.ilike.%{safe_search}%,"
                f"department.ilike.%{safe_search}%,department_hi.ilike.%{safe_search}%"
            )

        # Status filter (comma-separated: "open,closing_soon")
        if status_filter:
            statuses = [s.strip() for s in status_filter.split(",")]
            query = query.in_("status", statuses)

        # Scheme level filter
        if scheme_level:
            query = query.eq("scheme_level", scheme_level)

        # Sorting
        if sort == "recently_launched":
            query = query.order("start_date", desc=True)
        elif sort == "last_date":
            query = query.order("last_date_to_apply", desc=False)
        elif sort == "central":
            query = query.eq("scheme_level", "central").order("id", desc=True)
        elif sort == "state":
            query = query.eq("scheme_level", "state").order("id", desc=True)
        elif sort == "category":
            query = query.order("category").order("id", desc=True)
        else:
            query = query.order("id", desc=True)

        result = query.execute()
        schemes = result.data

        if not has_filters:
            _schemes_cache = schemes
            _cache_time = time.time()

    bookmarked_ids = set()
    if current_user:
        user_id = current_user["id"]
        bm_result = supabase.table("bookmarks").select("scheme_id").eq("user_id", user_id).execute()
        bookmarked_ids = {b["scheme_id"] for b in bm_result.data}

    return [scheme_from_row(s, s["id"] in bookmarked_ids) for s in schemes]


@router.get("/{scheme_id}", response_model=SchemeResponse)
def get_scheme(scheme_id: int, current_user: Optional[dict] = Depends(optional_user)):
    result = supabase.table("schemes").select("*").eq("id", scheme_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Scheme nahi mili")

    is_bookmarked = False
    if current_user:
        bm = (
            supabase.table("bookmarks")
            .select("id")
            .eq("user_id", current_user["id"])
            .eq("scheme_id", scheme_id)
            .execute()
        )
        is_bookmarked = len(bm.data) > 0

    return scheme_from_row(result.data[0], is_bookmarked=is_bookmarked)
