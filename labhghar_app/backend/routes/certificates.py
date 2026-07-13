from fastapi import APIRouter, Query
from typing import Optional

router = APIRouter(prefix="/api/certificates", tags=["certificates"])

CERTIFICATES = [
    {
        "id": "caste_sc",
        "name": "SC/ST Caste Certificate",
        "name_hi": "एससी/एसटी जाति प्रमाण पत्र",
        "icon": "people",
        "color": "#6A1B9A",
        "category": "Caste",
        "description": "Required for SC/ST category benefits in government schemes, education, and employment.",
        "description_hi": "सरकारी योजनाओं, शिक्षा और रोजगार में एससी/एसटी श्रेणी के लाभ के लिए आवश्यक।",
        "validity": "Lifetime",
        "validity_hi": "आजीवन",
        "fee": "Free / Rs. 10-50 (varies by state)",
        "fee_hi": "मुफ्त / Rs. 10-50 (राज्य के अनुसार)",
        "processing_time": "15-30 days",
        "processing_time_hi": "15-30 दिन",
        "documents": ["Aadhaar Card", "Father's Caste Certificate", "Ration Card", "Self Declaration", "Passport Photo", "Address Proof"],
        "documents_hi": ["आधार कार्ड", "पिता का जाति प्रमाण पत्र", "राशन कार्ड", "स्व-घोषणा", "पासपोर्ट फोटो", "पते का प्रमाण"],
        "steps": [
            {"step": 1, "title": "Online Application", "title_hi": "ऑनलाइन आवेदन", "description": "Visit your state's e-District portal or Common Service Centre (CSC). Fill the online application form for Caste Certificate.", "description_hi": "अपने राज्य के ई-डिस्ट्रिक्ट पोर्टल या सीएससी पर जाएं। जाति प्रमाण पत्र के लिए ऑनलाइन आवेदन फॉर्म भरें।"},
            {"step": 2, "title": "Document Upload", "title_hi": "दस्तावेज अपलोड", "description": "Upload scanned copies of Aadhaar, father's caste certificate, ration card, and passport photo.", "description_hi": "आधार, पिता का जाति प्रमाण पत्र, राशन कार्ड और पासपोर्ट फोटो की स्कैन कॉपी अपलोड करें।"},
            {"step": 3, "title": "Fee Payment", "title_hi": "शुल्क भुगतान", "description": "Pay the processing fee online (if applicable). Most states charge Rs. 10-50.", "description_hi": "प्रसंस्करण शुल्क ऑनलाइन जमा करें। अधिकांश राज्य Rs. 10-50 लेते हैं।"},
            {"step": 4, "title": "Verification", "title_hi": "सत्यापन", "description": "Your application will be verified by the Tehsildar/SDM office. They may visit your area for verification.", "description_hi": "आपका आवेदन तहसीलदार/एसडीएम कार्यालय द्वारा सत्यापित किया जाएगा।"},
            {"step": 5, "title": "Certificate Collection", "title_hi": "प्रमाण पत्र प्राप्ति", "description": "Collect your certificate from the Tehsil office or download from e-District portal.", "description_hi": "तहसील कार्यालय से प्रमाण पत्र लें या ई-डिस्ट्रिक्ट पोर्टल से डाउनलोड करें।"}
        ],
        "apply_links": {
            "national": "https://services.india.gov.in",
            "up": "https://edistrict.up.gov.in",
            "mp": "https://mp.gov.in",
            "rajasthan": "https://emitra.rajasthan.gov.in",
            "bihar": "https://state.bihar.gov.in/citizen/CitizenHome.html",
            "maharashtra": "https://aaple Sarkar.mahaonline.gov.in",
        }
    },
    {
        "id": "caste_obc",
        "name": "OBC Certificate",
        "name_hi": "ओबीसी प्रमाण पत्र",
        "icon": "people",
        "color": "#1565C0",
        "category": "Caste",
        "description": "Required for OBC category benefits. Includes Non-Creamy Layer certificate for central schemes.",
        "description_hi": "ओबीसी श्रेणी के लाभ के लिए आवश्यक। केंद्रीय योजनाओं के लिए नॉन-क्रीमी लेयर शामिल।",
        "validity": "1 year (Non-Creamy Layer)",
        "validity_hi": "1 वर्ष (नॉन-क्रीमी लेयर)",
        "fee": "Free / Rs. 10-50",
        "fee_hi": "मुफ्त / Rs. 10-50",
        "processing_time": "15-30 days",
        "processing_time_hi": "15-30 दिन",
        "documents": ["Aadhaar Card", "Father's OBC Certificate", "Income Certificate", "Ration Card", "Self Declaration", "Passport Photo"],
        "documents_hi": ["आधार कार्ड", "पिता का ओबीसी प्रमाण पत्र", "आय प्रमाण पत्र", "राशन कार्ड", "स्व-घोषणा", "पासपोर्ट फोटो"],
        "steps": [
            {"step": 1, "title": "Apply Online", "title_hi": "ऑनलाइन आवेदन", "description": "Visit state e-District portal. Apply for OBC Certificate + Non-Creamy Layer.", "description_hi": "राज्य ई-डिस्ट्रिक्ट पोर्टल पर जाएं। ओबीसी + नॉन-क्रीमी लेयर के लिए आवेदन करें।"},
            {"step": 2, "title": "Income Proof", "title_hi": "आय प्रमाण", "description": "Attach income certificate showing family income below Rs. 8 Lakhs (for Non-Creamy Layer).", "description_hi": "आय प्रमाण पत्र लगाएं जिसमें पारिवारिक आय Rs. 8 लाख से कम हो।"},
            {"step": 3, "title": "Verification & Collection", "title_hi": "सत्यापन और संग्रह", "description": "After verification, collect from Tehsil office or download online.", "description_hi": "सत्यापन के बाद, तहसील कार्यालय से लें या ऑनलाइन डाउनलोड करें।"}
        ],
        "apply_links": {
            "national": "https://services.india.gov.in",
            "up": "https://edistrict.up.gov.in",
            "mp": "https://mp.gov.in",
        }
    },
    {
        "id": "income",
        "name": "Income Certificate",
        "name_hi": "आय प्रमाण पत्र",
        "icon": "cash",
        "color": "#2E7D32",
        "category": "Income",
        "description": "Required for EWS, BPL, and income-based schemes. Proves annual family income.",
        "description_hi": "ईडब्ल्यूएस, बीपीएल और आय-आधारित योजनाओं के लिए आवश्यक। वार्षिक पारिवारिक आय प्रमाणित करता है।",
        "validity": "1 year",
        "validity_hi": "1 वर्ष",
        "fee": "Free / Rs. 10-25",
        "fee_hi": "मुफ्त / Rs. 10-25",
        "processing_time": "7-15 days",
        "processing_time_hi": "7-15 दिन",
        "documents": ["Aadhaar Card", "Ration Card", "Salary Slip / ITR", "Self Declaration", "Passport Photo", "Address Proof"],
        "documents_hi": ["आधार कार्ड", "राशन कार्ड", "वेतन पर्ची / आईटीआर", "स्व-घोषणा", "पासपोर्ट फोटो", "पते का प्रमाण"],
        "steps": [
            {"step": 1, "title": "Online Application", "title_hi": "ऑनलाइन आवेदन", "description": "Visit e-District portal or CSC. Fill income certificate application.", "description_hi": "ई-डिस्ट्रिक्ट पोर्टल या सीएससी पर जाएं। आय प्रमाण पत्र आवेदन भरें।"},
            {"step": 2, "title": "Income Proof Upload", "title_hi": "आय प्रमाण अपलोड", "description": "Upload salary slip, ITR, or employer certificate as income proof.", "description_hi": "वेतन पर्ची, आईटीआर, या नियोक्ता प्रमाण पत्र अपलोड करें।"},
            {"step": 3, "title": "Verification & Issue", "title_hi": "सत्यापन और जारी", "description": "Tehsildar verifies and issues certificate. Download from portal.", "description_hi": "तहसीलदार सत्यापित करता है और प्रमाण पत्र जारी करता है।"}
        ],
        "apply_links": {
            "national": "https://services.india.gov.in",
            "up": "https://edistrict.up.gov.in",
        }
    },
    {
        "id": "ews",
        "name": "EWS Certificate",
        "name_hi": "ईडब्ल्यूएस प्रमाण पत्र",
        "icon": "heart",
        "color": "#E65100",
        "category": "Income",
        "description": "Economically Weaker Section certificate for 10% reservation in education and government jobs.",
        "description_hi": "शिक्षा और सरकारी नौकरियों में 10% आरक्षण के लिए आर्थिक रूप से कमजोर वर्ग प्रमाण पत्र।",
        "validity": "1 year",
        "validity_hi": "1 वर्ष",
        "fee": "Free / Rs. 10-25",
        "fee_hi": "मुफ्त / Rs. 10-25",
        "processing_time": "7-15 days",
        "processing_time_hi": "7-15 दिन",
        "documents": ["Aadhaar Card", "Income Certificate (below Rs. 8L)", "Land Property Declaration", "Ration Card", "Passport Photo"],
        "documents_hi": ["आधार कार्ड", "आय प्रमाण पत्र (Rs. 8L से नीचे)", "भूमि संपत्ति घोषणा", "राशन कार्ड", "पासपोर्ट फोटो"],
        "steps": [
            {"step": 1, "title": "Apply at Tehsil", "title_hi": "तहसील में आवेदन", "description": "Apply online or visit Tehsil office with income certificate and property declaration.", "description_hi": "ऑनलाइन आवेदन करें या तहसील कार्यालय में आय प्रमाण और संपत्ति घोषणा लेकर जाएं।"},
            {"step": 2, "title": "Verification", "title_hi": "सत्यापन", "description": "Revenue department verifies your income and property details.", "description_hi": "राजस्व विभाग आपकी आय और संपत्ति विवरण सत्यापित करता है।"},
            {"step": 3, "title": "Certificate Issue", "title_hi": "प्रमाण पत्र जारी", "description": "Certificate is issued. Valid for 1 year. Must be renewed annually.", "description_hi": "प्रमाण पत्र जारी होता है। 1 वर्ष वैध। हर साल नवीनीकरण जरूरी।"}
        ],
        "apply_links": {
            "national": "https://services.india.gov.in",
        }
    },
    {
        "id": "domicile",
        "name": "Domicile / Residence Certificate",
        "name_hi": "निवास प्रमाण पत्र",
        "icon": "home",
        "color": "#00838F",
        "category": "Residence",
        "description": "Proves your residence in a state/district. Required for state quotas in jobs and education.",
        "description_hi": "राज्य/जिले में निवास प्रमाणित करता है। नौकरियों और शिक्षा में राज्य कोटा के लिए आवश्यक।",
        "validity": "Lifetime (some states: 3 years)",
        "validity_hi": "आजीवन (कुछ राज्य: 3 वर्ष)",
        "fee": "Free / Rs. 10-25",
        "fee_hi": "मुफ्त / Rs. 10-25",
        "processing_time": "7-15 days",
        "processing_time_hi": "7-15 दिन",
        "documents": ["Aadhaar Card", "Ration Card", "Utility Bills (Electricity/Water)", "Property Documents / Rent Agreement", "Passport Photo"],
        "documents_hi": ["आधार कार्ड", "राशन कार्ड", "उपयोगिता बिल (बिजली/पानी)", "संपत्ति दस्तावेज / किराया समझौता", "पासपोर्ट फोटो"],
        "steps": [
            {"step": 1, "title": "Online/Offline Application", "title_hi": "ऑनलाइन/ऑफलाइन आवेदन", "description": "Apply through e-District portal or visit Tehsil with required documents.", "description_hi": "ई-डिस्ट्रिक्ट पोर्टल से आवेदन करें या आवश्यक दस्तावेजों के साथ तहसील जाएं।"},
            {"step": 2, "title": "Address Verification", "title_hi": "पता सत्यापन", "description": "Local police patwari verifies your residential address.", "description_hi": "स्थानीय पटवारी आपके निवास पते का सत्यापन करता है।"},
            {"step": 3, "title": "Certificate Collection", "title_hi": "प्रमाण पत्र संग्रह", "description": "Collect from Tehsil office or download online.", "description_hi": "तहसील कार्यालय से लें या ऑनलाइन डाउनलोड करें।"}
        ],
        "apply_links": {
            "national": "https://services.india.gov.in",
            "up": "https://edistrict.up.gov.in",
        }
    },
    {
        "id": "disability",
        "name": "Disability Certificate (Divyang)",
        "name_hi": "दिव्यांगता प्रमाण पत्र",
        "icon": "accessibility",
        "color": "#AD1457",
        "category": "Disability",
        "description": "Required for disability quota in government jobs and education. Also needed for UDID card.",
        "description_hi": "सरकारी नौकरियों और शिक्षा में दिव्यांगता कोटा के लिए आवश्यक। यूडीआईडी कार्ड के लिए भी जरूरी।",
        "validity": "Lifetime (40%+ disability) / 5 years (below 40%)",
        "validity_hi": "आजीवन (40%+ दिव्यांगता) / 5 वर्ष (40% से नीचे)",
        "fee": "Free",
        "fee_hi": "मुफ्त",
        "processing_time": "15-30 days",
        "processing_time_hi": "15-30 दिन",
        "documents": ["Aadhaar Card", "Medical Certificate from Govt Hospital", "Passport Photo", "Address Proof"],
        "documents_hi": ["आधार कार्ड", "सरकारी अस्पताल से मेडिकल सर्टिफिकेट", "पासपोर्ट फोटो", "पते का प्रमाण"],
        "steps": [
            {"step": 1, "title": "Medical Examination", "title_hi": "चिकित्सा परीक्षा", "description": "Visit designated government hospital. Get medical examination by specialist board.", "description_hi": "निर्धारित सरकारी अस्पताल में जाएं। विशेषज्ञ बोर्ड से चिकित्सा परीक्षण कराएं।"},
            {"step": 2, "title": "Online Application", "title_hi": "ऑनलाइन आवेदन", "description": "Apply through UDID portal (www.udid.gov.in) or e-District portal.", "description_hi": "यूडीआईडी पोर्टल या ई-डिस्ट्रिक्ट पोर्टल से आवेदन करें।"},
            {"step": 3, "title": "Certificate Issue", "title_hi": "प्रमाण पत्र जारी", "description": "Certificate issued after verification. Apply for UDID card simultaneously.", "description_hi": "सत्यापन के बाद प्रमाण पत्र जारी। साथ में यूडीआईडी कार्ड के लिए आवेदन करें।"}
        ],
        "apply_links": {
            "national": "https://www.udid.gov.in",
        }
    },
    {
        "id": "non_creamy_layer",
        "name": "Non-Creamy Layer Certificate",
        "name_hi": "नॉन-क्रीमी लेयर प्रमाण पत्र",
        "icon": "layers",
        "color": "#4527A0",
        "category": "Caste",
        "description": "Special OBC certificate for central government schemes. Family income must be below Rs. 8 Lakhs.",
        "description_hi": "केंद्र सरकार की योजनाओं के लिए विशेष ओबीसी प्रमाण पत्र। पारिवारिक आय Rs. 8 लाख से कम होनी चाहिए।",
        "validity": "1 year",
        "validity_hi": "1 वर्ष",
        "fee": "Rs. 10-50",
        "fee_hi": "Rs. 10-50",
        "processing_time": "15-30 days",
        "processing_time_hi": "15-30 दिन",
        "documents": ["Aadhaar Card", "OBC Certificate", "Income Certificate", "Salary Slip / ITR", "Father's Employment Proof", "Passport Photo"],
        "documents_hi": ["आधार कार्ड", "ओबीसी प्रमाण पत्र", "आय प्रमाण पत्र", "वेतन पर्ची / आईटीआर", "पिता का रोजगार प्रमाण", "पासपोर्ट फोटो"],
        "steps": [
            {"step": 1, "title": "Gather Documents", "title_hi": "दस्तावेज इकट्ठा करें", "description": "Collect OBC certificate, income proof, family details.", "description_hi": "ओबीसी प्रमाण पत्र, आय प्रमाण, परिवार विवरण इकट्ठा करें।"},
            {"step": 2, "title": "Apply at Tehsil", "title_hi": "तहसील में आवेदन", "description": "Apply online or at Tehsil office. Mention purpose (central govt scheme).", "description_hi": "ऑनलाइन या तहसील कार्यालय में आवेदन करें। उद्देश्य बताएं।"},
            {"step": 3, "title": "Annual Renewal", "title_hi": "वार्षिक नवीनीकरण", "description": "Must renew every year. Set reminder for renewal.", "description_hi": "हर साल नवीनीकरण जरूरी। नवीनीकरण का रिमाइंडर सेट करें।"}
        ],
        "apply_links": {
            "national": "https://services.india.gov.in",
        }
    },
]


@router.get("")
def get_certificates(category: Optional[str] = Query(None)):
    certs = CERTIFICATES
    if category:
        certs = [c for c in certs if c["category"] == category]
    return certs


@router.get("/categories")
def get_certificate_categories():
    cats = list(set(c["category"] for c in CERTIFICATES))
    return [{"id": c.lower(), "name": c} for c in cats]


@router.get("/{cert_id}")
def get_certificate_detail(cert_id: str):
    for c in CERTIFICATES:
        if c["id"] == cert_id:
            return c
    return {"error": "Certificate not found"}


@router.get("/search/{query}")
def search_certificates(query: str):
    q = query.lower()
    return [c for c in CERTIFICATES if q in c["name"].lower() or q in c["name_hi"].lower() or q in c["category"].lower()]
