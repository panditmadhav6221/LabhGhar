from fastapi import APIRouter, HTTPException
from database import supabase
from scrapers.schemes import scrape_schemes
from datetime import datetime
import time

router = APIRouter(prefix="/api/scrape", tags=["scraper"])

_schemes_cache = None
_cache_time = 0
CACHE_TTL = 3600


@router.post("/schemes")
def scrape_new_schemes():
    try:
        scraped = scrape_schemes(force=True)
        added = 0
        updated = 0

        for s in scraped:
            try:
                existing = supabase.table("schemes").select("id").eq("title", s["title"]).execute()
                if existing.data:
                    supabase.table("schemes").update({
                        "description": s.get("description", ""),
                        "description_hi": s.get("description_hi", ""),
                        "benefit": s.get("benefit", ""),
                        "benefit_hi": s.get("benefit_hi", ""),
                        "official_link": s.get("official_link", ""),
                        "apply_link": s.get("apply_link", ""),
                        "is_active": True,
                    }).eq("id", existing.data[0]["id"]).execute()
                    updated += 1
                else:
                    supabase.table("schemes").insert({
                        "title": s["title"],
                        "title_hi": s.get("title_hi", s["title"]),
                        "category": s.get("category", "General"),
                        "state": s.get("state", "national"),
                        "benefit": s.get("benefit", ""),
                        "benefit_hi": s.get("benefit_hi", ""),
                        "department": s.get("department", ""),
                        "department_hi": s.get("department_hi", ""),
                        "max_age": s.get("max_age", 65),
                        "gender": s.get("gender", "All"),
                        "income": s.get("income", ""),
                        "education": s.get("education", ""),
                        "employment": s.get("employment", ""),
                        "scheme_type": s.get("scheme_type", ""),
                        "minority": s.get("minority", "No"),
                        "disability": s.get("disability", "Any"),
                        "marital_status": s.get("marital_status", "Any"),
                        "children": s.get("children", "Any"),
                        "family_income": s.get("family_income", "Any"),
                        "urban_rural": s.get("urban_rural", "Any"),
                        "farmer_type": s.get("farmer_type", "Any"),
                        "occupation": s.get("occupation", "Any"),
                        "description": s.get("description", ""),
                        "description_hi": s.get("description_hi", ""),
                        "documents": s.get("documents", []),
                        "official_link": s.get("official_link", ""),
                        "apply_link": s.get("apply_link", ""),
                        "is_active": True,
                    }).execute()
                    added += 1
            except Exception:
                continue

        return {
            "message": "Schemes scraped successfully",
            "total_scraped": len(scraped),
            "added": added,
            "updated": updated,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Scraping failed: {str(e)}")


@router.post("/deactivate-expired")
def deactivate_expired_schemes():
    try:
        result = supabase.table("schemes").select("id, title, official_link").eq("is_active", True).execute()
        deactivated = 0

        for scheme in result.data:
            link = scheme.get("official_link", "")
            if not link:
                continue
            try:
                import requests
                resp = requests.head(link, timeout=5, allow_redirects=True, verify=False)
                if resp.status_code >= 400:
                    supabase.table("schemes").update({"is_active": False}).eq("id", scheme["id"]).execute()
                    deactivated += 1
            except Exception:
                continue

        return {
            "message": f"Deactivated {deactivated} expired schemes",
            "deactivated": deactivated,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Deactivation failed: {str(e)}")


@router.get("/status")
def get_scrape_status():
    return {
        "last_schemes_scrape": datetime.now().isoformat(),
        "last_updates_scrape": datetime.now().isoformat(),
        "status": "active",
        "sources": {
            "schemes": ["india.gov.in", "pib.gov.in", "nrega.nic.in"],
            "updates": ["ssc.nic.in", "upsc.gov.in", "indianrailways.gov.in", "ibps.in", "nta.ac.in", "sbi.co.in", "bpsc.bih.nic.in", "cbse.gov.in"],
        },
    }
