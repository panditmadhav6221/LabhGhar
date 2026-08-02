import logging
import time
import re
from datetime import datetime, date
from typing import List, Dict, Optional

from bs4 import BeautifulSoup
from scrapers.utils import safe_request, run_parallel, is_boilerplate
from scrapers.nrega_api import fetch_nrega_schemes

logger = logging.getLogger("labhghar.scraper.schemes")

CACHE_TTL = 3600
_schemes_cache: Optional[List[Dict]] = None
_cache_time: float = 0


def _parse_date_from_text(text: str) -> Optional[str]:
    patterns = [
        r"(\d{1,2})[/-](\d{1,2})[/-](\d{4})",
        r"(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+(\d{4})",
    ]
    months = {
        "jan": 1, "feb": 2, "mar": 3, "apr": 4, "may": 5, "jun": 6,
        "jul": 7, "aug": 8, "sep": 9, "oct": 10, "nov": 11, "dec": 12,
    }
    for pattern in patterns:
        match = re.search(pattern, text, re.IGNORECASE)
        if match:
            try:
                groups = match.groups()
                if len(groups) == 3 and groups[1].lower() in months:
                    d, m, y = int(groups[0]), months[groups[1].lower()], int(groups[2])
                    return date(y, m, d).isoformat()
                elif len(groups) == 3:
                    d, m, y = int(groups[0]), int(groups[1]), int(groups[2])
                    if m > 12:
                        d, m = m, d
                    return date(y, m, d).isoformat()
            except (ValueError, KeyError):
                continue
    return None


def _detect_scheme_level(text: str) -> str:
    text_lower = text.lower()
    state_keywords = ["state", "rajya", "pradesh", "state government", "rbi", "sbi"]
    if any(w in text_lower for w in state_keywords):
        return "state"
    return "central"


def _detect_category(text: str) -> str:
    text_lower = text.lower()
    if any(w in text_lower for w in ["sc ", "sc/", "scheduled caste", "dalit"]):
        return "SC"
    elif any(w in text_lower for w in ["st ", "st/", "scheduled tribe", "tribal"]):
        return "ST"
    elif any(w in text_lower for w in ["obc", "other backward"]):
        return "OBC"
    elif any(w in text_lower for w in ["minority", "muslim", "christian", "sikh", "buddhist", "jain"]):
        return "Minority"
    return "General"


def _detect_scheme_type(text: str) -> str:
    text_lower = text.lower()
    if any(w in text_lower for w in ["scholarship", "fellowship", "grant"]):
        return "Scholarship"
    elif any(w in text_lower for w in ["loan", "credit"]):
        return "Loan"
    elif any(w in text_lower for w in ["pension", "allowance"]):
        return "Pension"
    elif any(w in text_lower for w in ["insurance", "health"]):
        return "Insurance"
    elif any(w in text_lower for w in ["employment", "job", "rojgar"]):
        return "Employment"
    elif any(w in text_lower for w in ["subsidy", "financial assistance", "benefit"]):
        return "Subsidy"
    return "General"


def _clean_text(text: str) -> str:
    text = re.sub(r"\s+", " ", text).strip()
    return text[:150] if text else ""


def scrape_india_gov_schemes() -> List[Dict]:
    schemes = []
    urls = [
        "https://www.india.gov.in/my-government/schemes",
        "https://www.india.gov.in/schemes",
    ]
    for url in urls:
        resp = safe_request(url)
        if not resp:
            continue
        try:
            soup = BeautifulSoup(resp.text, "html.parser")
            for item in soup.select("li a, .views-row a, .scheme-item a, a[href*='scheme']"):
                text = item.get_text(strip=True)
                if is_boilerplate(text):
                    continue
                link = item.get("href", "")
                if link and not link.startswith("http"):
                    link = "https://www.india.gov.in" + link
                if not link or link.startswith("javascript"):
                    continue
                schemes.append({
                    "title": _clean_text(text),
                    "title_hi": _clean_text(text),
                    "description": f"Government scheme: {text[:100]}",
                    "description_hi": f"सरकारी योजना: {text[:100]}",
                    "category": _detect_category(text),
                    "scheme_type": _detect_scheme_type(text),
                    "scheme_level": _detect_scheme_level(text),
                    "state": "national" if _detect_scheme_level(text) == "central" else "various",
                    "official_link": link or "https://www.india.gov.in/schemes",
                    "source": "india.gov.in",
                    "start_date": str(date.today()),
                    "last_date_to_apply": None,
                    "max_age": 65,
                    "gender": "All",
                    "income": "",
                    "education": "",
                    "employment": "",
                    "minority": "No",
                    "disability": "Any",
                    "marital_status": "Any",
                    "children": "Any",
                    "family_income": "Any",
                    "urban_rural": "Any",
                    "farmer_type": "Any",
                    "occupation": "Any",
                    "benefit": "",
                    "benefit_hi": "",
                    "department": "",
                    "department_hi": "",
                    "documents": ["Aadhaar Card", "Income Certificate", "Bank Passbook"],
                })
            if schemes:
                break
        except Exception as e:
            logger.error(f"[india.gov.in] Parse error: {e}")
    return schemes[:15]


def scrape_pib_schemes() -> List[Dict]:
    schemes = []
    resp = safe_request("https://pib.gov.in/AllRelease.aspx?release=all")
    if not resp:
        return schemes
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("ul.num li a[href*='PRID=']"):
            text = item.get_text(strip=True)
            if is_boilerplate(text) or "योजना" not in text and "scheme" not in text.lower():
                continue
            link = item.get("href", "")
            if link and not link.startswith("http"):
                link = "https://pib.gov.in" + link
            date_text = ""
            span = item.find_next_sibling("span", class_="publishdatesmall")
            if span:
                date_text = re.sub(r"(?i)posted\s*on\s*:?", "", span.get_text(strip=True))
            start_date = _parse_date_from_text(date_text) or str(date.today())
            schemes.append({
                "title": _clean_text(text),
                "title_hi": _clean_text(text),
                "description": f"PIB press release: {text[:100]}",
                "description_hi": f"PIB प्रेस विज्ञप्ति: {text[:100]}",
                "category": _detect_category(text),
                "scheme_type": _detect_scheme_type(text),
                "scheme_level": _detect_scheme_level(text),
                "state": "national",
                "official_link": link or "https://pib.gov.in",
                "source": "pib.gov.in",
                "start_date": start_date,
                "last_date_to_apply": None,
                "max_age": 65,
                "gender": "All",
                "income": "",
                "education": "",
                "employment": "",
                "minority": "No",
                "disability": "Any",
                "marital_status": "Any",
                "children": "Any",
                "family_income": "Any",
                "urban_rural": "Any",
                "farmer_type": "Any",
                "occupation": "Any",
                "benefit": "",
                "benefit_hi": "",
                "department": "Press Information Bureau",
                "department_hi": "सूचना एवं प्रसारण मंत्रालय",
                "documents": ["Aadhaar Card", "Income Certificate"],
            })
        return schemes[:10]
    except Exception as e:
        logger.error(f"[PIB] Parse error: {e}")
        return schemes


def scrape_nrega_schemes() -> List[Dict]:
    try:
        return fetch_nrega_schemes(max_items=10)
    except Exception as e:
        logger.error(f"[NREGA API] Error: {e}")
        return []


def scrape_schemes(force: bool = False) -> List[Dict]:
    global _schemes_cache, _cache_time

    if not force and _schemes_cache and (time.time() - _cache_time) < CACHE_TTL:
        return _schemes_cache

    tasks = [
        ("india.gov.in", scrape_india_gov_schemes),
        ("pib.gov.in", scrape_pib_schemes),
        ("nrega.nic.in", scrape_nrega_schemes),
    ]

    results = run_parallel(tasks)
    all_schemes = []
    seen_titles = set()
    for source, items in results.items():
        for scheme in items:
            title_key = scheme["title"].lower()[:60]
            if title_key not in seen_titles:
                seen_titles.add(title_key)
                all_schemes.append(scheme)

    if not all_schemes:
        all_schemes = _get_fallback_schemes()
        logger.warning("All scheme scrapers failed, using fallback data")
    else:
        logger.info(f"Total scraped: {len(all_schemes)} schemes from {len(results)} sources")

    _schemes_cache = all_schemes
    _cache_time = time.time()

    return all_schemes


def _get_fallback_schemes() -> List[Dict]:
    today = str(date.today())
    return [
        {
            "title": "PM-KISAN Samman Nidhi", "title_hi": "पीएम-किसान सम्मान निधि",
            "description": "Direct income support of Rs.6,000 per year to farmer families.",
            "description_hi": "किसान परिवारों को प्रति वर्ष 6,000 रुपये की प्रत्यक्ष आय सहायता।",
            "category": "General", "scheme_type": "Subsidy", "scheme_level": "central",
            "state": "national", "official_link": "https://pmkisan.gov.in",
            "source": "fallback", "start_date": today, "last_date_to_apply": None,
            "max_age": 65, "gender": "All", "income": "", "education": "",
            "employment": "Farmer", "minority": "No", "disability": "Any",
            "marital_status": "Any", "children": "Any", "family_income": "Any",
            "urban_rural": "Any", "farmer_type": "Small/Marginal", "occupation": "Farmer",
            "benefit": "Rs.6,000/year in 3 installments", "benefit_hi": "3 किश्तों में प्रति वर्ष 6,000 रुपये",
            "department": "Department of Agriculture", "department_hi": "कृषि विभाग",
            "documents": ["Aadhaar Card", "Bank Passbook", "Land Records"],
        },
        {
            "title": "Pradhan Mantri Awas Yojana", "title_hi": "प्रधानमंत्री आवास योजना",
            "description": "Housing for All - financial assistance for pucca house construction.",
            "description_hi": "सबके लिए आवास - पक्का मकान निर्माण के लिए वित्तीय सहायता।",
            "category": "General", "scheme_type": "Subsidy", "scheme_level": "central",
            "state": "national", "official_link": "https://pmaymis.gov.in",
            "source": "fallback", "start_date": today, "last_date_to_apply": None,
            "max_age": 65, "gender": "All", "income": "BPL", "education": "",
            "employment": "", "minority": "No", "disability": "Any",
            "marital_status": "Any", "children": "Any", "family_income": "Below Poverty Line",
            "urban_rural": "Both", "farmer_type": "Any", "occupation": "Any",
            "benefit": "Up to Rs.2.67 lakh subsidy", "benefit_hi": "अधिकतम 2.67 लाख रुपये सब्सिडी",
            "department": "Ministry of Housing", "department_hi": "आवास और शहरी मामले मंत्रालय",
            "documents": ["Aadhaar Card", "Income Certificate", "BPL Certificate"],
        },
        {
            "title": "National Scholarship Portal", "title_hi": "राष्ट्रीय छात्रवृत्ति पोर्टल",
            "description": "Centralized platform for scholarship applications for students.",
            "description_hi": "छात्रों के लिए छात्रवृत्ति आवेदन का केंद्रीकृत मंच।",
            "category": "General", "scheme_type": "Scholarship", "scheme_level": "central",
            "state": "national", "official_link": "https://scholarships.gov.in",
            "source": "fallback", "start_date": today, "last_date_to_apply": None,
            "max_age": 30, "gender": "All", "income": "", "education": "Any",
            "employment": "Student", "minority": "No", "disability": "Any",
            "marital_status": "Any", "children": "Any", "family_income": "Any",
            "urban_rural": "Any", "farmer_type": "Any", "occupation": "Student",
            "benefit": "Up to Rs.2 lakh per year", "benefit_hi": "प्रति वर्ष अधिकतम 2 लाख रुपये",
            "department": "Ministry of Education", "department_hi": "शिक्षा मंत्रालय",
            "documents": ["Aadhaar Card", "Income Certificate", "Mark Sheet", "Bank Passbook"],
        },
    ]
