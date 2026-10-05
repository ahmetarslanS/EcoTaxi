-- Business-rule scenarios. Runs with ON_ERROR_STOP: any failed check aborts with "FAIL: ...".
-- Users: a (student, male), b (staff, female), c, d (students), e (student, female),
--        x (another university), r (allow-listed reviewer address)
\set QUIET on
set client_min_messages = notice;

-- second tenant to prove isolation
insert into public.universities (slug, name, short_name, city, campus_name)
values ('deu', 'Dokuz Eylül Üniversitesi', 'DEÜ', 'İzmir', 'Tınaztepe');
insert into public.university_domains values ('ogr.deu.edu.tr', (select id from public.universities where slug = 'deu'), 'student');
insert into public.allowed_emails values ('review@example.com', (select id from public.universities where slug = 'ieu'), 'student', 'store review');

insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a', 'ali@std.ieu.edu.tr', '{"full_name":"Ali Yılmaz","terms_version":"2026-10"}'),
 ('00000000-0000-0000-0000-00000000000b', 'Ayse@IEU.edu.tr', '{"full_name":"Ayşe Hoca"}'),
 ('00000000-0000-0000-0000-00000000000c', 'can@std.ieu.edu.tr', '{}'),
 ('00000000-0000-0000-0000-00000000000d', 'deniz@std.ieu.edu.tr', '{}'),
 ('00000000-0000-0000-0000-00000000000e', 'elif@std.ieu.edu.tr', '{}'),
 ('00000000-0000-0000-0000-0000000000ff', 'xavi@ogr.deu.edu.tr', '{}'),
 ('00000000-0000-0000-0000-0000000000aa', 'review@example.com', '{}');

select t.ok((select count(*) = 7 from public.profiles), 'profiles created for every allowed sign-up');
select t.ok((select role = 'staff' from public.profiles where id = '00000000-0000-0000-0000-00000000000b'), 'staff role from domain, case-insensitive');
select t.ok((select terms_accepted_at is not null from public.profiles where id = '00000000-0000-0000-0000-00000000000a'), 'terms acceptance stored');
select t.ok((select university_id = (select id from public.universities where slug = 'ieu') from public.profiles where id = '00000000-0000-0000-0000-0000000000aa'), 'allow-listed email joins its university');
select t.expect_error($$insert into auth.users (email) values ('hacker@gmail.com')$$, 'EMAIL_DOMAIN_NOT_ALLOWED');
select t.expect_error($$insert into auth.users (email) values ('x@ieu.edu.tr.evil.com')$$, 'EMAIL_DOMAIN_NOT_ALLOWED');

set role authenticated;

-- profile protections ------------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000a');
select t.expect_error($$update public.profiles set rating_avg = 5 where id = auth.uid()$$, 'permission denied');
select t.expect_error($$update public.profiles set is_suspended = false where id = auth.uid()$$, 'permission denied');
update public.profiles set gender = 'male', full_name = 'Ali Y.' where id = auth.uid();
select t.expect_error($$update public.profiles set gender = 'female' where id = auth.uid()$$, 'GENDER_LOCKED');
select t.ok((select count(*) = 6 from public.profiles), 'other university profiles are hidden');
update public.profiles set phone = '+90 555 111 2233' where id = auth.uid();
select t.expect_error($$select phone from public.profiles$$, 'permission denied');
select t.expect_error($$select gender from public.profiles$$, 'permission denied');
select t.ok((select gender = 'male' and phone is not null from public.my_profile()), 'own private fields via my_profile()');
select t.ok((select count(*) = 10 from public.places), 'own university places visible');

select t.login('00000000-0000-0000-0000-00000000000b');
update public.profiles set gender = 'female' where id = auth.uid();
select t.login('00000000-0000-0000-0000-00000000000e');
update public.profiles set gender = 'undisclosed' where id = auth.uid();
update public.profiles set gender = 'female' where id = auth.uid();
select t.ok((select gender = 'female' from public.my_profile()), 'undisclosed gender can be changed later');

-- ride creation ------------------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000a');
select t.expect_error($$select public.create_ride('carpool', 'to_campus', 'Üçkuyular', 38.4043, 27.0697, 'İEÜ', 38.3878, 27.0447, now() + interval '2 hours', 3::smallint, 100)$$, 'check constraint');
select t.expect_error($$select public.create_ride('taxi_share', 'to_campus', 'Üçkuyular', 38.4043, 27.0697, 'İEÜ', 38.3878, 27.0447, now() + interval '2 hours', 3::smallint, 180, true)$$, 'WOMEN_ONLY_REQUIRES_FEMALE');
select t.expect_error($$select public.create_ride('taxi_share', 'to_campus', 'Üçkuyular', 38.4043, 27.0697, 'İEÜ', 38.3878, 27.0447, now() - interval '1 hour', 3::smallint)$$, 'row-level security');
select public.create_ride('taxi_share', 'to_campus', 'Üçkuyular İskelesi', 38.4043, 27.0697, 'İEÜ Balçova Kampüsü', 38.3878, 27.0447,
                          now() + interval '2 hours', 3::smallint, 180) as ride1 \gset
select t.ok((select university_id = (select university_id from public.profiles where id = auth.uid()) from public.rides where id = :'ride1'), 'ride scoped to creator university');
select t.ok((select seats_taken = 1 and status = 'open' from public.rides where id = :'ride1'), 'creator holds the first seat');
select t.expect_error($$update public.rides set university_id = 2$$, 'permission denied');
delete from public.rides where id = :'ride1';
select t.ok((select count(*) = 1 from public.rides where id = :'ride1'), 'rides cannot be deleted, only cancelled');

-- other university cannot see it ------------------------------------------
select t.login('00000000-0000-0000-0000-0000000000ff');
select t.ok((select count(*) = 0 from public.rides), 'rides invisible across universities');
select t.expect_error(format($$insert into public.ride_members (ride_id, user_id) values (%L, auth.uid())$$, :'ride1'), 'RIDE_NOT_JOINABLE');

-- join / accept / capacity -------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000b');
insert into public.ride_members (ride_id, user_id) values (:'ride1', auth.uid());
select t.expect_error(format($$update public.ride_members set status = 'accepted' where ride_id = %L and user_id = auth.uid()$$, :'ride1'), 'INVALID_TRANSITION');
select t.login('00000000-0000-0000-0000-00000000000c');
insert into public.ride_members (ride_id, user_id) values (:'ride1', auth.uid());
select t.login('00000000-0000-0000-0000-00000000000d');
insert into public.ride_members (ride_id, user_id) values (:'ride1', auth.uid());
select t.expect_error(format($$insert into public.messages (ride_id, sender_id, body) values (%L, auth.uid(), 'hi')$$, :'ride1'), 'row-level security');

select t.login('00000000-0000-0000-0000-00000000000a');
update public.ride_members set status = 'accepted' where ride_id = :'ride1' and user_id in ('00000000-0000-0000-0000-00000000000b', '00000000-0000-0000-0000-00000000000c');
select t.ok((select seats_taken = 3 and status = 'full' from public.rides where id = :'ride1'), 'ride becomes full at capacity');
select t.expect_error(format($$update public.ride_members set status = 'accepted' where ride_id = %L and user_id = '00000000-0000-0000-0000-00000000000d'$$, :'ride1'), 'RIDE_FULL');
select t.expect_error(format($$update public.rides set capacity = 2 where id = %L$$, :'ride1'), 'CAPACITY_BELOW_MEMBERS');
select t.expect_error(format($$update public.rides set status = 'completed' where id = %L$$, :'ride1'), 'INVALID_TRANSITION');

select t.login('00000000-0000-0000-0000-00000000000c');
update public.ride_members set status = 'left' where ride_id = :'ride1' and user_id = auth.uid();
select t.ok((select seats_taken = 2 and status = 'open' from public.rides where id = :'ride1'), 'leaving frees a seat');

select t.login('00000000-0000-0000-0000-00000000000a');
update public.rides set capacity = 4 where id = :'ride1';
select t.ok((select capacity = 4 and status = 'open' from public.rides where id = :'ride1'), 'creator can raise capacity');

-- chat ---------------------------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000b');
insert into public.messages (ride_id, sender_id, body) values (:'ride1', auth.uid(), 'Merhaba!');
select t.ok((select count(*) = 1 from public.messages), 'accepted member reads chat');
select t.ok((select count(*) = 1 from public.ride_contacts(:'ride1')), 'accepted member sees co-member phones');
select t.login('00000000-0000-0000-0000-00000000000d');
select t.ok((select count(*) = 0 from public.ride_contacts(:'ride1')), 'pending member sees no phones');
select t.login('00000000-0000-0000-0000-00000000000b');
select t.login('00000000-0000-0000-0000-00000000000d');
select t.ok((select count(*) = 0 from public.messages), 'pending member cannot read chat');
select t.login('00000000-0000-0000-0000-00000000000a');
insert into public.blocks (blocker_id, blocked_id) values (auth.uid(), '00000000-0000-0000-0000-00000000000b');
select t.ok((select count(*) = 0 from public.messages), 'messages from blocked users are hidden');
delete from public.blocks where blocker_id = auth.uid();

-- women-only ---------------------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000b');
select public.create_ride('taxi_share', 'from_campus', 'İEÜ Balçova Kampüsü', 38.3878, 27.0447, 'Konak', 38.4189, 27.1287,
                          now() + interval '3 hours', 3::smallint, 240, true) as ride_w \gset
select t.login('00000000-0000-0000-0000-00000000000c');
select t.ok((select count(*) = 0 from public.rides where id = :'ride_w'), 'women-only ride hidden from non-female users');
select t.expect_error(format($$insert into public.ride_members (ride_id, user_id) values (%L, auth.uid())$$, :'ride_w'), 'WOMEN_ONLY_REQUIRES_FEMALE');
select t.login('00000000-0000-0000-0000-00000000000e');
select t.ok((select count(*) = 1 from public.rides where id = :'ride_w'), 'women-only ride visible to female users');
insert into public.ride_members (ride_id, user_id) values (:'ride_w', auth.uid());

-- recurring series ---------------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000c');
select public.create_ride('taxi_share', 'to_campus', 'Fahrettin Altay Metro', 38.3974, 27.0700, 'İEÜ Balçova Kampüsü', 38.3878, 27.0447,
                          now() + interval '1 day', 4::smallint, 150, false, null, array[1,2,3,4,5,6,7]::smallint[], (current_date + 30)) as ride_s \gset
select series_id as series1 from public.rides where id = :'ride_s' \gset
select t.ok((select count(*) between 7 and 8 from public.rides where series_id = :'series1'), 'series materialises a week of rides');
select t.ok((select count(*) = 1 from public.ride_series), 'creator sees own series');
select t.login('00000000-0000-0000-0000-00000000000a');
select t.ok((select count(*) = 0 from public.ride_series), 'series hidden from others');
select t.login('00000000-0000-0000-0000-00000000000c');
update public.ride_series set active = false where id = :'series1';
select t.ok((select bool_and(status = 'cancelled') from public.rides where series_id = :'series1'), 'stopping a series cancels upcoming rides');
select t.expect_error(format($$update public.ride_series set weekdays = '{1}' where id = %L$$, :'series1'), 'permission denied');

-- search -------------------------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000d');
select t.ok((select count(*) = 1 from public.search_rides(38.4040, 27.0700, 38.3880, 27.0450)), 'search finds nearby ride');
select t.ok((select count(*) = 0 from public.search_rides(38.4580, 27.2140, 38.3880, 27.0450)), 'search ignores distant origins');

-- completion, ratings, impact ---------------------------------------------
reset role;
update public.rides set departure_at = now() - interval '2 hours' where id = :'ride1';
select public.run_ride_maintenance();
set role authenticated;
select t.login('00000000-0000-0000-0000-00000000000a');
select t.ok((select status = 'completed' from public.rides where id = :'ride1'), 'maintenance completes past rides with members');

select t.login('00000000-0000-0000-0000-00000000000d');
select t.expect_error(format($$insert into public.ratings (ride_id, rater_id, ratee_id, score) values (%L, auth.uid(), '00000000-0000-0000-0000-00000000000a', 1)$$, :'ride1'), 'row-level security');
select t.login('00000000-0000-0000-0000-00000000000b');
insert into public.ratings (ride_id, rater_id, ratee_id, score) values (:'ride1', auth.uid(), '00000000-0000-0000-0000-00000000000a', 4);
select t.ok((select rating_avg = 4 and rating_count = 1 from public.profiles where id = '00000000-0000-0000-0000-00000000000a'), 'rating aggregate updated');

select t.ok((select rides_shared = 1 and co2_saved_kg > 0 and money_saved = 90 from public.my_impact()), 'impact: 1 ride, half of 180 TRY saved');
select t.ok((select rides_shared = 1 and people = 2 from public.university_impact()), 'campus impact totals');

-- moderation / deletion ----------------------------------------------------
select t.login('00000000-0000-0000-0000-00000000000d');
insert into public.reports (reporter_id, reported_user_id, reason) values (auth.uid(), '00000000-0000-0000-0000-00000000000a', 'spam ilan');
select t.ok((select count(*) = 0 from public.reports), 'reports are write-only for users');
reset role;
update public.profiles set is_suspended = true where id = '00000000-0000-0000-0000-00000000000d';
set role authenticated;
select t.expect_error($$select public.create_ride('taxi_share', 'to_campus', 'A', 38.40, 27.07, 'B', 38.39, 27.04, now() + interval '2 hours', 3::smallint)$$, 'ACCOUNT_SUSPENDED');
select public.delete_my_account();
reset role;
select t.ok((select count(*) = 6 from auth.users), 'account deletion removes the auth user');

\echo ALL SCENARIOS PASSED
