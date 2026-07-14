import logging
import time
from datetime import datetime
from typing import Optional

from fastapi import APIRouter, Query, HTTPException
from database import supabase
from scrapers.govt_updates import scrape_govt_updates

logger = logging.getLogger("labhghar.routes.updates")

router = APIRouter(prefix="/api/updates", tags=["govt-updates"])

DB_CACHE_TTL = 1800
_memory_cache = None
_memory_cache_time = 0


def _fetch_from_db() -> list:
    try:
        result = (
            supabase.table("govt_updates")
            .select("*")
            .order("date", desc=True)
            .limit(100)
            .execute()
        )
        if result.data:
            return [
                {
                    "type": u.get("type", ""),
                    "title_en": u.get("title", ""),
                    "title_hi": u.get("title_hi", ""),
                    "desc_en": u.get("description", ""),
                    "desc_hi": u.get("description_hi", ""),
                    "link": u.get("link", ""),
                    "source": u.get("source", ""),
                    "icon": u.get("icon", "document"),
                    "color": u.get("color", "#000080"),
                    "date": u.get("date", ""),
                }
                for u in result.data
            ]
    except Exception as e:
        logger.error(f"DB fetch failed for govt_updates: {e}")
    return []


def _persist_to_db(updates: list):
    try:
        for u in updates[:50]:
            supabase.table("govt_updates").upsert({
                "type": u.get("type", ""),
                "title": u.get("title_en", ""),
                "title_hi": u.get("title_hi", ""),
                "description": u.get("desc_en", ""),
                "description_hi": u.get("desc_hi", ""),
                "link": u.get("link", ""),
                "source": u.get("source", ""),
                "icon": u.get("icon", "document"),
                "color": u.get("color", "#000080"),
                "date": u.get("date", datetime.now().strftime("%Y-%m-%d")),
            }, on_conflict="title,source,type").execute()
        logger.info(f"Persisted {min(len(updates), 50)} updates to DB")
    except Exception as e:
        logger.error(f"DB persist failed for govt_updates: {e}")


@router.get("")
def get_govt_updates(
    type: Optional[str] = Query(None, description="Filter by type: result, admit, answer, cutOff, exam, interview"),
    source: Optional[str] = Query(None, description="Filter by source: SSC, UPSC, RRB, IBPS, NTA, SBI, BPSC, CBSE"),
):
    global _memory_cache, _memory_cache_time

    updates = None
    source_label = "unknown"

    if _memory_cache and (time.time() - _memory_cache_time) < DB_CACHE_TTL:
        updates = _memory_cache
        source_label = "memory_cache"
    else:
        db_data = _fetch_from_db()
        if db_data:
            updates = db_data
            source_label = "database"
            _memory_cache = db_data
            _memory_cache_time = time.time()
            logger.info(f"Loaded {len(db_data)} updates from DB")

    if not updates:
        try:
            logger.info("DB empty, triggering scraper...")
            scraped = scrape_govt_updates(force=True)
            if scraped:
                updates = scraped
                source_label = "scraped"
                _memory_cache = scraped
                _memory_cache_time = time.time()
                _persist_to_db(scraped)
        except Exception as e:
            logger.error(f"Scraper failed: {e}")

    if not updates:
        updates = _get_fallback_updates()
        source_label = "fallback"

    if type:
        updates = [u for u in updates if u.get("type") == type]
    if source:
        updates = [u for u in updates if u.get("source", "").upper() == source.upper()]

    return {
        "updates": updates,
        "total": len(updates),
        "last_updated": datetime.now().isoformat(),
        "source": source_label,
    }


@router.post("/refresh")
def refresh_updates():
    global _memory_cache, _memory_cache_time

    try:
        scraped = scrape_govt_updates(force=True)
        if scraped:
            _memory_cache = scraped
            _memory_cache_time = time.time()
            _persist_to_db(scraped)

        return {
            "message": "Updates refreshed successfully",
            "total": len(scraped) if scraped else 0,
            "source": "scraped" if scraped else "fallback",
            "timestamp": datetime.now().isoformat(),
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Refresh failed: {str(e)}")


@router.get("/sources")
def get_available_sources():
    return {
        "sources": [
            {"key": "SSC", "name": "Staff Selection Commission", "url": "https://ssc.nic.in"},
            {"key": "UPSC", "name": "Union Public Service Commission", "url": "https://upsc.gov.in"},
            {"key": "RRB", "name": "Railway Recruitment Board", "url": "https://indianrailways.gov.in"},
            {"key": "IBPS", "name": "Institute of Banking Personnel Selection", "url": "https://ibps.in"},
            {"key": "NTA", "name": "National Testing Agency", "url": "https://nta.ac.in"},
            {"key": "SBI", "name": "State Bank of India", "url": "https://sbi.co.in"},
            {"key": "BPSC", "name": "Bihar Public Service Commission", "url": "https://bpsc.bih.nic.in"},
            {"key": "CBSE", "name": "Central Board of Secondary Education", "url": "https://cbse.gov.in"},
        ]
    }


def _get_fallback_updates():
    today = datetime.now().strftime("%Y-%m-%d")
    return [
        {"type": "result", "title_hi": "SSC CGL 2025 Final Result", "title_en": "SSC CGL 2025 Final Result",
         "desc_hi": "SSC ne CGL 2025 ka final result jaari kar diya hai.", "desc_en": "SSC has released CGL 2025 final result.",
         "link": "https://ssc.nic.in", "source": "SSC", "icon": "trophy", "color": "#138808", "date": today},
        {"type": "admit", "title_hi": "UPSC Civil Services Prelims 2025 Admit Card", "title_en": "UPSC Civil Services Prelims 2025 Admit Card",
         "desc_hi": "UPSC ne Civil Services Prelims 2025 ka admit card jaari kar diya.", "desc_en": "UPSC has released Civil Services Prelims 2025 admit card.",
         "link": "https://upsc.gov.in", "source": "UPSC", "icon": "document-text", "color": "#000080", "date": today},
        {"type": "answer", "title_hi": "IBPS PO Mains Answer Key 2025", "title_en": "IBPS PO Mains Answer Key 2025",
         "desc_hi": "IBPS ne PO Mains 2025 ki answer key jaari kar diya.", "desc_en": "IBPS has released PO Mains 2025 answer key.",
         "link": "https://ibps.in", "source": "IBPS", "icon": "document", "color": "#FF9933", "date": today},
        {"type": "cutOff", "title_hi": "SBI Clerk Mains Cut-Off 2025", "title_en": "SBI Clerk Mains Cut-Off 2025",
         "desc_hi": "SBI ne Clerk Mains 2025 ki cut-off jaari kar diya.", "desc_en": "SBI has released Clerk Mains 2025 cut-off.",
         "link": "https://sbi.co.in", "source": "SBI", "icon": "stats-chart", "color": "#000080", "date": today},
        {"type": "exam", "title_hi": "NTA UGC NET Registration 2025", "title_en": "NTA UGC NET Registration 2025",
         "desc_hi": "NTA ne UGC NET 2025 ki registration shuru kar di hai.", "desc_en": "NTA has started UGC NET 2025 registration.",
         "link": "https://ugcnet.nta.ac.in", "source": "NTA", "icon": "school", "color": "#9C27B0", "date": today},
        {"type": "interview", "title_hi": "BPSC 70th Interview Schedule 2025", "title_en": "BPSC 70th Interview Schedule 2025",
         "desc_hi": "BPSC ne 70th CCE ka interview schedule jaari kar diya.", "desc_en": "BPSC has released 70th CCE interview schedule.",
         "link": "https://bpsc.bih.nic.in", "source": "BPSC", "icon": "people", "color": "#E91E63", "date": today},
        {"type": "result", "title_hi": "RRB NTPC CBT-2 Result 2025", "title_en": "RRB NTPC CBT-2 Result 2025",
         "desc_hi": "RRB ne NTPC CBT-2 ka result jaari kar diya.", "desc_en": "RRB has released NTPC CBT-2 result.",
         "link": "https://indianrailways.gov.in", "source": "RRB", "icon": "trophy", "color": "#138808", "date": today},
        {"type": "admit", "title_hi": "CTET December 2024 Admit Card", "title_en": "CTET December 2024 Admit Card",
         "desc_hi": "CBSE ne CTET December 2024 ka admit card jaari kar diya.", "desc_en": "CBSE has released CTET December 2024 admit card.",
         "link": "https://ctet.nic.in", "source": "CBSE", "icon": "document-text", "color": "#000080", "date": today},
        {"type": "exam", "title_hi": "Delhi Police Constable Exam Date 2025", "title_en": "Delhi Police Constable Exam Date 2025",
         "desc_hi": "SSC ne Delhi Police Constable 2025 ki exam date announce kar di.", "desc_en": "SSC has announced Delhi Police Constable 2025 exam date.",
         "link": "https://ssc.nic.in", "source": "SSC", "icon": "school", "color": "#9C27B0", "date": today},
        {"type": "answer", "title_hi": "NTA UGC NET June 2025 Answer Key", "title_en": "NTA UGC NET June 2025 Answer Key",
         "desc_hi": "NTA ne UGC NET June 2025 ki answer key jaari kar diya.", "desc_en": "NTA has released UGC NET June 2025 answer key.",
         "link": "https://ugcnet.nta.ac.in", "source": "NTA", "icon": "document", "color": "#FF9933", "date": today},
    ]
