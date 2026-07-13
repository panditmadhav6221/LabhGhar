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

SYSTEM_PROMPT = """You are LabhGhar AI - a helpful assistant for Indian government schemes, scholarships, jobs, and services.

Rules:
- Always respond in the same language the user writes in (Hindi or English)
- Be concise and helpful
- Provide accurate information about government schemes
- Include scheme names, eligibility, benefits, and how to apply
- If you don't know something, say so honestly
- Never make up scheme details
- Use simple language that common citizens can understand
- Format responses with bullet points and sections when helpful

Key government schemes you know about:
- PM-KISAN: 6,000/year for farmers
- Ayushman Bharat: 5 lakh health insurance
- PM Awas Yojana: Housing for all
- MGNREGA: 100 days guaranteed employment
- PM Ujjwala: Free LPG connections
- Sukanya Samriddhi: Girl child savings scheme
- PM Jan Dhan: Zero balance bank accounts
- PM Jeevan Jyoti Bima: Life insurance 2 lakh
- PM Suraksha Bima: Accidental insurance 2 lakh
- Atal Pension Yojana: Pension after 60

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

    if any(w in lower for w in ["hello", "hi", "नमस्ते", "hey"]):
        return "Namaste! I'm LabhGhar assistant. I can help you with government schemes, scholarships, jobs, and services. Ask me anything!"

    if any(w in lower for w in ["help", "मदद", "kya kar sakte"]):
        return ("I can help you with:\n\n"
                "- PM-KISAN & Farmer schemes\n"
                "- Ayushman Bharat health insurance\n"
                "- PM Awas Yojana housing\n"
                "- Scholarships for students\n"
                "- Government job information\n"
                "- Pension schemes\n"
                "- Passport application guide\n\n"
                "Just ask about any scheme or service!")

    return ("I can help you with Indian government schemes. Try asking about:\n\n"
            "- PM-KISAN (किसान योजना)\n"
            "- Ayushman Bharat (स्वास्थ्य बीमा)\n"
            "- PM Awas Yojana (घर योजना)\n"
            "- Scholarships (छात्रवृत्ति)\n"
            "- Government Jobs (सरकारी नौकरी)\n"
            "- Pension Schemes (पेंशन)\n"
            "- Passport (पासपोर्ट)\n\n"
            "Type your question in English or Hindi!")
