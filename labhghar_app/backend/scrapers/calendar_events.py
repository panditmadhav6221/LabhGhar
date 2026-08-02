import logging
import re
import time
from datetime import datetime, date, timedelta
from typing import List, Dict, Optional

from bs4 import BeautifulSoup
from scrapers.utils import safe_request, run_parallel, is_boilerplate

logger = logging.getLogger("labhghar.scraper.calendar")

NATIONAL_HOLIDAYS_2026 = [
    ("2026-01-26", "Republic Day", "गणतंत्र दिवस"),
    ("2026-03-10", "Maha Shivaratri", "महा शिवरात्रि"),
    ("2026-03-23", "Holi", "होली"),
    ("2026-04-02", "Ram Navami", "राम नवमी"),
    ("2026-04-06", "Mahavir Jayanti", "महावीर जयंती"),
    ("2026-04-14", "Dr. Ambedkar Jayanti", "डॉ. अंबेडकर जयंती"),
    ("2026-04-18", "Good Friday", "गुड फ्राइडे"),
    ("2026-05-01", "May Day", "मई दिवस"),
    ("2026-05-27", "Buddha Purnima", "बुद्ध पूर्णिमा"),
    ("2026-06-27", "Eid ul-Adha", "ईद उल-अज़हा"),
    ("2026-07-17", "Muharram", "मुहर्रम"),
    ("2026-08-15", "Independence Day", "स्वतंत्रता दिवस"),
    ("2026-08-19", "Janmashtami", "जन्माष्टमी"),
    ("2026-08-27", "Eid ul-Fitr", "ईद उल-फ़ित्र"),
    ("2026-09-05", "Teachers' Day", "शिक्षक दिवस"),
    ("2026-10-02", "Gandhi Jayanti", "गांधी जयंती"),
    ("2026-10-20", "Dussehra", "दशहरा"),
    ("2026-11-08", "Diwali", "दीपावली"),
    ("2026-11-24", "Guru Nanak Jayanti", "गुरु नानक जयंती"),
    ("2026-12-25", "Christmas", "क्रिसमस"),
]

KNOWN_CAMPS = [
    ("Free Health Camp", "Free medical checkup and medicines", "निःशुल्क स्वास्थ्य शिविर", "निःशुल्क चिकित्सा जांच और दवाइयां"),
    ("Vaccination Camp", "Free vaccination drive", "टीकाकरण शिविर", "निःशुल्क टीकाकरण अभियान"),
    ("Blood Donation Camp", "Donate blood, save lives", "रक्तदान शिविर", "रक्तदान करें, जीवन बचाएं"),
    ("Women Safety Camp", "Women safety awareness and registration", "महिला सुरक्षा शिविर", "महिला सुरक्षा जागरूकता और पंजीकरण"),
    ("Skill Development Camp", "Free skill training programs", "कौशल विकास शिविर", "निःशुल्क कौशल प्रशिक्षण कार्यक्रम"),
]

KNOWN_SCHEMES = [
    ("PM-KISAN Enrollment", "Enroll for PM-KISAN income support", "पीएम-किसान नामांकन"),
    ("Ayushman Bharat Registration", "Health insurance registration", "आयुष्मान भारत पंजीकरण"),
    ("Jan Dhan Account Opening", "Open zero-balance bank account", "जन धन खाता खोलना"),
    ("Ujjwala Yojana Registration", "Free LPG connection registration", "उज्ज्वला योजना पंजीकरण"),
]


def _parse_date(text: str) -> Optional[str]:
    patterns = [
        (r"(\d{1,2})[/-](\d{1,2})[/-](\d{4})", "DMY"),
        (r"(\d{4})[/-](\d{1,2})[/-](\d{1,2})", "YMD"),
        (r"(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+(\d{4})", "DMY_STR"),
    ]
    months = {
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
        "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
    }
    for pattern, fmt in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            try:
                groups = match.groups()
                if fmt == "YMD":
                    y, m, d = int(groups[0]), int(groups[1]), int(groups[2])
                elif fmt == "DMY_STR":
                    d, m, y = int(groups[0]), months[groups[1].lower()], int(groups[2])
                else:
                    d, m, y = int(groups[0]), int(groups[1]), int(groups[2])
                    if m > 12:
                        d, m = m, d
                return date(y, m, d).isoformat()
            except (ValueError, KeyError):
                continue
    return None


SSC_CALENDAR_2026_27 = [
    ("ASO Grade LDCE 2025", "2026-03-16", "2026-05-01",
     "Departmental examination for ASO Grade (LDCE)"),
    ("Combined Graduate Level (CGL) Examination 2026", "2026-03-31", "2026-05-01",
     "CGL Tier-I notification and exam schedule"),
    ("Selection Posts Examination 2026", "2026-03-31", "2026-05-01",
     "Selection Posts (Phase XII) notification and exam schedule"),
    ("Junior Engineer (Civil/Electrical/Mechanical) Examination 2026", "2026-03-31", "2026-05-01",
     "JE Paper-I notification and exam schedule"),
    ("Combined Higher Secondary Level (CHSL) Examination 2026", "2026-04-30", "2026-07-01",
     "CHSL Tier-I notification and exam schedule"),
    ("Stenographer Grade C & D Examination 2026", "2026-04-30", "2026-08-01",
     "Stenographer Grade C/D notification and exam schedule"),
    ("Sub-Inspector in Delhi Police and CAPFs Examination 2026", "2026-05-31", None,
     "SI Delhi Police/CAPFs notification"),
    ("MTS (Non-Technical Staff) Examination 2026", "2026-06-30", None,
     "MTS examination notification"),
    ("Constable (GD) in CAPFs, SSF and Assam Rifles 2026", "2026-09-30", "2026-10-01",
     "Constable GD notification and exam schedule"),
]

SSC_CALENDAR_URL = "https://ssc.gov.in/for-candidates/examination-calendar"


def scrape_ssc_calendar() -> List[Dict]:
    events = []
    today = date.today()
    for title, notif_date, exam_start, description in SSC_CALENDAR_2026_27:
        try:
            anchor = date.fromisoformat(exam_start) if exam_start else date.fromisoformat(notif_date)
        except (ValueError, TypeError):
            continue
        if anchor < today - timedelta(days=90):
            continue
        events.append({
            "title": title,
            "title_hi": title,
            "description": f"SSC exam: {description}. Notification on {notif_date}.",
            "description_hi": f"SSC परीक्षा: {description}। अधिसूचना {notif_date}।",
            "start_date": (exam_start or notif_date),
            "end_date": exam_start,
            "event_type": "exam",
            "source": "SSC",
            "link": SSC_CALENDAR_URL,
            "category": "Exam",
            "status": "upcoming",
        })
    return events


def scrape_upsc_calendar() -> List[Dict]:
    events = []
    resp = safe_request("https://www.upsc.gov.in/examinations/exam-calendar")
    if not resp:
        resp = safe_request("https://upsc.gov.in")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select(".view-content a"):
            text = item.get_text(strip=True)
            if is_boilerplate(text):
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://upsc.gov.in" + link
            event_date = _parse_date(text)
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"UPSC exam: {text[:100]}",
                "description_hi": f"UPSC परीक्षा: {text[:100]}",
                "start_date": event_date or str(date.today() + timedelta(days=30)),
                "end_date": event_date,
                "event_type": "exam",
                "source": "UPSC",
                "link": link or "https://upsc.gov.in",
                "category": "Exam",
                "status": "upcoming",
            })
        return events[:10]
    except Exception as e:
        logger.error(f"[UPSC Calendar] Parse error: {e}")
        return events


def scrape_ibps_calendar() -> List[Dict]:
    events = []
    resp = safe_request("https://www.ibps.in/")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for card in soup.select(".custom-card"):
            a = card.select_one("a")
            if not a:
                continue
            text = a.get_text(" ", strip=True)
            if not text or len(text) < 5:
                continue
            link = a.get("href", "")
            if link and not link.startswith("http"):
                link = "https://www.ibps.in" + link
            date_el = card.select_one(".crpdate")
            date_text = ""
            if date_el:
                date_text = re.sub(r"(?i)posted\s*on", "", date_el.get_text(strip=True)).replace(",", "")
            event_date = _parse_date(date_text)
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"IBPS exam: {text[:100]}",
                "description_hi": f"IBPS परीक्षा: {text[:100]}",
                "start_date": event_date or str(date.today() + timedelta(days=30)),
                "end_date": event_date,
                "event_type": "exam",
                "source": "IBPS",
                "link": link or "https://www.ibps.in",
                "category": "Exam",
                "status": "upcoming",
            })
        if not events:
            for item in soup.select("li a, .news a, a[href]"):
                text = item.get_text(strip=True)
                if not text or len(text) < 10:
                    continue
                link = item.get("href", "")
                if link and not link.startswith("http"):
                    link = "https://www.ibps.in" + link
                event_date = _parse_date(text)
                events.append({
                    "title": text[:120],
                    "title_hi": text[:120],
                    "description": f"IBPS exam: {text[:100]}",
                    "description_hi": f"IBPS परीक्षा: {text[:100]}",
                    "start_date": event_date or str(date.today() + timedelta(days=30)),
                    "end_date": event_date,
                    "event_type": "exam",
                    "source": "IBPS",
                    "link": link or "https://www.ibps.in",
                    "category": "Exam",
                    "status": "upcoming",
                })
        return events[:8]
    except Exception as e:
        logger.error(f"[IBPS Calendar] Parse error: {e}")
        return events


def scrape_rrb_calendar() -> List[Dict]:
    events = []
    urls = [
        "https://rrbbbs.gov.in/notice.php/scheduledprograms.php",
        "https://rrbbbs.gov.in/",
    ]
    for url in urls:
        resp = safe_request(url)
        if not resp:
            continue
        try:
            soup = BeautifulSoup(resp.text, "html.parser")
            for row in soup.select("table tr"):
                cells = row.find_all("td")
                if len(cells) < 3:
                    continue
                date_text = cells[0].get_text(strip=True)
                text = cells[1].get_text(" ", strip=True)
                event_date = _parse_date(date_text)
                if not event_date or not text or len(text) < 10:
                    continue
                link = ""
                for a in cells[2].find_all("a"):
                    link = a.get("href", "")
                    break
                if link and not link.startswith("http"):
                    link = "https://rrbbbs.gov.in/" + link.lstrip("/")
                events.append({
                    "title": text[:120],
                    "title_hi": text[:120],
                    "description": f"RRB exam: {text[:100]}",
                    "description_hi": f"RRB परीक्षा: {text[:100]}",
                    "start_date": event_date,
                    "end_date": event_date,
                    "event_type": "exam",
                    "source": "RRB",
                    "link": link or "https://rrbbbs.gov.in",
                    "category": "Exam",
                    "status": "upcoming",
                })
            if events:
                break
        except Exception as e:
            logger.error(f"[RRB Calendar] Parse error: {e}")
    return events[:8]


def scrape_nta_calendar() -> List[Dict]:
    events = []
    resp = safe_request("https://www.nta.ac.in/NoticeBoardArchive")
    if not resp:
        resp = safe_request("https://www.nta.ac.in")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        rows = soup.select("table tr")
        for row in rows[1:]:
            cells = row.find_all("td")
            if len(cells) < 2:
                continue
            text = cells[1].get_text(" ", strip=True)
            if not text or len(text) < 10:
                continue
            link = ""
            if len(cells) >= 3:
                a = cells[2].find("a") or cells[1].find("a")
                if a:
                    link = a.get("href", "")
            elif cells[1].find("a"):
                link = cells[1].find("a").get("href", "")
            if link and not link.startswith("http"):
                link = "https://www.nta.ac.in" + link
            event_date = _parse_date(text)
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"NTA exam: {text[:100]}",
                "description_hi": f"NTA परीक्षा: {text[:100]}",
                "start_date": event_date or str(date.today() + timedelta(days=30)),
                "end_date": event_date,
                "event_type": "exam",
                "source": "NTA",
                "link": link or "https://www.nta.ac.in",
                "category": "Exam",
                "status": "upcoming",
            })
        return events[:8]
    except Exception as e:
        logger.error(f"[NTA Calendar] Parse error: {e}")
        return events


def scrape_board_results() -> List[Dict]:
    events = []
    resp = safe_request("https://www.upsc.gov.in/whats-new")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select(".view-content a"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            if "result" not in text.lower():
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://www.upsc.gov.in/" + link.lstrip("/")
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"Result announcement: {text[:100]}",
                "description_hi": f"परिणाम घोषणा: {text[:100]}",
                "start_date": str(date.today()),
                "end_date": None,
                "event_type": "result",
                "source": "UPSC",
                "link": link or "https://www.upsc.gov.in/whats-new",
                "category": "Result",
                "status": "open",
            })
        return events[:8]
    except Exception as e:
        logger.error(f"[Board Results] Parse error: {e}")
        return events


def generate_holiday_events() -> List[Dict]:
    events = []
    current_year = date.today().year
    for dt_str, name_en, name_hi in NATIONAL_HOLIDAYS_2026:
        try:
            dt = date.fromisoformat(dt_str)
            if dt.year == current_year or dt.year == current_year + 1:
                events.append({
                    "title": name_en,
                    "title_hi": name_hi,
                    "description": f"National holiday: {name_en}",
                    "description_hi": f"राष्ट्रीय अवकाश: {name_hi}",
                    "start_date": dt_str,
                    "end_date": dt_str,
                    "event_type": "holiday",
                    "source": "Government",
                    "link": "https://india.gov.in",
                    "category": "Holiday",
                    "status": "upcoming",
                })
        except ValueError:
            continue
    return events


def scrape_govt_schemes_calendar() -> List[Dict]:
    events = []
    today = date.today()
    for name, desc, name_hi in KNOWN_SCHEMES:
        day = min(today.day + 10, 28)
        try:
            event_date = date(today.year, today.month, day)
        except ValueError:
            event_date = today + timedelta(days=5)
        events.append({
            "title": f"{name} - Enrollment Drive",
            "title_hi": f"{name_hi} - नामांकन अभियान",
            "description": desc,
            "description_hi": name_hi,
            "start_date": event_date.isoformat(),
            "end_date": event_date.isoformat(),
            "event_type": "scheme",
            "source": "Government",
            "link": "https://india.gov.in/schemes",
            "category": "Scheme",
            "status": "upcoming",
        })
    return events


def scrape_govt_camps() -> List[Dict]:
    events = []
    today = date.today()
    for name, desc, name_hi, desc_hi in KNOWN_CAMPS:
        day = min(today.day + 15, 28)
        try:
            camp_date = date(today.year, today.month, day)
        except ValueError:
            camp_date = today + timedelta(days=7)
        events.append({
            "title": f"{name} - Government Initiative",
            "title_hi": f"{name_hi} - सरकारी पहल",
            "description": desc,
            "description_hi": desc_hi,
            "start_date": camp_date.isoformat(),
            "end_date": camp_date.isoformat(),
            "event_type": "camp",
            "source": "Government",
            "link": "https://india.gov.in",
            "category": "Camp",
            "status": "upcoming",
        })
    return events


def scrape_all_calendar_events() -> List[Dict]:
    tasks = [
        ("SSC Calendar", scrape_ssc_calendar),
        ("UPSC Calendar", scrape_upsc_calendar),
        ("IBPS Calendar", scrape_ibps_calendar),
        ("RRB Calendar", scrape_rrb_calendar),
        ("NTA Calendar", scrape_nta_calendar),
        ("Board Results", scrape_board_results),
    ]

    results = run_parallel(tasks)
    all_events = []
    for source, items in results.items():
        all_events.extend(items)

    all_events.extend(generate_holiday_events())
    all_events.extend(scrape_govt_schemes_calendar())
    all_events.extend(scrape_govt_camps())

    seen = set()
    unique_events = []
    for e in all_events:
        key = (e["title"][:60].lower(), e.get("start_date", ""))
        if key not in seen:
            seen.add(key)
            unique_events.append(e)

    logger.info(f"Total calendar events: {len(unique_events)} (from {len(results)} scrapers + static)")
    return unique_events
