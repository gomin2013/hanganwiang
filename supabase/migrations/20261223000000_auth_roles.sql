-- Login + one role per account (ADR-011). Signed-in users pick candidate or recruiter once; no update
-- policy, so they cannot switch. Admin is set by hand in the SQL editor:
--   update public.profiles set role = 'admin' where id = (select id from auth.users where email = '<you>');

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  role       text not null check (role in ('candidate', 'recruiter', 'admin')),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant insert (id, role) on public.profiles to authenticated;

create policy "read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "pick a role once" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()) and role in ('candidate', 'recruiter'));

-- security definer: policies on other tables can check the role without a profiles select policy loop.
create function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') $$;
create function public.is_recruiter() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'recruiter') $$;
revoke execute on function public.is_admin(), public.is_recruiter() from public, anon;
grant execute on function public.is_admin(), public.is_recruiter() to authenticated;

-- Listings: owner = the recruiter who posted (null = sent from the public form on /about/).
alter table public.listings add column owner uuid references auth.users (id) on delete set null default auth.uid();
alter table public.listings drop constraint listings_status_check;
alter table public.listings add constraint listings_status_check
  check (status in ('new', 'checked', 'live', 'rejected', 'closed'));
create index on public.listings (status);
create index on public.listings (owner);

-- Public columns: what a job seeker sees. consent / owner stay private.
grant select (id, received_at, status, lang, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount,
  hours, docs, detail, contact_name, phone, job_title_lo, job_title_my, detail_lo, detail_my)
  on public.listings to anon, authenticated;
-- owner: so a recruiter can filter to their own rows (live rows of others are readable too).
grant select (owner) on public.listings to authenticated;
grant insert (consent, lang, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount, hours, docs,
  detail, contact_name, phone) on public.listings to authenticated;
grant update (status, job_title_lo, job_title_my, detail_lo, detail_my) on public.listings to authenticated;

create policy "anyone reads live listings" on public.listings
  for select to anon, authenticated using (status = 'live');
create policy "recruiter reads own listings" on public.listings
  for select to authenticated using (owner = (select auth.uid()));
create policy "recruiter posts" on public.listings
  for insert to authenticated with check (consent and owner = (select auth.uid()) and public.is_recruiter());
create policy "recruiter closes own listing" on public.listings
  for update to authenticated using (owner = (select auth.uid())) with check (owner = (select auth.uid()) and status = 'closed');
create policy "admin reads all" on public.listings
  for select to authenticated using (public.is_admin());
create policy "admin reviews" on public.listings
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Contact form / scam reports (/c/contact, /r/contact). Anyone may send; only admin reads.
create table public.tickets (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  user_id    uuid references auth.users (id) on delete set null default auth.uid(),
  from_role  text not null check (from_role in ('candidate', 'recruiter')),
  topic      text not null check (length(btrim(topic)) between 1 and 120),
  detail     text not null check (length(btrim(detail)) between 1 and 2000),
  contact    text check (length(contact) <= 120),
  status     text not null default 'new' check (status in ('new', 'done'))
);

alter table public.tickets enable row level security;
revoke all on public.tickets from anon, authenticated;
grant insert (from_role, topic, detail, contact) on public.tickets to anon, authenticated;
grant select on public.tickets to authenticated;
grant update (status) on public.tickets to authenticated;

create policy "anyone sends" on public.tickets for insert to anon, authenticated with check (true);
create policy "admin reads tickets" on public.tickets for select to authenticated using (public.is_admin());
create policy "admin closes tickets" on public.tickets for update to authenticated using (public.is_admin()) with check (public.is_admin());
-- ponytail: no rate limit; add captcha (Supabase Auth hCaptcha) if spam shows up.
