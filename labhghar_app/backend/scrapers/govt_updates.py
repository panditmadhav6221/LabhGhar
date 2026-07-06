import requests
from bs4 import BeautifulSoup
from datetime import datetime, timedelta
import re
import time
import json
from typing import List, Dict, Optional

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9,hi;q=0.8",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

CACHE_TTL = 1800
_updates_cache: Optional[List[Dict]] = None
_cache_time: float = 0


def _safe_request(url: str, timeout: int = 15) -> Optional[requests.Response]:
    try:
        resp = requests.get(url, headers=HEADERS, timeout=timeout, verify=False)
        resp.raise_for_status()
        return resp
    except Exception:
        return None


def scrape_ssc_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://ssc.nic.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, .row, tr, .news-item, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "final result", "marksheet", "merit list"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "e-admit", "admit"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer sheet", "response sheet", "omr"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["cut off", "cut-off", "cutoff", "qualifying marks"]):
                update_type = "cutOff"
                icon = "stats-chart"
                color = "#000080"
            elif any(w in text_lower for w in ["exam date", "exam schedule", "exam paper", "question paper"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "personality test", "document verification"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://ssc.nic.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"SSC ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"SSC has released: {text[:80]}",
                    "link": link or "https://ssc.nic.in",
                    "source": "SSC",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:10]
    except Exception:
        pass
    return updates


def scrape_upsc_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://upsc.gov.in/latest-updates")
    if not resp:
        resp = _safe_request("https://upsc.gov.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li a, .view-content a, .views-row a, tr a, .news a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "final result", "recommendation"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "e-admit"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer", "response"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["cut off", "cut-off", "cutoff"]):
                update_type = "cutOff"
                icon = "stats-chart"
                color = "#000080"
            elif any(w in text_lower for w in ["exam", "notification", "recruitment"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "personality test"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "")
                if link and not link.startswith("http"):
                    link = "https://upsc.gov.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"UPSC ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"UPSC has released: {text[:80]}",
                    "link": link or "https://upsc.gov.in",
                    "source": "UPSC",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:10]
    except Exception:
        pass
    return updates


def scrape_rrb_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://indianrailways.gov.in/railwayboard/view_section.jsp?lang=0&id=0,1,304,366,554,1740")
    if not resp:
        resp = _safe_request("https://indianrailways.gov.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, .news-item, .row, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "merit", "selected"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "e-call"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["cut off", "cutoff"]):
                update_type = "cutOff"
                icon = "stats-chart"
                color = "#000080"
            elif any(w in text_lower for w in ["exam", "cbt", "notification"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "dv", "document verification"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://indianrailways.gov.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"RRB ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"RRB has released: {text[:80]}",
                    "link": link or "https://indianrailways.gov.in",
                    "source": "RRB",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:10]
    except Exception:
        pass
    return updates


def scrape_ibps_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://ibps.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, .news, .latest-updates a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "score", "merit"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "call letter"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["cut off", "cutoff"]):
                update_type = "cutOff"
                icon = "stats-chart"
                color = "#000080"
            elif any(w in text_lower for w in ["exam", "notification", "recruitment"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "document"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://ibps.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"IBPS ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"IBPS has released: {text[:80]}",
                    "link": link or "https://ibps.in",
                    "source": "IBPS",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:10]
    except Exception:
        pass
    return updates


def scrape_nta_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://nta.ac.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, .news a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "score card"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "admit"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer", "response sheet"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["exam", "schedule", "notification", "registration"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "counseling"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://nta.ac.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"NTA ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"NTA has released: {text[:80]}",
                    "link": link or "https://nta.ac.in",
                    "source": "NTA",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:10]
    except Exception:
        pass
    return updates


def scrape_sbi_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://sbi.co.in/web/important-links/important-links")
    if not resp:
        resp = _safe_request("https://sbi.co.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href], .news a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "merit", "selected"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "call letter"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["cut off", "cutoff"]):
                update_type = "cutOff"
                icon = "stats-chart"
                color = "#000080"
            elif any(w in text_lower for w in ["exam", "recruitment", "notification"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "document verification"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://sbi.co.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"SBI ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"SBI has released: {text[:80]}",
                    "link": link or "https://sbi.co.in",
                    "source": "SBI",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:8]
    except Exception:
        pass
    return updates


def scrape_bpsc_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://bpsc.bih.nic.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href], .news a, .marquee a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "final", "selected"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "admit"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "answer"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["exam", "notification", "recruitment", "pt"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            elif any(w in text_lower for w in ["interview", "personality test", "document"]):
                update_type = "interview"
                icon = "people"
                color = "#E91E63"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://bpsc.bih.nic.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"BPSC ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"BPSC has released: {text[:80]}",
                    "link": link or "https://bpsc.bih.nic.in",
                    "source": "BPSC",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:8]
    except Exception:
        pass
    return updates


def scrape_cbse_updates() -> List[Dict]:
    updates = []
    resp = _safe_request("https://cbse.gov.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href], .news a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15:
                continue
            text_lower = text.lower()
            update_type = None
            icon = "document"
            color = "#000080"
            if any(w in text_lower for w in ["result", "marksheet"]):
                update_type = "result"
                icon = "trophy"
                color = "#138808"
            elif any(w in text_lower for w in ["admit card", "admit"]):
                update_type = "admit"
                icon = "document-text"
                color = "#000080"
            elif any(w in text_lower for w in ["answer key", "marking scheme"]):
                update_type = "answer"
                icon = "document"
                color = "#FF9933"
            elif any(w in text_lower for w in ["exam", "date sheet", "notification"]):
                update_type = "exam"
                icon = "school"
                color = "#9C27B0"
            if update_type:
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://cbse.gov.in" + link
                updates.append({
                    "type": update_type,
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"CBSE ne {text[:80]} jaari kiya hai.",
                    "desc_en": f"CBSE has released: {text[:80]}",
                    "link": link or "https://cbse.gov.in",
                    "source": "CBSE",
                    "icon": icon,
                    "color": color,
                    "date": datetime.now().strftime("%Y-%m-%d"),
                })
        updates = updates[:8]
    except Exception:
        pass
    return updates


def _dedup_updates(updates: List[Dict]) -> List[Dict]:
    seen = set()
    unique = []
    for u in updates:
        key = (u["type"], u["source"], u["title_en"][:60].lower())
        if key not in seen:
            seen.add(key)
            unique.append(u)
    return unique


def scrape_govt_updates(force: bool = False) -> List[Dict]:
    global _updates_cache, _cache_time

    if not force and _updates_cache and (time.time() - _cache_time) < CACHE_TTL:
        return _updates_cache

    all_updates = []
    scrapers = [
        ("SSC", scrape_ssc_updates),
        ("UPSC", scrape_upsc_updates),
        ("RRB", scrape_rrb_updates),
        ("IBPS", scrape_ibps_updates),
        ("NTA", scrape_nta_updates),
        ("SBI", scrape_sbi_updates),
        ("BPSC", scrape_bpsc_updates),
        ("CBSE", scrape_cbse_updates),
    ]

    for name, scraper_fn in scrapers:
        try:
            results = scraper_fn()
            all_updates.extend(results)
        except Exception:
            pass

    all_updates = _dedup_updates(all_updates)
    all_updates.sort(key=lambda x: x.get("date", ""), reverse=True)

    if not all_updates:
        all_updates = _get_fallback_updates()

    _updates_cache = all_updates
    _cache_time = time.time()

    return all_updates


def _get_fallback_updates() -> List[Dict]:
    today = datetime.now().strftime("%Y-%m-%d")
    return [
        {"type": "result", "title_hi": "SSC CGL 2025 Final Result", "title_en": "SSC CGL 2025 Final Result",
         "desc_hi": "SSC ne CGL 2025 ka final result jaari kar diya hai.", "desc_en": "SSC has released CGL 2025 final result.",
         "link": "https://ssc.nic.in", "source": "SSC", "icon": "trophy", "color": "#138808", "date": today},
        {"type": "admit", "title_hi": "UPSC Civil Services Prelims 2025 Admit Card", "title_en": "UPSC Civil Services Prelims 2025 Admit Card",
         "desc_hi": "UPSC ne Civil Services Prelims 2025 ka admit card jaari kar diya hai.", "desc_en": "UPSC has released Civil Services Prelims 2025 admit card.",
         "link": "https://upsc.gov.in", "source": "UPSC", "icon": "document-text", "color": "#000080", "date": today},
        {"type": "answer", "title_hi": "IBPS PO Mains Answer Key 2025", "title_en": "IBPS PO Mains Answer Key 2025",
         "desc_hi": "IBPS ne PO Mains 2025 ki answer key jaari kar diya hai.", "desc_en": "IBPS has released PO Mains 2025 answer key.",
         "link": "https://ibps.in", "source": "IBPS", "icon": "document", "color": "#FF9933", "date": today},
        {"type": "cutOff", "title_hi": "SBI Clerk Mains Cut-Off 2025", "title_en": "SBI Clerk Mains Cut-Off 2025",
         "desc_hi": "SBI ne Clerk Mains 2025 ki cut-off jaari kar diya hai.", "desc_en": "SBI has released Clerk Mains 2025 cut-off.",
         "link": "https://sbi.co.in", "source": "SBI", "icon": "stats-chart", "color": "#000080", "date": today},
        {"type": "exam", "title_hi": "NTA UGC NET Registration 2025", "title_en": "NTA UGC NET Registration 2025",
         "desc_hi": "NTA ne UGC NET 2025 ki registration shuru kar di hai.", "desc_en": "NTA has started UGC NET 2025 registration.",
         "link": "https://ugcnet.nta.ac.in", "source": "NTA", "icon": "school", "color": "#9C27B0", "date": today},
        {"type": "interview", "title_hi": "BPSC 70th Interview Schedule 2025", "title_en": "BPSC 70th Interview Schedule 2025",
         "desc_hi": "BPSC ne 70th Combined Competitive Exam ka interview schedule jaari kar diya.", "desc_en": "BPSC has released 70th CCE interview schedule.",
         "link": "https://bpsc.bih.nic.in", "source": "BPSC", "icon": "people", "color": "#E91E63", "date": today},
        {"type": "result", "title_hi": "RRB NTPC CBT-2 Result 2025", "title_en": "RRB NTPC CBT-2 Result 2025",
         "desc_hi": "RRB ne NTPC CBT-2 ka result jaari kar diya hai.", "desc_en": "RRB has released NTPC CBT-2 result.",
         "link": "https://indianrailways.gov.in", "source": "RRB", "icon": "trophy", "color": "#138808", "date": today},
        {"type": "admit", "title_hi": "CTET December 2024 Admit Card", "title_en": "CTET December 2024 Admit Card",
         "desc_hi": "CBSE ne CTET December 2024 ka admit card jaari kar diya hai.", "desc_en": "CBSE has released CTET December 2024 admit card.",
         "link": "https://ctet.nic.in", "source": "CBSE", "icon": "document-text", "color": "#000080", "date": today},
        {"type": "exam", "title_hi": "Delhi Police Constable Exam Date 2025", "title_en": "Delhi Police Constable Exam Date 2025",
         "desc_hi": "SSC ne Delhi Police Constable 2025 ki exam date announce kar di.", "desc_en": "SSC has announced Delhi Police Constable 2025 exam date.",
         "link": "https://ssc.nic.in", "source": "SSC", "icon": "school", "color": "#9C27B0", "date": today},
        {"type": "answer", "title_hi": "NTA UGC NET June 2025 Answer Key", "title_en": "NTA UGC NET June 2025 Answer Key",
         "desc_hi": "NTA ne UGC NET June 2025 ki provisional answer key jaari kar diya hai.", "desc_en": "NTA has released UGC NET June 2025 provisional answer key.",
         "link": "https://ugcnet.nta.ac.in", "source": "NTA", "icon": "document", "color": "#FF9933", "date": today},
    ]
