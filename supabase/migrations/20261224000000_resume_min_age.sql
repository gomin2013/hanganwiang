-- Date of birth: at least 15 years old today (the youngest legal working age), checked by the database too.
-- The table's check (20261223140000_resume_personal.sql) is a fixed date, so it lets younger seekers through
-- as the years pass; a check constraint cannot use current_date, so a trigger does it on every write of the date.
create function public.resumes_min_age() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.birth_date is not null and new.birth_date > current_date - interval '15 years' then
    raise exception 'birth_date: must be at least 15 years old' using errcode = 'check_violation';
  end if;
  return new;
end; $$;
revoke execute on function public.resumes_min_age() from public, anon, authenticated;
create trigger resumes_min_age before insert or update of birth_date on public.resumes
  for each row execute function public.resumes_min_age();
