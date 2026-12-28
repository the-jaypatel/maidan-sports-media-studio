-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (CHARUSAT)
-- Phase 2 Incremental Migration: Sports Categories, Media Deduplication, Indexes
-- Safe to run on an existing Phase 1 Supabase database.
-- ============================================================================

-- 1. Sports Categories table
create table if not exists public.sports_categories (
  id uuid primary key default uuid_generate_v4(),
  name text unique not null,
  slug text unique not null,
  is_default boolean not null default false,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

insert into public.sports_categories (name, slug, is_default) values
  ('Cricket', 'cricket', true),
  ('Football', 'football', true),
  ('Volleyball', 'volleyball', true),
  ('Basketball', 'basketball', true),
  ('Badminton', 'badminton', true),
  ('Kabaddi', 'kabaddi', true),
  ('Athletics', 'athletics', true),
  ('Other Sports', 'other-sports', true)
on conflict (slug) do nothing;

alter table public.sports_categories enable row level security;

drop policy if exists "Authenticated users can read sports categories" on public.sports_categories;
create policy "Authenticated users can read sports categories"
  on public.sports_categories for select
  to authenticated
  using (true);

drop policy if exists "Admins can manage sports categories" on public.sports_categories;
create policy "Admins can manage sports categories"
  on public.sports_categories for all
  to authenticated
  using (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN'))
  with check (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN'));

-- 2. Enhance events table with sport_id and admin RLS policies
alter table public.events
  add column if not exists sport_id uuid references public.sports_categories(id) on delete set null;

drop policy if exists "Admins can manage events" on public.events;
create policy "Admins can manage events"
  on public.events for all
  to authenticated
  using (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN'))
  with check (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN'));

-- 3. Enhance media_items with sport, sport_id, file_hash, and uniqueness
alter table public.media_items
  add column if not exists sport text,
  add column if not exists sport_id uuid references public.sports_categories(id) on delete set null,
  add column if not exists file_hash text;

do $$
begin
  if not exists (
    select 1 from pg_constraint where conname = 'media_items_drive_file_id_key'
  ) then
    alter table public.media_items add constraint media_items_drive_file_id_key unique (drive_file_id);
  end if;
end $$;

-- 4. Indexes for fast Media Library & Events queries
create index if not exists idx_media_items_event_id on public.media_items(event_id);
create index if not exists idx_media_items_sport on public.media_items(sport);
create index if not exists idx_media_items_type on public.media_items(type);
create index if not exists idx_media_items_created_at on public.media_items(created_at desc);
create index if not exists idx_media_items_file_hash on public.media_items(file_hash);
create index if not exists idx_events_sport on public.events(sport);
create index if not exists idx_events_date on public.events(event_date desc);

-- Allow Media Members and Admins to update/organise media metadata
drop policy if exists "Media Members and Admins can update media metadata" on public.media_items;
create policy "Media Members and Admins can update media metadata"
  on public.media_items for update
  to authenticated
  using (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER'))
  with check (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER'));
