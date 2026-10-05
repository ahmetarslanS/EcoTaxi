#!/usr/bin/env node
// Fills the LOCAL Supabase (npm run db:start) with demo users and rides. Never point this at production.
// Every demo user signs in with password "demo-password" (Sign in with password screen).
// Usage: npm run db:reset && npm run db:demo
import { execFileSync } from 'node:child_process';

import { createClient } from '@supabase/supabase-js';

const status = JSON.parse(execFileSync('npx', ['supabase', 'status', '-o', 'json'], { encoding: 'utf8' }));
const API_URL = status.API_URL;
if (!/127\.0\.0\.1|localhost/.test(API_URL))
  throw new Error(`Refusing to seed non-local Supabase: ${API_URL}`);

const admin = createClient(API_URL, status.SECRET_KEY ?? status.SERVICE_ROLE_KEY, {
  auth: { persistSession: false },
});
const PASSWORD = 'demo-password';

const people = [
  { email: 'demo@ecotaxi.local', name: 'Demo Kullanıcı', gender: 'female' },
  { email: 'ege.gurcan@std.ieu.edu.tr', name: 'Ege Can Gürcan', gender: 'male' },
  { email: 'pelin.tunc@std.ieu.edu.tr', name: 'Pelin Tunç', gender: 'female' },
  { email: 'ahmet.arslan@std.ieu.edu.tr', name: 'Ahmet Arslan', gender: 'male' },
  { email: 'zeynep.kaya@std.ieu.edu.tr', name: 'Zeynep Kaya', gender: 'female' },
  { email: 'murat.demir@ieu.edu.tr', name: 'Murat Demir', gender: 'male' },
];

function psql(sql) {
  return execFileSync(
    'docker',
    ['exec', '-i', `supabase_db_${status.PROJECT_ID ?? 'EcoTaxi'}`, 'psql', '-U', 'postgres', '-tAq'],
    {
      input: sql,
      encoding: 'utf8',
    },
  );
}

async function userClient(email) {
  const client = createClient(API_URL, status.PUBLISHABLE_KEY ?? status.ANON_KEY, {
    auth: { persistSession: false },
  });
  const { error } = await client.auth.signInWithPassword({ email, password: PASSWORD });
  if (error) throw error;
  return client;
}

const ids = {};
for (const p of people) {
  const { data, error } = await admin.auth.admin.createUser({
    email: p.email,
    password: PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: p.name, terms_version: '2026-10' },
  });
  if (error && !/already/.test(error.message)) throw error;
  ids[p.email] = data?.user?.id ?? psql(`select id from auth.users where email = '${p.email}'`).trim();
  psql(`update public.profiles set gender = '${p.gender}' where id = '${ids[p.email]}'`);
}

const places = Object.fromEntries(
  psql(`select name, latitude, longitude from public.places`)
    .trim()
    .split('\n')
    .map((row) => {
      const [name, lat, lng] = row.split('|');
      return [name, { name, lat: Number(lat), lng: Number(lng) }];
    }),
);
const campus = places['İEÜ Balçova Kampüsü'];

/** Today at now + `hours` (rounded to 5 min) or, for dayOffset > 0, that day at hh:mm. */
function at(dayOffset, hoursOrHH, mm) {
  const d = new Date();
  if (dayOffset === 0) {
    d.setTime(d.getTime() + hoursOrHH * 3_600_000);
    d.setMinutes(Math.ceil(d.getMinutes() / 5) * 5, 0, 0);
  } else {
    d.setDate(d.getDate() + dayOffset);
    d.setHours(hoursOrHH, mm, 0, 0);
  }
  return d.toISOString();
}

async function createRide(
  email,
  { from, to, when, capacity = 4, fare = null, type = 'taxi_share', womenOnly = false, notes, repeat },
) {
  const client = await userClient(email);
  const { data, error } = await client.rpc('create_ride', {
    p_type: type,
    p_direction: to === campus ? 'to_campus' : 'from_campus',
    p_origin_name: from.name,
    p_origin_lat: from.lat,
    p_origin_lng: from.lng,
    p_destination_name: to.name,
    p_destination_lat: to.lat,
    p_destination_lng: to.lng,
    p_departure_at: when,
    p_capacity: capacity,
    p_estimated_fare: fare ?? undefined,
    p_women_only: womenOnly,
    p_notes: notes,
    p_repeat_weekdays: repeat,
  });
  if (error) throw new Error(`${email}: ${error.message}`);
  return data;
}

async function join(email, rideId, accept) {
  const client = await userClient(email);
  const { error } = await client.from('ride_members').insert({ ride_id: rideId, user_id: ids[email] });
  if (error) throw error;
  if (accept)
    psql(
      `update public.ride_members set status = 'accepted' where ride_id = '${rideId}' and user_id = '${ids[email]}'`,
    );
}

const r1 = await createRide('ege.gurcan@std.ieu.edu.tr', {
  from: places['Fahrettin Altay Metro'],
  to: campus,
  when: at(0, 0.75),
  fare: 160,
  notes: 'Metro çıkışındaki taksi durağında buluşalım.',
});
await join('ahmet.arslan@std.ieu.edu.tr', r1, true);
await join('demo@ecotaxi.local', r1, false);

const r2 = await createRide('pelin.tunc@std.ieu.edu.tr', {
  from: places['Üçkuyular İskelesi'],
  to: campus,
  when: at(0, 1.5),
  fare: 140,
  womenOnly: true,
});
await join('zeynep.kaya@std.ieu.edu.tr', r2, true);

await createRide('murat.demir@ieu.edu.tr', {
  from: places['Göztepe İskelesi'],
  to: campus,
  when: at(0, 2.5),
  type: 'carpool',
  capacity: 4,
  notes: 'Kendi aracımla geliyorum, yol üstündekileri alabilirim.',
});
await createRide('ahmet.arslan@std.ieu.edu.tr', {
  from: places['Balçova Metro'],
  to: campus,
  when: at(1, 8, 0),
  fare: 90,
  repeat: [1, 2, 3, 4, 5],
});
await createRide('zeynep.kaya@std.ieu.edu.tr', {
  from: campus,
  to: places['Konak Meydanı'],
  when: at(0, 4),
  fare: 260,
  capacity: 3,
});
const mine = await createRide('demo@ecotaxi.local', {
  from: campus,
  to: places['Karşıyaka İskelesi'],
  when: at(1, 18, 0),
  fare: 380,
});
await join('pelin.tunc@std.ieu.edu.tr', mine, false);

// A completed shared ride so impact counters and ratings have data.
const past = await createRide('demo@ecotaxi.local', {
  from: places['Alsancak Garı'],
  to: campus,
  when: at(2, 8, 0),
  fare: 420,
});
await join('ege.gurcan@std.ieu.edu.tr', past, true);
await join('murat.demir@ieu.edu.tr', past, true);
psql(`update public.rides set departure_at = now() - interval '2 days' where id = '${past}';
      select public.run_ride_maintenance();`);
const ege = await userClient('ege.gurcan@std.ieu.edu.tr');
await ege.from('ratings').insert({
  ride_id: past,
  rater_id: ids['ege.gurcan@std.ieu.edu.tr'],
  ratee_id: ids['demo@ecotaxi.local'],
  score: 5,
});

console.log(
  `Seeded ${people.length} users. Sign in with any of them + password "${PASSWORD}", e.g. demo@ecotaxi.local`,
);
