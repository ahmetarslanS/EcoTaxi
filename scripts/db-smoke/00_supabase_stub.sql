drop extension if exists postgis_tiger_geocoder cascade; drop extension if exists postgis_topology cascade; drop extension if exists postgis cascade;
do $$ begin create role anon; create role authenticated; exception when duplicate_object then null; end $$;
create schema extensions; create schema auth;
grant usage on schema extensions, public to authenticated;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;
create publication supabase_realtime;
alter default privileges in schema public grant all on tables to anon, authenticated; alter default privileges in schema public grant all on sequences to anon, authenticated; alter default privileges in schema public grant all on functions to anon, authenticated;
