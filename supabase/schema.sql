-- ============================================================================
-- MAIDAN SPORTS CLUB — MEDIA STUDIO (CHARUSAT)
-- Supabase PostgreSQL Schema & Row-Level Security
-- ============================================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Roles enum
create type user_role as enum ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER', 'CLUB_MEMBER');
create type account_status as enum ('ACTIVE', 'SUSPENDED');
create type invite_status as enum ('PENDING', 'ACCEPTED', 'REVOKED', 'EXPIRED');
create type request_status as enum ('PENDING', 'APPROVED', 'REJECTED');
create type media_type as enum ('PHOTO', 'VIDEO', 'DESIGN');

-- Profiles (linked to auth.users)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role user_role not null default 'CLUB_MEMBER',
  status account_status not null default 'ACTIVE',
  department text,
  avatar_url text,
  can_manage_members boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Invitations (No unrestricted public registration; token stored as SHA-256 hash)
create table public.invitations (
  id uuid primary key default uuid_generate_v4(),
  email text not null,
  full_name text not null,
  role user_role not null default 'CLUB_MEMBER',
  token_hash text unique not null,
  invited_by uuid references public.profiles(id) on delete set null,
  status invite_status not null default 'PENDING',
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

-- Request Access workflow
create table public.access_requests (
  id uuid primary key default uuid_generate_v4(),
  email text not null,
  full_name text not null,
  student_or_staff_id text not null,
  department text not null,
  reason text not null,
  requested_role user_role not null default 'CLUB_MEMBER',
  status request_status not null default 'PENDING',
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint access_requests_no_admin_request check (requested_role in ('CLUB_MEMBER', 'MEDIA_MEMBER'))
);

-- Sports Events
create table public.events (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text unique not null,
  sport text not null,
  event_date date not null,
  venue text not null,
  description text,
  cover_drive_id text,
  cover_url text,
  is_public_to_club boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Media Items (Metadata in Supabase; actual binaries in Google Drive)
create table public.media_items (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  type media_type not null,
  mime_type text not null,
  file_size_bytes bigint not null,
  width integer,
  height integer,
  duration_seconds integer,
  drive_file_id text not null,
  drive_folder_id text,
  thumbnail_url text not null,
  preview_url text not null,
  download_url text not null,
  event_id uuid references public.events(id) on delete set null,
  uploaded_by uuid references public.profiles(id) on delete set null,
  tags text[] not null default '{}',
  is_featured boolean not null default false,
  created_at timestamptz not null default now()
);

-- Creative Studio Templates
create table public.templates (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category text not null,
  aspect_ratio text not null,
  width integer not null,
  height integer not null,
  fabric_json jsonb not null,
  preview_url text,
  created_by uuid references public.profiles(id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Club Branding Assets
create table public.brand_assets (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  category text not null,
  value text not null,
  drive_file_id text,
  preview_url text,
  metadata jsonb not null default '{}',
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- Club Storage Settings (Singleton row)
create table public.storage_settings (
  id integer primary key default 1 check (id = 1),
  single_photo_limit_mb integer not null default 25,
  single_video_limit_mb integer not null default 500,
  photo_batch_limit_mb integer not null default 500,
  video_batch_limit_mb integer not null default 2048,
  allow_club_member_downloads boolean not null default true,
  warning_threshold_80 integer not null default 80,
  warning_threshold_90 integer not null default 90,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

insert into public.storage_settings (id) values (1) on conflict (id) do nothing;

-- Audit Logs (Upload, Deletion, Role changes, Storage updates)
create table public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text not null,
  actor_role user_role not null,
  action text not null,
  target_type text not null,
  target_id text,
  target_name text not null,
  details jsonb not null default '{}',
  created_at timestamptz not null default now()
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.invitations enable row level security;
alter table public.access_requests enable row level security;
alter table public.events enable row level security;
alter table public.media_items enable row level security;
alter table public.templates enable row level security;
alter table public.brand_assets enable row level security;
alter table public.storage_settings enable row level security;
alter table public.audit_logs enable row level security;

-- Helper function to read current user's role
create or replace function public.current_user_role()
returns user_role
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Helper function to check if current user can manage members
create or replace function public.can_manage_club_members()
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
      and (
        role = 'SUPER_ADMIN'
        or (role = 'MEDIA_ADMIN' and can_manage_members = true)
      )
  );
$$;

-- Prevent self role-upgrade or privilege escalation at the database level
create or replace function public.prevent_profile_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  actor_role user_role;
begin
  -- Service role / SQL editor has auth.uid() is null
  if auth.uid() is null then
    return new;
  end if;

  select role into actor_role from public.profiles where id = auth.uid();

  -- Users can never modify their own role, status, or can_manage_members
  if new.id = auth.uid() and (
    new.role is distinct from old.role
    or new.status is distinct from old.status
    or new.can_manage_members is distinct from old.can_manage_members
  ) then
    raise exception 'Users cannot modify their own role or privileges.';
  end if;

  -- Only SUPER_ADMIN can modify SUPER_ADMIN/MEDIA_ADMIN accounts or assign admin roles
  if actor_role <> 'SUPER_ADMIN' then
    if old.role in ('SUPER_ADMIN', 'MEDIA_ADMIN') or new.role in ('SUPER_ADMIN', 'MEDIA_ADMIN') then
      raise exception 'Only Super Admin can modify or assign administrator roles.';
    end if;
    if new.can_manage_members is distinct from old.can_manage_members then
      raise exception 'Only Super Admin can grant member management privileges.';
    end if;
  end if;

  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_prevent_profile_escalation on public.profiles;
create trigger trg_prevent_profile_escalation
  before update on public.profiles
  for each row
  execute function public.prevent_profile_privilege_escalation();

-- Strict RLS Policies for profiles (no exposing private emails to ordinary members)
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (id = auth.uid());

create policy "Authorised admins can read all profiles"
  on public.profiles for select
  to authenticated
  using (public.can_manage_club_members());

create policy "Users can update own non-privileged profile fields"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "Super Admin can update any profile"
  on public.profiles for update
  to authenticated
  using (public.current_user_role() = 'SUPER_ADMIN')
  with check (public.current_user_role() = 'SUPER_ADMIN');

create policy "Authorised Media Admin can update non-admin profiles"
  on public.profiles for update
  to authenticated
  using (
    public.can_manage_club_members()
    and role in ('MEDIA_MEMBER', 'CLUB_MEMBER')
  )
  with check (
    public.can_manage_club_members()
    and role in ('MEDIA_MEMBER', 'CLUB_MEMBER')
  );

-- Strict RLS Policies for invitations (never publicly readable)
create policy "Authorised admins can read invitations"
  on public.invitations for select
  to authenticated
  using (public.can_manage_club_members());

create policy "Super Admin can manage all invitations"
  on public.invitations for all
  to authenticated
  using (public.current_user_role() = 'SUPER_ADMIN')
  with check (public.current_user_role() = 'SUPER_ADMIN');

create policy "Authorised Media Admin can invite Media Members only"
  on public.invitations for insert
  to authenticated
  with check (
    public.can_manage_club_members()
    and public.current_user_role() = 'MEDIA_ADMIN'
    and role = 'MEDIA_MEMBER'
  );

-- Strict RLS Policies for access_requests
create policy "Anyone can submit a pending access request"
  on public.access_requests for insert
  to anon, authenticated
  with check (
    status = 'PENDING'
    and reviewed_by is null
    and reviewed_at is null
    and requested_role in ('CLUB_MEMBER', 'MEDIA_MEMBER')
  );

create policy "Authorised admins can read access requests"
  on public.access_requests for select
  to authenticated
  using (public.can_manage_club_members());

create policy "Authorised admins can review access requests"
  on public.access_requests for update
  to authenticated
  using (public.can_manage_club_members())
  with check (public.can_manage_club_members());

create policy "Authenticated users can read events"
  on public.events for select
  to authenticated
  using (true);

create policy "Authenticated users can read media"
  on public.media_items for select
  to authenticated
  using (true);

create policy "Admins and Media Members can insert media"
  on public.media_items for insert
  to authenticated
  with check (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN', 'MEDIA_MEMBER'));

create policy "Only Super Admin and Media Admin can delete media"
  on public.media_items for delete
  to authenticated
  using (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN'));

create policy "Authenticated users can read templates and branding"
  on public.templates for select
  to authenticated
  using (true);

create policy "Authenticated users can read brand assets"
  on public.brand_assets for select
  to authenticated
  using (true);

create policy "Authenticated users can read storage settings"
  on public.storage_settings for select
  to authenticated
  using (true);

create policy "Admins can read audit logs"
  on public.audit_logs for select
  to authenticated
  using (public.current_user_role() in ('SUPER_ADMIN', 'MEDIA_ADMIN'));
