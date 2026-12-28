-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (CHARUSAT)
-- Phase 6 Migration: SPOURAL'27 Fixtures & Schedule System
-- Safe to run on existing Phase 1–5 Supabase database.
-- Preserves all existing tables, events, media, templates, and RBAC policies.
-- ============================================================================

-- 1. Ensure all SPOURAL'27 sports exist in public.sports_categories
insert into public.sports_categories (name, slug, is_default) values
  ('Chess', 'chess', false),
  ('Tug of War', 'tug-of-war', false),
  ('Table Tennis', 'table-tennis', false),
  ('Handball', 'handball', false),
  ('Frisbee', 'frisbee', false),
  ('Kho Kho', 'kho-kho', false),
  ('Box Cricket', 'box-cricket', false),
  ('Pickleball', 'pickleball', false)
on conflict (slug) do nothing;

-- 2. Create public.fixtures table for scheduled matches & stages
create table if not exists public.fixtures (
  id uuid primary key default uuid_generate_v4(),
  fest_name text not null default 'SPOURAL 2027 — Annual Sports & Cultural Fest',
  sr_no integer,
  event_name text not null,
  sport text not null,
  category text not null check (category in ('BOYS', 'GIRLS', 'FACULTY', 'MIXED')),
  category_detail text,
  scheduled_date date not null,
  reporting_time text not null default '9:10 AM–9:30 AM',
  match_start_time text not null default '9:30 AM',
  stage_code text not null default 'M',
  stage_label text not null default 'Match',
  venue text not null,
  points_display text not null default '',
  status text not null default 'SCHEDULED' check (status in ('SCHEDULED', 'LIVE', 'COMPLETED', 'POSTPONED', 'CANCELLED')),
  team_a text,
  team_b text,
  score_summary text,
  winner text,
  result_notes text,
  is_uncertain boolean not null default false,
  uncertainty_note text,
  source_document text not null default 'SPOURAL''27 Sports Final Schedule.pdf',
  linked_event_id uuid references public.events(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prevent duplicate imports of official SPOURAL'27 schedule rows
create unique index if not exists idx_fixtures_official_unique
  on public.fixtures (fest_name, sr_no, scheduled_date, stage_code)
  where sr_no is not null;

create index if not exists idx_fixtures_date on public.fixtures (scheduled_date asc);
create index if not exists idx_fixtures_sport on public.fixtures (sport);
create index if not exists idx_fixtures_category on public.fixtures (category);
create index if not exists idx_fixtures_venue on public.fixtures (venue);
create index if not exists idx_fixtures_status on public.fixtures (status);

-- 3. Enable Row Level Security
alter table public.fixtures enable row level security;

drop policy if exists "Active members can read fixtures" on public.fixtures;
create policy "Active members can read fixtures"
  on public.fixtures for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can manage fixtures" on public.fixtures;
create policy "Admins can manage fixtures"
  on public.fixtures for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );
