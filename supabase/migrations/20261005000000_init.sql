-- EcoTaxi initial schema
-- Conventions: every table has RLS enabled; business rules that must hold no matter
-- which client writes (capacity, membership, rating eligibility) live in triggers/functions.

create extension if not exists postgis with schema extensions;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.user_role as enum ('student', 'staff');
create type public.ride_type as enum ('taxi_share', 'carpool');
create type public.ride_direction as enum ('to_campus', 'from_campus', 'other');
create type public.ride_status as enum ('open', 'full', 'completed', 'cancelled');
create type public.member_status as enum ('pending', 'accepted', 'rejected', 'left');

-- ---------------------------------------------------------------------------
-- Allowed university e-mail domains (data, not code, so new campuses need no deploy)
-- ---------------------------------------------------------------------------
create table public.allowed_email_domains (
  domain text primary key,
  role public.user_role not null
);

insert into public.allowed_email_domains (domain, role) values
  ('std.ieu.edu.tr', 'student'),
  ('ieu.edu.tr', 'staff');

alter table public.allowed_email_domains enable row level security;
-- No policies: only security-definer functions read it.

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 2 and 80),
  role public.user_role not null,
  avatar_url text,
  phone text,
  rating_avg numeric(3, 2) not null default 0,
  rating_count integer not null default 0,
  rides_completed integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles readable by signed-in users"
  on public.profiles for select to authenticated using (true);

create policy "users update own profile"
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Users must not be able to edit derived columns.
revoke update on public.profiles from authenticated;
grant update (full_name, avatar_url, phone) on public.profiles to authenticated;

-- Reject sign-ups from non-university addresses.
create or replace function public.enforce_university_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.allowed_email_domains d
    where lower(split_part(new.email, '@', 2)) = d.domain
  ) then
    raise exception 'EMAIL_DOMAIN_NOT_ALLOWED' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create trigger enforce_university_email
  before insert on auth.users
  for each row execute function public.enforce_university_email();

-- Create the profile right after the auth user exists.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role public.user_role;
begin
  select d.role into v_role
  from public.allowed_email_domains d
  where lower(split_part(new.email, '@', 2)) = d.domain;

  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1)),
    coalesce(v_role, 'student')
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Places: curated pickup/drop-off points (metro, ferry, campus gates...)
-- Avoids paid place-autocomplete APIs for the common case.
-- ---------------------------------------------------------------------------
create table public.places (
  id smallint generated always as identity primary key,
  name text not null unique,
  district text,
  location extensions.geography(point, 4326) not null,
  is_campus boolean not null default false
);

alter table public.places enable row level security;

create policy "places readable by signed-in users"
  on public.places for select to authenticated using (true);

-- ---------------------------------------------------------------------------
-- Rides
-- ---------------------------------------------------------------------------
create table public.rides (
  id uuid primary key default gen_random_uuid(),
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
  -- Estimated total fare in TRY; the app shows the per-person split.
  estimated_fare numeric(8, 2) check (estimated_fare is null or estimated_fare >= 0),
  women_only boolean not null default false,
  notes text check (notes is null or char_length(notes) <= 500),
  status public.ride_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index rides_departure_idx on public.rides (departure_at) where status in ('open', 'full');
create index rides_origin_gix on public.rides using gist (origin);
create index rides_destination_gix on public.rides using gist (destination);
create index rides_creator_idx on public.rides (creator_id);

alter table public.rides enable row level security;

create policy "rides readable by signed-in users"
  on public.rides for select to authenticated using (true);

create policy "users create own rides"
  on public.rides for insert to authenticated
  with check (creator_id = auth.uid() and departure_at > now());

create policy "creators update own rides"
  on public.rides for update to authenticated
  using (creator_id = auth.uid()) with check (creator_id = auth.uid());

create policy "creators delete own rides"
  on public.rides for delete to authenticated
  using (creator_id = auth.uid());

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
  select exists (
    select 1 from public.rides r where r.id = p_ride_id and r.creator_id = p_user_id
  );
$$;

create policy "members readable by signed-in users"
  on public.ride_members for select to authenticated using (true);

create policy "users request to join"
  on public.ride_members for insert to authenticated
  with check (user_id = auth.uid() and status = 'pending' and is_creator = false);

-- Creator accepts/rejects; a member may leave. Transition rules are enforced in the trigger.
create policy "creator or self updates membership"
  on public.ride_members for update to authenticated
  using (user_id = auth.uid() or public.is_ride_creator(ride_id))
  with check (user_id = auth.uid() or public.is_ride_creator(ride_id));

create trigger ride_members_touch_updated_at
  before update on public.ride_members
  for each row execute function public.touch_updated_at();

-- Creator automatically becomes an accepted member.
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

-- Validate join requests and status transitions; keep capacity consistent.
create or replace function public.validate_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ride public.rides%rowtype;
  v_accepted integer;
  v_actor uuid := auth.uid();
begin
  select * into v_ride from public.rides where id = new.ride_id for update;

  if tg_op = 'INSERT' then
    -- Creator row is inserted by add_creator_as_member (auth.uid() = creator).
    if new.is_creator then
      return new;
    end if;
    if v_ride.status <> 'open' or v_ride.departure_at <= now() then
      raise exception 'RIDE_NOT_JOINABLE';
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

  -- UPDATE
  if new.ride_id <> old.ride_id or new.user_id <> old.user_id or new.is_creator <> old.is_creator then
    raise exception 'IMMUTABLE_FIELDS';
  end if;

  if new.status = old.status then
    return new;
  end if;

  if old.is_creator then
    raise exception 'CREATOR_CANNOT_LEAVE'; -- creator cancels the ride instead
  end if;

  if v_actor = new.user_id then
    -- Self: may leave, or re-request after leaving.
    if not (new.status = 'left' or (old.status = 'left' and new.status = 'pending')) then
      raise exception 'INVALID_TRANSITION';
    end if;
  elsif v_actor = v_ride.creator_id then
    if not (old.status = 'pending' and new.status in ('accepted', 'rejected')) then
      raise exception 'INVALID_TRANSITION';
    end if;
  elsif v_actor is not null then
    raise exception 'INVALID_TRANSITION';
  end if;

  if new.status = 'accepted' then
    select count(*) into v_accepted
    from public.ride_members
    where ride_id = new.ride_id and status = 'accepted';
    if v_accepted >= v_ride.capacity then
      raise exception 'RIDE_FULL';
    end if;
  end if;

  return new;
end;
$$;

create trigger ride_members_validate
  before insert or update on public.ride_members
  for each row execute function public.validate_membership();

create or replace function public.sync_ride_fullness()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_accepted integer;
begin
  select count(*) into v_accepted
  from public.ride_members where ride_id = new.ride_id and status = 'accepted';

  update public.rides r
  set status = case when v_accepted >= r.capacity then 'full'::public.ride_status else 'open'::public.ride_status end
  where r.id = new.ride_id and r.status in ('open', 'full');
  return null;
end;
$$;

create trigger ride_members_sync_fullness
  after insert or update of status on public.ride_members
  for each row execute function public.sync_ride_fullness();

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

create policy "members read ride messages"
  on public.messages for select to authenticated
  using (public.is_ride_member(ride_id));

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

create policy "ratings readable by signed-in users"
  on public.ratings for select to authenticated using (true);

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
-- Safety: reports and blocks (required by App Store guideline 1.2 for UGC)
-- ---------------------------------------------------------------------------
create table public.reports (
  id bigint generated always as identity primary key,
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  reported_user_id uuid references public.profiles (id) on delete set null,
  ride_id uuid references public.rides (id) on delete set null,
  message_id bigint references public.messages (id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 1000),
  created_at timestamptz not null default now()
);

alter table public.reports enable row level security;

create policy "users file reports"
  on public.reports for insert to authenticated
  with check (reporter_id = auth.uid());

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
-- Upcoming joinable rides whose origin and destination are each within
-- p_radius_m of the requested points, inside a departure time window.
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
  creator_id uuid,
  type public.ride_type,
  direction public.ride_direction,
  origin_name text,
  destination_name text,
  departure_at timestamptz,
  capacity smallint,
  seats_taken bigint,
  estimated_fare numeric,
  women_only boolean,
  status public.ride_status,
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
  select r.id, r.creator_id, r.type, r.direction, r.origin_name, r.destination_name,
         r.departure_at, r.capacity,
         (select count(*) from public.ride_members m where m.ride_id = r.id and m.status = 'accepted') as seats_taken,
         r.estimated_fare, r.women_only, r.status,
         extensions.st_distance(r.origin, o.g) as origin_distance_m,
         extensions.st_distance(r.destination, d.g) as destination_distance_m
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
  order by r.departure_at, origin_distance_m
  limit 50;
$$;

-- ---------------------------------------------------------------------------
-- Account deletion (App Store 5.1.1(v) requires in-app deletion)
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
