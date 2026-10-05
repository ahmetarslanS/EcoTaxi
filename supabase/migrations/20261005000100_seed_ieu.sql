-- Izmir University of Economics: first tenant. Coordinates are approximate — verify on a map before launch.
insert into public.universities (slug, name, short_name, city, campus_name)
values ('ieu', 'İzmir Ekonomi Üniversitesi', 'İEÜ', 'İzmir', 'Balçova Kampüsü')
on conflict (slug) do nothing;

insert into public.university_domains (domain, university_id, role)
select v.domain, u.id, v.role::public.user_role
from public.universities u,
  (values ('std.ieu.edu.tr', 'student'), ('ieu.edu.tr', 'staff')) as v (domain, role)
where u.slug = 'ieu'
on conflict (domain) do nothing;

insert into public.places (university_id, name, district, location, is_campus, sort_order)
select u.id, v.name, v.district, extensions.st_geogfromtext(v.wkt), v.is_campus, v.sort_order
from public.universities u,
  (values
    ('İEÜ Balçova Kampüsü',          'Balçova',    'SRID=4326;POINT(27.0447 38.3878)', true,  0),
    ('Balçova Metro',                'Balçova',    'SRID=4326;POINT(27.0560 38.3905)', false, 10),
    ('Fahrettin Altay Metro',        'Karabağlar', 'SRID=4326;POINT(27.0700 38.3974)', false, 10),
    ('Üçkuyular İskelesi',           'Karabağlar', 'SRID=4326;POINT(27.0697 38.4043)', false, 10),
    ('Göztepe İskelesi',             'Konak',      'SRID=4326;POINT(27.0836 38.4018)', false, 20),
    ('Narlıdere Kaymakamlık Metro',  'Narlıdere',  'SRID=4326;POINT(27.0030 38.3930)', false, 20),
    ('Konak Meydanı',                'Konak',      'SRID=4326;POINT(27.1287 38.4189)', false, 30),
    ('Alsancak Garı',                'Konak',      'SRID=4326;POINT(27.1490 38.4390)', false, 30),
    ('Karşıyaka İskelesi',           'Karşıyaka',  'SRID=4326;POINT(27.1170 38.4555)', false, 40),
    ('Bornova Metro',                'Bornova',    'SRID=4326;POINT(27.2140 38.4580)', false, 40)
  ) as v (name, district, wkt, is_campus, sort_order)
where u.slug = 'ieu'
on conflict (university_id, name) do nothing;
