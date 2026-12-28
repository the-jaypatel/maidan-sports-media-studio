-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (CHARUSAT)
-- Phase 4 Migration: Creative Studio Designs & Enhanced Templates
-- Safe to run on existing Phase 1–3 Supabase database.
-- ============================================================================

-- 1. Enhance public.templates with sport, tags, and featured flags
alter table public.templates
  add column if not exists sport text,
  add column if not exists description text,
  add column if not exists tags text[] not null default '{}',
  add column if not exists is_popular boolean not null default false,
  add column if not exists is_recommended boolean not null default false;

-- Allow active members to read templates; admins manage templates
drop policy if exists "Active members can read templates" on public.templates;
create policy "Active members can read templates"
  on public.templates for select
  to authenticated
  using (public.is_active_member());

drop policy if exists "Admins can manage templates" on public.templates;
create policy "Admins can manage templates"
  on public.templates for all
  to authenticated
  using (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  )
  with check (
    public.is_active_member()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
  );

-- 2. Create public.studio_designs for user-saved editable designs
create table if not exists public.studio_designs (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  width integer not null check (width >= 100 and width <= 4096),
  height integer not null check (height >= 100 and height <= 4096),
  aspect_ratio text not null default '4:5',
  background_color text not null default '#0B0B0E',
  fabric_json jsonb not null,
  thumbnail_url text,
  template_id text,
  event_id uuid references public.events(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_studio_designs_owner_id on public.studio_designs(owner_id);
create index if not exists idx_studio_designs_updated_at on public.studio_designs(updated_at desc);

alter table public.studio_designs enable row level security;

drop policy if exists "Studio members can read own designs" on public.studio_designs;
create policy "Studio members can read own designs"
  on public.studio_designs for select
  to authenticated
  using (
    public.is_active_member()
    and (
      owner_id = auth.uid()
      or public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
    )
  );

drop policy if exists "Studio members can create own designs" on public.studio_designs;
create policy "Studio members can create own designs"
  on public.studio_designs for insert
  to authenticated
  with check (
    public.is_active_member()
    and owner_id = auth.uid()
    and public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER')
  );

drop policy if exists "Studio members can update own designs" on public.studio_designs;
create policy "Studio members can update own designs"
  on public.studio_designs for update
  to authenticated
  using (
    public.is_active_member()
    and (
      owner_id = auth.uid()
      or public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
    )
  )
  with check (
    public.is_active_member()
    and (
      owner_id = auth.uid()
      or public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
    )
  );

drop policy if exists "Studio members can delete own designs" on public.studio_designs;
create policy "Studio members can delete own designs"
  on public.studio_designs for delete
  to authenticated
  using (
    public.is_active_member()
    and (
      owner_id = auth.uid()
      or public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN')
    )
  );
