-- "Hide from my current employer": the job seeker lists up to 5 business names or phone numbers; employers that match
-- do not get the résumé in "Find people" (published_resumes). The filter runs here, so nothing reaches their browser,
-- and the list itself is never returned to any employer. Applying to a job still shows the résumé to that job's
-- employer (applying = consent, ADR-014): my_applicants() is unchanged.
-- Changing the list does not send a published résumé back for review (resumes_guard compares other fields).
alter table public.resumes
  add column hidden_employers text[] not null default '{}'
    constraint resumes_hidden_employers_check
    check (cardinality(hidden_employers) <= 5 and array_position(hidden_employers, null) is null and length(hidden_employers::text) <= 700);
grant insert (hidden_employers), update (hidden_employers) on public.resumes to authenticated;

-- "ร้าน กาแฟริมโขง" = "กาแฟริมโขง" = "บริษัท กาแฟริมโขง จำกัด": lower case, Thai digits as 0-9, only letters, vowel / tone
-- marks and digits (Latin, Thai, Lao, Burmese, CJK, Hangul), so invisible characters cannot split a name; no business-type words.
create function public.employer_key(name text) returns text
language sql immutable set search_path = '' as $$
  select regexp_replace(
    regexp_replace(translate(lower(normalize(name, NFKC)), '๐๑๒๓๔๕๖๗๘๙', '0123456789'),
                   '[^0-9a-z\u00c0-\u024f\u0e00-\u0eff\u1000-\u109f\u3040-\u30ff\u4e00-\u9fff\uac00-\ud7a3]', '', 'g'),
    normalize('^(ร้าน|บริษัท|บจก|หจก|ห้างหุ้นส่วนจำกัด)|(จำกัด|มหาชน)+$', NFKC), '', 'g')
$$;
revoke execute on function public.employer_key(text) from public, anon, authenticated;

-- Is the signed-in employer one of these? Compares with the names and phones on their team-approved listings only. The saved
-- business name and unchecked listings are left out on purpose: an employer can change those at will, and could try names
-- one by one to learn who hides from whom. (published_resumes needs an approved listing, so there is always one to compare.)
-- A phone counts wherever it is in the line. One name inside the other counts (branches, short names) from 3 letters up.
-- ponytail: text match only; an account under an unrelated name and phone is not recognised. The form says so.
create function public.is_hidden_employer(hidden text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from (select public.employer_key(x) as k from unnest(hidden) x) h
    join (
      select public.employer_key(l.employer) as k, right(regexp_replace(l.phone, '[^0-9]', '', 'g'), 8) as tel
      from public.listings l
      where l.owner = (select auth.uid()) and l.approved_at is not null
    ) me on
      (length(me.tel) = 8 and strpos(regexp_replace(h.k, '[^0-9]', '', 'g'), me.tel) > 0)
      or (h.k <> '' and h.k = me.k)
      or (length(h.k) >= 3 and strpos(me.k, h.k) > 0)
      or (length(me.k) >= 3 and strpos(h.k, me.k) > 0)
  )
$$;
revoke execute on function public.is_hidden_employer(text[]) from public, anon, authenticated;

-- Same as 20261223140000_resume_personal.sql plus the last condition.
create or replace function public.published_resumes()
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
    and not public.is_hidden_employer(r.hidden_employers)
  order by r.updated_at desc
$$;
