-- Recruiters no longer update listings directly (the column grant let them write translation columns too).
-- Closing goes through one function that can only set status = 'closed' on the caller's own open listing.
drop policy "recruiter closes own listing" on public.listings;

create function public.close_listing(listing_id bigint) returns void
  language sql security definer set search_path = ''
  as $$
    update public.listings set status = 'closed'
    where id = listing_id and owner = (select auth.uid()) and status in ('new', 'checked', 'live')
  $$;
revoke execute on function public.close_listing(bigint) from public, anon;
grant execute on function public.close_listing(bigint) to authenticated;

-- Translations come from the team, still cap them like the Thai columns.
alter table public.listings
  add constraint listings_job_title_lo_len check (length(job_title_lo) <= 120),
  add constraint listings_job_title_my_len check (length(job_title_my) <= 120),
  add constraint listings_detail_lo_len check (length(detail_lo) <= 2000),
  add constraint listings_detail_my_len check (length(detail_my) <= 2000);
