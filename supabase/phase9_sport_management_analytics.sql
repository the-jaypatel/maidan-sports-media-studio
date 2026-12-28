-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (AIML Department)
-- Phase 9 Migration: Sport-Wise Match Management & Website Visitor Analytics
-- Safe to run on existing Phase 1–8 Supabase database.
-- ============================================================================

-- 1. Extend public.fixtures for Sport-Wise Match Management & Scorekeeping
alter table public.fixtures
  add column if not exists match_format text,
  add column if not exists assigned_scorekeeper uuid references public.profiles(id) on delete set null,
  add column if not exists admin_notes text,
  add column if not exists score_details jsonb not null default '{}'::jsonb,
  add column if not exists match_timeline jsonb not null default '[]'::jsonb;

-- 2. Score Change Audit History
create table if not exists public.fixture_score_history (
  id uuid primary key default uuid_generate_v4(),
  fixture_id uuid not null references public.fixtures(id) on delete cascade,
  previous_score text,
  new_score text,
  previous_details jsonb not null default '{}'::jsonb,
  new_details jsonb not null default '{}'::jsonb,
  changed_by uuid references public.profiles(id) on delete set null,
  changed_by_name text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_fixture_score_history_fixture on public.fixture_score_history(fixture_id, created_at desc);

alter table public.fixture_score_history enable row level security;

drop policy if exists "Admins can read score history" on public.fixture_score_history;
create policy "Admins can read score history"
  on public.fixture_score_history for select
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

drop policy if exists "Admins can insert score history" on public.fixture_score_history;
create policy "Admins can insert score history"
  on public.fixture_score_history for insert
  to authenticated
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

-- 3. Privacy-Conscious Website Visitor Analytics
create table if not exists public.analytics_page_views (
  id uuid primary key default uuid_generate_v4(),
  visitor_id text not null,
  session_id text not null,
  path text not null,
  sport text,
  device_type text not null check (device_type in ('MOBILE', 'TABLET', 'DESKTOP')),
  referrer_source text not null check (referrer_source in ('DIRECT', 'SEARCH', 'REFERRAL', 'OTHER')),
  duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_views_created on public.analytics_page_views(created_at desc);
create index if not exists idx_analytics_views_path on public.analytics_page_views(path);
create index if not exists idx_analytics_views_session on public.analytics_page_views(session_id, path, created_at desc);

alter table public.analytics_page_views enable row level security;

drop policy if exists "Admins can read analytics page views" on public.analytics_page_views;
create policy "Admins can read analytics page views"
  on public.analytics_page_views for select
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

-- 4. Active Visitor Sessions (Heartbeat + Expiry)
create table if not exists public.analytics_active_sessions (
  session_id text primary key,
  visitor_id text not null,
  current_path text not null,
  device_type text not null check (device_type in ('MOBILE', 'TABLET', 'DESKTOP')),
  last_seen_at timestamptz not null default now()
);

create index if not exists idx_analytics_active_last_seen on public.analytics_active_sessions(last_seen_at desc);

alter table public.analytics_active_sessions enable row level security;

drop policy if exists "Admins can read active sessions" on public.analytics_active_sessions;
create policy "Admins can read active sessions"
  on public.analytics_active_sessions for select
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );
