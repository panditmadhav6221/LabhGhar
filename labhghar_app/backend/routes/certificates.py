from fastapi import APIRouter, Depends, Query, HTTPException
from database import supabase
from auth.dependencies import get_current_user, optional_user
from schemas import CertificateResponse, CertificateBookmarkCreate
from scrapers.utils import safe_filter_value
from typing import Optional, List
import traceback

router = APIRouter(prefix="/api/certificates", tags=["Certificates"])


def _cert_from_row(c: dict, is_bookmarked: bool = False) -> dict:
    """Build certificate response dict from database row."""
    return {
        "id": c["id"],
        "name": c.get("name", ""),
        "name_hi": c.get("name_hi", ""),
        "category": c.get("category", ""),
        "description": c.get("description", ""),
        "description_hi": c.get("description_hi", ""),
        "short_description": c.get("short_description", ""),
        "short_description_hi": c.get("short_description_hi", ""),
        "issuing_authority": c.get("issuing_authority", ""),
        "issuing_authority_hi": c.get("issuing_authority_hi", ""),
        "purpose": c.get("purpose", ""),
        "purpose_hi": c.get("purpose_hi", ""),
        "benefits": c.get("benefits", []) or [],
        "benefits_hi": c.get("benefits_hi", []) or [],
        "eligibility": c.get("eligibility", ""),
        "eligibility_hi": c.get("eligibility_hi", ""),
        "required_documents": c.get("required_documents", []) or [],
        "required_documents_hi": c.get("required_documents_hi", []) or [],
        "how_to_apply": c.get("how_to_apply", []) or [],
        "application_fee": c.get("application_fee", "Free"),
        "application_fee_amount": c.get("application_fee_amount"),
        "processing_time": c.get("processing_time", ""),
        "processing_time_hi": c.get("processing_time_hi", ""),
        "validity": c.get("validity", "Never expires"),
        "validity_hi": c.get("validity_hi", "कभी समाप्त नहीं होता"),
        "official_website": c.get("official_website", ""),
        "faqs": c.get("faqs", []) or [],
        "contact_department": c.get("contact_department", ""),
        "contact_department_hi": c.get("contact_department_hi", ""),
        "contact_helpline": c.get("contact_helpline", ""),
        "contact_email": c.get("contact_email", ""),
        "contact_address": c.get("contact_address", ""),
        "contact_address_hi": c.get("contact_address_hi", ""),
        "related_schemes": c.get("related_schemes", []) or [],
        "status": c.get("status", "active"),
        "is_bookmarked": is_bookmarked,
        "created_at": str(c.get("created_at", "")),
    }


@router.get("", response_model=List[CertificateResponse])
def list_certificates(
    category: Optional[str] = Query(None, description="Filter by category: educational, skill, professional, employment"),
    search: Optional[str] = Query(None, description="Search by name"),
    user_id: Optional[str] = Query(None),
):
    """List all certificates with optional category filter and search."""
    try:
        query = supabase.table("certificates").select("*").eq("status", "active")

        if category:
            query = query.eq("category", category)

        safe_search = safe_filter_value(search)
        if safe_search:
            query = query.or_(f"name.ilike.%{safe_search}%,name_hi.ilike.%{safe_search}%")

        result = query.order("name").execute()
        certs = result.data or []

        # Check bookmarks if user_id provided
        bookmarked_ids = set()
        if user_id:
            bm = supabase.table("certificate_bookmarks").select("certificate_id").eq("user_id", user_id).execute()
            bookmarked_ids = {b["certificate_id"] for b in (bm.data or [])}

        return [_cert_from_row(c, c["id"] in bookmarked_ids) for c in certs]
    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/categories")
def get_categories():
    """Get available certificate categories with counts."""
    try:
        result = supabase.table("certificates").select("category").eq("status", "active").execute()
        certs = result.data or []
        counts = {}
        for c in certs:
            cat = c["category"]
            counts[cat] = counts.get(cat, 0) + 1
        return counts
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{certificate_id}", response_model=CertificateResponse)
def get_certificate(certificate_id: str, user_id: Optional[str] = Query(None)):
    """Get a single certificate by ID."""
    try:
        result = supabase.table("certificates").select("*").eq("id", certificate_id).execute()
        if not result.data:
            raise HTTPException(status_code=404, detail="Certificate not found")

        cert = result.data[0]
        is_bookmarked = False
        if user_id:
            bm = supabase.table("certificate_bookmarks").select("id").eq("user_id", user_id).eq("certificate_id", certificate_id).execute()
            is_bookmarked = len(bm.data or []) > 0

        return _cert_from_row(cert, is_bookmarked)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/bookmarks")
def toggle_bookmark(
    payload: CertificateBookmarkCreate,
    current_user: dict = Depends(get_current_user),
):
    """Toggle bookmark for a certificate."""
    try:
        user_id = current_user["id"]

        existing = supabase.table("certificate_bookmarks").select("id").eq("user_id", user_id).eq("certificate_id", payload.certificate_id).execute()

        if existing.data:
            supabase.table("certificate_bookmarks").delete().eq("id", existing.data[0]["id"]).execute()
            return {"bookmarked": False, "message": "Bookmark removed"}
        else:
            supabase.table("certificate_bookmarks").insert({
                "user_id": user_id,
                "certificate_id": payload.certificate_id,
            }).execute()
            return {"bookmarked": True, "message": "Bookmark added"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/user/bookmarks")
def get_bookmarks(current_user: dict = Depends(get_current_user)):
    """Get all bookmarked certificates for the current user."""
    try:
        user_id = current_user["id"]
        bm = supabase.table("certificate_bookmarks").select("certificate_id, created_at").eq("user_id", user_id).execute()
        bookmarks = bm.data or []

        if not bookmarks:
            return []

        cert_ids = [b["certificate_id"] for b in bookmarks]
        result = supabase.table("certificates").select("*").in_("id", cert_ids).execute()
        certs = {c["id"]: c for c in (result.data or [])}

        return [_cert_from_row(certs[b["certificate_id"]], True) for b in bookmarks if b["certificate_id"] in certs]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search/{query}")
def search_certificates(query: str):
    """Search certificates by name."""
    try:
        safe_query = safe_filter_value(query)
        if not safe_query:
            return []
        result = supabase.table("certificates").select("*").eq("status", "active").or_(
            f"name.ilike.%{safe_query}%,name_hi.ilike.%{safe_query}%,description.ilike.%{safe_query}%"
        ).execute()
        certs = result.data or []
        return [_cert_from_row(c) for c in certs]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
