import logging
import time
from datetime import datetime

from fastapi import APIRouter, HTTPException, Depends
from database import supabase
from scrapers.schemes import scrape_schemes
from auth.dependencies import require_admin

logger = logging.getLogger("labhghar.routes.scraper")

router = APIRouter(prefix="/api/scrape", tags=["scraper"])

_schemes_cache = None
_cache_time = 0
CACHE_TTL = 3600


def _log_scrape(source: str, status: str, items_count: int = 0, duration_ms: int = 0, error_message: str = None):
    try:
        supabase.table("scrape_logs").insert({
            "source": source,
            "status": status,
            "items_count": items_count,
            "duration_ms": duration_ms,
            "error_message": error_message,
        }).execute()
    except Exception as e:
        logger.warning(f"Failed to log scrape event: {e}")


@router.post("/schemes")
def scrape_new_schemes(_admin: dict = Depends(require_admin)):
    start = time.time()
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

        duration_ms = int((time.time() - start) * 1000)
        _log_scrape("schemes", "success", len(scraped), duration_ms)

        return {
            "message": "Schemes scraped successfully",
            "total_scraped": len(scraped),
            "added": added,
            "updated": updated,
            "duration_ms": duration_ms,
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        duration_ms = int((time.time() - start) * 1000)
        _log_scrape("schemes", "error", 0, duration_ms, str(e))
        raise HTTPException(status_code=500, detail=f"Scraping failed: {str(e)}")


@router.post("/deactivate-expired")
def deactivate_expired_schemes(_admin: dict = Depends(require_admin)):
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
    last_scrapes = {}
    try:
        for source in ["schemes", "govt_updates", "calendar_events"]:
            result = (
                supabase.table("scrape_logs")
                .select("created_at, status, items_count")
                .eq("source", source)
                .order("created_at", desc=True)
                .limit(1)
                .execute()
            )
            if result.data:
                entry = result.data[0]
                last_scrapes[source] = {
                    "last_run": entry.get("created_at"),
                    "status": entry.get("status"),
                    "items_count": entry.get("items_count"),
                }
            else:
                last_scrapes[source] = {"last_run": None, "status": "never_run", "items_count": 0}
    except Exception as e:
        logger.warning(f"Failed to fetch scrape status from DB: {e}")

    return {
        "status": "active",
        "last_scrapes": last_scrapes,
        "sources": {
            "schemes": ["india.gov.in", "pib.gov.in", "nrega.nic.in"],
            "updates": ["ssc.nic.in", "upsc.gov.in", "indianrailways.gov.in", "ibps.in", "nta.ac.in", "sbi.co.in", "bpsc.bih.nic.in", "cbse.gov.in"],
            "calendar": ["ssc.nic.in", "upsc.gov.in", "ibps.in", "indianrailways.gov.in", "nta.ac.in", "results.gov.in"],
        },
    }


@router.get("/health")
def get_scrape_health():
    health = {}
    try:
        for source in ["schemes", "govt_updates", "calendar_events"]:
            result = (
                supabase.table("scrape_logs")
                .select("created_at, status, items_count, duration_ms, error_message")
                .eq("source", source)
                .order("created_at", desc=True)
                .limit(5)
                .execute()
            )
            entries = result.data or []
            success_count = sum(1 for e in entries if e.get("status") == "success")
            last_error = next((e.get("error_message") for e in entries if e.get("status") == "error"), None)
            health[source] = {
                "recent_runs": len(entries),
                "success_rate": f"{success_count}/{len(entries)}" if entries else "0/0",
                "last_run": entries[0].get("created_at") if entries else None,
                "last_status": entries[0].get("status") if entries else "unknown",
                "last_items": entries[0].get("items_count") if entries else 0,
                "last_duration_ms": entries[0].get("duration_ms") if entries else 0,
                "last_error": last_error,
            }
    except Exception as e:
        logger.warning(f"Failed to fetch health data: {e}")

    return {
        "health": health,
        "timestamp": datetime.now().isoformat(),
    }
