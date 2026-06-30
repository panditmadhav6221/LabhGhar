-- Add verification PIN columns to users table
-- This migration adds backend-stored PIN for document verification

-- Add verification_pin column (stores hashed PIN, nullable = not yet set)
ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_pin TEXT DEFAULT NULL;

-- Add pin_verified column (tracks if user has verified their PIN this session)
ALTER TABLE users ADD COLUMN IF NOT EXISTS pin_verified BOOLEAN DEFAULT FALSE;

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_users_verification_pin ON users(verification_pin) WHERE verification_pin IS NOT NULL;
