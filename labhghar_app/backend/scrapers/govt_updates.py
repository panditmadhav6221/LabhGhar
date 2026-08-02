import logging
import time
from datetime import datetime
from typing import List, Dict, Optional

from bs4 import BeautifulSoup
from scrapers.utils import safe_request, run_parallel, dedup_updates, is_boilerplate
from scrapers.rss_parser import parse_pib_rss, parse_upsc_rss
from scrapers.calendar_events import SSC_CALENDAR_2026_27, SSC_CALENDAR_URL, _parse_date

logger = logging.getLogger("labhghar.scraper.updates")

CACHE_TTL = 1800
_updates_cache: Optional[List[Dict]] = None
_cache_time: float = 0


def _classify_update(text: str) -> Optional[tuple]:
    text_lower = text.lower()
    if any(w in text_lower for w in ["result", "final result", "marksheet", "merit list", "score card"]):
        return ("result", "trophy", "#138808")
    elif any(w in text_lower for w in ["admit card", "e-admit", "admit", "call letter"]):
        return ("admit", "document-text", "#000080")
    elif any(w in text_lower for w in ["answer key", "answer sheet", "response sheet", "omr", "marking scheme"]):
        return ("answer", "document", "#FF9933")
    elif any(w in text_lower for w in ["cut off", "cut-off", "cutoff", "qualifying marks"]):
        return ("cutOff", "stats-chart", "#000080")
    elif any(w in text_lower for w in ["exam date", "exam schedule", "exam paper", "question paper", "exam", "notification", "recruitment", "registration", "date sheet"]):
        return ("exam", "school", "#9C27B0")
    elif any(w in text_lower for w in ["interview", "personality test", "document verification", "counseling"]):
        return ("interview", "people", "#E91E63")
    return None


def _make_update(text: str, link: str, source: str, base_url: str) -> Dict:
    if link and not link.startswith("http"):
        link = base_url.rstrip("/") + "/" + link.lstrip("/")
    classified = _classify_update(text)
    if not classified:
        return None
    update_type, icon, color = classified
    return {
        "type": update_type,
        "title_hi": text[:120],
        "title_en": text[:120],
        "desc_hi": f"{source} ne {text[:80]} jaari kiya hai.",
        "desc_en": f"{source} has released: {text[:80]}",
        "link": link or base_url,
        "source": source,
        "icon": icon,
        "color": color,
        "date": datetime.now().strftime("%Y-%m-%d"),
    }


def scrape_ssc_updates() -> List[Dict]:
    updates = []
    for title, notif_date, exam_start, description in SSC_CALENDAR_2026_27:
        updates.append({
            "type": "exam",
            "title_hi": title[:120],
            "title_en": title[:120],
            "desc_hi": f"SSC ne {description[:80]} ki jaankari jaari ki hai.",
            "desc_en": f"SSC has released: {description[:80]}",
            "link": SSC_CALENDAR_URL,
            "source": "SSC",
            "icon": "school",
            "color": "#9C27B0",
            "date": exam_start or notif_date,
        })
    return updates[:10]


def scrape_upsc_updates() -> List[Dict]:
    updates = []
    resp = safe_request("https://www.upsc.gov.in/whats-new")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select(".view-content a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15 or is_boilerplate(text):
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://www.upsc.gov.in" + (link if link.startswith("/") else "/" + link)
            update = _make_update(text, link, "UPSC", "https://www.upsc.gov.in")
            if update:
                updates.append(update)
        return updates[:10]
    except Exception as e:
        logger.error(f"[UPSC] Parse error: {e}")
        return updates


def scrape_rrb_updates() -> List[Dict]:
    updates = []
    resp = safe_request("https://rrbbbs.gov.in/notice.php/scheduledprograms.php")
    if not resp:
        resp = safe_request("https://rrbbbs.gov.in/")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for row in soup.select("table tr"):
            cells = row.find_all("td")
            if len(cells) < 3:
                continue
            date_text = cells[0].get_text(strip=True)
            text = cells[1].get_text(" ", strip=True)
            if not date_text or not text or len(text) < 10 or is_boilerplate(text):
                continue
            link = ""
            for a in cells[2].find_all("a"):
                link = a.get("href", "")
                break
            if link and link.startswith("javascript"):
                link = ""
            if link and not link.startswith("http"):
                link = "https://rrbbbs.gov.in/" + link.lstrip("/")
            update = _make_update(f"{text} {date_text}", link, "RRB", "https://rrbbbs.gov.in")
            if not update:
                update = {
                    "type": "exam",
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"RRB ne {text[:80]} ki jaankari jaari ki hai.",
                    "desc_en": f"RRB has released: {text[:80]}",
                    "link": link or "https://rrbbbs.gov.in",
                    "source": "RRB",
                    "icon": "school",
                    "color": "#9C27B0",
                    "date": _parse_date(date_text) or datetime.now().strftime("%Y-%m-%d"),
                }
            updates.append(update)
        return updates[:10]
    except Exception as e:
        logger.error(f"[RRB] Parse error: {e}")
        return updates


def scrape_ibps_updates() -> List[Dict]:
    updates = []
    resp = safe_request("https://www.ibps.in/")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for card in soup.select(".custom-card"):
            a = card.select_one("a")
            text = card.get_text(" ", strip=True)
            if not text or len(text) < 10 or is_boilerplate(text):
                continue
            link = a.get("href", "") if a else ""
            if link and not link.startswith("http"):
                link = "https://www.ibps.in" + link
            update = _make_update(text, link, "IBPS", "https://www.ibps.in")
            if update:
                updates.append(update)
        return updates[:10]
    except Exception as e:
        logger.error(f"[IBPS] Parse error: {e}")
        return updates


def scrape_nta_updates() -> List[Dict]:
    updates = []
    resp = safe_request("https://www.nta.ac.in/NoticeBoardArchive")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for row in soup.select("table tr")[1:]:
            cells = row.find_all("td")
            if len(cells) < 3:
                continue
            text = cells[1].get_text(" ", strip=True)
            if not text or len(text) < 10 or is_boilerplate(text):
                continue
            link = ""
            for a in cells[2].find_all("a"):
                link = a.get("href", "")
                break
            if link and link.startswith("javascript"):
                link = ""
            if link and not link.startswith("http"):
                link = "https://www.nta.ac.in/" + link.lstrip("/")
            update = _make_update(text, link, "NTA", "https://www.nta.ac.in")
            if not update:
                update = {
                    "type": "exam",
                    "title_hi": text[:120],
                    "title_en": text[:120],
                    "desc_hi": f"NTA ne {text[:80]} ki jaankari jaari ki hai.",
                    "desc_en": f"NTA has released: {text[:80]}",
                    "link": link or "https://www.nta.ac.in",
                    "source": "NTA",
                    "icon": "school",
                    "color": "#9C27B0",
                    "date": datetime.now().strftime("%Y-%m-%d"),
                }
            updates.append(update)
        return updates[:10]
    except Exception as e:
        logger.error(f"[NTA] Parse error: {e}")
        return updates


def scrape_sbi_updates() -> List[Dict]:
    updates = []
    resp = safe_request("https://sbi.co.in")
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href], .news a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15 or is_boilerplate(text):
                continue
            link = item.get("href", "") if item.name == "a" else ""
            update = _make_update(text, link, "SBI", "https://sbi.co.in")
            if update:
                updates.append(update)
        return updates[:8]
    except Exception as e:
        logger.error(f"[SBI] Parse error: {e}")
        return updates


def scrape_bpsc_updates() -> List[Dict]:
    updates = []
    resp = safe_request("https://bpsc.bih.nic.in", timeout=10, retries=2)
    if not resp:
        return updates
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href], .news a, .marquee a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 15 or is_boilerplate(text):
                continue
            link = item.get("href", "") if item.name == "a" else ""
            update = _make_update(text, link, "BPSC", "https://bpsc.bih.nic.in")
            if update:
                updates.append(update)
        return updates[:8]
    except Exception as e:
        logger.error(f"[BPSC] Parse error: {e}")
        return updates


def scrape_cbse_updates() -> List[Dict]:
    # CBSE website is currently unreliable (returns errors/garbled pages).
    # Return empty list instead of junk; CBSE news is covered by PIB/UPSC RSS.
    return []


def scrape_pib_rss_updates() -> List[Dict]:
    updates = []
    try:
        items = parse_pib_rss(category="6", lang="1", region="3", max_items=15)
        for item in items:
            text = item.get("title", "")
            if not text or len(text) < 10:
                continue
            classified = _classify_update(text)
            if not classified:
                classified = ("exam", "school", "#9C27B0")
            update_type, icon, color = classified
            updates.append({
                "type": update_type,
                "title_hi": text[:120],
                "title_en": text[:120],
                "desc_hi": f"PIB ne {text[:80]} jaari kiya hai.",
                "desc_en": f"PIB has released: {text[:80]}",
                "link": item.get("link", "https://pib.gov.in"),
                "source": "PIB",
                "icon": icon,
                "color": color,
                "date": item.get("pub_date", datetime.now().strftime("%Y-%m-%d")),
            })
        logger.info(f"[PIB RSS] Got {len(updates)} updates")
    except Exception as e:
        logger.error(f"[PIB RSS] Error: {e}")
    return updates[:15]


def scrape_upsc_rss_updates() -> List[Dict]:
    updates = []
    try:
        items = parse_upsc_rss(max_items=15)
        for item in items:
            text = item.get("title", "")
            if not text or len(text) < 10:
                continue
            classified = _classify_update(text)
            if not classified:
                classified = ("exam", "school", "#9C27B0")
            update_type, icon, color = classified
            updates.append({
                "type": update_type,
                "title_hi": text[:120],
                "title_en": text[:120],
                "desc_hi": f"UPSC ne {text[:80]} jaari kiya hai.",
                "desc_en": f"UPSC has released: {text[:80]}",
                "link": item.get("link", "https://upsc.gov.in"),
                "source": "UPSC",
                "icon": icon,
                "color": color,
                "date": item.get("pub_date", datetime.now().strftime("%Y-%m-%d")),
            })
        logger.info(f"[UPSC RSS] Got {len(updates)} updates")
    except Exception as e:
        logger.error(f"[UPSC RSS] Error: {e}")
    return updates[:15]


def scrape_govt_updates(force: bool = False) -> List[Dict]:
    global _updates_cache, _cache_time

    if not force and _updates_cache and (time.time() - _cache_time) < CACHE_TTL:
        return _updates_cache

    tasks = [
        ("PIB_RSS", scrape_pib_rss_updates),
        ("UPSC", scrape_upsc_updates),
        ("SSC", scrape_ssc_updates),
        ("RRB", scrape_rrb_updates),
        ("IBPS", scrape_ibps_updates),
        ("NTA", scrape_nta_updates),
        ("SBI", scrape_sbi_updates),
        ("BPSC", scrape_bpsc_updates),
        ("CBSE", scrape_cbse_updates),
    ]

    results = run_parallel(tasks)
    all_updates = []
    for source, items in results.items():
        all_updates.extend(items)

    all_updates = dedup_updates(all_updates)
    all_updates.sort(key=lambda x: x.get("date", ""), reverse=True)

    if not all_updates:
        all_updates = _get_fallback_updates()
        logger.warning("All scrapers failed, using fallback data")
    else:
        logger.info(f"Total scraped: {len(all_updates)} updates from {len(results)} sources")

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
