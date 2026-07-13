-- ============================================================
-- LabhGhar - ALL MIGRATIONS COMBINED
-- Run this SINGLE file in Supabase SQL Editor
-- Safe to run multiple times (uses IF NOT EXISTS everywhere)
-- ============================================================


-- ============================================================
-- MIGRATION 001: Core tables
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS document_expiries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL,
  document_name TEXT NOT NULL,
  expiry_date DATE NOT NULL,
  reminders_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS application_tracking (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  scheme_id INTEGER REFERENCES schemes(id) ON DELETE SET NULL,
  scheme_name TEXT NOT NULL,
  notes TEXT DEFAULT '',
  status TEXT DEFAULT 'pending' CHECK (status IN ('applied', 'pending', 'approved', 'rejected')),
  applied_date DATE DEFAULT CURRENT_DATE,
  last_updated TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scholarships (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  title_hi TEXT,
  provider TEXT,
  provider_hi TEXT,
  amount TEXT,
  deadline DATE,
  eligibility TEXT,
  eligibility_hi TEXT,
  status TEXT DEFAULT 'Open',
  category TEXT DEFAULT 'General',
  apply_link TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scholarship_applications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  scholarship_id UUID REFERENCES scholarships(id) ON DELETE CASCADE NOT NULL,
  applied BOOLEAN DEFAULT false,
  applied_date DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, scholarship_id)
);

CREATE TABLE IF NOT EXISTS current_affairs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  title TEXT NOT NULL,
  title_hi TEXT,
  category TEXT DEFAULT 'general',
  points JSONB DEFAULT '[]'::jsonb,
  points_hi JSONB DEFAULT '[]'::jsonb,
  source TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS gk_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  question TEXT NOT NULL,
  question_hi TEXT,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  options_hi JSONB DEFAULT '[]'::jsonb,
  answer_index INTEGER NOT NULL DEFAULT 0,
  category TEXT DEFAULT 'general',
  difficulty TEXT DEFAULT 'easy' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS nearby_services (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  name_hi TEXT,
  phone TEXT,
  hours TEXT,
  hours_hi TEXT,
  state TEXT,
  district TEXT,
  address TEXT,
  latitude DECIMAL,
  longitude DECIMAL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS life_events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  icon TEXT DEFAULT 'help-circle',
  color TEXT DEFAULT '#000080',
  name TEXT NOT NULL,
  name_hi TEXT,
  description TEXT,
  description_hi TEXT,
  scheme_ids JSONB DEFAULT '[]'::jsonb,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS feedback (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  type TEXT DEFAULT 'feedback' CHECK (type IN ('feedback', 'bug', 'feature')),
  message TEXT NOT NULL,
  email TEXT,
  rating INTEGER DEFAULT 0,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'acknowledged', 'fixed')),
  admin_response TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS referrals (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  referral_code TEXT NOT NULL UNIQUE,
  referral_count INTEGER DEFAULT 0,
  rewards JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faq_items (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  question TEXT NOT NULL,
  question_hi TEXT,
  answer TEXT NOT NULL,
  answer_hi TEXT,
  category TEXT DEFAULT 'general',
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on all tables
ALTER TABLE document_expiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE application_tracking ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarships ENABLE ROW LEVEL SECURITY;
ALTER TABLE scholarship_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE current_affairs ENABLE ROW LEVEL SECURITY;
ALTER TABLE gk_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE nearby_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE life_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE referrals ENABLE ROW LEVEL SECURITY;
ALTER TABLE faq_items ENABLE ROW LEVEL SECURITY;

-- RLS policies (using true for service role compatibility)
DO $$ BEGIN
  CREATE POLICY "Allow all on document_expiries" ON document_expiries FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on application_tracking" ON application_tracking FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on scholarships" ON scholarships FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on scholarship_applications" ON scholarship_applications FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on current_affairs" ON current_affairs FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on gk_questions" ON gk_questions FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on nearby_services" ON nearby_services FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on life_events" ON life_events FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on feedback" ON feedback FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on referrals" ON referrals FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on faq_items" ON faq_items FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- ============================================================
-- MIGRATION 002: Reasoning questions
-- ============================================================

CREATE TABLE IF NOT EXISTS reasoning_questions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  question TEXT NOT NULL,
  question_hi TEXT,
  options JSONB NOT NULL DEFAULT '[]'::jsonb,
  options_hi JSONB DEFAULT '[]'::jsonb,
  answer_index INTEGER NOT NULL DEFAULT 0,
  explanation TEXT,
  explanation_hi TEXT,
  category TEXT DEFAULT 'general',
  difficulty TEXT DEFAULT 'easy' CHECK (difficulty IN ('easy', 'medium', 'hard')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE reasoning_questions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Allow all on reasoning_questions" ON reasoning_questions FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- ============================================================
-- MIGRATION 003: Nearby services extensions + seed data
-- ============================================================

CREATE TABLE IF NOT EXISTS service_favorites (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES nearby_services(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, service_id)
);

CREATE TABLE IF NOT EXISTS service_reviews (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  service_id UUID REFERENCES nearby_services(id) ON DELETE CASCADE NOT NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  review TEXT DEFAULT '',
  wrong_location BOOLEAN DEFAULT false,
  closed_office BOOLEAN DEFAULT false,
  waiting_time INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS government_camps (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title TEXT NOT NULL,
  title_hi TEXT,
  description TEXT,
  description_hi TEXT,
  latitude DECIMAL NOT NULL,
  longitude DECIMAL NOT NULL,
  start_date DATE NOT NULL DEFAULT CURRENT_DATE,
  end_date DATE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE service_favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE government_camps ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Allow all on service_favorites" ON service_favorites FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on service_reviews" ON service_reviews FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on government_camps" ON government_camps FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

INSERT INTO nearby_services (category, name, name_hi, phone, hours, hours_hi, state, district, address, latitude, longitude, is_active)
VALUES
  ('Government Office', 'Lucknow Tehsil Office', 'लखनऊ तहसील कार्यालय', '0522-2623321', '10:00 AM - 5:00 PM', '10:00 सुबह - 5:00 शाम', 'uttarPradesh', 'Lucknow', 'Tehsil Road, Kaiserbagh, Lucknow, Uttar Pradesh 226001', 26.8530, 80.9220, true),
  ('Government Office', 'District Collectorate Noida', 'जिला कलेक्ट्रेट नोएडा', '0120-2567890', '10:00 AM - 5:00 PM', '10:00 सुबह - 5:00 शाम', 'uttarPradesh', 'Gautam Buddha Nagar', 'Surajpur, Greater Noida, Uttar Pradesh 201306', 28.5355, 77.3910, true),
  ('Hospital', 'Dr. Ram Manohar Lohia Institute of Medical Sciences', 'डॉ. राम मनोहर लोहिया आयुर्विज्ञान संस्थान', '0522-4918500', '24x7', '24 घंटे खुला', 'uttarPradesh', 'Lucknow', 'Vibhuti Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010', 26.8624, 80.9984, true),
  ('Hospital', 'District Hospital Noida (Sector 30)', 'जिला अस्पताल नोएडा (सेक्टर 30)', '0120-2451234', '24x7', '24 घंटे खुला', 'uttarPradesh', 'Gautam Buddha Nagar', 'Sector 30, Noida, Uttar Pradesh 201303', 28.5830, 77.3400, true),
  ('Aadhaar Centre', 'Aadhaar Seva Kendra Kaiserbagh', 'आधार सेवा केंद्र कैसरबाग', '1947', '9:00 AM - 5:30 PM', '9:00 सुबह - 5:30 शाम', 'uttarPradesh', 'Lucknow', 'Kaiserbagh Bus Stand Road, Lucknow, Uttar Pradesh 226001', 26.8505, 80.9260, true),
  ('CSC Centres', 'Common Service Centre (Jan Seva Kendra)', 'जन सेवा केंद्र (सीएससी)', '0522-2612345', '9:30 AM - 6:00 PM', '9:30 सुबह - 6:00 शाम', 'uttarPradesh', 'Lucknow', 'Hazratganj, Lucknow, Uttar Pradesh 226001', 26.8467, 80.9462, true),
  ('RTO Offices', 'Lucknow RTO (Transport Department)', 'लखनऊ आरटीओ कार्यालय', '0522-2436445', '10:00 AM - 5:00 PM', '10:00 सुबह - 5:00 शाम', 'uttarPradesh', 'Lucknow', 'Sector C, Mahanagar, Lucknow, Uttar Pradesh 226006', 26.8770, 80.9520, true),
  ('Passport Seva Kendras', 'Passport Seva Kendra Lucknow', 'पासपोर्ट सेवा केंद्र लखनऊ', '1800-258-1800', '9:00 AM - 5:00 PM', '9:00 सुबह - 5:00 शाम', 'uttarPradesh', 'Lucknow', 'Vipin Khand, Gomti Nagar, Lucknow, Uttar Pradesh 226010', 26.8440, 80.9710, true)
ON CONFLICT DO NOTHING;

INSERT INTO government_camps (title, title_hi, description, description_hi, latitude, longitude, start_date, end_date, is_active)
VALUES
  ('Mega Aadhaar Enrollment Camp', 'महा आधार नामांकन शिविर', 'Get new Aadhaar card made or update details for free.', 'नया आधार कार्ड बनवाएं या विवरण मुफ्त में अपडेट करें।', 26.8480, 80.9320, CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', true),
  ('PM Kisan Nidhi Registration Drive', 'पीएम किसान निधि पंजीकरण अभियान', 'Registration camp for farmers eligible under PM Kisan Nidhi Scheme.', 'पीएम किसान निधि योजना के पात्र किसानों के लिए पंजीकरण शिविर।', 26.8850, 80.9450, CURRENT_DATE, CURRENT_DATE + INTERVAL '14 days', true)
ON CONFLICT DO NOTHING;


-- ============================================================
-- MIGRATION 004: Scheme date/status columns (CRITICAL!)
-- ============================================================

ALTER TABLE schemes
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS last_date_to_apply DATE,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'open'
    CHECK (status IN ('open', 'closing_soon', 'recently_launched', 'closed')),
  ADD COLUMN IF NOT EXISTS scheme_level TEXT DEFAULT 'central'
    CHECK (scheme_level IN ('central', 'state')),
  ADD COLUMN IF NOT EXISTS last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT '';

UPDATE schemes
SET status = 'closed', is_active = false
WHERE last_date_to_apply < CURRENT_DATE
  AND is_active = true;

UPDATE schemes
SET status = 'closing_soon'
WHERE last_date_to_apply IS NOT NULL
  AND last_date_to_apply >= CURRENT_DATE
  AND last_date_to_apply <= CURRENT_DATE + INTERVAL '14 days'
  AND is_active = true
  AND status != 'closed';

UPDATE schemes
SET status = 'recently_launched'
WHERE start_date IS NOT NULL
  AND start_date >= CURRENT_DATE - INTERVAL '30 days'
  AND is_active = true
  AND status = 'open';

CREATE INDEX IF NOT EXISTS idx_schemes_status ON schemes(status);
CREATE INDEX IF NOT EXISTS idx_schemes_last_date ON schemes(last_date_to_apply);
CREATE INDEX IF NOT EXISTS idx_schemes_is_active ON schemes(is_active);


-- ============================================================
-- MIGRATION 005: Calendar events + calendar bookmarks
-- ============================================================

CREATE TABLE IF NOT EXISTS calendar_events (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  title_hi TEXT DEFAULT '',
  description TEXT DEFAULT '',
  description_hi TEXT DEFAULT '',
  event_type TEXT NOT NULL
    CHECK (event_type IN (
      'scheme', 'exam', 'job', 'result', 'interview',
      'holiday', 'camp', 'admission', 'scholarship', 'education',
      'awareness', 'other'
    )),
  category TEXT DEFAULT 'General',
  sub_type TEXT DEFAULT '',
  sub_type_hi TEXT DEFAULT '',
  start_date DATE NOT NULL,
  end_date DATE,
  last_date DATE,
  event_time TEXT DEFAULT '',
  status TEXT DEFAULT 'upcoming'
    CHECK (status IN ('announced', 'upcoming', 'open', 'closing_soon', 'starting_soon', 'completed', 'cancelled')),
  department TEXT DEFAULT '',
  department_hi TEXT DEFAULT '',
  organization TEXT DEFAULT '',
  source TEXT DEFAULT '',
  source_url TEXT DEFAULT '',
  eligibility TEXT DEFAULT '',
  eligibility_hi TEXT DEFAULT '',
  documents JSONB DEFAULT '[]'::jsonb,
  official_link TEXT DEFAULT '',
  apply_link TEXT DEFAULT '',
  result_link TEXT DEFAULT '',
  notification_link TEXT DEFAULT '',
  venue TEXT DEFAULT '',
  venue_hi TEXT DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  state TEXT DEFAULT 'national',
  district TEXT DEFAULT '',
  target_audience JSONB DEFAULT '["all"]'::jsonb,
  is_active BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  priority INTEGER DEFAULT 0,
  source_updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_cal_events_type ON calendar_events(event_type);
CREATE INDEX IF NOT EXISTS idx_cal_events_status ON calendar_events(status);
CREATE INDEX IF NOT EXISTS idx_cal_events_start ON calendar_events(start_date);
CREATE INDEX IF NOT EXISTS idx_cal_events_end ON calendar_events(end_date);
CREATE INDEX IF NOT EXISTS idx_cal_events_active ON calendar_events(is_active);
CREATE INDEX IF NOT EXISTS idx_cal_events_state ON calendar_events(state);
CREATE INDEX IF NOT EXISTS idx_cal_events_category ON calendar_events(category);
CREATE INDEX IF NOT EXISTS idx_cal_events_dates ON calendar_events(start_date, end_date, last_date);

CREATE TABLE IF NOT EXISTS calendar_bookmarks (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  event_id BIGINT NOT NULL REFERENCES calendar_events(id) ON DELETE CASCADE,
  reminder_date DATE,
  reminder_set BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, event_id)
);

CREATE INDEX IF NOT EXISTS idx_cal_bookmarks_user ON calendar_bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_cal_bookmarks_event ON calendar_bookmarks(event_id);

ALTER TABLE calendar_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_bookmarks ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Allow all on calendar_events" ON calendar_events FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  CREATE POLICY "Allow all on calendar_bookmarks" ON calendar_bookmarks FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

UPDATE calendar_events
SET status = 'completed', is_active = false
WHERE end_date < CURRENT_DATE
  AND status NOT IN ('completed', 'cancelled')
  AND is_active = true;

UPDATE calendar_events
SET status = 'closing_soon'
WHERE last_date IS NOT NULL
  AND last_date >= CURRENT_DATE
  AND last_date <= CURRENT_DATE + INTERVAL '3 days'
  AND is_active = true
  AND status NOT IN ('completed', 'cancelled', 'closing_soon');

UPDATE calendar_events
SET status = 'starting_soon'
WHERE start_date = CURRENT_DATE + INTERVAL '1 day'
  AND is_active = true
  AND status NOT IN ('completed', 'cancelled', 'closing_soon', 'starting_soon');


-- ============================================================
-- MIGRATION 006: Bookmarks table + RLS
-- ============================================================

CREATE TABLE IF NOT EXISTS bookmarks (
  id BIGSERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scheme_id INTEGER NOT NULL REFERENCES schemes(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, scheme_id)
);

CREATE INDEX IF NOT EXISTS idx_bookmarks_user ON bookmarks(user_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_scheme ON bookmarks(scheme_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_user_scheme ON bookmarks(user_id, scheme_id);

ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Allow all on bookmarks" ON bookmarks FOR ALL USING (true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;


-- ============================================================
-- DONE! All migrations complete.
-- Run this file in Supabase SQL Editor and you're set.
-- ============================================================
