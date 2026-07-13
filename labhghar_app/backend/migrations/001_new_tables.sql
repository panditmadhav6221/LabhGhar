CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS document_expiries (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  document_type TEXT NOT NULL,
  document_name TEXT NOT NULL,
  expiry_date DATE NOT NULL,
  reminders_enabled BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS application_tracking (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  scheme_id UUID REFERENCES schemes(id) ON DELETE SET NULL,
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
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL,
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
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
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
  user_id UUID REFERENCES users(id) ON DELETE CASCADE NOT NULL UNIQUE,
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

CREATE POLICY "Users can manage own document expiries" ON document_expiries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own applications" ON application_tracking FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own scholarship apps" ON scholarship_applications FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own feedback" ON feedback FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own referrals" ON referrals FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view scholarships" ON scholarships FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view current affairs" ON current_affairs FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view GK questions" ON gk_questions FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view nearby services" ON nearby_services FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view life events" ON life_events FOR SELECT USING (is_active = true);
CREATE POLICY "Anyone can view FAQs" ON faq_items FOR SELECT USING (is_active = true);

CREATE POLICY "Service role can manage scholarships" ON scholarships FOR ALL USING (true);
CREATE POLICY "Service role can manage current affairs" ON current_affairs FOR ALL USING (true);
CREATE POLICY "Service role can manage GK questions" ON gk_questions FOR ALL USING (true);
CREATE POLICY "Service role can manage nearby services" ON nearby_services FOR ALL USING (true);
CREATE POLICY "Service role can manage life events" ON life_events FOR ALL USING (true);
CREATE POLICY "Service role can manage FAQs" ON faq_items FOR ALL USING (true);
