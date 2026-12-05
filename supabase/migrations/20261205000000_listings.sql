-- Listings sent from the landing form (web/). Phase 1: the browser inserts with the publishable key;
-- nobody can read through the API. The owner reviews rows in the Supabase dashboard
-- (status: new -> checked -> live / rejected) and fills the Lao/Burmese columns (ADR-007).

create table public.listings (
  id           bigint generated always as identity primary key,
  received_at  timestamptz not null default now(),
  status       text not null default 'new' check (status in ('new', 'checked', 'live', 'rejected')),
  consent      boolean not null check (consent),
  lang         text not null check (lang in ('th', 'lo', 'my', 'en')),
  employer     text not null check (length(btrim(employer)) between 1 and 120),
  subdistrict  text not null check (length(subdistrict) <= 40),
  job_title    text not null check (length(btrim(job_title)) between 1 and 120),
  job_type     text not null check (job_type in ('daily', 'parttime', 'fulltime')),
  wage         text not null check (length(btrim(wage)) between 1 and 40),
  wage_unit    text not null check (wage_unit in ('day', 'month', 'hour')),
  headcount    int check (headcount between 1 and 999),
  hours        text check (length(hours) <= 120),
  docs         text[] not null default '{}' check (docs <@ array['thaiId', 'mou', 'pinkCard']),
  detail       text not null check (length(btrim(detail)) between 1 and 2000),
  contact_name text check (length(contact_name) <= 80),
  phone        text not null check (phone ~ '^\+?[0-9][0-9 -]{7,14}$'),
  -- translations, filled by the team after review
  job_title_lo text,
  job_title_my text,
  detail_lo    text,
  detail_my    text
);

alter table public.listings enable row level security;

-- The browser may only add a fresh row. No select/update/delete policy = no reads or edits via the API.
revoke all on public.listings from anon, authenticated;
grant insert (consent, lang, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount, hours, docs, detail, contact_name, phone)
  on public.listings to anon;

create policy "anon can submit a listing" on public.listings
  for insert to anon
  with check (consent);
-- ponytail: no rate limit; add a Vercel function + captcha or pg rate-limit if spam shows up.
