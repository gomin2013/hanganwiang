-- Job seeker résumés (one per account). The seeker writes in any language; "help me" (ai_status = waiting) asks
-- the team, who write an improved Thai version (ai) with Claude through the admin MCP (ADR-012 style, no API cost).
-- The seeker decides whether to use it. Only a published résumé is visible, and only to signed-in employers (published_resumes()), who
-- also see the phone (call directly, like job posts). Unpublishing or deleting takes it off at once (PDPA).
-- No photo, birth date or nationality: not needed to call someone about a job.

-- Team approval marker for listings. Set only by this trigger when a listing goes live (only the team can set
-- status 'live'); no grant lets the browser write it. A recruiter closing their own unreviewed listing
-- (close_listing) therefore never counts as approved.
alter table public.listings add column approved_at timestamptz;
update public.listings set approved_at = received_at where status = 'live';
create function public.listings_approved_at() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.approved_at := old.approved_at;
  else
    new.approved_at := null;
  end if;
  -- Taken down by the team = no longer counts as approved.
  if new.status = 'rejected' then
    new.approved_at := null;
  end if;
  if new.status = 'live' and new.approved_at is null then
    new.approved_at := now();
  end if;
  return new;
end; $$;
revoke execute on function public.listings_approved_at() from public, anon, authenticated;
create trigger listings_approved_at before insert or update on public.listings
  for each row execute function public.listings_approved_at();

create table public.resumes (
  id           uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  full_name    text not null check (length(btrim(full_name)) between 1 and 80),
  phone        text not null check (phone ~ '^\+?[0-9][0-9 -]{7,14}$'),
  district     text not null default 'chiang-saen'
                 check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai')),
  languages    text[] not null default '{}' check (languages <@ array['th', 'lo', 'my', 'en']),
  docs         text[] not null default '{}' check (docs <@ array['thaiId', 'mou', 'pinkCard']),
  job_types    text[] not null default '{}' check (job_types <@ array['daily', 'parttime', 'fulltime']),
  wants        text not null default '' check (length(wants) <= 200),
  experience   text not null default '' check (length(experience) <= 2000),
  skills       text not null default '' check (length(skills) <= 1000),
  about        text not null default '' check (length(about) <= 1000),
  -- AI help: none -> waiting (seeker asks) -> ready (team saved ai). ai = {wants, experience, skills, about} in Thai.
  ai_status    text not null default 'none' check (ai_status in ('none', 'waiting', 'ready')),
  ai           jsonb check (ai is null or (jsonb_typeof(ai) = 'object' and length(ai::text) <= 6000)),
  -- Publishing = consent to show the résumé (with phone) to signed-in employers. Can be withdrawn any time.
  published    boolean not null default false,
  published_at timestamptz
);
create index on public.resumes (published, district);

alter table public.resumes enable row level security;
revoke all on public.resumes from anon, authenticated;
grant select, delete on public.resumes to authenticated;
grant insert (full_name, phone, district, languages, docs, job_types, wants, experience, skills, about, ai_status, published)
  on public.resumes to authenticated;
grant update (full_name, phone, district, languages, docs, job_types, wants, experience, skills, about, ai_status, ai, published)
  on public.resumes to authenticated;

create policy "seeker owns resume" on public.resumes
  for all to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()) and exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'candidate'));
-- Employers get no row access: only the columns below, of published résumés (not the ai draft or status).
create function public.published_resumes()
returns table (id uuid, updated_at timestamptz, full_name text, phone text, district text, languages text[], docs text[],
               job_types text[], wants text, experience text, skills text, about text)
language sql stable security definer set search_path = '' as $$
  select r.id, r.updated_at, r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types,
         r.wants, r.experience, r.skills, r.about
  from public.resumes r
  where r.published and public.is_recruiter()
    -- Anyone can sign up as an employer, so only employers with a listing the team has published at least once
    -- (approved_at, above) see résumés: a fresh account made to collect phone numbers gets nothing.
    -- ponytail: no per-employer view limit or log; add one if a verified employer misuses it.
    and exists (select 1 from public.listings l
                where l.owner = (select auth.uid()) and l.approved_at is not null and l.status in ('live', 'closed')
                  and not l.sample)
  order by r.updated_at desc
$$;
revoke execute on function public.published_resumes() from public, anon;
grant execute on function public.published_resumes() to authenticated;
create policy "admin reads resumes" on public.resumes
  for select to authenticated using (public.is_admin());
create policy "admin writes ai help" on public.resumes
  for update to authenticated using (public.is_admin() and ai_status = 'waiting') with check (public.is_admin());

-- Who may change what, which column grants cannot split by role:
-- admin: only ai (and ai_status -> ready). seeker: everything else; ai_status only none / waiting; may clear ai.
create function public.resumes_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  team public.resumes;
begin
  -- SQL editor / service role (no auth.uid()): trusted, e.g. a takedown (published = false) or a fix.
  if auth.uid() is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and auth.uid() is distinct from old.id and public.is_admin() then
    -- the team from the app / MCP: keep the seeker's row, take only the AI help
    team := old;
    team.ai := new.ai;
    team.ai_status := 'ready';
    team.updated_at := now();
    return team;
  end if;
  if new.ai_status not in ('none', 'waiting')
     and (tg_op = 'INSERT' or new.ai_status is distinct from old.ai_status) then
    raise exception 'ai_status is set by the team';
  end if;
  if tg_op = 'UPDATE' and new.ai is not null and new.ai is distinct from old.ai then
    raise exception 'ai is written by the team';
  end if;
  if tg_op = 'INSERT' then
    new.ai := null;
  end if;
  new.updated_at := now();
  new.published_at := case when new.published then coalesce(case when tg_op = 'UPDATE' then old.published_at end, now()) end;
  return new;
end; $$;
revoke execute on function public.resumes_guard() from public, anon, authenticated;

create trigger resumes_guard before insert or update on public.resumes
  for each row execute function public.resumes_guard();
