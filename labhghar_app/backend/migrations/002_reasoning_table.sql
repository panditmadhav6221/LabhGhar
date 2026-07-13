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

CREATE POLICY "Anyone can view reasoning questions" ON reasoning_questions FOR SELECT USING (is_active = true);
CREATE POLICY "Service role can manage reasoning questions" ON reasoning_questions FOR ALL USING (true);
