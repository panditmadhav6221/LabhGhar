-- Migration 004: Add date, status, and scheme_level columns to schemes table
-- Run this in Supabase SQL Editor

-- Add new columns
ALTER TABLE schemes
  ADD COLUMN IF NOT EXISTS start_date DATE,
  ADD COLUMN IF NOT EXISTS last_date_to_apply DATE,
  ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'open'
    CHECK (status IN ('open', 'closing_soon', 'recently_launched', 'closed')),
  ADD COLUMN IF NOT EXISTS scheme_level TEXT DEFAULT 'central'
    CHECK (scheme_level IN ('central', 'state')),
  ADD COLUMN IF NOT EXISTS last_updated_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS source TEXT DEFAULT '';

-- Auto-close schemes whose deadline has passed
UPDATE schemes
SET status = 'closed', is_active = false
WHERE last_date_to_apply < CURRENT_DATE
  AND is_active = true;

-- Mark schemes closing within 14 days
UPDATE schemes
SET status = 'closing_soon'
WHERE last_date_to_apply IS NOT NULL
  AND last_date_to_apply >= CURRENT_DATE
  AND last_date_to_apply <= CURRENT_DATE + INTERVAL '14 days'
  AND is_active = true
  AND status != 'closed';

-- Mark schemes launched within last 30 days as recently launched
UPDATE schemes
SET status = 'recently_launched'
WHERE start_date IS NOT NULL
  AND start_date >= CURRENT_DATE - INTERVAL '30 days'
  AND is_active = true
  AND status = 'open';

-- Create index for efficient status filtering
CREATE INDEX IF NOT EXISTS idx_schemes_status ON schemes(status);
CREATE INDEX IF NOT EXISTS idx_schemes_last_date ON schemes(last_date_to_apply);
CREATE INDEX IF NOT EXISTS idx_schemes_is_active ON schemes(is_active);
