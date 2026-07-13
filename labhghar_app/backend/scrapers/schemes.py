import requests
from bs4 import BeautifulSoup
import re
import time
import json
from typing import List, Dict, Optional
from datetime import datetime, date

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Accept-Language": "en-US,en;q=0.9,hi;q=0.8",
}

_schemes_cache: Optional[List[Dict]] = None
_cache_time: float = 0
CACHE_TTL = 3600


def _safe_request(url: str, timeout: int = 15) -> Optional[requests.Response]:
    try:
        resp = requests.get(url, headers=HEADERS, timeout=timeout, verify=False)
        resp.raise_for_status()
        return resp
    except Exception:
        return None


def parse_date_from_text(text: str) -> Optional[str]:
    """Extract date from text and return as ISO date string (YYYY-MM-DD)."""
    if not text:
        return None
    text = text.strip()

    # Pattern: "31 March 2026" or "31st March 2026"
    month_names = {
        "january": "01", "february": "02", "march": "03", "april": "04",
        "may": "05", "june": "06", "july": "07", "august": "08",
        "september": "09", "october": "10", "november": "11", "december": "12",
    }
    pattern1 = r'(\d{1,2})(?:st|nd|rd|th)?\s+(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})'
    match = re.search(pattern1, text, re.IGNORECASE)
    if match:
        day = match.group(1).zfill(2)
        month = month_names[match.group(2).lower()]
        year = match.group(3)
        return f"{year}-{month}-{day}"

    # Pattern: "31/03/2026" or "03-31-2026"
    pattern2 = r'(\d{1,2})[/\-](\d{1,2})[/\-](\d{4})'
    match = re.search(pattern2, text)
    if match:
        parts = re.split(r'[/\-]', match.group(0))
        if len(parts) == 3:
            # Assume DD/MM/YYYY (Indian format)
            day, month, year = parts[0].zfill(2), parts[1].zfill(2), parts[2]
            if int(month) > 12:
                day, month = month, day
            return f"{year}-{month}-{day}"

    # Pattern: "2026-03-31"
    pattern3 = r'(\d{4})-(\d{1,2})-(\d{1,2})'
    match = re.search(pattern3, text)
    if match:
        return match.group(0)

    return None


def _detect_scheme_level(text: str) -> str:
    """Detect if scheme is central or state government."""
    text_lower = text.lower()
    state_keywords = [
        "state government", "rajya sarkar", "state scheme", "state level",
        "municipal", "corporation", "panchayat", "district",
    ]
    central_keywords = [
        "central government", "kendriya sarkar", "prime minister", "pm ",
        "president", "ministry of", "govt of india", "government of india",
        "national", "central scheme", "central level",
    ]
    for kw in central_keywords:
        if kw in text_lower:
            return "central"
    for kw in state_keywords:
        if kw in text_lower:
            return "state"
    return "central"


def scrape_india_gov_schemes() -> List[Dict]:
    schemes = []
    urls = [
        "https://www.india.gov.in/schemes",
        "https://www.india.gov.in/my-government/schemes",
    ]
    for url in urls:
        resp = _safe_request(url)
        if not resp:
            continue
        try:
            soup = BeautifulSoup(resp.text, "html.parser")
            for item in soup.select(".views-row, .scheme-item, .scheme-card, article, .views-field"):
                title_el = item.select_one("h2 a, h3 a, .views-field-title a, .field-content a, a")
                if not title_el:
                    continue
                title = title_el.get_text(strip=True)
                if not title or len(title) < 5:
                    continue
                link = title_el.get("href", "")
                if link and not link.startswith("http"):
                    link = "https://www.india.gov.in" + link
                desc_el = item.select_one(".views-field-body, .field-content, p, .description")
                desc = desc_el.get_text(strip=True) if desc_el else ""
                dept_el = item.select_one(".views-field-field-ministry, .ministry, .department")
                dept = dept_el.get_text(strip=True) if dept_el else "Government of India"

                full_text = title + " " + desc
                today = date.today()

                schemes.append({
                    "title": title[:150],
                    "title_hi": title[:150],
                    "category": _categorize_scheme(full_text),
                    "state": "national",
                    "benefit": desc[:200] if desc else title,
                    "benefit_hi": desc[:200] if desc else title,
                    "department": dept,
                    "department_hi": dept,
                    "max_age": 65,
                    "gender": "All",
                    "income": "",
                    "education": "",
                    "employment": "",
                    "scheme_type": _get_scheme_type(full_text),
                    "minority": "No",
                    "disability": "Any",
                    "marital_status": "Any",
                    "children": "Any",
                    "family_income": "Any",
                    "urban_rural": "Any",
                    "farmer_type": "Any",
                    "occupation": "Any",
                    "description": desc[:500] if desc else title,
                    "description_hi": desc[:500] if desc else title,
                    "documents": ["Aadhaar Card", "Income Certificate", "Bank Passbook"],
                    "official_link": link,
                    "apply_link": link,
                    "is_active": True,
                    "source": "india.gov.in",
                    "start_date": str(today),
                    "last_date_to_apply": None,
                    "scheme_level": _detect_scheme_level(full_text),
                })
            if schemes:
                break
        except Exception:
            continue
    return schemes[:15]


def scrape_pib_schemes() -> List[Dict]:
    schemes = []
    resp = _safe_request("https://pib.gov.in/allRel.aspx")
    if not resp:
        return schemes
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, .news-item, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 20:
                continue
            text_lower = text.lower()
            if any(w in text_lower for w in ["scheme", "yojana", "grant", "subsidy", "benefit", "pension", "scholarship"]):
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://pib.gov.in" + link

                today = date.today()
                schemes.append({
                    "title": text[:150],
                    "title_hi": text[:150],
                    "category": _categorize_scheme(text),
                    "state": "national",
                    "benefit": text[:200],
                    "benefit_hi": text[:200],
                    "department": "Government of India",
                    "department_hi": "भारत सरकार",
                    "max_age": 65,
                    "gender": "All",
                    "income": "",
                    "education": "",
                    "employment": "",
                    "scheme_type": _get_scheme_type(text),
                    "minority": "No",
                    "disability": "Any",
                    "marital_status": "Any",
                    "children": "Any",
                    "family_income": "Any",
                    "urban_rural": "Any",
                    "farmer_type": "Any",
                    "occupation": "Any",
                    "description": text[:500],
                    "description_hi": text[:500],
                    "documents": ["Aadhaar Card", "Income Certificate"],
                    "official_link": link or "https://pib.gov.in",
                    "apply_link": link or "https://pib.gov.in",
                    "is_active": True,
                    "source": "pib.gov.in",
                    "start_date": str(today),
                    "last_date_to_apply": None,
                    "scheme_level": _detect_scheme_level(text),
                })
        schemes = schemes[:10]
    except Exception:
        pass
    return schemes


def scrape_nrega_schemes() -> List[Dict]:
    schemes = []
    resp = _safe_request("https://nrega.nic.in/netnrega/home.aspx")
    if not resp:
        return schemes
    try:
        soup = BeautifulSoup(resp.text, "html.parser")
        for item in soup.select("li, a[href]"):
            text = item.get_text(strip=True)
            if not text or len(text) < 10:
                continue
            text_lower = text.lower()
            if any(w in text_lower for w in ["scheme", "yojana", "muster", "work", "job"]):
                link = item.get("href", "") if item.name == "a" else ""
                if link and not link.startswith("http"):
                    link = "https://nrega.nic.in" + link

                today = date.today()
                schemes.append({
                    "title": text[:150],
                    "title_hi": text[:150],
                    "category": "General",
                    "state": "national",
                    "benefit": text[:200],
                    "benefit_hi": text[:200],
                    "department": "Ministry of Rural Development",
                    "department_hi": "ग्राम विकास मंत्रालय",
                    "max_age": 65,
                    "gender": "All",
                    "income": "",
                    "education": "",
                    "employment": "Unemployed",
                    "scheme_type": "Employment",
                    "minority": "No",
                    "disability": "Any",
                    "marital_status": "Any",
                    "children": "Any",
                    "family_income": "Any",
                    "urban_rural": "Rural",
                    "farmer_type": "Any",
                    "occupation": "Any",
                    "description": text[:500],
                    "description_hi": text[:500],
                    "documents": ["Aadhaar Card", "Job Card"],
                    "official_link": link or "https://nrega.nic.in",
                    "apply_link": link or "https://nrega.nic.in",
                    "is_active": True,
                    "source": "nrega.nic.in",
                    "start_date": str(today),
                    "last_date_to_apply": None,
                    "scheme_level": "central",
                })
        schemes = schemes[:8]
    except Exception:
        pass
    return schemes


def _categorize_scheme(text: str) -> str:
    text_lower = text.lower()
    if any(w in text_lower for w in ["obc", "other backward"]):
        return "OBC"
    if any(w in text_lower for w in ["sc ", "scheduled caste", "dalit"]):
        return "SC"
    if any(w in text_lower for w in ["st ", "scheduled tribe", "tribal", "aadivasi"]):
        return "ST"
    if any(w in text_lower for w in ["minority", "muslim", "sikh", "christian", "jain", "buddhist", "parsi"]):
        return "Minority"
    return "General"


def _get_scheme_type(text: str) -> str:
    text_lower = text.lower()
    if any(w in text_lower for w in ["scholarship", "fellowship", "education", "school", "college", "university"]):
        return "Scholarship"
    if any(w in text_lower for w in ["loan", "credit", "mudra"]):
        return "Loan"
    if any(w in text_lower for w in ["pension", "old age", "senior citizen"]):
        return "Pension"
    if any(w in text_lower for w in ["insurance", "bima", "health"]):
        return "Insurance"
    if any(w in text_lower for w in ["employment", "job", "rojgar", "skill"]):
        return "Employment"
    if any(w in text_lower for w in ["housing", "awas", "house", "flat"]):
        return "Housing"
    if any(w in text_lower for w in ["farmer", "kisan", "agriculture", "crop"]):
        return "Agriculture"
    if any(w in text_lower for w in ["women", "woman", "mahila", "girl", "beti"]):
        return "Women"
    if any(w in text_lower for w in ["disabled", "divyang", "viklang"]):
        return "Disability"
    return "General"


def _dedup_schemes(schemes: List[Dict]) -> List[Dict]:
    seen = set()
    unique = []
    for s in schemes:
        key = s["title"][:50].lower().strip()
        if key not in seen:
            seen.add(key)
            unique.append(s)
    return unique


def scrape_schemes(force: bool = False) -> List[Dict]:
    global _schemes_cache, _cache_time

    if not force and _schemes_cache and (time.time() - _cache_time) < CACHE_TTL:
        return _schemes_cache

    all_schemes = []
    scrapers = [
        scrape_india_gov_schemes,
        scrape_pib_schemes,
        scrape_nrega_schemes,
    ]

    for scraper_fn in scrapers:
        try:
            results = scraper_fn()
            all_schemes.extend(results)
        except Exception:
            pass

    all_schemes = _dedup_schemes(all_schemes)

    if all_schemes:
        _schemes_cache = all_schemes
        _cache_time = time.time()

    return all_schemes
