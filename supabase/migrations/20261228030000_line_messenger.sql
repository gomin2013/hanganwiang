-- LINE and Messenger next to the phone (resumes + listings). The app stores them normalised (src/lib/contact.ts):
-- line = '@oa-id' | 'personal.id' | phone digits | https://line.me/… or https://lin.ee/… link;
-- messenger = Facebook username or numeric id (the chat link is https://m.me/<it>).
-- Who sees them = who sees the phone: a seeker's to employers they applied to and to employers in "Find people"
-- (published + approved résumé); an employer's only to its owner and the team (listing_contacts, ADR-014).
create function public.valid_line(v text) returns boolean
language sql immutable set search_path = '' as $$
  select v ~ '^(@[a-z0-9._-]{3,20}|[a-z0-9._-]{4,20}|0[0-9]{8,9}|\+[0-9]{9,12}|https://(line\.me|lin\.ee|page\.line\.me)/\S{1,180})$'
$$;
create function public.valid_messenger(v text) returns boolean
language sql immutable set search_path = '' as $$
  select v ~ '^[A-Za-z0-9.]{5,50}$'
$$;

alter table public.resumes
  add column line      text constraint resumes_line_check check (public.valid_line(line)),
  add column messenger text constraint resumes_messenger_check check (public.valid_messenger(messenger));
-- select: the table grant already covers new columns (RLS: own row + team).
grant insert (line, messenger), update (line, messenger) on public.resumes to authenticated;

alter table public.listings
  add column line      text constraint listings_line_check check (public.valid_line(line)),
  add column messenger text constraint listings_messenger_check check (public.valid_messenger(messenger));
-- No select grant: private like phone, read through listing_contacts().
grant insert (line, messenger) on public.listings to authenticated;

drop function public.listing_contacts(bigint[]);
create function public.listing_contacts(ids bigint[])
returns table (id bigint, contact_name text, phone text, line text, messenger text)
language sql stable security definer set search_path = '' as $$
  select l.id, l.contact_name, l.phone, l.line, l.messenger
  from public.listings l
  where l.id = any (ids)
    and (l.owner = (select auth.uid()) or (select public.is_admin()))
$$;
revoke execute on function public.listing_contacts(bigint[]) from public, anon;
grant execute on function public.listing_contacts(bigint[]) to authenticated;

-- Same as 20261228020000_edit_listing.sql plus line, messenger.
create or replace function public.edit_listing(listing_id bigint, f jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  update public.listings l set
    employer       = f->>'employer',
    district       = f->>'district',
    subdistrict    = f->>'subdistrict',
    job_title      = f->>'job_title',
    job_type       = f->>'job_type',
    wage           = f->>'wage',
    wage_unit      = f->>'wage_unit',
    headcount      = (f->>'headcount')::int,
    hours          = nullif(f->>'hours', ''),
    docs           = array(select jsonb_array_elements_text(coalesce(f->'docs', '[]'))),
    detail         = f->>'detail',
    qualifications = nullif(f->>'qualifications', ''),
    benefits       = nullif(f->>'benefits', ''),
    contact_name   = nullif(f->>'contact_name', ''),
    phone          = f->>'phone',
    line           = nullif(f->>'line', ''),
    messenger      = nullif(f->>'messenger', ''),
    artwork        = nullif(f->>'artwork', ''),
    langs          = array(select jsonb_array_elements_text(coalesce(f->'langs', '[]'))),
    lat            = (f->>'lat')::double precision,
    lng            = (f->>'lng')::double precision,
    status         = case when l.status = 'live' then 'live' else 'new' end,
    edited_at      = case when l.status = 'live' then now() end
  where l.id = listing_id and l.owner = (select auth.uid()) and not l.sample
    and l.status in ('new', 'checked', 'live', 'rejected') and public.is_recruiter()
  returning l.status into s;
  if s is null then raise exception 'listing not found or not editable'; end if;
  return s;
end $$;

-- Same as 20261226090000_resume_hidden_employers.sql plus line, messenger.
drop function public.published_resumes();
create function public.published_resumes()
returns table (id uuid, updated_at timestamptz, full_name text, phone text, district text, languages text[], docs text[],
               job_types text[], wants text, experience text, skills text, about text, gender text, age int, nationality text,
               line text, messenger text)
language sql stable security definer set search_path = '' as $$
  select r.id, r.updated_at, r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types,
         r.wants, r.experience, r.skills, r.about,
         case when r.show_personal then r.gender end,
         case when r.show_personal then extract(year from age(r.birth_date))::int end,
         case when r.show_personal then r.nationality end,
         r.line, r.messenger
  from public.resumes r
  where r.published and r.review = 'approved' and public.is_recruiter()
    and exists (select 1 from public.listings l
                where l.owner = (select auth.uid()) and l.approved_at is not null and l.status in ('live', 'closed')
                  and not l.sample)
    and not public.is_hidden_employer(r.hidden_employers)
  order by r.updated_at desc
$$;
revoke execute on function public.published_resumes() from public, anon;
grant execute on function public.published_resumes() to authenticated;

-- Same as 20261223140000_resume_personal.sql plus line, messenger.
drop function public.my_applicants();
create function public.my_applicants()
returns table (application_id bigint, created_at timestamptz, status text, listing_id bigint, job_title text,
               full_name text, phone text, district text, languages text[], docs text[], job_types text[],
               wants text, experience text, skills text, about text, gender text, age int, nationality text,
               line text, messenger text)
language sql stable security definer set search_path = '' as $$
  select a.id, a.created_at, a.status, l.id, l.job_title,
         r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types, r.wants, r.experience, r.skills, r.about,
         case when r.show_personal then r.gender end,
         case when r.show_personal then extract(year from age(r.birth_date))::int end,
         case when r.show_personal then r.nationality end,
         r.line, r.messenger
  from public.applications a
  join public.listings l on l.id = a.listing_id
  join public.resumes r on r.id = a.candidate
  where l.owner = (select auth.uid()) and public.is_recruiter() and not l.sample
    and l.approved_at is not null and l.status in ('live', 'closed')
    and r.published and r.review = 'approved'
  order by a.created_at desc
$$;
revoke execute on function public.my_applicants() from public, anon;
grant execute on function public.my_applicants() to authenticated;

-- Same as 20261223070000_applications.sql, with line + messenger in "changed = the team checks it again" (like phone).
create or replace function public.resumes_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  team public.resumes;
begin
  -- SQL editor / service role (no auth.uid()): trusted, e.g. a takedown (published = false) or a fix.
  if auth.uid() is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and auth.uid() is distinct from old.id and public.is_admin() then
    -- the team from the app / MCP: keep the seeker's row; take the AI help (only when asked) and the review
    team := old;
    if old.ai_status = 'waiting' and new.ai is distinct from old.ai then
      team.ai := new.ai;
      team.ai_status := 'ready';
    end if;
    if new.review in ('approved', 'rejected') and new.review is distinct from old.review then
      team.review := new.review;
      team.review_note := nullif(btrim(new.review_note), '');
      team.reviewed_at := now();
    end if;
    team.updated_at := now();
    return team;
  end if;
  -- the seeker
  if new.ai_status not in ('none', 'waiting')
     and (tg_op = 'INSERT' or new.ai_status is distinct from old.ai_status) then
    raise exception 'ai_status is set by the team';
  end if;
  if tg_op = 'UPDATE' and new.ai is not null and new.ai is distinct from old.ai then
    raise exception 'ai is written by the team';
  end if;
  if tg_op = 'INSERT' then
    new.ai := null;
    new.review := 'none';
  else
    new.review := old.review; -- the seeker never sets review
  end if;
  new.review_note := case when tg_op = 'UPDATE' then old.review_note end;
  new.reviewed_at := case when tg_op = 'UPDATE' then old.reviewed_at end;
  -- Published and new or changed = the team checks it again.
  if new.published and (tg_op = 'INSERT' or not old.published
      or (new.full_name, new.phone, new.line, new.messenger, new.district, new.languages, new.docs, new.job_types,
          new.wants, new.experience, new.skills, new.about)
         is distinct from
         (old.full_name, old.phone, old.line, old.messenger, old.district, old.languages, old.docs, old.job_types,
          old.wants, old.experience, old.skills, old.about)) then
    new.review := 'pending';
    new.review_note := null;
  end if;
  new.updated_at := now();
  new.published_at := case when new.published then coalesce(case when tg_op = 'UPDATE' then old.published_at end, now()) end;
  return new;
end; $$;
