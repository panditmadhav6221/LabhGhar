-- Migration 007: Fix bookmarks RLS policy
-- The previous RLS used auth.uid() which is Supabase Auth's UUID,
-- but this app uses a custom JWT auth system with integer user IDs.
-- Since the backend handles all auth checks via JWT, we disable RLS
-- and let the backend control access directly.

-- Drop the broken RLS policies
DROP POLICY IF EXISTS "Users can view own bookmarks" ON bookmarks;
DROP POLICY IF EXISTS "Users can insert own bookmarks" ON bookmarks;
DROP POLICY IF EXISTS "Users can delete own bookmarks" ON bookmarks;

-- Disable RLS (backend handles auth via JWT)
ALTER TABLE bookmarks DISABLE ROW LEVEL SECURITY;
