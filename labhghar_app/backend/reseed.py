"""
Re-seed schemes after migration to populate new columns.
Usage: python reseed.py
"""
import os
import sys
from dotenv import load_dotenv
from supabase import create_client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SECRET_KEY")

sb = create_client(SUPABASE_URL, SUPABASE_KEY)

# Delete all existing schemes and re-seed
print("Deleting existing schemes...")
sb.table("schemes").delete().neq("id", 0).execute()

print("Re-seeding with full data...")
from seed_data import seed_schemes
seed_schemes(sb)

# Verify
result = sb.table("schemes").select("*").limit(1).execute()
if result.data:
    print(f"\nSuccess! Scheme columns now: {sorted(result.data[0].keys())}")
else:
    print("\nWarning: No schemes found after seeding")
