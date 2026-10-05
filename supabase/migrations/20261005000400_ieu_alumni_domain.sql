insert into public.university_domains (domain, university_id, role)
select 'alu.ieu.edu.tr', id, 'alumni' from public.universities where slug = 'ieu'
on conflict (domain) do nothing;
