from fastapi import APIRouter, HTTPException, Depends
from database import supabase
from schemas import BookmarkCreate, BookmarkResponse, SchemeResponse
from auth.dependencies import get_current_user

router = APIRouter(prefix="/api/bookmarks", tags=["bookmarks"])


@router.get("", response_model=list[BookmarkResponse])
def get_bookmarks(current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]

    bm_result = (
        supabase.table("bookmarks")
        .select("id, scheme_id, created_at")
        .eq("user_id", user_id)
        .order("created_at", desc=True)
        .execute()
    )

    result = []
    for b in bm_result.data:
        s_result = supabase.table("schemes").select("*").eq("id", b["scheme_id"]).execute()
        if s_result.data:
            s = s_result.data[0]
            result.append(
                BookmarkResponse(
                    id=b["id"],
                    scheme=SchemeResponse(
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
                        description=s["description"],
                        description_hi=s.get("description_hi"),
                        documents=s.get("documents") or [],
                        official_link=s.get("official_link"),
                        apply_link=s.get("apply_link"),
                        is_bookmarked=True,
                    ),
                    created_at=b["created_at"],
                )
            )
    return result


@router.post("", response_model=BookmarkResponse)
def add_bookmark(data: BookmarkCreate, current_user: dict = Depends(get_current_user)):
    user_id = current_user["id"]

    existing = (
        supabase.table("bookmarks")
        .select("id")
        .eq("user_id", user_id)
        .eq("scheme_id", data.scheme_id)
        .execute()
    )
    if existing.data:
        raise HTTPException(status_code=400, detail="Pehle se bookmarked hai")

    s_result = supabase.table("schemes").select("*").eq("id", data.scheme_id).execute()
    if not s_result.data:
        raise HTTPException(status_code=404, detail="Scheme nahi mili")

    bm_result = (
        supabase.table("bookmarks")
        .insert({"user_id": user_id, "scheme_id": data.scheme_id})
        .execute()
    )

    bookmark = bm_result.data[0]
    s = s_result.data[0]

    return BookmarkResponse(
        id=bookmark["id"],
        scheme=SchemeResponse(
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
            description=s["description"],
            description_hi=s.get("description_hi"),
            documents=s.get("documents") or [],
            official_link=s.get("official_link"),
            apply_link=s.get("apply_link"),
            is_bookmarked=True,
        ),
        created_at=bookmark["created_at"],
    )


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
    return {"message": "Bookmark hataya gaya"}
