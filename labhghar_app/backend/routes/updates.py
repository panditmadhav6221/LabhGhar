from fastapi import APIRouter, Query, HTTPException
from typing import Optional
from database import supabase
from scrapers.govt_updates import scrape_govt_updates
from datetime import datetime
import time

router = APIRouter(prefix="/api/updates", tags=["govt-updates"])

_updates_cache = None
_cache_time = 0
CACHE_TTL = 1800


@router.get("")
def get_govt_updates(
    type: Optional[str] = Query(None, description="Filter by type: result, admit, answer, cutOff, exam, interview"),
    source: Optional[str] = Query(None, description="Filter by source: SSC, UPSC, RRB, IBPS, NTA, SBI, BPSC, CBSE"),
):
    global _updates_cache, _cache_time

    if not _updates_cache or (time.time() - _cache_time) > CACHE_TTL:
        try:
            scraped = scrape_govt_updates()
            if scraped:
                _updates_cache = scraped
                _cache_time = time.time()
        except Exception:
            pass

    updates = _updates_cache or _get_fallback_updates()

    if type:
        updates = [u for u in updates if u["type"] == type]
    if source:
        updates = [u for u in updates if u.get("source", "").upper() == source.upper()]

    return {
        "updates": updates,
        "total": len(updates),
        "last_updated": datetime.now().isoformat(),
        "source": "scraped" if _updates_cache else "fallback",
    }


@router.post("/refresh")
def refresh_updates():
    global _updates_cache, _cache_time

    try:
        scraped = scrape_govt_updates(force=True)
        _updates_cache = scraped
        _cache_time = time.time()

        try:
            _save_updates_to_db(scraped)
        except Exception:
            pass

        return {
            "message": "Updates refreshed successfully",
            "total": len(scraped),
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


def _save_updates_to_db(updates: list):
    try:
        for u in updates[:50]:
            supabase.table("govt_updates").upsert({
                "type": u["type"],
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
    except Exception:
        pass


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
        {"type": "exam", "title_hi": "Delhi Police Constable Exam Date 2025", "title_en": "Delhi Police Constable Exam Date 2025",
         "desc_hi": "SSC ne Delhi Police Constable 2025 ki exam date announce kar di.", "desc_en": "SSC has announced Delhi Police Constable 2025 exam date.",
         "link": "https://ssc.nic.in", "source": "SSC", "icon": "school", "color": "#9C27B0", "date": today},
        {"type": "answer", "title_hi": "NTA UGC NET June 2025 Answer Key", "title_en": "NTA UGC NET June 2025 Answer Key",
         "desc_hi": "NTA ne UGC NET June 2025 ki answer key jaari kar diya.", "desc_en": "NTA has released UGC NET June 2025 answer key.",
         "link": "https://ugcnet.nta.ac.in", "source": "NTA", "icon": "document", "color": "#FF9933", "date": today},
        {"type": "admit", "title_hi": "CTET December 2024 Admit Card", "title_en": "CTET December 2024 Admit Card",
         "desc_hi": "CBSE ne CTET December 2024 ka admit card jaari kar diya.", "desc_en": "CBSE has released CTET December 2024 admit card.",
         "link": "https://ctet.nic.in", "source": "CBSE", "icon": "document-text", "color": "#000080", "date": today},
    ]
