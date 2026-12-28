-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (CHARUSAT)
-- Phase 3 Migration: Self-Registration, Pending Approval & Strict Active RLS
-- Safe to run on existing Phase 1 + Phase 2 Supabase database.
-- Preserves all existing accounts, roles, permissions, and data.
-- ============================================================================

-- 1. Extend account_status enum with PENDING and REJECTED
alter type public.account_status add value if not exists 'PENDING';
alter type public.account_status add value if not exists 'REJECTED';

-- 2. Add applicant & review metadata columns to public.profiles
alter table public.profiles
  add column if not exists sport_team text,
  add column if not exists reviewed_by uuid references public.profiles(id) on delete set null,
  add column if not exists reviewed_at timestamptz;

create index if not exists idx_profiles_status on public.profiles(status);

-- 3. Automatic trigger on auth.users insert to enforce CLUB_MEMBER + PENDING
--    for self-registered users. Never trusts role/status from client.
--    Uses ON CONFLICT (id) DO NOTHING so existing profiles/invited users are preserved.
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    email,
    full_name,
    role,
    status,
    department,
    sport_team,
    can_manage_members
  )
  values (
    new.id,
    lower(new.email),
    coalesce(
      nullif(trim(new.raw_user_meta_data->>'full_name'), ''),
      split_part(new.email, '@', 1)
    ),
    'CLUB_MEMBER'::public.user_role,
    'PENDING'::public.account_status,
    nullif(trim(new.raw_user_meta_data->>'department'), ''),
    nullif(trim(new.raw_user_meta_data->>'sport_team'), ''),
    false
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_auth_user();

-- 4. Helper to verify current user is ACTIVE in RLS policies
create or replace function public.is_active_member()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid()
      and status = 'ACTIVE'
  );
$$;

-- 5. Tighten RLS policies so PENDING / REJECTED / SUSPENDED users cannot access club data
drop policy if exists "Authenticated users can read events" on public.events;
drop policy if exists "Active members can read events" on public.events;
create policy "Active members can read events"
  on public.events for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Authenticated users can read media" on public.media_items;
drop policy if exists "Active members can read media" on public.media_items;
create policy "Active members can read media"
  on public.media_items for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins and Media Members can insert media" on public.media_items;
create policy "Admins and Media Members can insert media"
  on public.media_items for insert
  to authenticated
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER')
  );

drop policy if exists "Media Members and Admins can update media metadata" on public.media_items;
create policy "Media Members and Admins can update media metadata"
  on public.media_items for update
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER')
  );

drop policy if exists "Only Super Admin and Media Admin can delete media" on public.media_items;
create policy "Only Super Admin and Media Admin can delete media"
  on public.media_items for delete
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

drop policy if exists "Authenticated users can read sports categories" on public.sports_categories;
drop policy if exists "Active members can read sports categories" on public.sports_categories;
create policy "Active members can read sports categories"
  on public.sports_categories for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Authenticated users can read templates and branding" on public.templates;
drop policy if exists "Active members can read templates" on public.templates;
create policy "Active members can read templates"
  on public.templates for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Authenticated users can read brand assets" on public.brand_assets;
drop policy if exists "Active members can read brand assets" on public.brand_assets;
create policy "Active members can read brand assets"
  on public.brand_assets for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Authenticated users can read storage settings" on public.storage_settings;
drop policy if exists "Active members can read storage settings" on public.storage_settings;
create policy "Active members can read storage settings"
  on public.storage_settings for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can read audit logs" on public.audit_logs;
create policy "Admins can read audit logs"
  on public.audit_logs for select
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

