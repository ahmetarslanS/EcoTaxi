-- Minimal stand-in for the parts of Supabase the migrations depend on.
drop extension if exists postgis_tiger_geocoder cascade;
drop extension if exists postgis_topology cascade;
drop extension if exists postgis cascade;
do $$ begin create role anon; create role authenticated; exception when duplicate_object then null; end $$;
create schema extensions;
create schema auth;
grant usage on schema extensions, public to anon, authenticated;
create table auth.users (id uuid primary key default gen_random_uuid(), email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create publication supabase_realtime;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on sequences to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;

-- Test helpers
create schema t;
grant usage on schema t to authenticated;
create function t.expect_error(p_sql text, p_fragment text) returns void language plpgsql as $$
begin
  execute p_sql;
  raise exception 'NOT_RAISED';
exception when others then
  if sqlerrm = 'NOT_RAISED' then
    raise exception 'FAIL: expected error "%" from: %', p_fragment, p_sql;
  elsif position(p_fragment in sqlerrm) = 0 then
    raise exception 'FAIL: expected "%" but got "%" from: %', p_fragment, sqlerrm, p_sql;
  end if;
end $$;
create function t.ok(p_cond boolean, p_label text) returns void language plpgsql as $$
begin
  if p_cond is not true then raise exception 'FAIL: %', p_label; end if;
  raise notice 'ok - %', p_label;
end $$;
create function t.login(p_user uuid) returns void language sql as $$
  select set_config('request.jwt.claim.sub', coalesce(p_user::text, ''), false);
$$;
grant execute on all functions in schema t to authenticated;
