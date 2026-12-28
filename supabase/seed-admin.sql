-- Create or reset the admin account (like media-utility's db/seeds.rb). Run: mise run admin
-- Reads ADMIN_USERNAME / ADMIN_PASSWORD from env (not argv). An existing account with that email is taken over:
-- password reset to ADMIN_PASSWORD, email confirmed, all its sessions signed out, then made admin.
\getenv email ADMIN_USERNAME
\getenv pw ADMIN_PASSWORD
\if :{?email}
\else
  \warn 'ADMIN_USERNAME / ADMIN_PASSWORD not set'
  \quit
\endif
\if :{?pw}
\else
  \warn 'ADMIN_USERNAME / ADMIN_PASSWORD not set'
  \quit
\endif
begin;
insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change)
select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated',
  lower(:'email'), extensions.crypt(:'pw', extensions.gen_salt('bf')), now(),
  '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
where not exists (select 1 from auth.users where email = lower(:'email'));

update auth.users
set encrypted_password = extensions.crypt(:'pw', extensions.gen_salt('bf')),
    email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
where email = lower(:'email');
delete from auth.sessions where user_id = (select id from auth.users where email = lower(:'email'));

insert into auth.identities (id, user_id, provider_id, identity_data, provider, created_at, updated_at)
select gen_random_uuid(), u.id, u.id::text,
  jsonb_build_object('sub', u.id::text, 'email', u.email, 'email_verified', true), 'email', now(), now()
from auth.users u
where u.email = lower(:'email')
  and not exists (select 1 from auth.identities i where i.user_id = u.id and i.provider = 'email');

insert into public.profiles (id, role)
select id, 'admin' from auth.users where email = lower(:'email')
on conflict (id) do update set role = 'admin';
commit;

select u.email, p.role from auth.users u join public.profiles p on p.id = u.id where u.email = lower(:'email');
