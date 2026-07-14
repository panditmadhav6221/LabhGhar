import logging
import re
import time
from datetime import datetime, date, timedelta
from typing import List, Dict, Optional

from bs4 import BeautifulSoup
from scrapers.utils import safe_request, run_parallel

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


def scrape_ssc_calendar() -> List[Dict]:
    events = []
    resp = safe_request("https://ssc.nic.in/SSCFileServer/Portal/ForApplicant/ExamCalendar.html")
    if not resp:
        resp = safe_request("https://ssc.nic.in")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li a, tr a, .news a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://ssc.nic.in" + link
            event_date = _parse_date(text)
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"SSC exam: {text[:100]}",
                "description_hi": f"SSC परीक्षा: {text[:100]}",
                "start_date": event_date or str(date.today() + timedelta(days=30)),
                "end_date": event_date,
                "event_type": "exam",
                "source": "SSC",
                "link": link or "https://ssc.nic.in",
                "category": "Exam",
                "status": "upcoming",
            })
        return events[:10]
    except Exception as e:
        logger.error(f"[SSC Calendar] Parse error: {e}")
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
        for item in soup.select("li a, tr a, .view-content a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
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
    resp = safe_request("https://www.ibps.in/notification-exam-schedule/")
    if not resp:
        resp = safe_request("https://ibps.in")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li a, .news a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://ibps.in" + link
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
                "link": link or "https://ibps.in",
                "category": "Exam",
                "status": "upcoming",
            })
        return events[:8]
    except Exception as e:
        logger.error(f"[IBPS Calendar] Parse error: {e}")
        return events


def scrape_rrb_calendar() -> List[Dict]:
    events = []
    resp = safe_request("https://indianrailways.gov.in/railwayboard/view_section.jsp?lang=0&id=0,1,304,366,554,1740")
    if not resp:
        resp = safe_request("https://indianrailways.gov.in")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li a, .news a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://indianrailways.gov.in" + link
            event_date = _parse_date(text)
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"RRB exam: {text[:100]}",
                "description_hi": f"RRB परीक्षा: {text[:100]}",
                "start_date": event_date or str(date.today() + timedelta(days=30)),
                "end_date": event_date,
                "event_type": "exam",
                "source": "RRB",
                "link": link or "https://indianrailways.gov.in",
                "category": "Exam",
                "status": "upcoming",
            })
        return events[:8]
    except Exception as e:
        logger.error(f"[RRB Calendar] Parse error: {e}")
        return events


def scrape_nta_calendar() -> List[Dict]:
    events = []
    resp = safe_request("https://www.nta.ac.in/ExamSchedule")
    if not resp:
        resp = safe_request("https://nta.ac.in")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li a, .news a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://nta.ac.in" + link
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
                "link": link or "https://nta.ac.in",
                "category": "Exam",
                "status": "upcoming",
            })
        return events[:8]
    except Exception as e:
        logger.error(f"[NTA Calendar] Parse error: {e}")
        return events


def scrape_board_results() -> List[Dict]:
    events = []
    resp = safe_request("https://results.gov.in/")
    if not resp:
        resp = safe_request("https://results.indiaresults.com/")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li a, .result-item a, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                base = "https://results.gov.in" if "results.gov.in" in (resp.url or "") else "https://results.indiaresults.com"
                link = base + link
            event_date = _parse_date(text)
            events.append({
                "title": text[:120],
                "title_hi": text[:120],
                "description": f"Board result: {text[:100]}",
                "description_hi": f"बोर्ड परिणाम: {text[:100]}",
                "start_date": event_date or str(date.today()),
                "end_date": event_date,
                "event_type": "result",
                "source": "Board",
                "link": link or "https://results.gov.in",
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
