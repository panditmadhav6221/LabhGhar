import sys
sys.path.append('.')
from database import supabase

STATE_MAP = {
    "Andhra Pradesh": "andhraPradesh",
    "Arunachal Pradesh": "arunachalPradesh",
    "Assam": "assam",
    "Bihar": "bihar",
    "Chhattisgarh": "chhattisgarh",
    "Goa": "goa",
    "Gujarat": "gujarat",
    "Haryana": "haryana",
    "Himachal Pradesh": "himachalPradesh",
    "Jharkhand": "jharkhand",
    "Karnataka": "karnataka",
    "Kerala": "kerala",
    "Madhya Pradesh": "madhyaPradesh",
    "Maharashtra": "maharashtra",
    "Manipur": "manipur",
    "Meghalaya": "meghalaya",
    "Mizoram": "mizoram",
    "Nagaland": "nagaland",
    "Odisha": "odisha",
    "Punjab": "punjab",
    "Rajasthan": "rajasthan",
    "Sikkim": "sikkim",
    "Tamil Nadu": "tamilNadu",
    "Telangana": "telangana",
    "Tripura": "tripura",
    "Uttar Pradesh": "uttarPradesh",
    "Uttarakhand": "uttarakhand",
    "West Bengal": "westBengal",
    "Delhi": "delhi",
    "Jammu & Kashmir": "jammuKashmir",
    "Ladakh": "ladakh",
    "Chandigarh": "chandigarh",
    "All India": "national",
}

def migrate_users():
    try:
        res = supabase.table("users").select("id, name, state").execute()
        users = res.data
        print(f"Found {len(users)} users in database.")
        
        updated_count = 0
        for user in users:
            old_state = user.get("state")
            if old_state in STATE_MAP:
                new_state = STATE_MAP[old_state]
                print(f"Updating user '{user.get('name')}' (ID: {user.get('id')}): '{old_state}' -> '{new_state}'")
                supabase.table("users").update({"state": new_state}).eq("id", user["id"]).execute()
                updated_count += 1
            else:
                print(f"Skipping user '{user.get('name')}' (ID: {user.get('id')}): state '{old_state}' already canonical or custom.")
                
        print(f"Migration completed. {updated_count} user state(s) updated.")
    except Exception as e:
        print(f"Error during migration: {e}")

if __name__ == "__main__":
    migrate_users()
