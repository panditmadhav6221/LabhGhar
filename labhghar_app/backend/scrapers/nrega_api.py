import logging
from typing import List, Dict, Optional

from scrapers.utils import safe_request

logger = logging.getLogger("labhghar.scraper.nrega")

BASE_URL = "https://livingatlas.esri.in/server1/rest/services/MGNREGA"


def fetch_nrega_schemes(max_items: int = 20) -> List[Dict]:
    schemes = []

    endpoints = [
        {
            "url": f"{BASE_URL}/IN_DT_ProgressReport?f=pjson",
            "name": "Progress Report",
            "type": "progress",
        },
        {
            "url": f"{BASE_URL}/IN_DT_CategoryWiseHHWorkers?f=pjson",
            "name": "Category-wise Workers",
            "type": "workers",
        },
        {
            "url": f"{BASE_URL}/IN_DT_EmploymentProvidedPeriodWise?f=pjson",
            "name": "Employment Provided",
            "type": "employment",
        },
    ]

    for ep in endpoints:
        try:
            items = _fetch_endpoint(ep["url"], ep["name"], ep["type"])
            schemes.extend(items[:max_items // len(endpoints)])
        except Exception as e:
            logger.error(f"[NREGA] Failed to fetch {ep['name']}: {e}")

    if not schemes:
        schemes = _get_fallback_nrega_schemes()

    logger.info(f"[NREGA] Total schemes/events: {len(schemes)}")
    return schemes


def _fetch_endpoint(url: str, name: str, scheme_type: str) -> List[Dict]:
    resp = safe_request(url, timeout=20)
    if not resp:
        return []

    items = []
    try:
        data = resp.json()
        features = data.get("features", [])

        for feature in features[:10]:
            attrs = feature.get("attributes", {})
            title = _extract_title(attrs, name)
            if not title:
                continue

            items.append({
                "title": title,
                "title_hi": title,
                "description": f"NREGA {scheme_type}: {title}",
                "description_hi": f"NREGA {scheme_type}: {title}",
                "category": "Employment",
                "scheme_type": "Employment",
                "scheme_level": "central",
                "state": attrs.get("State_Name", "national"),
                "official_link": "https://nrega.nic.in",
                "source": "nrega.nic.in",
                "start_date": "",
                "last_date_to_apply": None,
                "max_age": 65,
                "gender": "All",
                "income": "",
                "education": "",
                "employment": "Rural Worker",
                "minority": "No",
                "disability": "Any",
                "marital_status": "Any",
                "children": "Any",
                "family_income": "Any",
                "urban_rural": "Rural",
                "farmer_type": "Any",
                "occupation": "Any",
                "benefit": f"NREGA {scheme_type} scheme",
                "benefit_hi": f"NREGA {scheme_type} योजना",
                "department": "Ministry of Rural Development",
                "department_hi": "ग्रामीण विकास मंत्रालय",
                "documents": ["Aadhaar Card", "Job Card", "Bank Passbook"],
            })
    except Exception as e:
        logger.error(f"[NREGA] Parse error for {name}: {e}")

    return items


def _extract_title(attrs: dict, fallback_name: str) -> Optional[str]:
    for key in ["Scheme_Name", "Programme_Name", "Category", "State_Name", "District_Name"]:
        val = attrs.get(key)
        if val and isinstance(val, str) and len(val) > 3:
            return val[:120]
    return fallback_name


def _get_fallback_nrega_schemes() -> List[Dict]:
    return [
        {
            "title": "MGNREGA - 100 Days Employment",
            "title_hi": "MGNREGA - 100 दिन रोजगार",
            "description": "Guaranteed 100 days of wage employment per year to rural households.",
            "description_hi": "ग्रामीण परिवारों को प्रति वर्ष 100 दिन का वेतन रोजगार की गारंटी।",
            "category": "Employment",
            "scheme_type": "Employment",
            "scheme_level": "central",
            "state": "national",
            "official_link": "https://nrega.nic.in",
            "source": "nrega.nic.in",
            "start_date": "",
            "last_date_to_apply": None,
            "max_age": 65,
            "gender": "All",
            "income": "",
            "education": "",
            "employment": "Rural Worker",
            "minority": "No",
            "disability": "Any",
            "marital_status": "Any",
            "children": "Any",
            "family_income": "Any",
            "urban_rural": "Rural",
            "farmer_type": "Any",
            "occupation": "Any",
            "benefit": "100 days guaranteed employment",
            "benefit_hi": "100 दिन का गारंटीशुदा रोजगार",
            "department": "Ministry of Rural Development",
            "department_hi": "ग्रामीण विकास मंत्रालय",
            "documents": ["Aadhaar Card", "Job Card", "Bank Passbook"],
        },
        {
            "title": "MGNREGA - Water Conservation",
            "title_hi": "MGNREGA - जल संरक्षण",
            "description": "Water conservation and harvesting works under MGNREGA.",
            "description_hi": "MGNREGA के तहत जल संरक्षण और संचयन कार्य।",
            "category": "Employment",
            "scheme_type": "Employment",
            "scheme_level": "central",
            "state": "national",
            "official_link": "https://nrega.nic.in",
            "source": "nrega.nic.in",
            "start_date": "",
            "last_date_to_apply": None,
            "max_age": 65,
            "gender": "All",
            "income": "",
            "education": "",
            "employment": "Rural Worker",
            "minority": "No",
            "disability": "Any",
            "marital_status": "Any",
            "children": "Any",
            "family_income": "Any",
            "urban_rural": "Rural",
            "farmer_type": "Any",
            "occupation": "Any",
            "benefit": "Wage employment for water conservation",
            "benefit_hi": "जल संरक्षण के लिए वेतन रोजगार",
            "department": "Ministry of Rural Development",
            "department_hi": "ग्रामीण विकास मंत्रालय",
            "documents": ["Aadhaar Card", "Job Card"],
        },
        {
            "title": "MGNREGA - Drought Proofing",
            "title_hi": "MGNREGA - सूखा प्रूफिंग",
            "description": "Drought proofing works including afforestation under MGNREGA.",
            "description_hi": "MGNREGA के तहत वृक्षारोपण सहित सूखा प्रूफिंग कार्य।",
            "category": "Employment",
            "scheme_type": "Employment",
            "scheme_level": "central",
            "state": "national",
            "official_link": "https://nrega.nic.in",
            "source": "nrega.nic.in",
            "start_date": "",
            "last_date_to_apply": None,
            "max_age": 65,
            "gender": "All",
            "income": "",
            "education": "",
            "employment": "Rural Worker",
            "minority": "No",
            "disability": "Any",
            "marital_status": "Any",
            "children": "Any",
            "family_income": "Any",
            "urban_rural": "Rural",
            "farmer_type": "Any",
            "occupation": "Any",
            "benefit": "Wage employment for drought proofing",
            "benefit_hi": "सूखा प्रूफिंग के लिए वेतन रोजगार",
            "department": "Ministry of Rural Development",
            "department_hi": "ग्रामीण विकास मंत्रालय",
            "documents": ["Aadhaar Card", "Job Card"],
        },
    ]
