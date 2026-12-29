-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (AIML Department)
-- Phase 8 Migration: SPOURAL'27 Experience & Curated Media Publishing Workflow
-- Safe to run on existing Phase 1–7 Supabase database.
-- ============================================================================

-- 1. Extend public.media_items with Admin-Controlled Publishing Workflow
alter table public.media_items
  add column if not exists publish_status text not null default 'PENDING_REVIEW'
    check (publish_status in ('PENDING_REVIEW', 'APPROVED', 'PUBLISHED', 'REJECTED', 'ARCHIVED')),
  add column if not exists reviewed_by uuid references public.profiles(id) on delete set null,
  add column if not exists reviewed_at timestamptz,
  add column if not exists published_by uuid references public.profiles(id) on delete set null,
  add column if not exists published_at timestamptz,
  add column if not exists review_notes text,
  add column if not exists spoural_collection text,
  add column if not exists is_cover boolean not null default false;

create index if not exists idx_media_items_publish_status on public.media_items(publish_status);
create index if not exists idx_media_items_spoural_collection on public.media_items(spoural_collection);

-- Restrict student/member visibility to PUBLISHED media only (or own uploads for Media Team)
drop policy if exists "Active members can read media" on public.media_items;
drop policy if exists "Authenticated users can read media" on public.media_items;
drop policy if exists "Active members can read media_items" on public.media_items;
drop policy if exists "Authenticated users can read media_items" on public.media_items;
drop policy if exists "Curated media visibility by role and publish_status" on public.media_items;
create policy "Curated media visibility by role and publish_status"
  on public.media_items for select
  to authenticated
  using (
    public.is_active_member()
    and (
      public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
      or publish_status = 'PUBLISHED'
      or (
        public.current_user_role() = 'MEDIA_MEMBER'
        and uploaded_by = auth.uid()
      )
    )
  );

-- 2. SPOURAL'27 Standings & Medal Tally
create table if not exists public.spoural_standings (
  id uuid primary key default uuid_generate_v4(),
  team_name text not null,
  category text not null check (category in ('OVERALL', 'BOYS', 'GIRLS', 'FACULTY', 'MIXED')),
  sport text not null default 'Overall',
  gold integer not null default 0,
  silver integer not null default 0,
  bronze integer not null default 0,
  total_points integer not null default 0,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.spoural_standings enable row level security;

drop policy if exists "Active members can read standings" on public.spoural_standings;
create policy "Active members can read standings"
  on public.spoural_standings for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can manage standings" on public.spoural_standings;
create policy "Admins can manage standings"
  on public.spoural_standings for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

-- 3. SPOURAL'27 Hall of Fame (Verified Achievements)
create table if not exists public.spoural_hall_of_fame (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  sport text not null,
  category text not null check (category in ('BOYS', 'GIRLS', 'FACULTY', 'MIXED')),
  placement text not null check (placement in ('CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'OUTSTANDING_PERFORMER')),
  winner_name text not null,
  team_or_dept text,
  notes text,
  media_id uuid references public.media_items(id) on delete set null,
  is_verified boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.spoural_hall_of_fame enable row level security;

drop policy if exists "Active members can read verified hall of fame" on public.spoural_hall_of_fame;
create policy "Active members can read verified hall of fame"
  on public.spoural_hall_of_fame for select
  to authenticated
  using (
    public.is_active_member()
    and (
      is_verified = true
      or public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
    )
  );

drop policy if exists "Admins can manage hall of fame" on public.spoural_hall_of_fame;
create policy "Admins can manage hall of fame"
  on public.spoural_hall_of_fame for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

-- 4. SPOURAL'27 Announcements
create table if not exists public.spoural_announcements (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  body text not null,
  kind text not null default 'NOTICE' check (kind in ('NOTICE', 'SCHEDULE_CHANGE', 'MATCH_UPDATE', 'EVENT', 'RESULT')),
  is_published boolean not null default true,
  is_pinned boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.spoural_announcements enable row level security;

drop policy if exists "Active members can read published announcements" on public.spoural_announcements;
create policy "Active members can read published announcements"
  on public.spoural_announcements for select
  to authenticated
  using (
    public.is_active_member()
    and (
      is_published = true
      or public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
    )
  );

drop policy if exists "Admins can manage announcements" on public.spoural_announcements;
create policy "Admins can manage announcements"
  on public.spoural_announcements for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );
