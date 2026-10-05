-- Curated pickup / drop-off points around Izmir University of Economics.
-- NOTE: coordinates are approximate; verify on a map before production (see docs/PLAN.md, Phase 2).
insert into public.places (name, district, location, is_campus) values
  ('İzmir Ekonomi Üniversitesi (Ana Kapı)', 'Balçova', 'SRID=4326;POINT(27.0447 38.3878)', true),
  ('Balçova Metro',                          'Balçova', 'SRID=4326;POINT(27.0560 38.3905)', false),
  ('Fahrettin Altay Metro',                  'Karabağlar', 'SRID=4326;POINT(27.0700 38.3974)', false),
  ('Üçkuyular İskelesi',                     'Karabağlar', 'SRID=4326;POINT(27.0697 38.4043)', false),
  ('Göztepe İskelesi',                       'Konak', 'SRID=4326;POINT(27.0836 38.4018)', false),
  ('Konak Meydanı',                          'Konak', 'SRID=4326;POINT(27.1287 38.4189)', false),
  ('Alsancak Garı',                          'Konak', 'SRID=4326;POINT(27.1490 38.4390)', false),
  ('Karşıyaka İskelesi',                     'Karşıyaka', 'SRID=4326;POINT(27.1170 38.4555)', false),
  ('Bornova Metro',                          'Bornova', 'SRID=4326;POINT(27.2140 38.4580)', false),
  ('Narlıdere Kaymakamlık Metro',            'Narlıdere', 'SRID=4326;POINT(27.0030 38.3930)', false)
on conflict (name) do nothing;
