-- Local development only (`supabase db reset`). Reference data lives in migrations.
-- Lets you sign in locally as a reviewer-style account without a university address.
insert into public.allowed_emails (email, university_id, role, note)
select 'demo@ecotaxi.local', id, 'student', 'local demo account'
from public.universities where slug = 'ieu'
on conflict (email) do nothing;
