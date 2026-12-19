insert into public.admins (id, email, full_name)
select id, email, 'Rawda Ehab'
from auth.users
where lower(email) = lower('rawdaehab60@gmail.com')
on conflict (id) do update set email = excluded.email;

select id, email, full_name, created_at from public.admins;
