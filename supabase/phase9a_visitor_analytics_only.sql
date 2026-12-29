-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (AIML Department)
-- Phase 9A Migration: Website Visitor Analytics Only (No Fixture Dependencies)
-- Safe to run on existing Supabase production database without public.fixtures.
-- ============================================================================

create extension if not exists "uuid-ossp";

-- 1. Privacy-Conscious Website Visitor Analytics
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

-- 2. Active Visitor Sessions (Heartbeat + Expiry)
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
