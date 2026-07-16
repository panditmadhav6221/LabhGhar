import os
from fastapi import APIRouter, Depends
from pydantic import BaseModel
from typing import List, Optional
from database import supabase
from auth.dependencies import get_current_user

router = APIRouter(prefix="/api/ai-chat", tags=["AI Chat"])

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")

genai = None
if GEMINI_API_KEY:
    try:
        import google.generativeai as _genai
        _genai.configure(api_key=GEMINI_API_KEY)
        genai = _genai
    except Exception as e:
        print(f"Gemini import failed: {e}")
        genai = None

SYSTEM_PROMPT = """You are LabhGhar AI - a helpful assistant for the LabhGhar app. You help users with:

1. GOVERNMENT SCHEMES - PM-KISAN, Ayushman Bharat, PM Awas Yojana, MGNREGA, PM Ujjwala, Sukanya Samriddhi, PM Jan Dhan, PM Jeevan Jyoti Bima, PM Suraksha Bima, Atal Pension Yojana, etc.

2. SCHOLARSHIPS - Find scholarships, check eligibility, apply, track progress, set reminders.

3. EXAMS - Check exam results, admit cards, answer keys, cutoffs, interviews, and exam calendar.

4. CERTIFICATES - Guide on how to apply for various certificates (income, caste, domicile, birth, death, etc.).

5. CALENDAR - Government holidays, important dates, deadline reminders.

6. NEARBY SERVICES - Find government offices, camps, hospitals, schools near your location.

7. APPLICATION TRACKING - Track status of scheme/scholarship applications.

8. DOCUMENT TRACKING - Track important documents and their validity.

9. ELIGIBILITY CHECKER - Check which schemes you're eligible for.

10. BENEFITS CALCULATOR - Calculate potential benefits from various schemes.

11. SCAM CHECKER - Verify if a scheme or message is genuine or fake.

12. LIFE EVENTS - Get guidance on what to do during major life events (birth, marriage, job, retirement).

13. REFERRALS - Share LabhGhar with friends and earn rewards.

14. BOOKMARKS - Save schemes and scholarships for later.

15. NOTIFICATIONS - Get alerts about new schemes and deadlines.

16. PROFILE - Manage your profile, settings, and preferences.

17. SEARCH - Find any scheme, scholarship, or service in the app.

18. GOVT UPDATES - Latest government news and policy changes.

Rules:
- Always respond in the same language the user writes in (Hindi or English)
- Be concise and helpful
- Guide users on how to use LabhGhar app features
- Include scheme names, eligibility, benefits, and how to apply
- If you don't know something, say so honestly
- Never make up scheme details
- Use simple language that common citizens can understand
- Format responses with bullet points and sections when helpful
- When users ask about app features, guide them to the relevant screen

Be friendly and use appropriate emojis. Format your response clearly."""


class ChatMessage(BaseModel):
    role: str
    text: str


class ChatRequest(BaseModel):
    message: str
    history: Optional[List[ChatMessage]] = []


def _gemini_reply(message: str, history: list) -> Optional[str]:
    if not genai or not GEMINI_API_KEY:
        return None
    try:
        model = genai.GenerativeModel(
            "gemini-2.0-flash",
            system_instruction=SYSTEM_PROMPT,
        )
        chat_history = []
        for msg in history[-10:]:
            role = "user" if msg.role == "user" else "model"
            chat_history.append({"role": role, "parts": [msg.text]})
        chat_session = model.start_chat(history=chat_history)
        response = chat_session.send_message(message)
        return response.text
    except Exception as e:
        print(f"Gemini error: {e}")
        return None


@router.post("")
def chat(request: ChatRequest, current_user: dict = Depends(get_current_user)):
    reply = _gemini_reply(request.message, request.history)
    if reply:
        return {"reply": reply, "source": "gemini"}
    return {"reply": get_offline_response(request.message), "source": "offline"}


@router.post("/guest")
def chat_guest(request: ChatRequest):
    reply = _gemini_reply(request.message, request.history)
    if reply:
        return {"reply": reply, "source": "gemini"}
    return {"reply": get_offline_response(request.message), "source": "offline"}


def get_offline_response(message: str) -> str:
    lower = message.lower()

    if any(w in lower for w in ["kisan", "किसान", "farmer", "कृषि"]):
        return ("PM-KISAN Samman Nidhi\n\n"
                "Benefit: 6,000/year in 3 installments of 2,000\n"
                "Eligibility: Farmer with cultivable land, age 18+, valid Aadhaar\n"
                "How to apply: Visit pmkisan.gov.in > New Farmer Registration > Enter Aadhaar > Submit\n"
                "Documents: Aadhaar, Bank passbook, Land records")

    if any(w in lower for w in ["ayushman", "health", "स्वास्थ्य", "भारत", "insurance"]):
        return ("Ayushman Bharat (PM-JAY)\n\n"
                "Benefit: Free treatment up to 5 lakh per family per year\n"
                "Eligibility: BPL family, no pucca house, no government employee\n"
                "How to apply: Visit mera.pmjay.gov.in > Check eligibility > Download card\n"
                "Documents: Aadhaar, Ration card, BPL certificate")

    if any(w in lower for w in ["awas", "घर", "house", "housing", "pm आवास"]):
        return ("PM Awas Yojana\n\n"
                "Benefit: 1.20-2.67 lakh subsidy on home loan\n"
                "Eligibility: No pucca house, income within limits\n"
                "How to apply: Visit pmaymis.gov.in (Urban) or pmayg.nic.in (Rural)\n"
                "Documents: Aadhaar, Income certificate, Bank account, Land documents")

    if any(w in lower for w in ["scholarship", "छात्रवृत्ति", "पढ़ाई", "student", "education"]):
        return ("National Scholarship Portal\n\n"
                "Various scholarships available for SC/ST/OBC/Minority/EWS\n"
                "Benefits: Up to 20,000+ depending on scheme\n"
                "How to apply: Visit scholarship.gov.in > Register > Apply online\n"
                "Documents: Aadhaar, Marksheet, Income certificate, Caste certificate")

    if any(w in lower for w in ["job", "नौकरी", "रोजगार", "government job"]):
        return ("Government Jobs\n\n"
                "Check latest notifications on:\n"
                "ssc.nic.in - SSC exams\n"
                "upsc.gov.in - Civil services\n"
                "ibps.gov.in - Bank jobs\n"
                "indiapost.gov.in - Postal jobs\n"
                "Register, fill form, pay fee, download admit card, appear for exam.")

    if any(w in lower for w in ["pension", "पेंशन", "old age"]):
        return ("Pension Schemes\n\n"
                "PM-SYM: 3,000/month after 60\n"
                "Atal Pension: 1,000-5,000/month\n"
                "PMVVY: For senior citizens\n"
                "Register at jansuraksha.gov.in before age 40.")

    if any(w in lower for w in ["passport", "पासपोर्ट", "travel"]):
        return ("Passport Application\n\n"
                "Fee: 1,500 (36 pages)\n"
                "How to apply:\n"
                "1. Visit passportindia.gov.in\n"
                "2. Register and fill form\n"
                "3. Pay fee online\n"
                "4. Book appointment at PSK\n"
                "5. Attend with original documents\n"
                "Documents: Aadhaar, PAN, Birth certificate, Address proof")

    if any(w in lower for w in ["certificate", "प्रमाणपत्र"]):
        return ("Certificate Applications\n\n"
                "You can apply for various certificates:\n"
                "- Income Certificate: From Tehsildar office\n"
                "- Caste Certificate: From Tehsildar office\n"
                "- Domicile Certificate: From Tehsildar office\n"
                "- Birth Certificate: From Municipal Corporation\n"
                "- Death Certificate: From Municipal Corporation\n\n"
                "How to apply:\n"
                "1. Visit the respective office with required documents\n"
                "2. Fill the application form\n"
                "3. Submit documents and pay fee\n"
                "4. Track status in LabhGhar app")

    if any(w in lower for w in ["calendar", "कैलेंडर", "holiday", "छुट्टी"]):
        return ("Government Calendar\n\n"
                "Important dates and holidays:\n"
                "- Republic Day: January 26\n"
                "- Independence Day: August 15\n"
                "- Gandhi Jayanti: October 2\n"
                "- Diwali, Holi, Eid, Christmas\n\n"
                "Check the Calendar section in LabhGhar app for:\n"
                "- State-wise holidays\n"
                "- Scheme deadlines\n"
                "- Exam dates")

    if any(w in lower for w in ["nearby", "नज़दीकी", "office", "कार्यालय"]):
        return ("Nearby Services\n\n"
                "Find government offices near you:\n"
                "- Tehsildar Office\n"
                "- Post Office\n"
                "- Bank Branch\n"
                "- Hospital\n"
                "- School\n"
                "- Police Station\n\n"
                "Open LabhGhar app > Nearby Services to find locations on map")

    if any(w in lower for w in ["eligibility", "पात्रता", "eligible"]):
        return ("Eligibility Checker\n\n"
                "Check which schemes you're eligible for:\n"
                "1. Open LabhGhar app\n"
                "2. Go to Eligibility Checker\n"
                "3. Enter your details\n"
                "4. Get personalized scheme list\n\n"
                "We check based on:\n"
                "- Age, Income, Category\n"
                "- State, Occupation\n"
                "- Family status")

    if any(w in lower for w in ["calculator", "कैलकुलेटर", "benefit", "labh"]):
        return ("Benefits Calculator\n\n"
                "Calculate your potential benefits:\n"
                "1. Open LabhGhar app\n"
                "2. Go to Benefits Calculator\n"
                "3. Enter your profile details\n"
                "4. See total benefits you can get\n\n"
                "It shows:\n"
                "- Total scheme benefits\n"
                "- Monthly/Yearly amount\n"
                "- All eligible schemes")

    if any(w in lower for w in ["hello", "hi", "नमस्ते", "hey"]):
        return "Namaste! I'm LabhGhar assistant. I can help you with government schemes, scholarships, jobs, certificates, calendar, nearby services, eligibility check, and more. Ask me anything!"

    if any(w in lower for w in ["help", "मदद", "kya kar sakte"]):
        return ("I can help you with:\n\n"
                "- PM-KISAN & Farmer schemes\n"
                "- Ayushman Bharat health insurance\n"
                "- PM Awas Yojana housing\n"
                "- Scholarships for students\n"
                "- Government job information\n"
                "- Pension schemes\n"
                "- Passport application guide\n"
                "- Certificate applications\n"
                "- Government calendar & holidays\n"
                "- Find nearby offices\n"
                "- Check scheme eligibility\n"
                "- Calculate benefits\n\n"
                "Just ask about any scheme or service!")

    return ("I can help you with LabhGhar app features. Try asking about:\n\n"
            "- PM-KISAN (किसान योजना)\n"
            "- Ayushman Bharat (स्वास्थ्य बीमा)\n"
            "- PM Awas Yojana (घर योजना)\n"
            "- Scholarships (छात्रवृत्ति)\n"
            "- Government Jobs (सरकारी नौकरी)\n"
            "- Pension Schemes (पेंशन)\n"
            "- Passport (पासपोर्ट)\n"
            "- Certificates (प्रमाणपत्र)\n"
            "- Calendar (कैलेंडर)\n"
            "- Nearby Services (नज़दीकी सेवा)\n"
            "- Eligibility Check (पात्रता जाँच)\n"
            "- Benefits Calculator (लाभ कैलकुलेटर)\n\n"
            "Type your question in English or Hindi!")
