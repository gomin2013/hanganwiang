-- Employer phone + contact name are no longer public: job seekers apply with a résumé and the employer calls back
-- (about page promise). Only the listing's owner and admins read them, through listing_contacts().
revoke select (phone, contact_name) on public.listings from anon, authenticated;

create function public.listing_contacts(ids bigint[])
returns table (id bigint, contact_name text, phone text)
  language sql stable security definer set search_path = ''
  as $$
    select l.id, l.contact_name, l.phone
    from public.listings l
    where l.id = any (ids)
      and (l.owner = (select auth.uid()) or (select public.is_admin()))
  $$;
revoke execute on function public.listing_contacts(bigint[]) from public, anon;
grant execute on function public.listing_contacts(bigint[]) to authenticated;
