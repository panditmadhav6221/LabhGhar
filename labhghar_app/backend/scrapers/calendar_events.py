import requests
from bs4 import BeautifulSoup
import re
import time
import json
from typing import List, Dict, Optional
from datetime import datetime, date, timedelta

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9,hi;q=0.8",
}

NATIONAL_HOLIDAYS_2026 = [
    {"date": "2026-01-26", "title": "Republic Day", "title_hi": "गणतंत्र दिवस", "category": "Holiday"},
    {"date": "2026-03-10", "title": "Holi", "title_hi": "होली", "category": "Holiday"},
    {"date": "2026-03-30", "title": "Ugadi / Gudi Padwa", "title_hi": "उगाडी / गुड़ी पड़वा", "category": "Holiday"},
    {"date": "2026-04-02", "title": "Ram Navami", "title_hi": "राम नवमी", "category": "Holiday"},
    {"date": "2026-04-14", "title": "Dr. Ambedkar Jayanti", "title_hi": "डॉ. अंबेडकर जयंती", "category": "Holiday"},
    {"date": "2026-04-15", "title": "Vaisakhi / Bengali New Year", "title_hi": "वैसाखी", "category": "Holiday"},
    {"date": "2026-05-01", "title": "May Day / Maharashtra Day", "title_hi": "मई दिवस", "category": "Holiday"},
    {"date": "2026-06-27", "title": "Eid ul-Adha (Bakrid)", "title_hi": "ईद उल-अज़हा", "category": "Holiday"},
    {"date": "2026-08-15", "title": "Independence Day", "title_hi": "स्वतंत्रता दिवस", "category": "Holiday"},
    {"date": "2026-08-19", "title": "Janmashtami", "title_hi": "जन्माष्टमी", "category": "Holiday"},
    {"date": "2026-09-05", "title": "Teachers Day", "title_hi": "शिक्षक दिवस", "category": "Holiday"},
    {"date": "2026-10-02", "title": "Gandhi Jayanti", "title_hi": "गांधी जयंती", "category": "Holiday"},
    {"date": "2026-10-20", "title": "Dussehra", "title_hi": "दशहरा", "category": "Holiday"},
    {"date": "2026-11-01", "title": "Diwali", "title_hi": "दीपावली", "category": "Holiday"},
    {"date": "2026-11-05", "title": "Govardhan Puja", "title_hi": "गोवर्धन पूजा", "category": "Holiday"},
    {"date": "2026-11-26", "title": "Constitution Day", "title_hi": "संविधान दिवस", "category": "Holiday"},
    {"date": "2026-12-25", "title": "Christmas", "title_hi": "क्रिसमस", "category": "Holiday"},
]


def _safe_request(url: str, timeout: int = 15) -> Optional[requests.Response]:
    try:
        resp = requests.get(url, headers=HEADERS, timeout=timeout, verify=False)
        resp.raise_for_status()
        return resp
    except Exception:
        return None


def scrape_ssc_calendar() -> List[Dict]:
    """Scrape SSC exam calendar from ssc.nic.in."""
    events = []
    resp = _safe_request("https://ssc.nic.in/SSCFileServer/Portal/ForApplicant/ExamCalendar.html")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for row in soup.select("tr"):
            cells = row.find_all("td")
            if len(cells) >= 4:
                exam_name = cells[0].get_text(strip=True)
                date_text = cells[1].get_text(strip=True)
                if exam_name and date_text:
                    parsed_date = _parse_date(date_text)
                    if parsed_date and parsed_date >= date.today():
                        events.append({
                            "title": f"SSC {exam_name}",
                            "title_hi": f"SSC {exam_name}",
                            "event_type": "exam",
                            "category": "Government Exams",
                            "sub_type": "SSC Examination",
                            "start_date": str(parsed_date),
                            "department": "Staff Selection Commission",
                            "department_hi": "कर्मचारी चयन आयोग",
                            "organization": "SSC",
                            "source": "ssc.nic.in",
                            "source_url": "https://ssc.nic.in",
                            "status": "upcoming",
                            "documents": ["Aadhaar Card", "Photo", "Signature"],
                        })
    except Exception:
        pass
    return events[:15]


def scrape_upsc_calendar() -> List[Dict]:
    """Scrape UPSC calendar from upsc.gov.in."""
    events = []
    resp = _safe_request("https://www.upsc.gov.in/examinations/exam-calendar")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for row in soup.select("table tr"):
            cells = row.find_all("td")
            if len(cells) >= 3:
                exam_name = cells[0].get_text(strip=True)
                date_text = cells[-1].get_text(strip=True)
                if exam_name and date_text:
                    parsed_date = _parse_date(date_text)
                    if parsed_date and parsed_date >= date.today():
                        events.append({
                            "title": f"UPSC {exam_name}",
                            "title_hi": f"UPSC {exam_name}",
                            "event_type": "exam",
                            "category": "Government Exams",
                            "sub_type": "UPSC Examination",
                            "start_date": str(parsed_date),
                            "department": "Union Public Service Commission",
                            "department_hi": "संघ लोक सेवा आयोग",
                            "organization": "UPSC",
                            "source": "upsc.gov.in",
                            "source_url": "https://www.upsc.gov.in",
                            "status": "upcoming",
                            "documents": ["Aadhaar Card", "Photo", "Signature", "ID Proof"],
                        })
    except Exception:
        pass
    return events[:15]


def scrape_ibps_calendar() -> List[Dict]:
    """Scrape IBPS exam calendar from ibps.in."""
    events = []
    resp = _safe_request("https://www.ibps.in/notification-exam-schedule/")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, .schedule-item, tr"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            text_lower = text.lower()
            if any(w in text_lower for w in ["po", "clerk", "rrb", "so", "exam", "interview"]):
                date_match = re.search(r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})', text)
                if date_match:
                    try:
                        d, m, y = date_match.groups()
                        dt = date(int(y), int(m), int(d))
                        if dt >= date.today():
                            events.append({
                                "title": text[:120],
                                "title_hi": text[:120],
                                "event_type": "exam",
                                "category": "Government Exams",
                                "sub_type": "IBPS Examination",
                                "start_date": str(dt),
                                "department": "Institute of Banking Personnel Selection",
                                "department_hi": "बैंकिंग कार्मिक चयन संस्थान",
                                "organization": "IBPS",
                                "source": "ibps.in",
                                "source_url": "https://www.ibps.in",
                                "status": "upcoming",
                                "documents": ["Aadhaar Card", "Photo", "Signature"],
                            })
                    except ValueError:
                        pass
    except Exception:
        pass
    return events[:10]


def scrape_rrb_calendar() -> List[Dict]:
    """Scrape RRB exam calendar."""
    events = []
    resp = _safe_request("https://indianrailways.gov.in/railwayboard/view_section.jsp?lang=0&id=0,1,304,366,554,1740")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, tr, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            text_lower = text.lower()
            if any(w in text_lower for w in ["rrb", "ntpc", "group d", "alp", "technician", "je"]):
                date_match = re.search(r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})', text)
                if date_match:
                    try:
                        d, m, y = date_match.groups()
                        dt = date(int(y), int(m), int(d))
                        if dt >= date.today():
                            events.append({
                                "title": text[:120],
                                "title_hi": text[:120],
                                "event_type": "exam",
                                "category": "Government Exams",
                                "sub_type": "Railway Examination",
                                "start_date": str(dt),
                                "department": "Railway Recruitment Board",
                                "department_hi": "रेलवे भर्ती बोर्ड",
                                "organization": "RRB",
                                "source": "indianrailways.gov.in",
                                "source_url": "https://indianrailways.gov.in",
                                "status": "upcoming",
                                "documents": ["Aadhaar Card", "Photo", "Signature", "Category Certificate"],
                            })
                    except ValueError:
                        pass
    except Exception:
        pass
    return events[:10]


def scrape_nta_calendar() -> List[Dict]:
    """Scrape NTA exam calendar from nta.ac.in."""
    events = []
    resp = _safe_request("https://www.nta.ac.in/Quiz")
    if not resp:
        resp = _safe_request("https://nta.ac.in/ExamSchedule")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, tr, .exam-item"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            text_lower = text.lower()
            if any(w in text_lower for w in ["nta", "ugc net", "jee", "neet", "cuet", "aiims", "exam"]):
                date_match = re.search(r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})', text)
                if date_match:
                    try:
                        d, m, y = date_match.groups()
                        dt = date(int(y), int(m), int(d))
                        if dt >= date.today():
                            events.append({
                                "title": text[:120],
                                "title_hi": text[:120],
                                "event_type": "exam",
                                "category": "Government Exams",
                                "sub_type": "NTA Examination",
                                "start_date": str(dt),
                                "department": "National Testing Agency",
                                "department_hi": "राष्ट्रीय परीक्षा एजेंसी",
                                "organization": "NTA",
                                "source": "nta.ac.in",
                                "source_url": "https://www.nta.ac.in",
                                "status": "upcoming",
                                "documents": ["Aadhaar Card", "Photo", "Signature"],
                            })
                    except ValueError:
                        pass
    except Exception:
        pass
    return events[:10]


def scrape_board_results() -> List[Dict]:
    """Scrape education board results from results.gov.in."""
    events = []
    resp = _safe_request("https://results.gov.in/")
    if not resp:
        resp = _safe_request("https://results.indiaresults.com/")
    if not resp:
        return events
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href], .result-item"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            text_lower = text.lower()
            if any(w in text_lower for w in ["result", "declared", "merit", "rank", "score"]):
                date_match = re.search(r'(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{4})', text)
                if date_match:
                    try:
                        d, m, y = date_match.groups()
                        dt = date(int(y), int(m), int(d))
                        if dt >= date.today() - timedelta(days=30):
                            link = item.get("href", "") if item.name == "a" else ""
                            events.append({
                                "title": text[:120],
                                "title_hi": text[:120],
                                "event_type": "result",
                                "category": "Results",
                                "sub_type": "Board Result",
                                "start_date": str(dt),
                                "department": "Education Board",
                                "department_hi": "शिक्षा बोर्ड",
                                "organization": "Education Board",
                                "source": "results.gov.in",
                                "source_url": link or "https://results.gov.in",
                                "status": "announced",
                                "result_link": link or "https://results.gov.in",
                                "documents": [],
                            })
                    except ValueError:
                        pass
    except Exception:
        pass
    return events[:10]


def scrape_govt_schemes_calendar() -> List[Dict]:
    """Generate calendar events for active government schemes."""
    events = []
    today = date.today()

    known_schemes = [
        {
            "title": "PM Kisan Samman Nidhi - Installment",
            "title_hi": "पीएम किसान सम्मान निधि - किश्त",
            "category": "Government Schemes",
            "department": "Agriculture Ministry",
            "department_hi": "कृषि मंत्रालय",
            "apply_link": "https://pmkisan.gov.in",
            "official_link": "https://pmkisan.gov.in",
            "eligibility": "All farmers with landholding",
            "eligibility_hi": "सभी भूमिधारी किसान",
        },
        {
            "title": "Ayushman Bharat Health Card Camp",
            "title_hi": "आयुष्मान भारत हेल्थ कार्ड कैंप",
            "category": "Health",
            "department": "Health Ministry",
            "department_hi": "स्वास्थ्य मंत्रालय",
            "apply_link": "https://pmjay.gov.in",
            "official_link": "https://pmjay.gov.in",
            "eligibility": "BPL families",
            "eligibility_hi": "बीपीएल परिवार",
        },
        {
            "title": "Ujjwala Yojana Free Gas Connection",
            "title_hi": "उज्ज्वला योजना मुफ्त गैस कनेक्शन",
            "category": "Government Schemes",
            "department": "Petroleum Ministry",
            "department_hi": "पेट्रोलियम मंत्रालय",
            "apply_link": "https://uyojarika.gov.in",
            "official_link": "https://uyojarika.gov.in",
            "eligibility": "BPL women",
            "eligibility_hi": "बीपीएल महिलाएं",
        },
        {
            "title": "Sukanya Samriddhi Yojana",
            "title_hi": "सुकन्या समृद्धि योजना",
            "category": "Government Schemes",
            "department": "Women & Child Development",
            "department_hi": "महिला एवं बाल विकास",
            "apply_link": "https://www.indiapost.gov.in",
            "official_link": "https://www.indiapost.gov.in",
            "eligibility": "Girl child below 10 years",
            "eligibility_hi": "10 वर्ष से कम आयु की बालिका",
        },
        {
            "title": "National Pension Scheme Enrollment",
            "title_hi": "राष्ट्रीय पेंशन योजना नामांकन",
            "category": "Government Schemes",
            "department": "Finance Ministry",
            "department_hi": "वित्त मंत्रालय",
            "apply_link": "https://www.npscra.nsdl.co.in",
            "official_link": "https://www.npscra.nsdl.co.in",
            "eligibility": "All citizens aged 18-65",
            "eligibility_hi": "18-65 वर्ष के सभी नागरिक",
        },
        {
            "title": "MGNREGA Job Card Registration Camp",
            "title_hi": "मनरेगा जॉब कार्ड पंजीकरण शिविर",
            "category": "Government Camps",
            "department": "Rural Development Ministry",
            "department_hi": "ग्राम विकास मंत्रालय",
            "apply_link": "https://nrega.nic.in",
            "official_link": "https://nrega.nic.in",
            "eligibility": "Rural adults willing to do unskilled manual work",
            "eligibility_hi": "अकुशल मैनुअल कार्म करने को तैयार ग्रामीण वयस्क",
        },
        {
            "title": "Skill India Free Training Program",
            "title_hi": "स्किल इंडिया मुफ्त प्रशिक्षण कार्यक्रम",
            "category": "Skill Development",
            "department": "Skill Development Ministry",
            "department_hi": "कौशल विकास मंत्रालय",
            "apply_link": "https://www.skillindia.gov.in",
            "official_link": "https://www.skillindia.gov.in",
            "eligibility": "Youth aged 15-45",
            "eligibility_hi": "15-45 वर्ष के युवा",
        },
    ]

    for scheme in known_schemes:
        month_start = today.replace(day=1)
        event_date = month_start + timedelta(days=10)
        while event_date.weekday() >= 5:
            event_date += timedelta(days=1)
        if event_date < today:
            event_date = today + timedelta(days=5)
            while event_date.weekday() >= 5:
                event_date += timedelta(days=1)

        events.append({
            **scheme,
            "event_type": "scheme",
            "sub_type": "Enrollment Period",
            "start_date": str(event_date),
            "end_date": str(event_date + timedelta(days=15)),
            "status": "upcoming",
            "source": scheme.get("official_link", ""),
            "source_url": scheme.get("official_link", ""),
            "documents": ["Aadhaar Card", "Income Certificate", "Bank Passbook"],
        })

    return events


def scrape_govt_camps() -> List[Dict]:
    """Generate government camp events."""
    events = []
    today = date.today()

    camp_types = [
        {
            "title": "Aadhaar Enrollment Camp",
            "title_hi": "आधार नामांकन शिविर",
            "category": "Government Camps",
            "sub_type": "Aadhaar Camp",
            "department": "UIDAI",
            "department_hi": "यूआईडीएआई",
            "official_link": "https://www.uidai.gov.in",
        },
        {
            "title": "Health Checkup Camp",
            "title_hi": "स्वास्थ्य जांच शिविर",
            "category": "Health",
            "sub_type": "Health Camp",
            "department": "Health Ministry",
            "department_hi": "स्वास्थ्य मंत्रालय",
            "official_link": "https://www.mohfw.gov.in",
        },
        {
            "title": "Vaccination Drive Camp",
            "title_hi": "टीकाकरण अभियान शिविर",
            "category": "Health",
            "sub_type": "Vaccination Camp",
            "department": "Health Ministry",
            "department_hi": "स्वास्थ्य मंत्रालय",
            "official_link": "https://www cowin.gov.in",
        },
        {
            "title": "Employment Fair (Rozgar Mela)",
            "title_hi": "रोजगार मेला",
            "category": "Employment",
            "sub_type": "Employment Fair",
            "department": "Employment Ministry",
            "department_hi": "रोजगार मंत्रालय",
            "official_link": "https://www empleo.gov.in",
        },
        {
            "title": "Pension Enrollment Camp",
            "title_hi": "पेंशन नामांकन शिविर",
            "category": "Government Camps",
            "sub_type": "Pension Camp",
            "department": "Social Justice Ministry",
            "department_hi": "सामाजिक न्याय मंत्रालय",
            "official_link": "https://www.india.gov.in",
        },
    ]

    for i, camp in enumerate(camp_types):
        camp_date = today + timedelta(days=(i * 7) + 3)
        while camp_date.weekday() >= 5:
            camp_date += timedelta(days=1)
        events.append({
            **camp,
            "event_type": "camp",
            "description": f"Government {camp['sub_type']} for citizens.",
            "description_hi": f"नागरिकों के लिए सरकारी {camp['sub_type_hi']}।",
            "start_date": str(camp_date),
            "end_date": str(camp_date),
            "status": "upcoming",
            "source": camp.get("official_link", ""),
            "source_url": camp.get("official_link", ""),
            "venue": "Local Government Office",
            "venue_hi": "स्थानीय सरकारी कार्यालय",
            "documents": ["Aadhaar Card"],
        })

    return events


def generate_holiday_events(year: int = None) -> List[Dict]:
    """Generate national holiday events for the current year."""
    yr = year or date.today().year
    events = []
    for h in NATIONAL_HOLIDAYS_2026:
        yr_match = int(h["date"][:4])
        if yr_match == yr:
            events.append({
                "title": h["title"],
                "title_hi": h["title_hi"],
                "event_type": "holiday",
                "category": "Government Holidays",
                "sub_type": "National Holiday",
                "start_date": h["date"],
                "end_date": h["date"],
                "status": "upcoming",
                "department": "Government of India",
                "department_hi": "भारत सरकार",
                "source": "india.gov.in",
                "source_url": "https://www.india.gov.in",
                "documents": [],
            })
    return events


def _parse_date(text: str) -> Optional[date]:
    """Try to parse a date from various formats."""
    if not text:
        return None
    text = text.strip()

    month_names = {
        "jan": 1, "january": 1, "feb": 2, "february": 2, "mar": 3, "march": 3,
        "apr": 4, "april": 4, "may": 5, "jun": 6, "june": 6,
        "jul": 7, "july": 7, "aug": 8, "august": 8, "sep": 9, "september": 9,
        "oct": 10, "october": 10, "nov": 11, "november": 11, "dec": 12, "december": 12,
    }

    pattern1 = r'(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})'
    match = re.search(pattern1, text, re.IGNORECASE)
    if match:
        day = int(match.group(1))
        month = month_names.get(match.group(2).lower(), 1)
        year = int(match.group(3))
        try:
            return date(year, month, day)
        except ValueError:
            pass

    pattern2 = r'(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})'
    match = re.search(pattern2, text)
    if match:
        parts = re.split(r'[/\-]', match.group(0))
        if len(parts) == 3:
            d, m, y = int(parts[0]), int(parts[1]), int(parts[2])
            if m > 12:
                d, m = m, d
            try:
                return date(y, m, d)
            except ValueError:
                pass

    return None


def scrape_all_calendar_events() -> List[Dict]:
    """Scrape all calendar events from various sources."""
    all_events = []

    scrapers = [
        scrape_ssc_calendar,
        scrape_upsc_calendar,
        scrape_ibps_calendar,
        scrape_rrb_calendar,
        scrape_nta_calendar,
        scrape_board_results,
    ]

    for scraper_fn in scrapers:
        try:
            results = scraper_fn()
            all_events.extend(results)
        except Exception:
            pass

    all_events.extend(generate_holiday_events())
    all_events.extend(scrape_govt_schemes_calendar())
    all_events.extend(scrape_govt_camps())

    seen = set()
    unique = []
    for e in all_events:
        key = e["title"][:60].lower().strip()
        if key not in seen:
            seen.add(key)
            unique.append(e)

    today = date.today()
    filtered = []
    for e in unique:
        try:
            start = datetime.strptime(e["start_date"], "%Y-%m-%d").date()
            end_str = e.get("end_date")
            end = datetime.strptime(end_str, "%Y-%m-%d").date() if end_str else start
            if end >= today or e["event_type"] in ("scheme", "holiday"):
                filtered.append(e)
        except (ValueError, TypeError):
            filtered.append(e)

    return filtered
