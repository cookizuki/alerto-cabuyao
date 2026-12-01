-- ============================================================================
-- ALERTO-CABUYAO  |  001_initial_schema.sql
-- CSP113 Software Engineering 1, University of Cabuyao, College of Computing Studies
-- Target: Supabase Cloud (PostgreSQL 15+). Run once on an empty project.
--
-- Conventions
--   * Photo columns (before_photo_url, after_photo_url) store the Storage object
--     path inside the bucket, not a full URL. Build the public URL in the app with
--     supabase.storage.from(bucket).getPublicUrl(path).
--   * Writes to the geography column from the client use EWKT:
--       location: `SRID=4326;POINT(${lng} ${lat})`
--   * "Open" ticket = Reported, Verified, or Crew Dispatched.
-- ============================================================================

begin;

set local search_path = public, extensions;

-- ----------------------------------------------------------------------------
-- 0. Extensions
-- ----------------------------------------------------------------------------
create extension if not exists postgis with schema extensions;
create extension if not exists "uuid-ossp" with schema extensions;

-- ----------------------------------------------------------------------------
-- 1. Enums
-- ----------------------------------------------------------------------------
create type public.user_role as enum ('citizen', 'responder', 'admin');

create type public.hazard_category as enum (
  'Busted Streetlights',
  'Open Drainage / Manholes',
  'Road Potholes',
  'Fallen Utility Wires',
  'Obstructed Sidewalks',
  'Damaged Public Property'
);

-- Declared in ascending order so ORDER BY urgency DESC puts Critical first.
create type public.urgency_level as enum ('Low', 'Moderate', 'High', 'Critical');

create type public.report_status as enum (
  'Reported',
  'Verified',
  'Crew Dispatched',
  'Resolved',
  'Duplicate / Closed'
);

-- ----------------------------------------------------------------------------
-- 2. Shared trigger helper
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ----------------------------------------------------------------------------
-- 3. barangays
-- ----------------------------------------------------------------------------
create table public.barangays (
  id         smallint generated always as identity primary key,
  name       text not null unique,
  slug       text not null unique,
  center     geography(Point, 4326) not null,
  -- Optional. Load official boundary polygons here later; detect_barangay()
  -- prefers a polygon hit and falls back to the nearest centre.
  boundary   geography(MultiPolygon, 4326),
  created_at timestamptz not null default now()
);

create index barangays_center_gix on public.barangays using gist (center);
create index barangays_boundary_gix on public.barangays using gist (boundary);

comment on table public.barangays is
  'The 18 barangays of the City of Cabuyao, Laguna. Centres are approximate seed values.';

-- Alphabetical insert order keeps ids stable (1 = Baclaran ... 18 = Uwisan).
insert into public.barangays (name, slug, center) values
  ('Baclaran',      'baclaran',      ST_SetSRID(ST_MakePoint(121.1290, 14.2705), 4326)::geography),
  ('Banay-banay',   'banay-banay',   ST_SetSRID(ST_MakePoint(121.1235, 14.2598), 4326)::geography),
  ('Bigaa',         'bigaa',         ST_SetSRID(ST_MakePoint(121.1170, 14.2878), 4326)::geography),
  ('Butong',        'butong',        ST_SetSRID(ST_MakePoint(121.1180, 14.2468), 4326)::geography),
  ('Casile',        'casile',        ST_SetSRID(ST_MakePoint(121.0715, 14.2185), 4326)::geography),
  ('Diezmo',        'diezmo',        ST_SetSRID(ST_MakePoint(121.0960, 14.2300), 4326)::geography),
  ('Gulod',         'gulod',         ST_SetSRID(ST_MakePoint(121.1160, 14.2790), 4326)::geography),
  ('Mamatid',       'mamatid',       ST_SetSRID(ST_MakePoint(121.1387, 14.2428), 4326)::geography),
  ('Marinig',       'marinig',       ST_SetSRID(ST_MakePoint(121.1420, 14.2655), 4326)::geography),
  ('Niugan',        'niugan',        ST_SetSRID(ST_MakePoint(121.1075, 14.2840), 4326)::geography),
  ('Pittland',      'pittland',      ST_SetSRID(ST_MakePoint(121.1365, 14.2610), 4326)::geography),
  ('Poblacion Uno', 'poblacion-uno', ST_SetSRID(ST_MakePoint(121.1232, 14.2778), 4326)::geography),
  ('Poblacion Dos', 'poblacion-dos', ST_SetSRID(ST_MakePoint(121.1250, 14.2742), 4326)::geography),
  ('Poblacion Tres','poblacion-tres',ST_SetSRID(ST_MakePoint(121.1270, 14.2762), 4326)::geography),
  ('Pulo',          'pulo',          ST_SetSRID(ST_MakePoint(121.1230, 14.2960), 4326)::geography),
  ('Sala',          'sala',          ST_SetSRID(ST_MakePoint(121.1195, 14.2715), 4326)::geography),
  ('San Isidro',    'san-isidro',    ST_SetSRID(ST_MakePoint(121.1135, 14.2685), 4326)::geography),
  ('Uwisan',        'uwisan',        ST_SetSRID(ST_MakePoint(121.1090, 14.2555), 4326)::geography);

-- ----------------------------------------------------------------------------
-- 4. profiles (1:1 with auth.users)
-- ----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (char_length(btrim(full_name)) between 1 and 80),
  role        public.user_role not null default 'citizen',
  -- Responders: the barangay they cover. NULL on a responder means city-wide.
  barangay_id smallint references public.barangays (id),
  phone       text check (phone is null or phone ~ '^(\+63|0)9[0-9]{9}$'),
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint chk_citizen_has_no_barangay_scope
    check (role <> 'citizen' or barangay_id is null)
);

create index profiles_role_idx on public.profiles (role) where is_active;
create index profiles_barangay_idx on public.profiles (barangay_id);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Security helper functions (used by RLS policies and triggers)
-- ----------------------------------------------------------------------------

-- True for migrations, the SQL editor, and the service_role key. session_user is
-- 'authenticator' for every PostgREST request, so a signed-in or anonymous
-- client can never satisfy this, even inside SECURITY DEFINER functions.
create or replace function public.is_system_context()
returns boolean
language sql
stable
set search_path = public
as $$
  select session_user in ('postgres', 'supabase_admin')
      or coalesce(auth.role(), '') = 'service_role';
$$;

create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select p.role
  from public.profiles p
  where p.id = (select auth.uid())
    and p.is_active;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() = 'admin', false);
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(public.current_user_role() in ('responder', 'admin'), false);
$$;

-- Admins manage every barangay. Responders manage their own barangay, or all of
-- them when profiles.barangay_id is NULL.
create or replace function public.can_manage_barangay(target_barangay smallint)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.is_active
      and (
        p.role = 'admin'
        or (p.role = 'responder'
            and (p.barangay_id is null or p.barangay_id = target_barangay))
      )
  );
$$;

-- ----------------------------------------------------------------------------
-- 6. Profile provisioning and role-escalation guard
-- ----------------------------------------------------------------------------
-- Every new auth user becomes a citizen. Role is never read from signup metadata.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_phone text := nullif(btrim(new.raw_user_meta_data ->> 'phone'), '');
begin
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
                  nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
                  'Resident'), 80),
    case when raw_phone ~ '^(\+63|0)9[0-9]{9}$' then raw_phone else null end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.is_system_context() or public.is_admin() then
    return new;
  end if;

  if new.role is distinct from old.role
     or new.is_active is distinct from old.is_active
     or new.barangay_id is distinct from old.barangay_id then
    raise exception 'Only an admin can change role, status, or barangay assignment.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;

create trigger trg_profiles_guard
  before update on public.profiles
  for each row execute function public.guard_profile_update();

-- ----------------------------------------------------------------------------
-- 7. hazard_reports
-- ----------------------------------------------------------------------------
create sequence public.hazard_ticket_seq as bigint start 1;

create table public.hazard_reports (
  id              uuid primary key default extensions.uuid_generate_v4(),
  ticket_code     text not null unique default (
                    'ALC-' || to_char(timezone('Asia/Manila', now()), 'YYYY') || '-' ||
                    lpad(nextval('public.hazard_ticket_seq')::text, 6, '0')
                  ),
  reporter_id     uuid references public.profiles (id) on delete set null,
  barangay_id     smallint not null references public.barangays (id),
  category        public.hazard_category not null,
  urgency         public.urgency_level not null,
  status          public.report_status not null default 'Reported',
  title           text not null check (char_length(btrim(title)) between 5 and 120),
  description     text not null check (char_length(btrim(description)) between 10 and 1000),
  landmark        text check (landmark is null or char_length(landmark) <= 160),

  location        geography(Point, 4326) not null,
  latitude        double precision generated always as (ST_Y(location::geometry)) stored,
  longitude       double precision generated always as (ST_X(location::geometry)) stored,
  gps_accuracy_m  numeric(8, 2) check (gps_accuracy_m is null or gps_accuracy_m >= 0),

  before_photo_url text not null check (char_length(before_photo_url) between 5 and 300),
  after_photo_url  text,

  assigned_crew    text check (assigned_crew is null or char_length(btrim(assigned_crew)) between 2 and 80),
  resolution_notes text check (resolution_notes is null or char_length(resolution_notes) <= 500),
  duplicate_of     uuid references public.hazard_reports (id),

  verified_by     uuid references public.profiles (id) on delete set null,
  verified_at     timestamptz,
  dispatched_by   uuid references public.profiles (id) on delete set null,
  dispatched_at   timestamptz,
  resolved_by     uuid references public.profiles (id) on delete set null,
  resolved_at     timestamptz,

  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),

  -- Mandatory after-repair proof, enforced in the database.
  constraint chk_resolved_requires_after_photo
    check (status <> 'Resolved'
           or (after_photo_url is not null and char_length(btrim(after_photo_url)) > 0)),

  constraint chk_dispatch_requires_crew
    check (status not in ('Crew Dispatched', 'Resolved') or assigned_crew is not null),

  constraint chk_resolved_has_actor_and_time
    check (status <> 'Resolved' or (resolved_at is not null and resolved_by is not null)),

  -- A ticket is Duplicate / Closed exactly when it points at a primary ticket.
  constraint chk_duplicate_pairing
    check ((status = 'Duplicate / Closed') = (duplicate_of is not null)),

  constraint chk_not_self_duplicate
    check (duplicate_of is distinct from id),

  -- Loose box around Cabuyao City. Rejects spoofed or mistyped coordinates.
  constraint chk_cabuyao_bounds
    check (latitude between 14.15 and 14.35 and longitude between 121.00 and 121.20)
);

comment on column public.hazard_reports.before_photo_url is
  'Storage object path in hazard-before-photos: {reporter_uuid}/{filename}';
comment on column public.hazard_reports.after_photo_url is
  'Storage object path in hazard-after-photos: {report_uuid}/{filename}';

-- Indexes
create index hazard_reports_location_gix on public.hazard_reports using gist (location);
create index hazard_reports_open_location_gix on public.hazard_reports using gist (location)
  where status in ('Reported', 'Verified', 'Crew Dispatched');
create index hazard_reports_barangay_status_idx on public.hazard_reports (barangay_id, status);
create index hazard_reports_status_urgency_idx on public.hazard_reports (status, urgency desc);
create index hazard_reports_category_idx on public.hazard_reports (category);
create index hazard_reports_reporter_idx on public.hazard_reports (reporter_id, created_at desc);
create index hazard_reports_created_idx on public.hazard_reports (created_at desc);
create index hazard_reports_duplicate_of_idx on public.hazard_reports (duplicate_of)
  where duplicate_of is not null;

-- ----------------------------------------------------------------------------
-- 8. report_status_logs and duplicate_links
-- ----------------------------------------------------------------------------
create table public.report_status_logs (
  id          bigint generated always as identity primary key,
  report_id   uuid not null references public.hazard_reports (id) on delete cascade,
  from_status public.report_status,
  to_status   public.report_status not null,
  changed_by  uuid references public.profiles (id) on delete set null,
  note        text check (note is null or char_length(note) <= 500),
  created_at  timestamptz not null default now()
);

create index report_status_logs_report_idx on public.report_status_logs (report_id, created_at);

create table public.duplicate_links (
  id                  bigint generated always as identity primary key,
  primary_report_id   uuid not null references public.hazard_reports (id) on delete cascade,
  duplicate_report_id uuid not null references public.hazard_reports (id) on delete cascade,
  linked_by           uuid references public.profiles (id) on delete set null,
  distance_m          numeric(8, 2) not null check (distance_m >= 0),
  note                text check (note is null or char_length(note) <= 300),
  created_at          timestamptz not null default now(),
  constraint uq_duplicate_report_once unique (duplicate_report_id),
  constraint chk_link_distinct check (primary_report_id <> duplicate_report_id)
);

create index duplicate_links_primary_idx on public.duplicate_links (primary_report_id);

-- ----------------------------------------------------------------------------
-- 9. State machine and write guard for hazard_reports
-- ----------------------------------------------------------------------------
-- Allowed transitions
--   Reported        -> Verified | Duplicate / Closed      (responder or admin)
--   Verified        -> Crew Dispatched                    (admin, crew name required)
--   Verified        -> Duplicate / Closed                 (responder or admin)
--   Crew Dispatched -> Resolved                           (admin, after photo required)
-- Resolved and Duplicate / Closed are terminal.
create or replace function public.guard_hazard_report()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  actor      uuid := auth.uid();
  actor_role public.user_role := public.current_user_role();
  sys        boolean := public.is_system_context();
begin
  ---------------------------------------------------------------- INSERT
  if tg_op = 'INSERT' then
    if not sys then
      if actor is null or actor_role is null then
        raise exception 'Sign in with an active account to submit a report.'
          using errcode = '42501';
      end if;
      if new.reporter_id is distinct from actor then
        raise exception 'reporter_id must match the signed-in user.'
          using errcode = '42501';
      end if;
      if new.status <> 'Reported' then
        raise exception 'New reports must start as Reported.' using errcode = '23514';
      end if;
      if new.before_photo_url not like (actor::text || '/%') then
        raise exception 'Before photo must be stored under your own folder.'
          using errcode = '23514';
      end if;
      -- Clients cannot pre-fill workflow fields.
      new.after_photo_url  := null;
      new.assigned_crew    := null;
      new.resolution_notes := null;
      new.duplicate_of     := null;
      new.verified_by := null;   new.verified_at   := null;
      new.dispatched_by := null; new.dispatched_at := null;
      new.resolved_by := null;   new.resolved_at   := null;
      new.created_at := now();
    end if;
    new.updated_at := now();
    return new;
  end if;

  ---------------------------------------------------------------- UPDATE
  if not sys then
    if actor_role is null or actor_role = 'citizen' then
      raise exception 'Only responders and admins can update reports.'
        using errcode = '42501';
    end if;
    if not public.can_manage_barangay(old.barangay_id) then
      raise exception 'This report is outside your assigned barangay.'
        using errcode = '42501';
    end if;
    if old.status in ('Resolved', 'Duplicate / Closed') then
      raise exception 'Closed tickets are read-only.' using errcode = '23514';
    end if;

    if new.id is distinct from old.id
       or new.ticket_code is distinct from old.ticket_code
       or new.reporter_id is distinct from old.reporter_id
       or ST_AsText(new.location) is distinct from ST_AsText(old.location)
       or new.gps_accuracy_m is distinct from old.gps_accuracy_m
       or new.before_photo_url is distinct from old.before_photo_url
       or new.created_at is distinct from old.created_at then
      raise exception 'ticket_code, reporter, location, and the before photo cannot be changed.'
        using errcode = '23514';
    end if;

    if actor_role = 'responder'
       and (new.assigned_crew is distinct from old.assigned_crew
            or new.after_photo_url is distinct from old.after_photo_url
            or new.resolution_notes is distinct from old.resolution_notes) then
      raise exception 'Only admins manage crews and after-repair proof.'
        using errcode = '42501';
    end if;

    if new.after_photo_url is distinct from old.after_photo_url then
      if new.after_photo_url is not null
         and new.after_photo_url not like (old.id::text || '/%') then
        raise exception 'After photo must be stored under the report folder.'
          using errcode = '23514';
      end if;
      if new.status not in ('Crew Dispatched', 'Resolved') then
        raise exception 'After photo can only be attached once a crew is dispatched.'
          using errcode = '23514';
      end if;
    end if;
  end if;

  if new.status is distinct from old.status then
    if not (
         (old.status = 'Reported'        and new.status in ('Verified', 'Duplicate / Closed'))
      or (old.status = 'Verified'        and new.status in ('Crew Dispatched', 'Duplicate / Closed'))
      or (old.status = 'Crew Dispatched' and new.status = 'Resolved')
    ) then
      raise exception 'Invalid status transition: % to %', old.status, new.status
        using errcode = '23514';
    end if;

    if not sys and new.status in ('Crew Dispatched', 'Resolved') and actor_role <> 'admin' then
      raise exception 'Only admins can dispatch crews or resolve tickets.'
        using errcode = '42501';
    end if;

    if new.status = 'Verified' then
      new.verified_by := coalesce(actor, new.verified_by);
      new.verified_at := now();
    elsif new.status = 'Crew Dispatched' then
      new.dispatched_by := coalesce(actor, new.dispatched_by);
      new.dispatched_at := now();
    elsif new.status = 'Resolved' then
      new.resolved_by := coalesce(actor, new.resolved_by);
      new.resolved_at := now();
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_hazard_reports_guard
  before insert or update on public.hazard_reports
  for each row execute function public.guard_hazard_report();

-- Append-only audit trail that feeds the public ticket timeline.
create or replace function public.log_hazard_status()
returns trigger
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  note_text text;
begin
  if tg_op = 'INSERT' then
    insert into public.report_status_logs (report_id, from_status, to_status, changed_by, note)
    values (new.id, null, new.status, new.reporter_id, 'Report submitted');
  elsif new.status is distinct from old.status then
    note_text := case new.status
      when 'Verified' then 'Hazard confirmed on site'
      when 'Crew Dispatched' then 'Crew assigned: ' || new.assigned_crew
      when 'Resolved' then coalesce(new.resolution_notes, 'Repair completed and verified with photo')
      when 'Duplicate / Closed' then 'Merged into ' ||
        coalesce((select r.ticket_code from public.hazard_reports r where r.id = new.duplicate_of), 'another ticket')
      else null
    end;
    insert into public.report_status_logs (report_id, from_status, to_status, changed_by, note)
    values (new.id, old.status, new.status, coalesce(auth.uid(), new.reporter_id), note_text);
  end if;
  return null;
end;
$$;

create trigger trg_hazard_reports_log
  after insert or update on public.hazard_reports
  for each row execute function public.log_hazard_status();

-- ----------------------------------------------------------------------------
-- 10. RPC: nearby duplicate detection (PostGIS)
-- ----------------------------------------------------------------------------
-- SECURITY INVOKER so RLS still applies to the caller.
-- Radius is clamped to 1..100 m. Default 25 m per the concept paper.
create or replace function public.check_nearby_duplicates(
  lat double precision,
  lng double precision,
  category_input public.hazard_category,
  radius_meters double precision default 25
)
returns table (
  id             uuid,
  ticket_code    text,
  title          text,
  category       public.hazard_category,
  urgency        public.urgency_level,
  status         public.report_status,
  barangay_name  text,
  distance_m     double precision,
  before_photo_url text,
  created_at     timestamptz
)
language sql
stable
security invoker
set search_path = public, extensions
as $$
  select r.id,
         r.ticket_code,
         r.title,
         r.category,
         r.urgency,
         r.status,
         b.name,
         ST_Distance(r.location, pt.geog)::double precision,
         r.before_photo_url,
         r.created_at
  from public.hazard_reports r
  join public.barangays b on b.id = r.barangay_id
  cross join (select ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography as geog) pt
  where lat between 14.15 and 14.35
    and lng between 121.00 and 121.20
    and r.category = category_input
    and r.status in ('Reported', 'Verified', 'Crew Dispatched')
    and ST_DWithin(r.location, pt.geog, least(greatest(radius_meters, 1), 100))
  order by 8
  limit 10;
$$;

-- Barangay auto-detection: polygon hit first, nearest centre otherwise.
create or replace function public.detect_barangay(
  lat double precision,
  lng double precision
)
returns table (
  barangay_id   smallint,
  barangay_name text,
  distance_m    double precision,
  method        text
)
language sql
stable
set search_path = public, extensions
as $$
  with p as (select ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography as geog)
  select b.id,
         b.name,
         ST_Distance(b.center, p.geog)::double precision,
         case when b.boundary is not null and ST_Covers(b.boundary, p.geog)
              then 'boundary' else 'nearest_centroid' end
  from public.barangays b
  cross join p
  order by (b.boundary is not null and ST_Covers(b.boundary, p.geog)) desc,
           ST_Distance(b.center, p.geog)
  limit 1;
$$;

-- Staff-only merge. Closes the duplicate and records the link in one transaction.
create or replace function public.link_duplicate(
  primary_id   uuid,
  duplicate_id uuid,
  note         text default null
)
returns public.duplicate_links
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  p    public.hazard_reports;
  d    public.hazard_reports;
  dist numeric;
  link public.duplicate_links;
begin
  if not public.is_staff() then
    raise exception 'Only responders and admins can merge duplicate reports.'
      using errcode = '42501';
  end if;
  if primary_id = duplicate_id then
    raise exception 'A report cannot be a duplicate of itself.' using errcode = '23514';
  end if;

  select * into p from public.hazard_reports where id = primary_id for update;
  if not found then
    raise exception 'Primary report not found.' using errcode = 'P0002';
  end if;
  select * into d from public.hazard_reports where id = duplicate_id for update;
  if not found then
    raise exception 'Duplicate report not found.' using errcode = 'P0002';
  end if;

  if not public.can_manage_barangay(d.barangay_id) then
    raise exception 'The duplicate report is outside your assigned barangay.'
      using errcode = '42501';
  end if;
  if p.category <> d.category then
    raise exception 'Only reports of the same category can be merged.' using errcode = '23514';
  end if;
  if p.status not in ('Reported', 'Verified', 'Crew Dispatched') then
    raise exception 'The primary report must still be open.' using errcode = '23514';
  end if;
  if d.status not in ('Reported', 'Verified') then
    raise exception 'Only Reported or Verified tickets can be merged as duplicates.'
      using errcode = '23514';
  end if;
  if exists (select 1 from public.duplicate_links where primary_report_id = d.id) then
    raise exception 'This ticket already has duplicates attached. Merge into its primary instead.'
      using errcode = '23514';
  end if;

  dist := round(ST_Distance(p.location, d.location)::numeric, 2);
  if dist > 50 then
    raise exception 'Reports are % m apart. Merging is limited to 50 m.', dist
      using errcode = '23514';
  end if;

  update public.hazard_reports
     set status = 'Duplicate / Closed',
         duplicate_of = p.id
   where id = d.id;

  insert into public.duplicate_links (primary_report_id, duplicate_report_id, linked_by, distance_m, note)
  values (p.id, d.id, auth.uid(), dist, link_duplicate.note)
  returning * into link;

  return link;
end;
$$;

revoke all on function public.link_duplicate(uuid, uuid, text) from public, anon;
grant execute on function public.link_duplicate(uuid, uuid, text) to authenticated;

revoke all on function public.check_nearby_duplicates(double precision, double precision, public.hazard_category, double precision) from public, anon;
grant execute on function public.check_nearby_duplicates(double precision, double precision, public.hazard_category, double precision) to authenticated;

-- ----------------------------------------------------------------------------
-- 11. Dispatch queue view (deduplicated, open tickets only)
-- ----------------------------------------------------------------------------
create or replace view public.dispatch_queue
with (security_invoker = true) as
select r.id,
       r.ticket_code,
       r.category,
       r.urgency,
       r.status,
       r.barangay_id,
       b.name as barangay_name,
       r.title,
       r.latitude,
       r.longitude,
       r.before_photo_url,
       r.assigned_crew,
       r.created_at,
       (select count(*) from public.duplicate_links dl where dl.primary_report_id = r.id) as duplicate_count,
       round(extract(epoch from (now() - r.created_at)) / 3600.0, 1) as age_hours
from public.hazard_reports r
join public.barangays b on b.id = r.barangay_id
where r.status in ('Reported', 'Verified', 'Crew Dispatched');

grant select on public.dispatch_queue to authenticated;

-- ----------------------------------------------------------------------------
-- 12. Row-Level Security
-- ----------------------------------------------------------------------------
alter table public.barangays          enable row level security;
alter table public.profiles           enable row level security;
alter table public.hazard_reports     enable row level security;
alter table public.report_status_logs enable row level security;
alter table public.duplicate_links    enable row level security;

-- Logs and links are written only by triggers and link_duplicate().
revoke insert, update, delete on public.report_status_logs from anon, authenticated;
revoke insert, update, delete on public.duplicate_links from anon, authenticated;
revoke delete on public.hazard_reports from anon, authenticated;
revoke insert, update, delete on public.barangays from anon;

-- barangays: public read, admin write
create policy barangays_select_all on public.barangays
  for select to anon, authenticated using (true);
create policy barangays_admin_insert on public.barangays
  for insert to authenticated with check (public.is_admin());
create policy barangays_admin_update on public.barangays
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy barangays_admin_delete on public.barangays
  for delete to authenticated using (public.is_admin());

-- profiles: own row, plus admin. Role changes are blocked by trg_profiles_guard.
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy profiles_select_admin on public.profiles
  for select to authenticated using (public.is_admin());
create policy profiles_update_own on public.profiles
  for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy profiles_update_admin on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- hazard_reports
--   read   : everyone (public transparency map). reporter_id is an opaque UUID;
--            names and phone numbers live in profiles, which is not public.
--   insert : any active signed-in user, as themselves, starting at Reported
--   update : responders (own barangay) and admins, open tickets only
--   delete : nobody (audit integrity)
create policy hazard_reports_select_all on public.hazard_reports
  for select to anon, authenticated using (true);

create policy hazard_reports_insert_own on public.hazard_reports
  for insert to authenticated
  with check (
    reporter_id = (select auth.uid())
    and status = 'Reported'
    and public.current_user_role() is not null
  );

create policy hazard_reports_update_staff on public.hazard_reports
  for update to authenticated
  using (
    public.can_manage_barangay(barangay_id)
    and status in ('Reported', 'Verified', 'Crew Dispatched')
  )
  with check (public.can_manage_barangay(barangay_id));

-- report_status_logs and duplicate_links: public read, no direct writes
create policy report_status_logs_select_all on public.report_status_logs
  for select to anon, authenticated using (true);
create policy duplicate_links_select_all on public.duplicate_links
  for select to anon, authenticated using (true);

-- ----------------------------------------------------------------------------
-- 13. Storage buckets and policies
-- ----------------------------------------------------------------------------
-- Buckets are public-read so photos load in map popups and the before/after view.
-- Writes are locked down by the policies below. Size and MIME limits are enforced
-- by Storage itself. The client compresses to about 1 MB before upload.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('hazard-before-photos', 'hazard-before-photos', true, 2097152,
   array['image/jpeg', 'image/png', 'image/webp']),
  ('hazard-after-photos',  'hazard-after-photos',  true, 3145728,
   array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

grant usage on sequence public.hazard_ticket_seq to authenticated;

-- Before photos: path is {auth.uid()}/{filename}
create policy "before_photos_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'hazard-before-photos');

create policy "before_photos_insert_own_folder" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'hazard-before-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.current_user_role() is not null
  );

-- A reporter can remove their own upload only while no report references it
-- (cleanup after a failed or abandoned submission on a weak connection).
create policy "before_photos_delete_own_orphan" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'hazard-before-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and not exists (
      select 1 from public.hazard_reports r where r.before_photo_url = name
    )
  );

create policy "before_photos_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'hazard-before-photos' and public.is_admin())
  with check (bucket_id = 'hazard-before-photos' and public.is_admin());

create policy "before_photos_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'hazard-before-photos' and public.is_admin());

-- After photos: path is {report_id}/{filename}. Admin only, and only while the
-- report is in Crew Dispatched.
create policy "after_photos_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'hazard-after-photos');

create policy "after_photos_admin_insert" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'hazard-after-photos'
    and public.is_admin()
    and exists (
      select 1
      from public.hazard_reports r
      where r.id::text = (storage.foldername(name))[1]
        and r.status = 'Crew Dispatched'
    )
  );

create policy "after_photos_admin_update" on storage.objects
  for update to authenticated
  using (bucket_id = 'hazard-after-photos' and public.is_admin())
  with check (bucket_id = 'hazard-after-photos' and public.is_admin());

create policy "after_photos_admin_delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'hazard-after-photos' and public.is_admin());

-- ----------------------------------------------------------------------------
-- 14. Realtime
-- ----------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    alter publication supabase_realtime add table public.hazard_reports;
    alter publication supabase_realtime add table public.report_status_logs;
  end if;
end;
$$;

commit;

-- ----------------------------------------------------------------------------
-- After running: promote your first admin from the SQL editor (system context).
--   update public.profiles set role = 'admin' where id = '<your auth.users id>';
-- Responders: set role = 'responder' and, optionally, barangay_id for coverage.
-- ----------------------------------------------------------------------------
