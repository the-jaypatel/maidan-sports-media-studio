-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO
-- Phase 11 Migration: Google Drive Event/Sport/Match Folder Architecture
-- Safe, idempotent migration. Preserves all existing tables and data.
-- ============================================================================

-- 1. Extend public.events with Google Drive folder & sync tracking
alter table public.events
  add column if not exists event_type text not null default 'SPORTS'
    check (event_type in ('SPORTS', 'MEETUP', 'OTHER'));

alter table public.events add column if not exists drive_folder_id text;
alter table public.events add column if not exists drive_parent_folder_id text;
alter table public.events
  add column if not exists drive_sync_status text not null default 'PENDING'
    check (drive_sync_status in ('PENDING', 'SYNCED', 'FAILED'));
alter table public.events add column if not exists drive_sync_error text;
alter table public.events add column if not exists drive_last_synced_at timestamptz;

-- 2. Extend public.media_items with target Drive folder & optional match reference
alter table public.media_items add column if not exists drive_folder_id text;
alter table public.media_items
  add column if not exists fixture_id uuid references public.fixtures(id) on delete set null;

create index if not exists idx_media_items_fixture_id on public.media_items (fixture_id);
create index if not exists idx_media_items_drive_folder_id on public.media_items (drive_folder_id);

-- 3. Create public.drive_folders registry for idempotent folder resolution
create table if not exists public.drive_folders (
  id uuid primary key default uuid_generate_v4(),
  drive_folder_id text unique not null,
  parent_drive_folder_id text not null,
  folder_name text not null,
  folder_kind text not null check (folder_kind in ('EVENT', 'SPORT', 'MATCH', 'SUBFOLDER')),
  event_id uuid references public.events(id) on delete cascade,
  sport_id uuid references public.sports_categories(id) on delete set null,
  sport_name text,
  fixture_id uuid references public.fixtures(id) on delete set null,
  match_label text,
  sync_status text not null default 'SYNCED' check (sync_status in ('PENDING', 'SYNCED', 'FAILED')),
  sync_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_drive_folders_parent_name
  on public.drive_folders (parent_drive_folder_id, lower(folder_name));

create index if not exists idx_drive_folders_event on public.drive_folders (event_id);
create index if not exists idx_drive_folders_sport on public.drive_folders (sport_name);
create index if not exists idx_drive_folders_fixture on public.drive_folders (fixture_id);

alter table public.drive_folders enable row level security;

drop policy if exists "Active members can read drive folders" on public.drive_folders;
create policy "Active members can read drive folders"
  on public.drive_folders for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can manage drive folders" on public.drive_folders;
create policy "Admins can manage drive folders"
  on public.drive_folders for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );
