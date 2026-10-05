-- EcoTaxi initial schema
-- Conventions: every table has RLS enabled; business rules that must hold no matter
-- which client writes (university scoping, capacity, membership, women-only, rating
-- eligibility) live in triggers/functions. Triggers that run on behalf of the system
-- (other triggers, cron) are recognised by pg_trigger_depth() > 1 or auth.uid() is null.

create extension if not exists postgis with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('student', 'staff');
create type public.gender as enum ('female', 'male', 'undisclosed');
create type public.ride_type as enum ('taxi_share', 'carpool');
create type public.ride_direction as enum ('to_campus', 'from_campus');
create type public.ride_status as enum ('open', 'full', 'completed', 'cancelled', 'expired');
create type public.member_status as enum ('pending', 'accepted', 'rejected', 'left');
create type public.report_status as enum ('open', 'reviewed', 'actioned');

-- ---------------------------------------------------------------------------
-- Universities (multi-tenant: every user, place and ride belongs to one)
-- ---------------------------------------------------------------------------
create table public.universities (
  id smallint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  short_name text not null,
  city text not null,
  campus_name text not null,
  timezone text not null default 'Europe/Istanbul',
  is_active boolean not null default true
);

create table public.university_domains (
  domain text primary key,
  university_id smallint not null references public.universities (id) on delete cascade,
  role public.user_role not null
);

-- Individual exceptions, e.g. the App Store / Play review demo account.
create table public.allowed_emails (
  email text primary key check (email = lower(email)),
  university_id smallint not null references public.universities (id) on delete cascade,
  role public.user_role not null,
  note text
);

alter table public.universities enable row level security;
alter table public.university_domains enable row level security;
alter table public.allowed_emails enable row level security;

-- The sign-up screen shows supported universities, so this is public.
create policy "active universities are public"
  on public.universities for select to anon, authenticated using (is_active);
create policy "domains are public"
  on public.university_domains for select to anon, authenticated using (true);
-- allowed_emails: no policies, only security-definer functions read it.

create or replace function public.resolve_email(p_email text)
returns table (university_id smallint, role public.user_role)
language sql
stable
security definer
set search_path = ''
as $$
  select m.university_id, m.role
  from (
    -- Individual exceptions win over domain rules.
    select a.university_id, a.role, 0 as priority
    from public.allowed_emails a where a.email = lower(p_email)
    union all
    select d.university_id, d.role, 1
    from public.university_domains d
    join public.universities u on u.id = d.university_id and u.is_active
    where d.domain = lower(split_part(p_email, '@', 2))
  ) m
  order by m.priority
  limit 1;
$$;

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  university_id smallint not null references public.universities (id),
  full_name text not null check (char_length(full_name) between 2 and 80),
  role public.user_role not null,
  gender public.gender,
  avatar_url text,
  phone text check (phone is null or phone ~ '^\+?[0-9 ]{10,16}$'),
  rating_avg numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  terms_version text,
  terms_accepted_at timestamptz,
  is_suspended boolean not null default false,
  created_at timestamptz not null default now()
);

create index profiles_university_idx on public.profiles (university_id);

alter table public.profiles enable row level security;

create or replace function public.my_university_id()
returns smallint
language sql
stable
security definer
set search_path = ''
as $$
  select university_id from public.profiles where id = auth.uid();
$$;

create or replace function public.my_gender()
returns public.gender
language sql
stable
security definer
set search_path = ''
as $$
  select gender from public.profiles where id = auth.uid();
$$;

create policy "profiles visible within the same university"
  on public.profiles for select to authenticated
  using (university_id = public.my_university_id());

create policy "users update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Other users may only read public columns; phone, gender, consent and moderation
-- fields are private (own row via my_profile(), phones via ride_contacts()).
revoke select on public.profiles from authenticated;
grant select (id, university_id, full_name, role, avatar_url, rating_avg, rating_count, created_at)
  on public.profiles to authenticated;

-- Users must not edit derived / moderation columns.
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url, phone, gender) on public.profiles to authenticated;

-- Gender gates women-only rides, so once female/male is chosen it is locked; changes go
-- through support. 'undisclosed' can still be changed later.
create or replace function public.lock_gender()
returns trigger
language plpgsql
as $$
begin
  if old.gender in ('female', 'male') and new.gender is distinct from old.gender and auth.uid() is not null then
    raise exception 'GENDER_LOCKED';
  end if;
  return new;
end;
$$;

create trigger profiles_lock_gender
  before update of gender on public.profiles
  for each row execute function public.lock_gender();

-- Reject sign-ups from addresses that don't belong to a supported university.
create or replace function public.enforce_university_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.resolve_email(new.email)) then
    raise exception 'EMAIL_DOMAIN_NOT_ALLOWED' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger enforce_university_email
  before insert on auth.users
  for each row execute function public.enforce_university_email();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_match record;
  v_terms text := nullif(new.raw_user_meta_data ->> 'terms_version', '');
begin
  select * into v_match from public.resolve_email(new.email);

  insert into public.profiles (id, university_id, full_name, role, terms_version, terms_accepted_at)
  values (
    new.id,
    v_match.university_id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    v_match.role,
    v_terms,
    case when v_terms is not null then now() end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.my_profile()
returns setof public.profiles
language sql
stable
security definer
set search_path = ''
as $$
  select * from public.profiles where id = auth.uid();
$$;

-- ---------------------------------------------------------------------------
-- Places: curated pickup/drop-off points per university
-- ---------------------------------------------------------------------------
create table public.places (
  id smallint generated always as identity primary key,
  university_id smallint not null references public.universities (id) on delete cascade,
  name text not null,
  district text,
  location extensions.geography(point, 4326) not null,
  latitude double precision generated always as (extensions.st_y(location::extensions.geometry)) stored,
  longitude double precision generated always as (extensions.st_x(location::extensions.geometry)) stored,
  is_campus boolean not null default false,
  sort_order smallint not null default 100,
  unique (university_id, name)
);

alter table public.places enable row level security;

create policy "places visible within the same university"
  on public.places for select to authenticated
  using (university_id = public.my_university_id());

-- ---------------------------------------------------------------------------
-- Ride series (recurring rides) and rides
-- ---------------------------------------------------------------------------
create table public.ride_series (
  id uuid primary key default gen_random_uuid(),
  university_id smallint not null references public.universities (id),
  creator_id uuid not null references public.profiles (id) on delete cascade,
  type public.ride_type not null,
  direction public.ride_direction not null,
  origin_name text not null,
  origin extensions.geography(point, 4326) not null,
  destination_name text not null,
  destination extensions.geography(point, 4326) not null,
  departure_time time not null,
  -- ISO weekdays, 1 = Monday ... 7 = Sunday
  weekdays smallint[] not null check (
    cardinality(weekdays) between 1 and 7 and weekdays <@ array[1, 2, 3, 4, 5, 6, 7]::smallint[]
  ),
  starts_on date not null,
  ends_on date not null,
  capacity smallint not null check (capacity between 2 and 8),
  estimated_fare numeric(8, 2) check (estimated_fare is null or estimated_fare >= 0),
  women_only boolean not null default false,
  notes text check (notes is null or char_length(notes) <= 500),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on and ends_on <= starts_on + 120),
  -- Private-car rides are free: charging for them may count as unlicensed commercial transport.
  check (type <> 'carpool' or estimated_fare is null)
);

alter table public.ride_series enable row level security;

create policy "creators see own series"
  on public.ride_series for select to authenticated using (creator_id = auth.uid());
create policy "creators create own series"
  on public.ride_series for insert to authenticated with check (creator_id = auth.uid());
create policy "creators update own series"
  on public.ride_series for update to authenticated
  using (creator_id = auth.uid()) with check (creator_id = auth.uid());

revoke update on public.ride_series from authenticated;
grant update (active) on public.ride_series to authenticated;

create table public.rides (
  id uuid primary key default gen_random_uuid(),
  university_id smallint not null references public.universities (id),
  series_id uuid references public.ride_series (id) on delete set null,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  type public.ride_type not null default 'taxi_share',
  direction public.ride_direction not null,
  origin_name text not null,
  origin extensions.geography(point, 4326) not null,
  destination_name text not null,
  destination extensions.geography(point, 4326) not null,
  departure_at timestamptz not null,
  -- Seats including the creator.
  capacity smallint not null check (capacity between 2 and 8),
  -- Accepted members including the creator; maintained by trigger.
  seats_taken smallint not null default 1,
  -- Estimated total fare in TRY; the app shows the per-person split.
  estimated_fare numeric(8, 2) check (estimated_fare is null or estimated_fare >= 0),
  women_only boolean not null default false,
  notes text check (notes is null or char_length(notes) <= 500),
  status public.ride_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (type <> 'carpool' or estimated_fare is null),
  unique (series_id, departure_at)
);

create index rides_feed_idx on public.rides (university_id, departure_at) where status in ('open', 'full');
create index rides_origin_gix on public.rides using gist (origin);
create index rides_destination_gix on public.rides using gist (destination);
create index rides_creator_idx on public.rides (creator_id);

alter table public.rides enable row level security;

create policy "rides visible within the same university"
  on public.rides for select to authenticated
  using (
    university_id = public.my_university_id()
    and (not women_only or creator_id = auth.uid() or public.my_gender() = 'female')
  );

create policy "users create own rides"
  on public.rides for insert to authenticated
  with check (creator_id = auth.uid() and departure_at > now());

create policy "creators update own rides"
  on public.rides for update to authenticated
  using (creator_id = auth.uid()) with check (creator_id = auth.uid());

-- No delete policy: rides are cancelled, not deleted, so members keep their history.
revoke update on public.rides from authenticated;
grant update (notes, capacity, status) on public.rides to authenticated;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger rides_touch_updated_at
  before update on public.rides
  for each row execute function public.touch_updated_at();

-- Shared insert checks for rides and series: scope to the creator's university,
-- block suspended users, gate women-only.
create or replace function public.prepare_ride_insert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_creator public.profiles%rowtype;
begin
  select * into v_creator from public.profiles where id = new.creator_id;
  if v_creator.is_suspended then
    raise exception 'ACCOUNT_SUSPENDED';
  end if;
  if new.women_only and v_creator.gender is distinct from 'female' then
    raise exception 'WOMEN_ONLY_REQUIRES_FEMALE';
  end if;
  new.university_id := v_creator.university_id;
  return new;
end;
$$;

create trigger rides_prepare_insert
  before insert on public.rides
  for each row execute function public.prepare_ride_insert();

create trigger ride_series_prepare_insert
  before insert on public.ride_series
  for each row execute function public.prepare_ride_insert();

-- Creator-initiated updates: capacity can't drop below taken seats; status only to
-- cancelled, or completed once departure has passed. System updates are unrestricted.
create or replace function public.validate_ride_update()
returns trigger
language plpgsql
as $$
begin
  if pg_trigger_depth() > 1 or auth.uid() is null then
    return new;
  end if;
  if new.capacity < new.seats_taken then
    raise exception 'CAPACITY_BELOW_MEMBERS';
  end if;
  if new.status <> old.status then
    if old.status not in ('open', 'full') then
      raise exception 'INVALID_TRANSITION';
    end if;
    if new.status = 'completed' and new.departure_at > now() then
      raise exception 'INVALID_TRANSITION';
    end if;
    if new.status not in ('cancelled', 'completed') then
      raise exception 'INVALID_TRANSITION';
    end if;
  end if;
  return new;
end;
$$;

create trigger rides_validate_update
  before update on public.rides
  for each row execute function public.validate_ride_update();

-- ---------------------------------------------------------------------------
-- Ride members (request -> accept flow; creator is an accepted member)
-- ---------------------------------------------------------------------------
create table public.ride_members (
  ride_id uuid not null references public.rides (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.member_status not null default 'pending',
  is_creator boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (ride_id, user_id)
);

create index ride_members_user_idx on public.ride_members (user_id);

alter table public.ride_members enable row level security;

create or replace function public.is_ride_member(p_ride_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.ride_members m
    where m.ride_id = p_ride_id and m.user_id = p_user_id and m.status = 'accepted'
  );
$$;

create or replace function public.is_ride_creator(p_ride_id uuid, p_user_id uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.rides r where r.id = p_ride_id and r.creator_id = p_user_id);
$$;

-- Phone numbers are shared only among accepted members of the same ride.
create or replace function public.ride_contacts(p_ride_id uuid)
returns table (user_id uuid, phone text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.phone
  from public.ride_members m
  join public.profiles p on p.id = m.user_id
  where m.ride_id = p_ride_id and m.status = 'accepted' and p.phone is not null
    and public.is_ride_member(p_ride_id, auth.uid());
$$;

-- Visible when the ride itself is visible (rides RLS applies inside the subquery).
create policy "members visible with their ride"
  on public.ride_members for select to authenticated
  using (exists (select 1 from public.rides r where r.id = ride_id));

create policy "users request to join"
  on public.ride_members for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and is_creator = false);

-- Creator accepts/rejects; a member may leave. Transition rules are enforced in the trigger.
create policy "creator or self updates membership"
  on public.ride_members for update to authenticated
  using (user_id = auth.uid() or public.is_ride_creator(ride_id))
  with check (user_id = auth.uid() or public.is_ride_creator(ride_id));

revoke update on public.ride_members from authenticated;
grant update (status) on public.ride_members to authenticated;

create trigger ride_members_touch_updated_at
  before update on public.ride_members
  for each row execute function public.touch_updated_at();

create or replace function public.add_creator_as_member()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.ride_members (ride_id, user_id, status, is_creator)
  values (new.id, new.creator_id, 'accepted', true);
  return new;
end;
$$;

create trigger rides_add_creator
  after insert on public.rides
  for each row execute function public.add_creator_as_member();

create or replace function public.validate_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ride public.rides%rowtype;
  v_user public.profiles%rowtype;
  v_actor uuid := auth.uid();
begin
  select * into v_ride from public.rides where id = new.ride_id for update;

  if tg_op = 'INSERT' then
    if new.is_creator then
      return new; -- inserted by add_creator_as_member
    end if;
    select * into v_user from public.profiles where id = new.user_id;
    if v_user.is_suspended then
      raise exception 'ACCOUNT_SUSPENDED';
    end if;
    if v_ride.status <> 'open' or v_ride.departure_at <= now()
       or v_ride.university_id <> v_user.university_id then
      raise exception 'RIDE_NOT_JOINABLE';
    end if;
    if v_ride.women_only and v_user.gender is distinct from 'female' then
      raise exception 'WOMEN_ONLY_REQUIRES_FEMALE';
    end if;
    if exists (
      select 1 from public.blocks b
      where (b.blocker_id = v_ride.creator_id and b.blocked_id = new.user_id)
         or (b.blocker_id = new.user_id and b.blocked_id = v_ride.creator_id)
    ) then
      raise exception 'RIDE_NOT_JOINABLE';
    end if;
    return new;
  end if;

  -- UPDATE (only `status` is grantable to clients)
  if new.status = old.status then
    return new;
  end if;

  if old.is_creator then
    raise exception 'CREATOR_CANNOT_LEAVE'; -- the creator cancels the ride instead
  end if;

  if v_actor = new.user_id then
    -- Self: may leave, or re-request after leaving.
    if not (new.status = 'left' or (old.status = 'left' and new.status = 'pending')) then
      raise exception 'INVALID_TRANSITION';
    end if;
    if new.status = 'pending' and (v_ride.status <> 'open' or v_ride.departure_at <= now()) then
      raise exception 'RIDE_NOT_JOINABLE';
    end if;
  elsif v_actor = v_ride.creator_id then
    if not (old.status = 'pending' and new.status in ('accepted', 'rejected')) then
      raise exception 'INVALID_TRANSITION';
    end if;
  elsif v_actor is not null then
    raise exception 'INVALID_TRANSITION';
  end if;

  if new.status = 'accepted' and v_ride.seats_taken >= v_ride.capacity then
    raise exception 'RIDE_FULL';
  end if;

  return new;
end;
$$;

create trigger ride_members_validate
  before insert or update on public.ride_members
  for each row execute function public.validate_membership();

create or replace function public.sync_ride_seats()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_accepted smallint;
begin
  select count(*) into v_accepted
  from public.ride_members where ride_id = new.ride_id and status = 'accepted';

  update public.rides r
  set seats_taken = v_accepted,
      status = case
        when r.status not in ('open', 'full') then r.status
        when v_accepted >= r.capacity then 'full'::public.ride_status
        else 'open'::public.ride_status
      end
  where r.id = new.ride_id;
  return null;
end;
$$;

create trigger ride_members_sync_seats
  after insert or update of status on public.ride_members
  for each row execute function public.sync_ride_seats();

-- Capacity edits by the creator can also flip open <-> full.
create or replace function public.sync_ride_fullness_on_capacity()
returns trigger
language plpgsql
as $$
begin
  if new.status in ('open', 'full') then
    new.status := case when new.seats_taken >= new.capacity then 'full' else 'open' end;
  end if;
  return new;
end;
$$;

create trigger rides_capacity_fullness
  before update of capacity on public.rides
  for each row execute function public.sync_ride_fullness_on_capacity();

-- ---------------------------------------------------------------------------
-- Series materialisation
-- ---------------------------------------------------------------------------
-- Creates concrete rides for active series within the next p_horizon_days.
create or replace function public.materialize_ride_series(p_series_id uuid default null, p_horizon_days integer default 7)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer;
begin
  insert into public.rides (
    series_id, creator_id, type, direction, origin_name, origin, destination_name, destination,
    departure_at, capacity, estimated_fare, women_only, notes
  )
  select s.id, s.creator_id, s.type, s.direction, s.origin_name, s.origin, s.destination_name, s.destination,
         (d::date + s.departure_time) at time zone u.timezone,
         s.capacity, s.estimated_fare, s.women_only, s.notes
  from public.ride_series s
  join public.universities u on u.id = s.university_id
  join public.profiles p on p.id = s.creator_id and not p.is_suspended
  cross join lateral generate_series(
    greatest(s.starts_on, (now() at time zone u.timezone)::date)::timestamp,
    least(s.ends_on, (now() at time zone u.timezone)::date + p_horizon_days)::timestamp,
    interval '1 day'
  ) as d
  where s.active
    and (p_series_id is null or s.id = p_series_id)
    and extract(isodow from d)::smallint = any (s.weekdays)
    and (d::date + s.departure_time) at time zone u.timezone > now()
  on conflict (series_id, departure_at) do nothing;

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

revoke execute on function public.materialize_ride_series(uuid, integer) from public, anon, authenticated;

create or replace function public.on_series_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    perform public.materialize_ride_series(new.id);
  elsif old.active and not new.active then
    -- Stopping a series cancels its upcoming rides.
    update public.rides
    set status = 'cancelled'
    where series_id = new.id and status in ('open', 'full') and departure_at > now();
  end if;
  return null;
end;
$$;

create trigger ride_series_changed
  after insert or update of active on public.ride_series
  for each row execute function public.on_series_change();

-- Housekeeping, run by cron: close past rides and roll series forward.
create or replace function public.run_ride_maintenance()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.rides
  set status = case when seats_taken >= 2 then 'completed'::public.ride_status else 'expired'::public.ride_status end
  where status in ('open', 'full') and departure_at < now() - interval '1 hour';

  perform public.materialize_ride_series();
end;
$$;

revoke execute on function public.run_ride_maintenance() from public, anon, authenticated;

-- pg_cron exists on Supabase (hosted and local); skip silently elsewhere (e.g. db-smoke).
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_cron') then
    create extension if not exists pg_cron;
    perform cron.schedule('ride-maintenance', '*/15 * * * *', 'select public.run_ride_maintenance()');
  end if;
end;
$$;

-- ---------------------------------------------------------------------------
-- Ride creation RPC (single ride or recurring series)
-- ---------------------------------------------------------------------------
create or replace function public.create_ride(
  p_type public.ride_type,
  p_direction public.ride_direction,
  p_origin_name text,
  p_origin_lat double precision,
  p_origin_lng double precision,
  p_destination_name text,
  p_destination_lat double precision,
  p_destination_lng double precision,
  p_departure_at timestamptz,
  p_capacity smallint,
  p_estimated_fare numeric default null,
  p_women_only boolean default false,
  p_notes text default null,
  p_repeat_weekdays smallint[] default null,
  p_repeat_until date default null
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_origin extensions.geography := extensions.st_setsrid(extensions.st_makepoint(p_origin_lng, p_origin_lat), 4326)::extensions.geography;
  v_destination extensions.geography := extensions.st_setsrid(extensions.st_makepoint(p_destination_lng, p_destination_lat), 4326)::extensions.geography;
  v_tz text;
  v_series_id uuid;
  v_ride_id uuid;
begin
  if coalesce(cardinality(p_repeat_weekdays), 0) = 0 then
    insert into public.rides (
      creator_id, type, direction, origin_name, origin, destination_name, destination,
      departure_at, capacity, estimated_fare, women_only, notes
    ) values (
      auth.uid(), p_type, p_direction, p_origin_name, v_origin, p_destination_name, v_destination,
      p_departure_at, p_capacity, p_estimated_fare, p_women_only, nullif(trim(p_notes), '')
    )
    returning id into v_ride_id;
    return v_ride_id;
  end if;

  select u.timezone into v_tz from public.universities u where u.id = public.my_university_id();

  insert into public.ride_series (
    creator_id, type, direction, origin_name, origin, destination_name, destination,
    departure_time, weekdays, starts_on, ends_on, capacity, estimated_fare, women_only, notes
  ) values (
    auth.uid(), p_type, p_direction, p_origin_name, v_origin, p_destination_name, v_destination,
    (p_departure_at at time zone v_tz)::time, p_repeat_weekdays,
    (p_departure_at at time zone v_tz)::date, coalesce(p_repeat_until, (p_departure_at at time zone v_tz)::date + 28),
    p_capacity, p_estimated_fare, p_women_only, nullif(trim(p_notes), '')
  )
  returning id into v_series_id;

  select r.id into v_ride_id
  from public.rides r where r.series_id = v_series_id
  order by r.departure_at limit 1;

  if v_ride_id is null then
    raise exception 'SERIES_HAS_NO_UPCOMING_RIDES';
  end if;
  return v_ride_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Blocks (needed by chat visibility and join checks)
-- ---------------------------------------------------------------------------
create table public.blocks (
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

alter table public.blocks enable row level security;

create policy "users manage own blocks"
  on public.blocks for all to authenticated
  using (blocker_id = auth.uid()) with check (blocker_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Messages (group chat per ride; realtime)
-- ---------------------------------------------------------------------------
create table public.messages (
  id bigint generated always as identity primary key,
  ride_id uuid not null references public.rides (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index messages_ride_created_idx on public.messages (ride_id, created_at desc);

alter table public.messages enable row level security;

create policy "members read ride messages except from blocked users"
  on public.messages for select to authenticated
  using (
    public.is_ride_member(ride_id)
    and not exists (select 1 from public.blocks b where b.blocker_id = auth.uid() and b.blocked_id = sender_id)
  );

create policy "members send ride messages"
  on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_ride_member(ride_id));

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.ride_members;

-- ---------------------------------------------------------------------------
-- Ratings (after a completed ride, between accepted members)
-- ---------------------------------------------------------------------------
create table public.ratings (
  id bigint generated always as identity primary key,
  ride_id uuid not null references public.rides (id) on delete cascade,
  rater_id uuid not null references public.profiles (id) on delete cascade,
  ratee_id uuid not null references public.profiles (id) on delete cascade,
  score smallint not null check (score between 1 and 5),
  comment text check (comment is null or char_length(comment) <= 500),
  created_at timestamptz not null default now(),
  unique (ride_id, rater_id, ratee_id),
  check (rater_id <> ratee_id)
);

create index ratings_ratee_idx on public.ratings (ratee_id);

alter table public.ratings enable row level security;

create policy "ratings visible within the same university"
  on public.ratings for select to authenticated
  using (exists (select 1 from public.profiles p where p.id = ratee_id));

create policy "members rate each other after completion"
  on public.ratings for insert to authenticated
  with check (
    rater_id = auth.uid()
    and public.is_ride_member(ride_id, rater_id)
    and public.is_ride_member(ride_id, ratee_id)
    and exists (select 1 from public.rides r where r.id = ride_id and r.status = 'completed')
  );

create or replace function public.refresh_rating_aggregate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ratee uuid := coalesce(new.ratee_id, old.ratee_id);
begin
  update public.profiles p
  set rating_avg = coalesce((select round(avg(score)::numeric, 2) from public.ratings where ratee_id = v_ratee), 0),
      rating_count = (select count(*) from public.ratings where ratee_id = v_ratee)
  where p.id = v_ratee;
  return null;
end;
$$;

create trigger ratings_refresh_aggregate
  after insert or delete on public.ratings
  for each row execute function public.refresh_rating_aggregate();

-- ---------------------------------------------------------------------------
-- Safety: reports and blocks (App Store 1.2 / Google Play UGC policy)
-- Moderators work from the Supabase dashboard: review reports, set profiles.is_suspended.
-- ---------------------------------------------------------------------------
create table public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_user_id uuid references public.profiles (id) on delete set null,
  ride_id uuid references public.rides (id) on delete set null,
  message_id bigint references public.messages (id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 1000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now()
);

create index reports_open_idx on public.reports (created_at) where status = 'open';

alter table public.reports enable row level security;

create policy "users file reports"
  on public.reports for insert to authenticated
  with check (reporter_id = auth.uid() and status = 'open');

-- ---------------------------------------------------------------------------
-- Push tokens (Expo push service)
-- ---------------------------------------------------------------------------
create table public.push_tokens (
  token text primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  updated_at timestamptz not null default now()
);

alter table public.push_tokens enable row level security;

create policy "users manage own push tokens"
  on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- Search
-- ---------------------------------------------------------------------------
-- Upcoming joinable rides whose origin and destination are each within p_radius_m of the
-- requested points. security invoker: rides RLS (university, women-only) applies.
create or replace function public.search_rides(
  p_origin_lat double precision,
  p_origin_lng double precision,
  p_dest_lat double precision,
  p_dest_lng double precision,
  p_from timestamptz default now(),
  p_to timestamptz default now() + interval '7 days',
  p_radius_m integer default 1500
)
returns table (
  id uuid,
  origin_distance_m double precision,
  destination_distance_m double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  with o as (select extensions.st_setsrid(extensions.st_makepoint(p_origin_lng, p_origin_lat), 4326)::extensions.geography g),
       d as (select extensions.st_setsrid(extensions.st_makepoint(p_dest_lng, p_dest_lat), 4326)::extensions.geography g)
  select r.id,
         extensions.st_distance(r.origin, o.g),
         extensions.st_distance(r.destination, d.g)
  from public.rides r, o, d
  where r.status = 'open'
    and r.departure_at between greatest(p_from, now()) and p_to
    and extensions.st_dwithin(r.origin, o.g, p_radius_m)
    and extensions.st_dwithin(r.destination, d.g, p_radius_m)
    and not exists (
      select 1 from public.blocks b
      where (b.blocker_id = auth.uid() and b.blocked_id = r.creator_id)
         or (b.blocker_id = r.creator_id and b.blocked_id = auth.uid())
    )
  order by r.departure_at, 2
  limit 50;
$$;

-- ---------------------------------------------------------------------------
-- Impact (CO2 / money saved)
-- Assumptions, kept in one place so the app can show them:
--   road distance ≈ straight-line distance × 1.3
--   0.17 kg CO2 per vehicle-km (average passenger car, real-world)
--   sharing one vehicle among N people avoids N-1 vehicle trips; each member is credited 1/N
-- ---------------------------------------------------------------------------
create or replace function public.impact_constants()
returns table (road_factor numeric, co2_kg_per_km numeric)
language sql
immutable
as $$ select 1.3::numeric, 0.17::numeric $$;

create or replace function public.my_impact()
returns table (rides_shared bigint, distance_km numeric, co2_saved_kg numeric, money_saved numeric)
language sql
stable
security invoker
set search_path = ''
as $$
  with c as (select * from public.impact_constants()),
  mine as (
    select r.seats_taken::numeric as n,
           r.estimated_fare,
           (extensions.st_distance(r.origin, r.destination) / 1000)::numeric * c.road_factor as km,
           c.co2_kg_per_km
    from public.rides r
    join public.ride_members m on m.ride_id = r.id and m.user_id = auth.uid() and m.status = 'accepted'
    cross join c
    where r.status = 'completed' and r.seats_taken >= 2
  )
  select count(*),
         coalesce(round(sum(km), 1), 0),
         coalesce(round(sum(km * co2_kg_per_km * (n - 1) / n), 1), 0),
         coalesce(round(sum(coalesce(estimated_fare, 0) * (n - 1) / n), 0), 0)
  from mine;
$$;

-- Campus-wide totals (security definer so women-only rides count for everyone).
create or replace function public.university_impact(p_since timestamptz default now() - interval '30 days')
returns table (rides_shared bigint, people bigint, co2_saved_kg numeric)
language sql
stable
security definer
set search_path = ''
as $$
  with c as (select * from public.impact_constants())
  select count(*),
         coalesce(sum(r.seats_taken), 0),
         coalesce(round(sum((extensions.st_distance(r.origin, r.destination) / 1000)::numeric
                            * c.road_factor * c.co2_kg_per_km * (r.seats_taken - 1)), 1), 0)
  from public.rides r cross join c
  where r.university_id = public.my_university_id()
    and r.status = 'completed' and r.seats_taken >= 2
    and r.departure_at >= p_since;
$$;

-- ---------------------------------------------------------------------------
-- Account deletion (App Store 5.1.1(v), Google Play account deletion policy)
-- ---------------------------------------------------------------------------
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'NOT_AUTHENTICATED';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
