-- Migration 005: Create calendar_events table for live government events calendar
-- Run this in Supabase SQL Editor

CREATE TABLE IF NOT EXISTS calendar_events (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  title_hi TEXT DEFAULT '',
  description TEXT DEFAULT '',
  description_hi TEXT DEFAULT '',

  -- Event classification
  event_type TEXT NOT NULL
    CHECK (event_type IN (
      'scheme', 'exam', 'job', 'result', 'interview',
      'holiday', 'camp', 'admission', 'scholarship', 'education',
      'awareness', 'other'
    )),
  category TEXT DEFAULT 'General',
  sub_type TEXT DEFAULT '',
  sub_type_hi TEXT DEFAULT '',

  -- Dates
  start_date DATE NOT NULL,
  end_date DATE,
  last_date DATE,
  event_time TEXT DEFAULT '',

  -- Status
  status TEXT DEFAULT 'upcoming'
    CHECK (status IN ('announced', 'upcoming', 'open', 'closing_soon', 'starting_soon', 'completed', 'cancelled')),

  -- Source & department
  department TEXT DEFAULT '',
  department_hi TEXT DEFAULT '',
  organization TEXT DEFAULT '',
  source TEXT DEFAULT '',
  source_url TEXT DEFAULT '',

  -- Eligibility & documents
  eligibility TEXT DEFAULT '',
  eligibility_hi TEXT DEFAULT '',
  documents JSONB DEFAULT '[]'::jsonb,

  -- Links
  official_link TEXT DEFAULT '',
  apply_link TEXT DEFAULT '',
  result_link TEXT DEFAULT '',
  notification_link TEXT DEFAULT '',

  -- Location (for camps, offline events)
  venue TEXT DEFAULT '',
  venue_hi TEXT DEFAULT '',
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  state TEXT DEFAULT 'national',
  district TEXT DEFAULT '',

  -- Target audience
  target_audience JSONB DEFAULT '["all"]'::jsonb,

  -- Metadata
  is_active BOOLEAN DEFAULT TRUE,
  is_featured BOOLEAN DEFAULT FALSE,
  priority INTEGER DEFAULT 0,
  source_updated_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_cal_events_type ON calendar_events(event_type);
CREATE INDEX IF NOT EXISTS idx_cal_events_status ON calendar_events(status);
CREATE INDEX IF NOT EXISTS idx_cal_events_start ON calendar_events(start_date);
CREATE INDEX IF NOT EXISTS idx_cal_events_end ON calendar_events(end_date);
CREATE INDEX IF NOT EXISTS idx_cal_events_active ON calendar_events(is_active);
CREATE INDEX IF NOT EXISTS idx_cal_events_state ON calendar_events(state);
CREATE INDEX IF NOT EXISTS idx_cal_events_category ON calendar_events(category);
CREATE INDEX IF NOT EXISTS idx_cal_events_dates ON calendar_events(start_date, end_date, last_date);

-- User saved/bookmarked calendar events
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

-- Auto-expire past events
UPDATE calendar_events
SET status = 'completed', is_active = false
WHERE end_date < CURRENT_DATE
  AND status NOT IN ('completed', 'cancelled')
  AND is_active = true;

-- Mark events closing within 3 days
UPDATE calendar_events
SET status = 'closing_soon'
WHERE last_date IS NOT NULL
  AND last_date >= CURRENT_DATE
  AND last_date <= CURRENT_DATE + INTERVAL '3 days'
  AND is_active = true
  AND status NOT IN ('completed', 'cancelled', 'closing_soon');

-- Mark events starting tomorrow
UPDATE calendar_events
SET status = 'starting_soon'
WHERE start_date = CURRENT_DATE + INTERVAL '1 day'
  AND is_active = true
  AND status NOT IN ('completed', 'cancelled', 'closing_soon', 'starting_soon');
