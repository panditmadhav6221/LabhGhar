from fastapi import APIRouter, HTTPException, Depends
from database import supabase
from schemas import BookmarkCreate
from auth.dependencies import get_current_user
from routes.schemes import scheme_from_row
from datetime import datetime
import traceback

router = APIRouter(prefix="/api/bookmarks", tags=["bookmarks"])


def _safe_build_bookmark(bookmark_row: dict, scheme_row: dict) -> dict:
    """Build a bookmark response dict, crash-proof."""
    try:
        scheme = scheme_from_row(scheme_row, is_bookmarked=True)
        return {
            "id": bookmark_row["id"],
            "scheme": scheme.model_dump(),
            "created_at": str(bookmark_row.get("created_at", "")),
        }
    except Exception as e:
        print(f"[BOOKMARK BUILD ERROR] {e}")
        traceback.print_exc()
        return {
            "id": bookmark_row["id"],
            "scheme": _minimal_scheme(scheme_row),
            "created_at": str(bookmark_row.get("created_at", "")),
        }


def _minimal_scheme(s: dict) -> dict:
    """Build minimal scheme dict that always works."""
    return {
        "id": s.get("id", 0),
        "title": s.get("title", "Unknown"),
        "title_hi": s.get("title_hi"),
        "category": s.get("category", "General"),
        "state": s.get("state", "national"),
        "benefit": s.get("benefit", ""),
        "benefit_hi": s.get("benefit_hi"),
        "department": s.get("department", ""),
        "department_hi": s.get("department_hi"),
        "max_age": s.get("max_age", 60),
        "gender": s.get("gender", "All"),
        "income": s.get("income", ""),
        "education": s.get("education", ""),
        "employment": s.get("employment", ""),
        "scheme_type": s.get("scheme_type", ""),
        "minority": s.get("minority", "No"),
        "disability": s.get("disability", "No"),
        "marital_status": s.get("marital_status", "Any"),
        "children": s.get("children", "Any"),
        "family_income": s.get("family_income", "LIG"),
        "urban_rural": s.get("urban_rural", "Any"),
        "farmer_type": s.get("farmer_type", "Any"),
        "occupation": s.get("occupation", "Any"),
        "description": s.get("description", ""),
        "description_hi": s.get("description_hi"),
        "documents": s.get("documents") or [],
        "official_link": s.get("official_link"),
        "apply_link": s.get("apply_link"),
        "is_bookmarked": True,
        "start_date": str(s.get("start_date")) if s.get("start_date") else None,
        "last_date_to_apply": str(s.get("last_date_to_apply")) if s.get("last_date_to_apply") else None,
        "status": s.get("status", "open"),
        "scheme_level": s.get("scheme_level", "central"),
        "last_updated_at": str(s.get("last_updated_at")) if s.get("last_updated_at") else None,
        "source": s.get("source", ""),
    }


def _get_scheme_safe(scheme_id: int):
    """Fetch scheme, return None if not found."""
    try:
        result = supabase.table("schemes").select("*").eq("id", scheme_id).execute()
        if result.data:
            return result.data[0]
    except Exception as e:
        print(f"[SCHEME FETCH ERROR] scheme_id={scheme_id}: {e}")
    return None


@router.get("")
def get_bookmarks(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]

    bm_result = (
        supabase.table("bookmarks")
        .select("id, scheme_id, created_at")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    if not bm_result.data:
        return []

    scheme_ids = [b["scheme_id"] for b in bm_result.data]
    schemes_map = {}
    if scheme_ids:
        try:
            s_result = supabase.table("schemes").select("*").in_("id", scheme_ids).execute()
            schemes_map = {s["id"]: s for s in (s_result.data or [])}
        except Exception as e:
            print(f"[BOOKMARKS BULK FETCH ERROR] {e}")

    result = []
    for b in bm_result.data:
        s = schemes_map.get(b["scheme_id"])
        if s:
            result.append(_safe_build_bookmark(b, s))
        else:
            result.append({
                "id": b["id"],
                "scheme": {
                    "id": b["scheme_id"],
                    "title": "Scheme unavailable",
                    "title_hi": "योजना उपलब्ध नहीं",
                    "category": "General",
                    "state": "national",
                    "benefit": "This scheme is no longer available.",
                    "benefit_hi": "यह योजना अब उपलब्ध नहीं है।",
                    "department": "",
                    "department_hi": "",
                    "max_age": 0,
                    "gender": "All",
                    "income": "",
                    "education": "",
                    "employment": "",
                    "scheme_type": "",
                    "minority": "No",
                    "disability": "No",
                    "marital_status": "Any",
                    "children": "Any",
                    "family_income": "LIG",
                    "urban_rural": "Any",
                    "farmer_type": "Any",
                    "occupation": "Any",
                    "description": "This scheme is no longer available.",
                    "description_hi": "यह योजना अब उपलब्ध नहीं है।",
                    "documents": [],
                    "official_link": None,
                    "apply_link": None,
                    "is_bookmarked": True,
                    "start_date": None,
                    "last_date_to_apply": None,
                    "status": "closed",
                    "scheme_level": "central",
                    "last_updated_at": None,
                    "source": "",
                },
                "created_at": str(b.get("created_at", "")),
            })
    return result


@router.get("/count")
def get_bookmark_count(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    result = (
        supabase.table("bookmarks")
        .select("id", count="exact")
        .eq("user_id", user_id)
        .execute()
    )
    return {"count": result.count or 0}


@router.post("")
def add_bookmark(data: BookmarkCreate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    scheme_id = int(data.scheme_id)

    scheme = _get_scheme_safe(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme nahi mili")

    existing = (
        supabase.table("bookmarks")
        .select("id, created_at")
        .eq("user_id", user_id)
        .eq("scheme_id", scheme_id)
        .execute()
    )
    if existing.data:
        return _safe_build_bookmark(existing.data[0], scheme)

    try:
        bm_result = (
            supabase.table("bookmarks")
            .insert({"user_id": user_id, "scheme_id": scheme_id})
            .execute()
        )
        return _safe_build_bookmark(bm_result.data[0], scheme)
    except Exception as e:
        print(f"[ADD BOOKMARK ERROR] {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail="Bookmark save nahi ho paya")


@router.delete("/{scheme_id}")
def remove_bookmark(scheme_id: int, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    scheme_id = int(scheme_id)

    existing = (
        supabase.table("bookmarks")
        .select("id")
        .eq("user_id", user_id)
        .eq("scheme_id", scheme_id)
        .execute()
    )
    if not existing.data:
        return {"message": "Bookmark pehle se nahi tha", "removed": True}

    supabase.table("bookmarks").delete().eq("user_id", user_id).eq("scheme_id", scheme_id).execute()
    return {"message": "Bookmark hataya gaya", "removed": True}


@router.delete("")
def clear_all_bookmarks(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    supabase.table("bookmarks").delete().eq("user_id", user_id).execute()
    return {"message": "Sab bookmarks hataye gaye", "removed_all": True}
