-- A suspended account (admin_set_banned) loses access at once, not only when its access token expires:
-- restrictive policies on every table a signed-in user reads or writes, and is_recruiter() (which also gates
-- published_resumes() and my_applicants()). Guests (anon) are not affected.

create function public.is_active() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select not exists (select 1 from auth.users where id = (select auth.uid()) and banned_until > now()) $$;
revoke execute on function public.is_active() from public, anon;
grant execute on function public.is_active() to authenticated;

create or replace function public.is_recruiter() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'recruiter') and public.is_active() $$;

create policy "suspended accounts: no access" on public.listings as restrictive
  for all to authenticated using ((select public.is_active())) with check ((select public.is_active()));
create policy "suspended accounts: no access" on public.listing_requests as restrictive
  for all to authenticated using ((select public.is_active())) with check ((select public.is_active()));
create policy "suspended accounts: no access" on public.resumes as restrictive
  for all to authenticated using ((select public.is_active())) with check ((select public.is_active()));
create policy "suspended accounts: no access" on public.applications as restrictive
  for all to authenticated using ((select public.is_active())) with check ((select public.is_active()));
create policy "suspended accounts: no access" on public.tickets as restrictive
  for all to authenticated using ((select public.is_active())) with check ((select public.is_active()));

-- Same gate on the other paths: admins (a team account can be banned in the Supabase dashboard) and
-- close_listing(), which is security definer and so skips the restrictive policies above.
create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = ''
  as $$ select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin') and public.is_active() $$;

create or replace function public.close_listing(listing_id bigint) returns void
  language sql security definer set search_path = ''
  as $$
    update public.listings set status = 'closed'
    where id = listing_id and owner = (select auth.uid()) and status in ('new', 'checked', 'live') and public.is_active()
  $$;
