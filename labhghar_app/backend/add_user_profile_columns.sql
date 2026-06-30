-- Add missing columns to users table for profile features

-- Gender column (for Male/Female/Other selection)
ALTER TABLE users ADD COLUMN IF NOT EXISTS gender TEXT DEFAULT 'All';

-- Profile photo URL (for cloud-stored profile pictures)
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_photo TEXT DEFAULT NULL;
