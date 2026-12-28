-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (CHARUSAT)
-- Phase 5 Migration: Scalable Template Taxonomy (Content Type, Layout, Result Type)
-- Safe to run on existing Phase 1–4 Supabase database.
-- Preserves all existing templates and studio_designs.
-- ============================================================================

alter table public.templates
  add column if not exists content_type text,
  add column if not exists layout_variation text,
  add column if not exists result_type text;

create index if not exists idx_templates_category on public.templates(category);
create index if not exists idx_templates_content_type on public.templates(content_type);
create index if not exists idx_templates_sport on public.templates(sport);
