"""
Run this script to add missing columns to the schemes table.
Usage: python run_migration.py
"""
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

# We need to run raw SQL via Supabase's SQL endpoint
import urllib.request
import urllib.error
import json

url = f"{SUPABASE_URL}/rest/v1/rpc/exec_sql"

# Check if exec_sql function exists, if not we'll use a different approach
# Actually, let's just try fetching schemes and see what columns exist
try:
    from supabase import create_client
    sb = create_client(SUPABASE_URL, SUPABASE_KEY)

    # Try to fetch one scheme to see what columns exist
    result = sb.table("schemes").select("*").limit(1).execute()

    if result.data:
        existing_cols = set(result.data[0].keys())
        print(f"\nExisting columns: {sorted(existing_cols)}")
    else:
        existing_cols = set()
        print("\nTable is empty, checking structure...")

    # Columns we need
    needed_cols = {
        "gender": "TEXT DEFAULT 'All'",
        "income": "TEXT DEFAULT ''",
        "education": "TEXT DEFAULT ''",
        "employment": "TEXT DEFAULT ''",
        "scheme_type": "TEXT DEFAULT ''",
        "minority": "TEXT DEFAULT 'No'",
        "disability": "TEXT DEFAULT 'No'",
        "marital_status": "TEXT DEFAULT 'Any'",
        "children": "TEXT DEFAULT 'Any'",
        "family_income": "TEXT DEFAULT 'LIG'",
        "urban_rural": "TEXT DEFAULT 'Any'",
        "farmer_type": "TEXT DEFAULT 'Any'",
        "occupation": "TEXT DEFAULT 'Any'",
        "title_hi": "TEXT",
        "benefit_hi": "TEXT",
        "department_hi": "TEXT",
        "description_hi": "TEXT",
        "documents": "JSONB DEFAULT '[]'::jsonb",
        "official_link": "TEXT",
        "apply_link": "TEXT",
        "is_active": "BOOLEAN DEFAULT true",
    }

    missing = {col: typ for col, typ in needed_cols.items() if col not in existing_cols}

    if not missing:
        print("\nAll columns exist! No migration needed.")
        sys.exit(0)

    print(f"\nMissing {len(missing)} columns:")
    for col in missing:
        print(f"  - {col}")

    print("\n" + "=" * 60)
    print("AUTO-ADD NOT POSSIBLE VIA REST API")
    print("You need to run SQL manually in Supabase Dashboard.")
    print("=" * 60)

    # Generate the SQL
    sql = "ALTER TABLE schemes\n"
    lines = []
    for col, typ in missing.items():
        lines.append(f'  ADD COLUMN IF NOT EXISTS {col} {typ}')
    sql += ",\n".join(lines) + ";"

    print(f"\n--- COPY THIS SQL AND RUN IN SUPABASE SQL EDITOR ---\n")
    print(sql)
    print(f"\n--- END SQL ---\n")

    # Write to file for convenience
    with open("migration.sql", "w") as f:
        f.write("-- Run this in Supabase SQL Editor\n\n")
        f.write(sql + "\n")

    print("SQL also saved to: backend/migration.sql")
    print("\nSteps:")
    print("1. Go to https://supabase.com/dashboard")
    print("2. Select your project")
    print("3. Click 'SQL Editor' in left sidebar")
    print("4. Paste the SQL above and click 'Run'")
    print("5. After success, restart backend: uvicorn main:app --reload")

except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
