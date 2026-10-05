\set ON_ERROR_STOP 0
-- signups
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a','ali@std.ieu.edu.tr','{"full_name":"Ali Yılmaz"}'),
 ('00000000-0000-0000-0000-00000000000b','ayse@ieu.edu.tr','{"full_name":"Ayşe Hoca"}'),
 ('00000000-0000-0000-0000-00000000000c','can@std.ieu.edu.tr','{}'),
 ('00000000-0000-0000-0000-00000000000d','deniz@std.ieu.edu.tr','{}');
select 'T1 profiles', full_name, role from public.profiles order by full_name;
insert into auth.users (email) values ('hacker@gmail.com'); -- expect EMAIL_DOMAIN_NOT_ALLOWED

set role authenticated;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
update public.profiles set rating_avg = 5 where id = auth.uid(); -- expect permission denied
update public.profiles set full_name = 'Ali Y.' where id = auth.uid();
insert into public.rides (id, creator_id, direction, origin_name, origin, destination_name, destination, departure_at, capacity, estimated_fare)
values ('11111111-1111-1111-1111-111111111111', auth.uid(), 'to_campus', 'Üçkuyular İskelesi', 'SRID=4326;POINT(27.0697 38.4043)', 'IEU', 'SRID=4326;POINT(27.0447 38.3878)', now() + interval '2 hours', 3, 180);
select 'T2 members after create', user_id, status, is_creator from public.ride_members;

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into public.ride_members (ride_id, user_id) values ('11111111-1111-1111-1111-111111111111', auth.uid());
update public.ride_members set status='accepted' where user_id = auth.uid(); -- self-accept, expect INVALID_TRANSITION
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
insert into public.ride_members (ride_id, user_id) values ('11111111-1111-1111-1111-111111111111', auth.uid());
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
insert into public.ride_members (ride_id, user_id) values ('11111111-1111-1111-1111-111111111111', auth.uid());
insert into public.messages (ride_id, sender_id, body) values ('11111111-1111-1111-1111-111111111111', auth.uid(), 'pending user msg'); -- expect RLS violation

set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
update public.ride_members set status='accepted' where user_id='00000000-0000-0000-0000-00000000000b';
update public.ride_members set status='accepted' where user_id='00000000-0000-0000-0000-00000000000c';
select 'T3 status after 3/3', status from public.rides;
update public.ride_members set status='accepted' where user_id='00000000-0000-0000-0000-00000000000d'; -- expect RIDE_FULL
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000c';
update public.ride_members set status='left' where user_id=auth.uid();
select 'T4 status after leave', status from public.rides;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into public.messages (ride_id, sender_id, body) values ('11111111-1111-1111-1111-111111111111', auth.uid(), 'Merhaba!');
select 'T5 msgs visible to b', count(*) from public.messages;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select 'T5 msgs visible to d (pending)', count(*) from public.messages;
select 'T6 search', origin_name, seats_taken, round(origin_distance_m) from public.search_rides(38.4040, 27.0700, 38.3880, 27.0450);
select 'T6 search far', count(*) from public.search_rides(38.4580, 27.2140, 38.3880, 27.0450);
-- rating before completion: expect RLS violation
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into public.ratings (ride_id, rater_id, ratee_id, score) values ('11111111-1111-1111-1111-111111111111', auth.uid(), '00000000-0000-0000-0000-00000000000a', 5);
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000a';
update public.rides set status='completed';
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000b';
insert into public.ratings (ride_id, rater_id, ratee_id, score) values ('11111111-1111-1111-1111-111111111111', auth.uid(), '00000000-0000-0000-0000-00000000000a', 4);
select 'T7 rating agg', rating_avg, rating_count from public.profiles where id='00000000-0000-0000-0000-00000000000a';
select 'T8 reports readable?', count(*) from public.reports;
set request.jwt.claim.sub = '00000000-0000-0000-0000-00000000000d';
select public.delete_my_account();
reset role;
select 'T9 users left', count(*) from auth.users;
