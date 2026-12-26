-- One employer account could send unlimited listings, requests and sign photos: a flooded review queue and storage.
-- Cap: 10 of each per account per hour. The team (admin) posts on employers' behalf and is not capped.
-- After the statement, so a multi-row insert is counted whole. The lock makes parallel inserts wait for each other.
create function public.posting_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := (select auth.uid());
  n int;
begin
  if uid is null or public.is_admin() then return null; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(tg_table_name || ':' || uid::text, 0));
  if tg_table_name = 'listings' then
    select count(*) into n from public.listings where owner = uid and received_at > now() - interval '1 hour';
  else
    select count(*) into n from public.listing_requests where owner = uid and created_at > now() - interval '1 hour';
  end if;
  if n > 10 then raise exception 'rate limit' using errcode = 'P0429'; end if;
  return null;
end; $$;
revoke execute on function public.posting_rate_limit() from public, anon, authenticated;

create trigger posting_rate_limit after insert on public.listings
  for each statement execute function public.posting_rate_limit();
create trigger posting_rate_limit after insert on public.listing_requests
  for each statement execute function public.posting_rate_limit();

-- Sign photos. Employers cannot delete them, so the count cannot be reset.
-- ponytail: no lock here (Storage checks the policy before it writes), so a parallel burst can pass by a few files.
create function public.can_add_sign_photo() returns boolean
language sql stable security definer set search_path = '' as $$
  select count(*) < 10 from storage.objects
  where bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and created_at > now() - interval '1 hour'
$$;
revoke execute on function public.can_add_sign_photo() from public, anon;
grant execute on function public.can_add_sign_photo() to authenticated;
alter policy "recruiter uploads sign photos" on storage.objects
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.is_recruiter() and public.can_add_sign_photo());
