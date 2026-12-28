-- listings.langs / listing_requests.langs: membership alone let a client send '{{lo},{my}}' or '{lo,lo}' through the API
-- (the admin card then rendered duplicate fields). Require a flat list of distinct lo / my / en.
create function public.valid_langs(l text[]) returns boolean
  language sql immutable set search_path = ''
  as $$
    select l <@ '{lo,my,en}' and coalesce(array_ndims(l), 1) = 1
      and cardinality(l) = (select count(distinct x) from unnest(l) x)
  $$;

alter table public.listings drop constraint listings_langs_check;
alter table public.listings add constraint listings_langs_check check (public.valid_langs(langs));
alter table public.listing_requests drop constraint listing_requests_langs_check;
alter table public.listing_requests add constraint listing_requests_langs_check check (public.valid_langs(langs));
