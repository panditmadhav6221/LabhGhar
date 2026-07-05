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

    if not bm_result.data:
        return []

    scheme_ids = [b["scheme_id"] for b in bm_result.data]
    s_result = supabase.table("schemes").select("*").in_("id", scheme_ids).execute()
    schemes_map = {s["id"]: s for s in s_result.data}

    result = []
    for b in bm_result.data:
        s = schemes_map.get(b["scheme_id"])
        if s:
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
