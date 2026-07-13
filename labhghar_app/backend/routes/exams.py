from fastapi import APIRouter, Query
from typing import Optional, List
from datetime import date, timedelta
import json

router = APIRouter(prefix="/api/exams", tags=["exams"])

EXAM_DATABASE = {
    "ssc": {
        "id": "ssc",
        "name": "Staff Selection Commission",
        "name_hi": "कर्मचारी चयन आयोग",
        "icon": "award",
        "color": "#1565C0",
        "exams": [
            {"id": "ssc_cgl", "name": "SSC CGL", "name_hi": "एसएससी सीजीएल", "full_name": "Combined Graduate Level"},
            {"id": "ssc_chsl", "name": "SSC CHSL", "name_hi": "एसएससी सीएचएसएल", "full_name": "Combined Higher Secondary Level"},
            {"id": "ssc_mts", "name": "SSC MTS", "name_hi": "एसएससी एमटीएस", "full_name": "Multi Tasking Staff"},
            {"id": "ssc_je", "name": "SSC JE", "name_hi": "एसएससी जेई", "full_name": "Junior Engineer"},
            {"id": "ssc_stenographer", "name": "SSC Stenographer", "name_hi": "एसएससी स्टेनोग्राफर", "full_name": "Stenographer Grade C & D"},
        ],
    },
    "upsc": {
        "id": "upsc",
        "name": "Union Public Service Commission",
        "name_hi": "संघ लोक सेवा आयोग",
        "icon": "school",
        "color": "#6A1B9A",
        "exams": [
            {"id": "upsc_cse", "name": "UPSC CSE", "name_hi": "यूपीएससी सीएसई", "full_name": "Civil Services Examination"},
            {"id": "upsc_nda", "name": "UPSC NDA", "name_hi": "यूपीएससी एनडीए", "full_name": "National Defence Academy"},
            {"id": "upsc_ies", "name": "UPSC ESE", "name_hi": "यूपीएससी ईएसई", "full_name": "Engineering Services Examination"},
            {"id": "upsc_cms", "name": "UPSC CMS", "name_hi": "यूपीएससी सीएमएस", "full_name": "Combined Medical Services"},
            {"id": "upsc_geo", "name": "UPSC Geologist", "name_hi": "यूपीएससी भूवैज्ञानिक", "full_name": "Geologist Examination"},
        ],
    },
    "ibps": {
        "id": "ibps",
        "name": "Institute of Banking Personnel Selection",
        "name_hi": "बैंकिंग कार्मचारी चयन संस्थान",
        "icon": "business",
        "color": "#2E7D32",
        "exams": [
            {"id": "ibps_po", "name": "IBPS PO", "name_hi": "आईबीपीएस पीओ", "full_name": "Probationary Officer"},
            {"id": "ibps_clerk", "name": "IBPS Clerk", "name_hi": "आईबीपीएस क्लर्क", "full_name": "Clerical Cadre"},
            {"id": "ibps_rpo", "name": "IBPS RRB PO", "name_hi": "आईबीपीएस आरआरबी पीओ", "full_name": "Regional Rural Officers"},
            {"id": "ibps_rrb_clerk", "name": "IBPS RRB Clerk", "name_hi": "आईबीपीएस आरआरबी क्लर्क", "full_name": "Office Assistants"},
            {"id": "ibps_so", "name": "IBPS SO", "name_hi": "आईबीपीएस एसओ", "full_name": "Specialist Officers"},
        ],
    },
    "rrb": {
        "id": "rrb",
        "name": "Railway Recruitment Board",
        "name_hi": "रेलवे भर्ती बोर्ड",
        "icon": "train",
        "color": "#E65100",
        "exams": [
            {"id": "rrb_ntpc", "name": "RRB NTPC", "name_hi": "आरआरबी एनटीपीसी", "full_name": "Non-Technical Popular Categories"},
            {"id": "rrb_aldp", "name": "RRB ALP", "name_hi": "आरआरबी एएलपी", "full_name": "Assistant Loco Pilot"},
            {"id": "rrb_je", "name": "RRB JE", "name_hi": "आरआरबी जेई", "full_name": "Junior Engineer"},
            {"id": "rrb_group_d", "name": "RRB Group D", "name_hi": "आरआरबी ग्रुप डी", "full_name": "Group D / Level 1"},
            {"id": "rrb_para", "name": "RRB Paramedical", "name_hi": "आरआरबी पैरामेडिकल", "full_name": "Paramedical Staff"},
        ],
    },
    "nta": {
        "id": "nta",
        "name": "National Testing Agency",
        "name_hi": "राष्ट्रीय परीक्षण एजेंसी",
        "icon": "flask",
        "color": "#AD1457",
        "exams": [
            {"id": "nta_neet", "name": "NEET UG", "name_hi": "नीट यूजी", "full_name": "National Eligibility cum Entrance Test"},
            {"id": "nta_jee", "name": "JEE Main", "name_hi": "जेईई मेन", "full_name": "Joint Entrance Examination Main"},
            {"id": "nta_ugc_net", "name": "UGC NET", "name_hi": "यूजीसी नेट", "full_name": "National Eligibility Test"},
            {"id": "nta_cuets", "name": "CUET UG", "name_hi": "सीयूईटी यूजी", "full_name": "Common University Entrance Test"},
            {"id": "nta_dsssb", "name": "NTA DSSSB", "name_hi": "एनटीए डीएसएसएसबी", "full_name": "Delhi Subordinate Services Board"},
        ],
    },
    "state": {
        "id": "state",
        "name": "State PSC / Exams",
        "name_hi": "राज्य लोक सेवा आयोग",
        "icon": "map",
        "color": "#00838F",
        "exams": [
            {"id": "bpsc", "name": "BPSC", "name_hi": "बीपीएससी", "full_name": "Bihar Public Service Commission"},
            {"id": "uppsc", "name": "UPPSC", "name_hi": "यूपीपीएससी", "full_name": "Uttar Pradesh Public Service Commission"},
            {"id": "rpsc", "name": "RPSC", "name_hi": "आरपीएससी", "full_name": "Rajasthan Public Service Commission"},
            {"id": "mppsc", "name": "MPPSC", "name_hi": "एमपीपीएससी", "full_name": "Madhya Pradesh Public Service Commission"},
            {"id": "ukpsc", "name": "UKPSC", "name_hi": "यूकेपीएससी", "full_name": "Uttarakhand Public Service Commission"},
            {"id": "wbpsc", "name": "WBPSC", "name_hi": "डब्ल्यूबीपीएससी", "full_name": "West Bengal Public Service Commission"},
        ],
    },
}

RESULTS_DATA = [
    {"id": 1, "exam_id": "ssc_cgl", "title": "SSC CGL 2025 Tier-1 Result", "title_hi": "एसएससी सीजीएल 2025 टायर-1 परिणाम", "result_date": "2025-12-15", "status": "declared", "link": "https://ssc.nic.in", "department": "SSC", "category": "ssc",
     "cutoff": {"general": 142, "obc": 132, "sc": 118, "st": 108, "ews": 138}},
    {"id": 2, "exam_id": "upsc_cse", "title": "UPSC CSE 2025 Final Result", "title_hi": "यूपीएससी सीएसई 2025 अंतिम परिणाम", "result_date": "2025-04-20", "status": "declared", "link": "https://upsc.gov.in", "department": "UPSC", "category": "upsc",
     "cutoff": {"general": 980, "obc": 940, "sc": 890, "st": 870, "ews": 960}},
    {"id": 3, "exam_id": "ibps_po", "title": "IBPS PO XII Mains Result", "title_hi": "आईबीपीएस पीओ XII मेन्स परिणाम", "result_date": "2025-01-15", "status": "declared", "link": "https://ibps.in", "department": "IBPS", "category": "ibps",
     "cutoff": {"general": 72, "obc": 66, "sc": 58, "st": 50, "ews": 68}},
    {"id": 4, "exam_id": "rrb_ntpc", "title": "RRB NTPC CBT-2 Result 2025", "title_hi": "आरआरबी एनटीपीसी सीबीटी-2 परिणाम 2025", "result_date": "2025-06-10", "status": "declared", "link": "https://rrbapply.gov.in", "department": "RRB", "category": "rrb",
     "cutoff": {"general": 68, "obc": 62, "sc": 54, "st": 48, "ews": 65}},
    {"id": 5, "exam_id": "nta_neet", "title": "NEET UG 2025 Result", "title_hi": "नीट यूजी 2025 परिणाम", "result_date": "2025-06-14", "status": "declared", "link": "https://nta.ac.in", "department": "NTA", "category": "nta",
     "cutoff": {"general": 720, "obc": 680, "sc": 600, "st": 550, "ews": 700}},
    {"id": 6, "exam_id": "bpsc", "title": "BPSC 70th Prelims Result", "title_hi": "बीपीएससी 70वीं प्रीलिम्स परिणाम", "result_date": "2025-03-25", "status": "declared", "link": "https://bpsc.bih.nic.in", "department": "BPSC", "category": "state",
     "cutoff": {"general": 110, "obc": 105, "sc": 95, "st": 90, "ews": 108}},
    {"id": 7, "exam_id": "ssc_chsl", "title": "SSC CHSL 2025 Tier-1 Result", "title_hi": "एसएससी सीएचएसएल 2025 टायर-1 परिणाम", "result_date": "2025-09-20", "status": "upcoming", "link": "https://ssc.nic.in", "department": "SSC", "category": "ssc",
     "cutoff": None},
    {"id": 8, "exam_id": "uppsc", "title": "UPPSC PCS 2025 Mains Result", "title_hi": "यूपीपीएससी पीसीएस 2025 मेन्स परिणाम", "result_date": "2025-08-30", "status": "upcoming", "link": "https://uppsc.up.nic.in", "department": "UPPSC", "category": "state",
     "cutoff": None},
]

ADMIT_CARDS = [
    {"id": 1, "exam_id": "ssc_cgl", "title": "SSC CGL 2025 Tier-2 Admit Card", "title_hi": "एसएससी सीजीएल 2025 टायर-2 एडमिट कार्ड", "release_date": "2025-11-01", "exam_date": "2025-11-15", "status": "released", "link": "https://ssc.nic.in", "department": "SSC", "category": "ssc"},
    {"id": 2, "exam_id": "ibps_po", "title": "IBPS PO XII Interview Call Letter", "title_hi": "आईबीपीएस पीओ XII साक्षात्कार कॉल लेटर", "release_date": "2025-01-20", "exam_date": "2025-02-05", "status": "released", "link": "https://ibps.in", "department": "IBPS", "category": "ibps"},
    {"id": 3, "exam_id": "rrb_ntpc", "title": "RRB NTPC CBT-3 Admit Card", "title_hi": "आरआरबी एनटीपीसी सीबीटी-3 एडमिट कार्ड", "release_date": "2025-07-10", "exam_date": "2025-07-25", "status": "upcoming", "link": "https://rrbapply.gov.in", "department": "RRB", "category": "rrb"},
    {"id": 4, "exam_id": "upsc_cse", "title": "UPSC CSE 2025 Interview e-Admit Card", "title_hi": "यूपीएससी सीएसई 2025 साक्षात्कार ई-एडमिट कार्ड", "release_date": "2025-03-10", "exam_date": "2025-03-20", "status": "released", "link": "https://upsc.gov.in", "department": "UPSC", "category": "upsc"},
    {"id": 5, "exam_id": "nta_neet", "title": "NEET UG 2025 Admit Card", "title_hi": "नीट यूजी 2025 एडमिट कार्ड", "release_date": "2025-05-01", "exam_date": "2025-05-05", "status": "released", "link": "https://nta.ac.in", "department": "NTA", "category": "nta"},
    {"id": 6, "exam_id": "ssc_chsl", "title": "SSC CHSL 2025 Tier-1 Admit Card", "title_hi": "एसएससी सीएचएसएल 2025 टायर-1 एडमिट कार्ड", "release_date": "2025-08-15", "exam_date": "2025-09-01", "status": "upcoming", "link": "https://ssc.nic.in", "department": "SSC", "category": "ssc"},
]

ANSWER_KEYS = [
    {"id": 1, "exam_id": "ssc_cgl", "title": "SSC CGL 2025 Tier-1 Answer Key", "title_hi": "एसएससी सीजीएल 2025 टायर-1 उत्तर कुंजी", "release_date": "2025-12-18", "challenge_deadline": "2025-12-22", "status": "final", "link": "https://ssc.nic.in", "department": "SSC", "category": "ssc"},
    {"id": 2, "exam_id": "ibps_po", "title": "IBPS PO XII Mains Answer Key", "title_hi": "आईबीपीएस पीओ XII मेन्स उत्तर कुंजी", "release_date": "2025-01-18", "challenge_deadline": "2025-01-22", "status": "final", "link": "https://ibps.in", "department": "IBPS", "category": "ibps"},
    {"id": 3, "exam_id": "rrb_ntpc", "title": "RRB NTPC CBT-2 Answer Key", "title_hi": "आरआरबी एनटीपीसी सीबीटी-2 उत्तर कुंजी", "release_date": "2025-06-15", "challenge_deadline": "2025-06-20", "status": "final", "link": "https://rrbapply.gov.in", "department": "RRB", "category": "rrb"},
    {"id": 4, "exam_id": "nta_ugc_net", "title": "UGC NET June 2025 Answer Key", "title_hi": "यूजीसी नेट जून 2025 उत्तर कुंजी", "release_date": "2025-07-05", "challenge_deadline": "2025-07-10", "status": "provisional", "link": "https://nta.ac.in", "department": "NTA", "category": "nta"},
    {"id": 5, "exam_id": "bpsc", "title": "BPSC 70th Prelims Answer Key", "title_hi": "बीपीएससी 70वीं प्रीलिम्स उत्तर कुंजी", "release_date": "2025-03-28", "challenge_deadline": "2025-04-01", "status": "final", "link": "https://bpsc.bih.nic.in", "department": "BPSC", "category": "state"},
]

CUTOFFS = [
    {"id": 1, "exam_id": "ssc_cgl", "title": "SSC CGL Tier-1 Cut-Off 2025", "title_hi": "एसएससी सीजीएल टायर-1 कटऑफ 2025", "year": 2025, "exam_level": "Tier-1",
     "cutoffs": {"general": 142, "obc": 132, "sc": 118, "st": 108, "ews": 138},
     "previous_year": {"2024": {"general": 140, "obc": 130, "sc": 115, "st": 105, "ews": 136}, "2023": {"general": 138, "obc": 128, "sc": 112, "st": 102, "ews": 134}}},
    {"id": 2, "exam_id": "ssc_cgl", "title": "SSC CGL Tier-2 Cut-Off 2024", "title_hi": "एसएससी सीजीएल टायर-2 कटऑफ 2024", "year": 2024, "exam_level": "Tier-2",
     "cutoffs": {"general": 320, "obc": 300, "sc": 270, "st": 250, "ews": 310},
     "previous_year": {"2023": {"general": 315, "obc": 295, "sc": 265, "st": 245, "ews": 305}}},
    {"id": 3, "exam_id": "ibps_po", "title": "IBPS PO XII Mains Cut-Off", "title_hi": "आईबीपीएस पीओ XII मेन्स कटऑफ", "year": 2025, "exam_level": "Mains",
     "cutoffs": {"general": 72, "obc": 66, "sc": 58, "st": 50, "ews": 68},
     "previous_year": {"2024": {"general": 70, "obc": 64, "sc": 56, "st": 48, "ews": 66}}},
    {"id": 4, "exam_id": "rrb_ntpc", "title": "RRB NTPC CBT-2 Cut-Off 2025", "title_hi": "आरआरबी एनटीपीसी सीबीटी-2 कटऑफ 2025", "year": 2025, "exam_level": "CBT-2",
     "cutoffs": {"general": 68, "obc": 62, "sc": 54, "st": 48, "ews": 65},
     "previous_year": {"2024": {"general": 65, "obc": 60, "sc": 52, "st": 46, "ews": 63}}},
    {"id": 5, "exam_id": "upsc_cse", "title": "UPSC CSE 2025 Prelims Cut-Off", "title_hi": "यूपीएससी सीएसई 2025 प्रीलिम्स कटऑफ", "year": 2025, "exam_level": "Prelims",
     "cutoffs": {"general": 98, "obc": 95, "sc": 85, "st": 80, "ews": 96},
     "previous_year": {"2024": {"general": 95, "obc": 92, "sc": 82, "st": 78, "ews": 93}, "2023": {"general": 92, "obc": 90, "sc": 80, "st": 75, "ews": 91}}},
    {"id": 6, "exam_id": "bpsc", "title": "BPSC 70th Prelims Cut-Off", "title_hi": "बीपीएससी 70वीं प्रीलिम्स कटऑफ", "year": 2025, "exam_level": "Prelims",
     "cutoffs": {"general": 110, "obc": 105, "sc": 95, "st": 90, "ews": 108},
     "previous_year": {"2024": {"general": 108, "obc": 102, "sc": 92, "st": 88, "ews": 106}, "2023": {"general": 105, "obc": 100, "sc": 90, "st": 85, "ews": 103}}},
    {"id": 7, "exam_id": "nta_neet", "title": "NEET UG 2025 Cut-Off (AIQ)", "title_hi": "नीट यूजी 2025 कटऑफ (AIQ)", "year": 2025, "exam_level": "All India",
     "cutoffs": {"general": 720, "obc": 680, "sc": 600, "st": 550, "ews": 700},
     "previous_year": {"2024": {"general": 715, "obc": 675, "sc": 595, "st": 545, "ews": 695}}},
]

INTERVIEWS = [
    {"id": 1, "exam_id": "upsc_cse", "title": "UPSC CSE 2025 Interview Schedule", "title_hi": "यूपीएससी सीएसई 2025 साक्षात्कार शेड्यूल", "start_date": "2025-03-20", "end_date": "2025-04-15", "venue": "Dholpur House, Shahjahan Road, New Delhi", "status": "completed", "link": "https://upsc.gov.in", "department": "UPSC", "category": "upsc",
     "documents": ["Original certificates", "Photo ID", "Photographs", "DAF Printout", "Experience certificates"]},
    {"id": 2, "exam_id": "ssc_cgl", "title": "SSC CGL 2025 Interview Schedule", "title_hi": "एसएससी सीजीएल 2025 साक्षात्कार शेड्यूल", "start_date": "2025-02-01", "end_date": "2025-02-28", "venue": "Regional SSC Offices across India", "status": "completed", "link": "https://ssc.nic.in", "department": "SSC", "category": "ssc",
     "documents": ["Original certificates", "Photo ID", "Photographs", "Admit Card", "Experience certificates"]},
    {"id": 3, "exam_id": "ibps_po", "title": "IBPS PO XII Interview Schedule", "title_hi": "आईबीपीएस पीओ XII साक्षात्कार शेड्यूल", "start_date": "2025-02-05", "end_date": "2025-02-20", "venue": "Participating Banks across India", "status": "completed", "link": "https://ibps.in", "department": "IBPS", "category": "ibps",
     "documents": ["Original certificates", "Photo ID", "Photographs", "Call Letter", "Bank Challan"]},
    {"id": 4, "exam_id": "bpsc", "title": "BPSC 70th Interview Schedule", "title_hi": "बीपीएससी 70वीं साक्षात्कार शेड्यूल", "start_date": "2025-05-10", "end_date": "2025-06-15", "venue": "BPSC Office, Patna, Bihar", "status": "upcoming", "link": "https://bpsc.bih.nic.in", "department": "BPSC", "category": "state",
     "documents": ["Original certificates", "Photo ID", "Photographs", "Experience certificates", "NOC if employed"]},
]

EXAM_CALENDAR = [
    {"id": 1, "exam_id": "ssc_cgl", "title": "SSC CGL 2026 Application", "title_hi": "एसएससी सीजीएल 2026 आवेदन", "event_type": "registration", "start_date": "2026-01-10", "end_date": "2026-02-10", "exam_date": "2026-04-15", "status": "upcoming"},
    {"id": 2, "exam_id": "upsc_cse", "title": "UPSC CSE 2026 Notification", "title_hi": "यूपीएससी सीएसई 2026 अधिसूचना", "event_type": "notification", "start_date": "2026-02-01", "end_date": "2026-02-21", "exam_date": "2026-05-25", "status": "upcoming"},
    {"id": 3, "exam_id": "ibps_po", "title": "IBPS PO XIII Notification", "title_hi": "आईबीपीएस पीओ XIII अधिसूचना", "event_type": "notification", "start_date": "2026-07-01", "end_date": "2026-07-21", "exam_date": "2026-10-15", "status": "upcoming"},
    {"id": 4, "exam_id": "rrb_ntpc", "title": "RRB NTPC 2026 Application", "title_hi": "आरआरबी एनटीपीसी 2026 आवेदन", "event_type": "registration", "start_date": "2026-03-01", "end_date": "2026-03-30", "exam_date": "2026-06-15", "status": "upcoming"},
    {"id": 5, "exam_id": "nta_neet", "title": "NEET UG 2026 Application", "title_hi": "नीट यूजी 2026 आवेदन", "event_type": "registration", "start_date": "2026-02-01", "end_date": "2026-03-01", "exam_date": "2026-05-05", "status": "upcoming"},
]


@router.get("")
def get_exam_categories():
    return list(EXAM_DATABASE.values())


@router.get("/{category}")
def get_exams_by_category(category: str):
    cat = EXAM_DATABASE.get(category)
    if not cat:
        return {"error": "Category not found"}
    return cat


@router.get("/results/list")
def get_results(
    category: Optional[str] = Query(None),
    exam_id: Optional[str] = Query(None),
):
    results = RESULTS_DATA
    if category:
        results = [r for r in results if r["category"] == category]
    if exam_id:
        results = [r for r in results if r["exam_id"] == exam_id]
    return results


@router.get("/results/{result_id}")
def get_result_detail(result_id: int):
    for r in RESULTS_DATA:
        if r["id"] == result_id:
            return r
    return {"error": "Result not found"}


@router.get("/admit-cards/list")
def get_admit_cards(
    category: Optional[str] = Query(None),
    exam_id: Optional[str] = Query(None),
):
    cards = ADMIT_CARDS
    if category:
        cards = [c for c in cards if c["category"] == category]
    if exam_id:
        cards = [c for c in cards if c["exam_id"] == exam_id]
    return cards


@router.get("/answer-keys/list")
def get_answer_keys(
    category: Optional[str] = Query(None),
    exam_id: Optional[str] = Query(None),
):
    keys = ANSWER_KEYS
    if category:
        keys = [k for k in keys if k["category"] == category]
    if exam_id:
        keys = [k for k in keys if k["exam_id"] == exam_id]
    return keys


@router.get("/cutoffs/list")
def get_cutoffs(
    category: Optional[str] = Query(None),
    exam_id: Optional[str] = Query(None),
    year: Optional[int] = Query(None),
):
    data = CUTOFFS
    if category:
        data = [c for c in data if _get_exam_category(c["exam_id"]) == category]
    if exam_id:
        data = [c for c in data if c["exam_id"] == exam_id]
    if year:
        data = [c for c in data if c["year"] == year]
    return data


@router.get("/cutoffs/{cutoff_id}")
def get_cutoff_detail(cutoff_id: int):
    for c in CUTOFFS:
        if c["id"] == cutoff_id:
            return c
    return {"error": "Cutoff not found"}


@router.get("/interviews/list")
def get_interviews(
    category: Optional[str] = Query(None),
    exam_id: Optional[str] = Query(None),
):
    data = INTERVIEWS
    if category:
        data = [i for i in data if i["category"] == category]
    if exam_id:
        data = [i for i in data if i["exam_id"] == exam_id]
    return data


@router.get("/calendar/list")
def get_exam_calendar():
    return EXAM_CALENDAR


@router.get("/search")
def search_exams(q: str = Query(...)):
    results = []
    query = q.lower()
    for cat_id, cat in EXAM_DATABASE.items():
        for exam in cat["exams"]:
            if query in exam["name"].lower() or query in exam["full_name"].lower() or query in exam.get("name_hi", "").lower():
                results.append({**exam, "category_id": cat_id, "category_name": cat["name"]})

    for r in RESULTS_DATA:
        if query in r["title"].lower() or query in r["title_hi"].lower():
            results.append({"type": "result", **r})

    for c in ADMIT_CARDS:
        if query in c["title"].lower() or query in c["title_hi"].lower():
            results.append({"type": "admit_card", **c})

    return results


def _get_exam_category(exam_id: str) -> str:
    for cat_id, cat in EXAM_DATABASE.items():
        for exam in cat["exams"]:
            if exam["id"] == exam_id:
                return cat_id
    return "other"
