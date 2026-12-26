-- Public links use a random code (/jobs/b5dKgkLCVQ), not the running id: nobody can walk 1, 2, 3 or count listings
-- from a link. This is on top of RLS, which is what keeps unpublished listings private.
create function public.new_listing_code() returns text
language sql volatile security definer set search_path = '' as $$
  select string_agg(substr('123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz', get_byte(b, i) % 58 + 1, 1), '')
  from (select extensions.gen_random_bytes(10) as b) r, generate_series(0, 9) i
$$;
-- The column default runs as whoever inserts: employers and admins.
revoke execute on function public.new_listing_code() from public, anon;
grant execute on function public.new_listing_code() to authenticated, service_role;

alter table public.listings add column code text not null default public.new_listing_code() unique;
grant select (code) on public.listings to anon, authenticated; -- no insert grant: employers cannot choose a code

-- The "your listing is live" notification links to the job page.
create or replace function public.notify_listings() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p jsonb := jsonb_build_object('listing_id', new.id, 'code', new.code, 'title', public.listing_titles(new));
begin
  if new.sample or (tg_op = 'UPDATE' and new.status is not distinct from old.status) then
    return null;
  end if;
  if new.owner is not null and new.status in ('live', 'rejected') then
    insert into public.notifications (user_id, kind, payload)
    values (new.owner, case new.status when 'live' then 'listing_live' else 'listing_rejected' end, p);
  end if;
  if tg_op = 'UPDATE' and new.status = 'closed' then
    insert into public.notifications (user_id, kind, payload)
    select a.candidate, 'job_closed', p from public.applications a
    where a.listing_id = new.id and a.status <> 'rejected';
  end if;
  return null;
end $$;
