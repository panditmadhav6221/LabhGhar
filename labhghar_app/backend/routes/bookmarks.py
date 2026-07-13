from fastapi import APIRouter, HTTPException, Depends
from database import supabase
from schemas import BookmarkCreate, BookmarkResponse, SchemeResponse
from auth.dependencies import get_current_user
from routes.schemes import scheme_from_row

router = APIRouter(prefix="/api/bookmarks", tags=["bookmarks"])


def _build_bookmark_response(bookmark_row: dict, scheme_row: dict) -> BookmarkResponse:
    """Build a BookmarkResponse from database rows."""
    return BookmarkResponse(
        id=bookmark_row["id"],
        scheme=scheme_from_row(scheme_row, is_bookmarked=True),
        created_at=bookmark_row["created_at"],
    )


def _get_scheme_or_404(scheme_id: int) -> dict:
    """Fetch a scheme by ID or raise 404."""
    result = supabase.table("schemes").select("*").eq("id", scheme_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Scheme nahi mili")
    return result.data[0]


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
    s_result = supabase.table("schemes").select("*").in_("id", scheme_ids).execute()
    schemes_map = {s["id"]: s for s in s_result.data}

    result = []
    for b in bm_result.data:
        s = schemes_map.get(b["scheme_id"])
        if s:
            result.append(_build_bookmark_response(b, s))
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

    existing = (
        supabase.table("bookmarks")
        .select("id, created_at")
        .eq("user_id", user_id)
        .eq("scheme_id", data.scheme_id)
        .execute()
    )
    if existing.data:
        scheme = _get_scheme_or_404(data.scheme_id)
        return _build_bookmark_response(existing.data[0], scheme)

    scheme = _get_scheme_or_404(data.scheme_id)

    bm_result = (
        supabase.table("bookmarks")
        .insert({"user_id": user_id, "scheme_id": data.scheme_id})
        .execute()
    )

    return _build_bookmark_response(bm_result.data[0], scheme)


@router.delete("/{scheme_id}")
def remove_bookmark(scheme_id: int, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]

    existing = (
        supabase.table("bookmarks")
        .select("id")
        .eq("user_id", user_id)
        .eq("scheme_id", scheme_id)
        .execute()
    )
    if not existing.data:
        raise HTTPException(status_code=404, detail="Bookmark nahi mila")

    supabase.table("bookmarks").delete().eq("user_id", user_id).eq("scheme_id", scheme_id).execute()
    return {"message": "Bookmark hataya gaya", "removed": True}


@router.delete("")
def clear_all_bookmarks(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]
    supabase.table("bookmarks").delete().eq("user_id", user_id).execute()
    return {"message": "Sab bookmarks hataye gaye", "removed_all": True}
