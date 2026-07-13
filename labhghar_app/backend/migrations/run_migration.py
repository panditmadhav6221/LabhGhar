import os
import sys
from dotenv import load_dotenv

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("ERROR: SUPABASE_URL or SUPABASE_KEY not found in .env")
    sys.exit(1)

print(f"Connecting to: {SUPABASE_URL}")

from supabase import create_client
sb = create_client(SUPABASE_URL, SUPABASE_KEY)

sql_files = ["001_new_tables.sql", "002_reasoning_table.sql", "003_nearby_services_extensions.sql"]

for filename in sql_files:
    sql_path = os.path.join(os.path.dirname(__file__), filename)
    if not os.path.exists(sql_path):
        continue
    print(f"Running migration: {filename}...")
    with open(sql_path, "r") as f:
        sql = f.read()
    try:
        result = sb.rpc("exec_sql", {"query": sql}).execute()
        print(f"Migration {filename} ran successfully via RPC!")
    except Exception as e:
        print(f"RPC skipped for {filename}: {str(e)[:100]}")
        print("Note: If the tables do not exist, please copy the content of the SQL file and run it in the Supabase Dashboard SQL Editor.")


print("\nSeeding initial data...")

scholarships_data = [
    {"title": "National Merit Scholarship", "title_hi": "राष्ट्रीय मेरिट छात्रवृत्ति", "provider": "MHRD", "provider_hi": "मानव संसाधन विकास मंत्रालय", "amount": "₹20,000/year", "deadline": "2025-08-31", "eligibility": "Class 12 90%+ marks", "eligibility_hi": "कक्षा 12 में 90%+ अंक", "status": "Open", "category": "General"},
    {"title": "SC/ST Post Matric Scholarship", "title_hi": "अनुसूचित जाति/जनजाति पोस्ट मैट्रिक छात्रवृत्ति", "provider": "Social Welfare Dept", "provider_hi": "सामाजिक कल्याण विभाग", "amount": "₹50,000/year", "deadline": "2025-09-15", "eligibility": "SC/ST category, Graduation", "eligibility_hi": "SC/ST श्रेणी, स्नातक", "status": "Open", "category": "SC/ST"},
    {"title": "Minority Scholarship", "title_hi": "अल्पसंख्यक छात्रवृत्ति", "provider": "Ministry of Minority Affairs", "provider_hi": "अल्पसंख्यक मामलों के मंत्रालय", "amount": "₹30,000/year", "deadline": "2025-07-30", "eligibility": "Minority community, 50%+ marks", "eligibility_hi": "अल्पसंख्यक समुदाय, 50%+ अंक", "status": "Closing Soon", "category": "Minority"},
    {"title": "Girl Child Scholarship (Beti Bachao)", "title_hi": "बालिका छात्रवृत्ति (बेटी बचाओ)", "provider": "WCD Ministry", "provider_hi": "महिला एवं बाल विकास मंत्रालय", "amount": "₹5,000/year", "deadline": "2025-10-31", "eligibility": "Girl child, Below poverty line", "eligibility_hi": "बालिका, गरीबी रेखा से नीचे", "status": "Open", "category": "Women"},
    {"title": "Technical Scholarship", "title_hi": "तकनीकी छात्रवृत्ति", "provider": "AICTE", "provider_hi": "AICTE", "amount": "₹50,000/year", "deadline": "2025-12-31", "eligibility": "Engineering/Medical students", "eligibility_hi": "इंजीनियरिंग/मेडिकल छात्र", "status": "Open", "category": "Technical"},
]
for s in scholarships_data:
    try:
        sb.table("scholarships").upsert(s).execute()
    except: pass

affairs_data = [
    {"date": "2025-07-09", "title": "India takes over G-20 Presidency responsibility", "title_hi": "भारत ने G-20 अध्यक्षता की जिम्मेदारी संभाली", "category": "politics", "points": ["India officially takes over G-20 Presidency", "PM inaugurated the summit in New Delhi"], "points_hi": ["भारत ने आधिकारिक रूप से G-20 की अध्यक्षता संभाली", "प्रधानमंत्री ने नई दिल्ली में सम्मेलन का उद्घाटन किया"]},
    {"date": "2025-07-09", "title": "ISRO starts preparation for Chandrayaan-4", "title_hi": "ISRO ने चंद्रयान-4 की तैयारी शुरू की", "category": "science", "points": ["ISRO announces Chandrayaan-4 mission", "Target launch by 2026"], "points_hi": ["ISRO ने चंद्रयान-4 मिशन की घोषणा की", "2026 तक लॉन्च का लक्ष्य"]},
    {"date": "2025-07-08", "title": "New PM Kisan installment released", "title_hi": "PM Kisan की नई किस्त जारी", "category": "schemes", "points": ["14th installment released", "10 crore farmers to benefit"], "points_hi": ["14वीं किस्त जारी", "10 करोड़ किसानों को लाभ"]},
]
for a in affairs_data:
    try:
        sb.table("current_affairs").upsert(a).execute()
    except: pass

gk_data = [
    {"question": "What is the national animal of India?", "question_hi": "भारत का राष्ट्रीय पशु कौन सा है?", "options": ["Elephant", "Tiger", "Lion", "Rhinoceros"], "options_hi": ["हाथी", "बाघ", "शेर", "गैंडा"], "answer_index": 1, "category": "general"},
    {"question": "What is the national flower of India?", "question_hi": "भारत का राष्ट्रीय फूल कौन सा है?", "options": ["Rose", "Lotus", "Sunflower", "Jasmine"], "options_hi": ["गुलाब", "कमल", "सूरजमुखी", "चमेली"], "answer_index": 1, "category": "general"},
    {"question": "When did the Indian Constitution come into effect?", "question_hi": "भारत का संविधान कब लागू हुआ?", "options": ["15 Aug 1947", "26 Jan 1950", "26 Jan 1947", "15 Aug 1950"], "options_hi": ["15 अगस्त 1947", "26 जनवरी 1950", "26 जनवरी 1947", "15 अगस्त 1950"], "answer_index": 1, "category": "polity"},
]
for g in gk_data:
    try:
        sb.table("gk_questions").upsert(g).execute()
    except: pass

events_data = [
    {"icon": "school", "color": "#9C27B0", "name": "Starting School", "name_hi": "पढ़ाई शुरू (स्कूल)", "scheme_ids": [], "sort_order": 1},
    {"icon": "book", "color": "#3F51B5", "name": "Graduation", "name_hi": "ग्रेजुएशन", "scheme_ids": [], "sort_order": 2},
    {"icon": "briefcase", "color": "#4CAF50", "name": "Job Search", "name_hi": "नौकरी की तलाश", "scheme_ids": [], "sort_order": 3},
    {"icon": "car", "color": "#FF9800", "name": "Marriage", "name_hi": "शादी", "scheme_ids": [], "sort_order": 4},
    {"icon": "heart", "color": "#E91E63", "name": "Child Birth", "name_hi": "बच्चे का जन्म", "scheme_ids": [], "sort_order": 5},
    {"icon": "home", "color": "#000080", "name": "Building Home", "name_hi": "घर बनाना", "scheme_ids": [], "sort_order": 6},
    {"icon": "leaf", "color": "#4CAF50", "name": "Farming", "name_hi": "खेती/कृषि", "scheme_ids": [], "sort_order": 7},
    {"icon": "medkit", "color": "#F44336", "name": "Health Issue", "name_hi": "स्वास्थ्य समस्या", "scheme_ids": [], "sort_order": 8},
    {"icon": "people", "color": "#9C27B0", "name": "Retirement", "name_hi": "सेवानिवृत्ति", "scheme_ids": [], "sort_order": 9},
]
for e in events_data:
    try:
        sb.table("life_events").upsert(e).execute()
    except: pass

faqs_data = [
    {"question": "How do I reset my PIN?", "question_hi": "मैं अपना PIN कैसे रीसेट करूं?", "answer": "Go to Settings > Security > Reset PIN. You'll need to answer your security question.", "answer_hi": "सेटिंग्स > सुरक्षा > PIN रीसेट पर जाएं। आपको अपना सुरक्षा प्रश्न का उत्तर देना होगा।", "category": "security", "sort_order": 1},
    {"question": "How to enable biometric login?", "question_hi": "बायोमेट्रिक लॉगिन कैसे सक्षम करें?", "answer": "During PIN setup, enable the biometric option in step 4. Or go to Settings > Security > Enable Biometric.", "answer_hi": "PIN सेटअप के दौरान, चरण 4 में बायोमेट्रिक विकल्प सक्षम करें। या सेटिंग्स > सुरक्षा > बायोमेट्रिक सक्षम करें।", "category": "security", "sort_order": 2},
    {"question": "How to contact support?", "question_hi": "सपोर्ट से कैसे संपर्क करें?", "answer": "Email: support@labhghar.com or call 1800-11-0001 (Toll Free)", "answer_hi": "ईमेल: support@labhghar.com या कॉल करें 1800-11-0001 (टोल फ्री)", "category": "general", "sort_order": 3},
]
for f in faqs_data:
    try:
        sb.table("faq_items").upsert(f).execute()
    except: pass

print("Data seeded successfully!")
