import os
import sys
from dotenv import load_dotenv
from supabase import create_client

# Add parent dir to path so we can run from anywhere
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("ERROR: SUPABASE_URL or SUPABASE_KEY not found in .env")
    sys.exit(1)

sb = create_client(SUPABASE_URL, SUPABASE_KEY)

SERVICES_DATA = [
    {
        "category": "Government Office",
        "name": "Lucknow Tehsil Office",
        "name_hi": "लखनऊ तहसील कार्यालय",
        "phone": "0522-2623321",
        "hours": "10:00 AM - 5:00 PM",
        "hours_hi": "10:00 सुबह - 5:00 शाम",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Tehsil Road, Kaiserbagh, Lucknow, Uttar Pradesh 226001",
        "latitude": 26.8530,
        "longitude": 80.9220,
        "is_active": True
    },
    {
        "category": "Government Office",
        "name": "District Collectorate Noida",
        "name_hi": "जिला कलेक्ट्रेट नोएडा",
        "phone": "0120-2567890",
        "hours": "10:00 AM - 5:00 PM",
        "hours_hi": "10:00 सुबह - 5:00 शाम",
        "state": "uttarPradesh",
        "district": "Gautam Buddha Nagar",
        "address": "Surajpur, Greater Noida, Uttar Pradesh 201306",
        "latitude": 28.5355,
        "longitude": 77.3910,
        "is_active": True
    },
    {
        "category": "Hospital",
        "name": "Dr. Ram Manohar Lohia Institute of Medical Sciences",
        "name_hi": "डॉ. राम मनोहर लोहिया आयुर्विज्ञान संस्थान",
        "phone": "0522-4918500",
        "hours": "24x7",
        "hours_hi": "24 घंटे खुला",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Vibhuti Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
        "latitude": 26.8624,
        "longitude": 80.9984,
        "is_active": True
    },
    {
        "category": "Hospital",
        "name": "District Hospital Noida (Sector 30)",
        "name_hi": "जिला अस्पताल नोएडा (सेक्टर 30)",
        "phone": "0120-2451234",
        "hours": "24x7",
        "hours_hi": "24 घंटे खुला",
        "state": "uttarPradesh",
        "district": "Gautam Buddha Nagar",
        "address": "Sector 30, Noida, Uttar Pradesh 201303",
        "latitude": 28.5830,
        "longitude": 77.3400,
        "is_active": True
    },
    {
        "category": "Aadhaar Centre",
        "name": "Aadhaar Seva Kendra Kaiserbagh",
        "name_hi": "आधार सेवा केंद्र कैसरबाग",
        "phone": "1947",
        "hours": "9:00 AM - 5:30 PM",
        "hours_hi": "9:00 सुबह - 5:30 शाम",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Kaiserbagh Bus Stand Road, Lucknow, Uttar Pradesh 226001",
        "latitude": 26.8505,
        "longitude": 80.9260,
        "is_active": True
    },
    {
        "category": "CSC Centres",
        "name": "Common Service Centre (Jan Seva Kendra)",
        "name_hi": "जन सेवा केंद्र (सीएससी)",
        "phone": "0522-2612345",
        "hours": "9:30 AM - 6:00 PM",
        "hours_hi": "9:30 सुबह - 6:00 शाम",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Hazratganj, Lucknow, Uttar Pradesh 226001",
        "latitude": 26.8467,
        "longitude": 80.9462,
        "is_active": True
    },
    {
        "category": "RTO Offices",
        "name": "Lucknow RTO (Transport Department)",
        "name_hi": "लखनऊ आरटीओ कार्यालय",
        "phone": "0522-2436445",
        "hours": "10:00 AM - 5:00 PM",
        "hours_hi": "10:00 सुबह - 5:00 शाम",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Sector C, Mahanagar, Lucknow, Uttar Pradesh 226006",
        "latitude": 26.8770,
        "longitude": 80.9520,
        "is_active": True
    },
    {
        "category": "Passport Seva Kendras",
        "name": "Passport Seva Kendra Lucknow",
        "name_hi": "पासपोर्ट सेवा केंद्र लखनऊ",
        "phone": "1800-258-1800",
        "hours": "9:00 AM - 5:00 PM",
        "hours_hi": "9:00 सुबह - 5:00 शाम",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Vipin Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010",
        "latitude": 26.8440,
        "longitude": 80.9710,
        "is_active": True
    },
    {
        "category": "Government Schools",
        "name": "Lucknow Government Jubilee Inter College",
        "name_hi": "लखनऊ सरकारी जुबली इंटर कॉलेज",
        "phone": "0522-2265432",
        "hours": "8:00 AM - 2:00 PM",
        "hours_hi": "8:00 सुबह - 2:00 दोपहर",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Jubilee Road, City Station, Lucknow, Uttar Pradesh 226018",
        "latitude": 26.8620,
        "longitude": 80.9150,
        "is_active": True
    },
    {
        "category": "Government Schools",
        "name": "Government High School Noida",
        "name_hi": "राजकीय उच्च विद्यालय नोएडा",
        "phone": "0120-2521122",
        "hours": "8:00 AM - 2:00 PM",
        "hours_hi": "8:00 सुबह - 2:00 दोपहर",
        "state": "uttarPradesh",
        "district": "Gautam Buddha Nagar",
        "address": "Sector 12, Noida, Uttar Pradesh 201301",
        "latitude": 28.5950,
        "longitude": 77.3320,
        "is_active": True
    },
    {
        "category": "Colleges",
        "name": "Lucknow University",
        "name_hi": "लखनऊ विश्वविद्यालय",
        "phone": "0522-2740057",
        "hours": "9:00 AM - 5:00 PM",
        "hours_hi": "9:00 सुबह - 5:00 शाम",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "University Road, Babuganj, Hasanganj, Lucknow, Uttar Pradesh 226007",
        "latitude": 26.8640,
        "longitude": 80.9370,
        "is_active": True
    },
    {
        "category": "Colleges",
        "name": "Government Post Graduate College Noida",
        "name_hi": "राजकीय स्नातकोत्तर कॉलेज नोएडा",
        "phone": "0120-2484221",
        "hours": "9:00 AM - 4:00 PM",
        "hours_hi": "9:00 सुबह - 4:00 शाम",
        "state": "uttarPradesh",
        "district": "Gautam Buddha Nagar",
        "address": "Sector 39, Noida, Uttar Pradesh 201301",
        "latitude": 28.5680,
        "longitude": 77.3610,
        "is_active": True
    },
    {
        "category": "Police Stations",
        "name": "Hazratganj Police Station",
        "name_hi": "हजरतगंज कोतवाली पुलिस स्टेशन",
        "phone": "0522-2224555",
        "hours": "24x7",
        "hours_hi": "24 घंटे खुला",
        "state": "uttarPradesh",
        "district": "Lucknow",
        "address": "Hazratganj Crossroad, Lucknow, Uttar Pradesh 226001",
        "latitude": 26.8485,
        "longitude": 80.9420,
        "is_active": True
    },
    {
        "category": "Police Stations",
        "name": "Noida Sector 20 Police Station",
        "name_hi": "नोएडा सेक्टर 20 थाना पुलिस स्टेशन",
        "phone": "0120-2522020",
        "hours": "24x7",
        "hours_hi": "24 घंटे खुला",
        "state": "uttarPradesh",
        "district": "Gautam Buddha Nagar",
        "address": "Sector 20, Noida, Uttar Pradesh 201301",
        "latitude": 28.5790,
        "longitude": 77.3290,
        "is_active": True
    }
]

CAMPS_DATA = [
    {
        "title": "Mega Aadhaar Enrollment Camp",
        "title_hi": "महा आधार नामांकन शिविर",
        "description": "Get new Aadhaar card made or update details for free.",
        "description_hi": "नया आधार कार्ड बनवाएं या विवरण मुफ्त में अपडेट करें।",
        "latitude": 26.8480,
        "longitude": 80.9320,
        "start_date": "2026-07-13",
        "end_date": "2026-07-20",
        "is_active": True
    },
    {
        "title": "PM Kisan Nidhi Registration Drive",
        "title_hi": "पीएम किसान निधि पंजीकरण अभियान",
        "description": "Registration camp for farmers eligible under PM Kisan Nidhi Scheme.",
        "description_hi": "पीएम किसान निधि योजना के पात्र किसानों के लिए पंजीकरण शिविर।",
        "latitude": 26.8850,
        "longitude": 80.9450,
        "start_date": "2026-07-13",
        "end_date": "2026-07-27",
        "is_active": True
    }
]

def seed():
    print("Seeding nearby_services table...")
    for s in SERVICES_DATA:
        try:
            # Check if exists by name
            res = sb.table("nearby_services").select("id").eq("name", s["name"]).execute()
            if res.data:
                print(f"Service '{s['name']}' already exists. Updating...")
                sb.table("nearby_services").update(s).eq("id", res.data[0]["id"]).execute()
            else:
                print(f"Inserting '{s['name']}'...")
                sb.table("nearby_services").insert(s).execute()
        except Exception as e:
            print(f"Failed to seed service '{s['name']}': {e}")

    print("\nSeeding government_camps table...")
    for c in CAMPS_DATA:
        try:
            res = sb.table("government_camps").select("id").eq("title", c["title"]).execute()
            if res.data:
                print(f"Camp '{c['title']}' already exists. Updating...")
                sb.table("government_camps").update(c).eq("id", res.data[0]["id"]).execute()
            else:
                print(f"Inserting '{c['title']}'...")
                sb.table("government_camps").insert(c).execute()
        except Exception as e:
            print(f"Failed to seed camp '{c['title']}': {e}")

    print("\nSeeding complete!")

if __name__ == "__main__":
    seed()
