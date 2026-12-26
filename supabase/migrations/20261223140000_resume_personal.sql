-- Gender, date of birth and nationality on the résumé: all optional, filled in by the job seeker. Employers see them only
-- when the seeker ticks "show employers" (show_personal), and then only gender, age in years and nationality: never the exact
-- date of birth (PDPA: show the least that answers "can this person do the job").
-- Not part of the team's check: changing them does not send a published résumé back for review
-- (resumes_guard compares the written résumé fields only).
alter table public.resumes
  add column gender        text check (gender in ('male', 'female', 'other')),
  -- 15 = the youngest legal working age; the app limits the picker to the same range.
  add column birth_date    date check (birth_date between date '1925-01-01' and date '2012-12-31'),
  add column nationality   text check (nationality in ('thai', 'lao', 'myanmar', 'other')),
  add column show_personal boolean not null default false;

grant insert (gender, birth_date, nationality, show_personal), update (gender, birth_date, nationality, show_personal)
  on public.resumes to authenticated;

-- Same queries and gates as before (20261223070000_applications.sql), plus gender, age and nationality when shared.
-- The return type changes, so drop and create.
drop function public.published_resumes();
create function public.published_resumes()
returns table (id uuid, updated_at timestamptz, full_name text, phone text, district text, languages text[], docs text[],
               job_types text[], wants text, experience text, skills text, about text, gender text, age int, nationality text)
language sql stable security definer set search_path = '' as $$
  select r.id, r.updated_at, r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types,
         r.wants, r.experience, r.skills, r.about,
         case when r.show_personal then r.gender end,
         case when r.show_personal then extract(year from age(r.birth_date))::int end,
         case when r.show_personal then r.nationality end
  from public.resumes r
  where r.published and r.review = 'approved' and public.is_recruiter()
    and exists (select 1 from public.listings l
                where l.owner = (select auth.uid()) and l.approved_at is not null and l.status in ('live', 'closed')
                  and not l.sample)
  order by r.updated_at desc
$$;
revoke execute on function public.published_resumes() from public, anon;
grant execute on function public.published_resumes() to authenticated;

drop function public.my_applicants();
create function public.my_applicants()
returns table (application_id bigint, created_at timestamptz, status text, listing_id bigint, job_title text,
               full_name text, phone text, district text, languages text[], docs text[], job_types text[],
               wants text, experience text, skills text, about text, gender text, age int, nationality text)
language sql stable security definer set search_path = '' as $$
  select a.id, a.created_at, a.status, l.id, l.job_title,
         r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types, r.wants, r.experience, r.skills, r.about,
         case when r.show_personal then r.gender end,
         case when r.show_personal then extract(year from age(r.birth_date))::int end,
         case when r.show_personal then r.nationality end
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
