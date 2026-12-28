-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO
-- Phase 10 Migration: SPOURAL'27 Master Dataset (27 PDFs / 34 Pages)
-- Safe to run on existing Phase 1–9 Supabase database.
-- Preserves all existing tables, fixtures, events, media, and RBAC policies.
-- ============================================================================

-- 1. Ensure all 12 sports from sports_fixtures.csv exist in sports_categories
insert into public.sports_categories (name, slug, is_default) values
  ('Cricket', 'cricket', true),
  ('Football', 'football', true),
  ('Volleyball', 'volleyball', true),
  ('Basketball', 'basketball', true),
  ('Badminton', 'badminton', true),
  ('Kabaddi', 'kabaddi', true),
  ('Handball', 'handball', false),
  ('Kho-Kho', 'kho-kho', false),
  ('Table Tennis', 'table-tennis', false),
  ('Tug of War', 'tug-of-war', false),
  ('Ultimate Frisbee', 'ultimate-frisbee', false),
  ('Pickle Ball', 'pickle-ball', false)
on conflict (slug) do nothing;

-- 2. Extend public.fixtures for master CSV reconciliation & provenance
alter table public.fixtures alter column scheduled_date drop not null;

alter table public.fixtures add column if not exists external_fixture_id text;
alter table public.fixtures add column if not exists date_raw text;
alter table public.fixtures add column if not exists department text;
alter table public.fixtures add column if not exists match_no text;
alter table public.fixtures add column if not exists stage_inferred text;
alter table public.fixtures add column if not exists is_conditional boolean not null default false;
alter table public.fixtures add column if not exists qualification_condition text;
alter table public.fixtures add column if not exists aiml_status text;
alter table public.fixtures add column if not exists aiml_evidence text;
alter table public.fixtures add column if not exists source_file text;
alter table public.fixtures add column if not exists source_page text;
alter table public.fixtures add column if not exists verification_status text not null default 'VERIFIED'
  check (verification_status in ('PENDING_REVIEW', 'VERIFIED', 'RESOLVED', 'AWAITING_CONFIRMATION'));
alter table public.fixtures add column if not exists confidence text;
alter table public.fixtures add column if not exists notes text;

create unique index if not exists idx_fixtures_external_id
  on public.fixtures (external_fixture_id)
  where external_fixture_id is not null;

create index if not exists idx_fixtures_aiml_status on public.fixtures (aiml_status);
create index if not exists idx_fixtures_is_conditional on public.fixtures (is_conditional);
create index if not exists idx_fixtures_verification on public.fixtures (verification_status);

-- 3. Create public.cultural_events table (33 cultural events, kept separate from sports)
create table if not exists public.cultural_events (
  id uuid primary key default uuid_generate_v4(),
  external_event_id text unique not null,
  fest_name text not null default 'SPOURAL 2027 — Annual Sports & Cultural Fest',
  event_name text not null,
  category text not null,
  date_raw text not null,
  date_iso date,
  day_raw text,
  start_time_raw text,
  end_time_raw text,
  venue text,
  teams_departments text,
  stage_round text,
  reporting_time text,
  registration_deadline text,
  instructions text,
  aiml_evidence text,
  confidence text,
  notes text,
  source_file text not null default 'Cultural_Schedule.pdf',
  source_page text,
  status text not null default 'SCHEDULED' check (status in ('SCHEDULED', 'LIVE', 'COMPLETED', 'POSTPONED', 'CANCELLED')),
  winner text,
  result_notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_cultural_events_date on public.cultural_events (date_iso asc);
create index if not exists idx_cultural_events_category on public.cultural_events (category);

alter table public.cultural_events enable row level security;

drop policy if exists "Active members can read cultural events" on public.cultural_events;
create policy "Active members can read cultural events"
  on public.cultural_events for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can manage cultural events" on public.cultural_events;
create policy "Admins can manage cultural events"
  on public.cultural_events for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

-- 4. Create public.schedule_conflicts table (21 identified conflicts from master report)
create table if not exists public.schedule_conflicts (
  id uuid primary key default uuid_generate_v4(),
  conflict_key text unique not null,
  item text not null,
  sport text,
  category text,
  version_a text not null,
  source_a text,
  version_b text not null,
  source_b text not null,
  status text not null default 'PENDING_REVIEW'
    check (status in ('PENDING_REVIEW', 'VERIFIED', 'RESOLVED', 'AWAITING_CONFIRMATION')),
  resolution_notes text,
  confirmed_value text,
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_schedule_conflicts_status on public.schedule_conflicts (status);

alter table public.schedule_conflicts enable row level security;

drop policy if exists "Active members can read schedule conflicts" on public.schedule_conflicts;
create policy "Active members can read schedule conflicts"
  on public.schedule_conflicts for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can manage schedule conflicts" on public.schedule_conflicts;
create policy "Admins can manage schedule conflicts"
  on public.schedule_conflicts for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );
