from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional
from database import supabase
from schemas import SchemeResponse
from auth.dependencies import optional_user
import time

router = APIRouter(prefix="/api/schemes", tags=["schemes"])

_schemes_cache = None
_cache_time = 0
CACHE_TTL = 300  # 5 minutes


def scheme_from_row(s: dict, is_bookmarked: bool = False) -> SchemeResponse:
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
    current_user: Optional[dict] = Depends(optional_user),
):
    global _schemes_cache, _cache_time

    has_filters = any([category, state, age, search, gender, income, education,
                       employment, scheme_type, minority, disability, marital_status,
                       children, family_income, urban_rural, farmer_type, occupation])

    if not has_filters and _schemes_cache and (time.time() - _cache_time) < CACHE_TTL:
        schemes = _schemes_cache
    else:
        query = supabase.table("schemes").select("*").eq("is_active", True)

        if category:
            query = query.eq("category", category)
        if state:
            query = query.or_(f"state.eq.national,state.eq.{state}")
        if age is not None:
            query = query.gte("max_age", age)
        if gender and gender != "All":
            query = query.or_(f"gender.eq.All,gender.eq.{gender}")
        if education:
            query = query.eq("education", education)
        if employment:
            query = query.eq("employment", employment)
        if scheme_type:
            query = query.eq("scheme_type", scheme_type)
        if minority and minority != "No":
            query = query.or_(f"minority.eq.No,minority.eq.{minority}")
        if disability and disability != "No":
            query = query.or_(f"disability.eq.Any,disability.eq.{disability}")
        if marital_status and marital_status != "Any":
            query = query.or_(f"marital_status.eq.Any,marital_status.eq.{marital_status}")
        if children and children != "Any":
            query = query.or_(f"children.eq.Any,children.eq.{children}")
        if family_income:
            query = query.or_(f"family_income.eq.Any,family_income.eq.{family_income}")
        if urban_rural and urban_rural != "Any":
            query = query.or_(f"urban_rural.eq.Any,urban_rural.eq.{urban_rural}")
        if farmer_type and farmer_type != "Any":
            query = query.or_(f"farmer_type.eq.Any,farmer_type.eq.{farmer_type}")
        if occupation and occupation != "Any":
            query = query.or_(f"occupation.eq.Any,occupation.eq.{occupation}")
        if search:
            query = query.or_(
                f"title.ilike.%{search}%,title_hi.ilike.%{search}%,"
                f"department.ilike.%{search}%,department_hi.ilike.%{search}%"
            )

        result = query.order("id").execute()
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
def get_scheme(scheme_id: int):
    result = supabase.table("schemes").select("*").eq("id", scheme_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Scheme nahi mili")

    return scheme_from_row(result.data[0])
