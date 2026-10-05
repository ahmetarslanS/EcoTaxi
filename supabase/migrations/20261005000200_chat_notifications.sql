-- Phase 4: group chat (system messages, read state) and notifications (outbox + Expo push).

-- ---------------------------------------------------------------------------
-- Chat
-- ---------------------------------------------------------------------------
create type public.message_kind as enum ('user', 'system');

-- System messages: `body` is an event code (joined/left/cancelled), `sender_id` the subject user.
alter table public.messages add column kind public.message_kind not null default 'user';

drop policy "members send ride messages" on public.messages;
create policy "members send ride messages"
  on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and kind = 'user' and public.is_ride_member(ride_id));

alter table public.ride_members add column last_read_at timestamptz not null default now();

create or replace function public.mark_ride_read(p_ride_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  update public.ride_members set last_read_at = now()
  where ride_id = p_ride_id and user_id = auth.uid();
$$;

-- Unread user messages per ride for the caller (RLS on messages hides blocked senders).
create or replace function public.my_unread_counts()
returns table (ride_id uuid, unread bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select m.ride_id, count(msg.id)
  from public.ride_members m
  join public.messages msg
    on msg.ride_id = m.ride_id and msg.created_at > m.last_read_at
   and msg.sender_id <> auth.uid() and msg.kind = 'user'
  where m.user_id = auth.uid() and m.status = 'accepted'
  group by m.ride_id;
$$;

create or replace function public.post_member_system_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'accepted' and old.status <> 'accepted' then
    insert into public.messages (ride_id, sender_id, kind, body) values (new.ride_id, new.user_id, 'system', 'joined');
  elsif old.status = 'accepted' and new.status = 'left' then
    insert into public.messages (ride_id, sender_id, kind, body) values (new.ride_id, new.user_id, 'system', 'left');
  end if;
  return null;
end;
$$;

create trigger ride_members_system_message
  after update of status on public.ride_members
  for each row execute function public.post_member_system_message();

-- ---------------------------------------------------------------------------
-- Notifications
-- ---------------------------------------------------------------------------
alter table public.profiles add column locale text not null default 'tr' check (locale in ('tr', 'en'));
grant update (locale) on public.profiles to authenticated;

alter table public.rides add column reminder_sent_at timestamptz;

create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  ride_id uuid references public.rides (id) on delete cascade,
  title text not null,
  body text not null,
  data jsonb not null default '{}',
  created_at timestamptz not null default now(),
  read_at timestamptz,
  pushed_at timestamptz
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);

alter table public.notifications enable row level security;

create policy "users read own notifications"
  on public.notifications for select to authenticated using (user_id = auth.uid());
create policy "users mark own notifications read"
  on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

revoke insert, update, delete on public.notifications from authenticated;
grant update (read_at) on public.notifications to authenticated;

-- Builds a localized notification for one recipient and queues it.
create or replace function public.notify(p_user uuid, p_kind text, p_ride uuid, p_actor uuid, p_text text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_locale text;
  v_actor text;
  v_route text;
  v_time text;
  v_title text;
  v_body text;
  v_url text := '/ride/' || p_ride;
begin
  select locale into v_locale from public.profiles where id = p_user;
  select full_name into v_actor from public.profiles where id = p_actor;
  select r.origin_name || ' → ' || r.destination_name,
         to_char(r.departure_at at time zone u.timezone, 'HH24:MI')
    into v_route, v_time
  from public.rides r join public.universities u on u.id = r.university_id
  where r.id = p_ride;

  case p_kind
    when 'join_request' then
      v_title := case v_locale when 'en' then 'New join request' else 'Yeni katılma isteği' end;
      v_body := case v_locale when 'en' then v_actor || ' wants to join ' || v_route
                else v_actor || ', ' || v_route || ' yolculuğuna katılmak istiyor' end;
    when 'request_accepted' then
      v_title := case v_locale when 'en' then 'You''re in' else 'İsteğin kabul edildi' end;
      v_body := v_route || ' · ' || v_time;
      v_url := '/chat/' || p_ride;
    when 'request_rejected' then
      v_title := case v_locale when 'en' then 'Request declined' else 'İsteğin kabul edilmedi' end;
      v_body := v_route || ' · ' || v_time;
    when 'ride_cancelled' then
      v_title := case v_locale when 'en' then 'Ride cancelled' else 'Yolculuk iptal edildi' end;
      v_body := v_route || ' · ' || v_time;
    when 'new_message' then
      v_title := v_actor || ' · ' || v_route;
      v_body := left(p_text, 140);
      v_url := '/chat/' || p_ride;
    when 'reminder' then
      v_title := case v_locale when 'en' then 'Your ride is coming up' else 'Yolculuğun yaklaşıyor' end;
      v_body := v_route || ' · ' || v_time;
      v_url := '/chat/' || p_ride;
    else
      raise exception 'UNKNOWN_NOTIFICATION_KIND %', p_kind;
  end case;

  insert into public.notifications (user_id, kind, ride_id, title, body, data)
  values (p_user, p_kind, p_ride, v_title, v_body, jsonb_build_object('url', v_url, 'rideId', p_ride));
end;
$$;

revoke execute on function public.notify(uuid, text, uuid, uuid, text) from public, anon, authenticated;

create or replace function public.notify_membership_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_creator uuid;
begin
  select creator_id into v_creator from public.rides where id = new.ride_id;
  if tg_op = 'INSERT' or (old.status = 'left' and new.status = 'pending') then
    if new.status = 'pending' then
      perform public.notify(v_creator, 'join_request', new.ride_id, new.user_id);
    end if;
  elsif old.status = 'pending' and new.status = 'accepted' then
    perform public.notify(new.user_id, 'request_accepted', new.ride_id, v_creator);
  elsif old.status = 'pending' and new.status = 'rejected' then
    perform public.notify(new.user_id, 'request_rejected', new.ride_id, v_creator);
  end if;
  return null;
end;
$$;

create trigger ride_members_notify
  after insert or update of status on public.ride_members
  for each row execute function public.notify_membership_change();

create or replace function public.on_ride_cancelled()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member record;
begin
  if new.status = 'cancelled' and old.status in ('open', 'full') then
    insert into public.messages (ride_id, sender_id, kind, body) values (new.id, new.creator_id, 'system', 'cancelled');
    for v_member in
      select user_id from public.ride_members
      where ride_id = new.id and status in ('accepted', 'pending') and not is_creator
    loop
      perform public.notify(v_member.user_id, 'ride_cancelled', new.id, new.creator_id);
    end loop;
  end if;
  return null;
end;
$$;

create trigger rides_cancelled
  after update of status on public.rides
  for each row execute function public.on_ride_cancelled();

-- One push per recipient per ride per minute, so a burst of messages doesn't spam.
create or replace function public.notify_new_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_member record;
begin
  if new.kind <> 'user' then
    return null;
  end if;
  for v_member in
    select m.user_id from public.ride_members m
    where m.ride_id = new.ride_id and m.status = 'accepted' and m.user_id <> new.sender_id
      and not exists (select 1 from public.blocks b where b.blocker_id = m.user_id and b.blocked_id = new.sender_id)
      and not exists (
        select 1 from public.notifications n
        where n.user_id = m.user_id and n.ride_id = new.ride_id and n.kind = 'new_message'
          and n.created_at > now() - interval '1 minute'
      )
  loop
    perform public.notify(v_member.user_id, 'new_message', new.ride_id, new.sender_id, new.body);
  end loop;
  return null;
end;
$$;

create trigger messages_notify
  after insert on public.messages
  for each row execute function public.notify_new_message();

-- Reminders ~30 minutes before departure, from the existing maintenance cron (every 15 min).
create or replace function public.send_ride_reminders()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_row record;
begin
  for v_row in
    with due as (
      update public.rides
      set reminder_sent_at = now()
      where status in ('open', 'full') and reminder_sent_at is null and seats_taken >= 2
        and departure_at between now() + interval '20 minutes' and now() + interval '35 minutes'
      returning id, creator_id
    )
    select m.user_id, due.id as ride_id, due.creator_id
    from due join public.ride_members m on m.ride_id = due.id and m.status = 'accepted'
  loop
    perform public.notify(v_row.user_id, 'reminder', v_row.ride_id, v_row.creator_id);
  end loop;
end;
$$;

create or replace function public.run_ride_maintenance()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.send_ride_reminders();

  update public.rides
  set status = case when seats_taken >= 2 then 'completed'::public.ride_status else 'expired'::public.ride_status end
  where status in ('open', 'full') and departure_at < now() - interval '1 hour';

  perform public.materialize_ride_series();
end;
$$;

revoke execute on function public.send_ride_reminders() from public, anon, authenticated;
revoke execute on function public.run_ride_maintenance() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Push delivery: Expo push API via pg_net (async HTTP). No server or secret needed;
-- tokens are only usable by this app's build. Skipped where pg_net is unavailable.
-- ---------------------------------------------------------------------------
do $$
begin
  if exists (select 1 from pg_available_extensions where name = 'pg_net') then
    create extension if not exists pg_net;
  end if;
end;
$$;

create or replace function public.push_notification()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_messages jsonb;
begin
  if to_regnamespace('net') is null then
    return null;
  end if;
  select jsonb_agg(jsonb_build_object(
           'to', t.token, 'title', new.title, 'body', new.body, 'data', new.data,
           'sound', 'default', 'channelId', 'default', 'threadId', new.ride_id))
    into v_messages
  from public.push_tokens t where t.user_id = new.user_id;
  if v_messages is null then
    return null;
  end if;
  perform net.http_post(
    url := 'https://exp.host/--/api/v2/push/send',
    body := v_messages,
    headers := '{"Content-Type": "application/json"}'::jsonb,
    timeout_milliseconds := 15000
  );
  update public.notifications set pushed_at = now() where id = new.id;
  return null;
exception when others then
  -- Delivery problems must never roll back the action that caused the notification.
  return null;
end;
$$;

create trigger notifications_push
  after insert on public.notifications
  for each row execute function public.push_notification();

-- A device token belongs to whoever is signed in on that device now (account switches).
create or replace function public.register_push_token(p_token text, p_platform text)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.push_tokens (token, user_id, platform, updated_at)
  values (p_token, auth.uid(), p_platform, now())
  on conflict (token) do update set user_id = excluded.user_id, platform = excluded.platform, updated_at = now();
$$;

revoke execute on function public.register_push_token(text, text) from public, anon;
grant execute on function public.register_push_token(text, text) to authenticated;

-- Live updates for the signed-in user (RLS limits each subscriber to their own rows).
alter publication supabase_realtime add table public.notifications;
