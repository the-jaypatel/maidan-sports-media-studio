-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (AIML Department)
-- Phase 7 Migration: Optional Expected End Time & Match Duration on Fixtures
-- Safe to run on existing Phase 1–6 Supabase database.
-- ============================================================================

alter table public.fixtures
  add column if not exists expected_end_time text,
  add column if not exists match_duration text;
