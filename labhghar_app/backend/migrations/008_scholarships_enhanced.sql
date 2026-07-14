-- Migration 008: Enhanced Scholarships Module
-- Run this in Supabase SQL Editor

-- Enhance scholarships table with all required fields
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS name_hi TEXT;
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS provider_en TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS provider_hi TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS scholarship_type TEXT DEFAULT 'Government';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS description_en TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS description_hi TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS benefits_en TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS benefits_hi TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS amount_numeric INTEGER DEFAULT 0;
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS state TEXT DEFAULT 'All India';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'General';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS gender TEXT DEFAULT 'All';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS income_limit TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS education_level TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS course TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS application_start DATE;
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS result_date DATE;
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS renewal_date TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS renewal_info_en TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS renewal_info_hi TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS official_website TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS apply_link TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS contact_details TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS contact_details_hi TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS required_documents JSONB DEFAULT '[]';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS application_process_en TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS application_process_hi TEXT DEFAULT '';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS faqs JSONB DEFAULT '[]';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS tags JSONB DEFAULT '[]';
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS is_bookmarked BOOLEAN DEFAULT FALSE;
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS view_count INTEGER DEFAULT 0;
ALTER TABLE scholarships ADD COLUMN IF NOT EXISTS last_updated_at TIMESTAMPTZ DEFAULT NOW();

-- Ensure name_en column exists (original table might use 'name')
DO $$ BEGIN
  ALTER TABLE scholarships ADD COLUMN name_en TEXT;
EXCEPTION WHEN duplicate_column THEN NULL; END $$;

-- Migrate name to name_en if needed
UPDATE scholarships SET name_en = name WHERE name_en IS NULL AND name IS NOT NULL;

-- Scholarship bookmarks table
CREATE TABLE IF NOT EXISTS scholarship_bookmarks (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id INTEGER NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, scholarship_id)
);

-- Scholarship application progress tracking
CREATE TABLE IF NOT EXISTS scholarship_progress (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id INTEGER NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  status TEXT DEFAULT 'documents_ready',
  documents_ready BOOLEAN DEFAULT FALSE,
  application_started BOOLEAN DEFAULT FALSE,
  submitted BOOLEAN DEFAULT FALSE,
  under_verification BOOLEAN DEFAULT FALSE,
  approved BOOLEAN DEFAULT FALSE,
  scholarship_released BOOLEAN DEFAULT FALSE,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, scholarship_id)
);

-- Scholarship reminders
CREATE TABLE IF NOT EXISTS scholarship_reminders (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scholarship_id INTEGER NOT NULL REFERENCES scholarships(id) ON DELETE CASCADE,
  reminder_type TEXT DEFAULT 'deadline',
  reminder_date TIMESTAMPTZ NOT NULL,
  is_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, scholarship_id, reminder_type)
);

-- Scholarship eligibility profiles
CREATE TABLE IF NOT EXISTS scholarship_profiles (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  state TEXT DEFAULT '',
  category TEXT DEFAULT 'General',
  gender TEXT DEFAULT 'All',
  annual_income TEXT DEFAULT '',
  education_level TEXT DEFAULT '',
  course TEXT DEFAULT '',
  academic_year TEXT DEFAULT '',
  college_type TEXT DEFAULT '',
  disability_status TEXT DEFAULT 'No',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_scholarships_category ON scholarships(category);
CREATE INDEX IF NOT EXISTS idx_scholarships_state ON scholarships(state);
CREATE INDEX IF NOT EXISTS idx_scholarships_status ON scholarships(status);
CREATE INDEX IF NOT EXISTS idx_scholarships_deadline ON scholarships(deadline);
CREATE INDEX IF NOT EXISTS idx_scholarship_bookmarks_user ON scholarship_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_progress_user ON scholarship_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_reminders_user ON scholarship_reminders(user_id);
CREATE INDEX IF NOT EXISTS idx_scholarship_profiles_user ON scholarship_profiles(user_id);

-- RLS: Disable (backend handles auth)
ALTER TABLE scholarship_bookmarks DISABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_progress DISABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_reminders DISABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_profiles DISABLE ROW LEVEL SECURITY;
