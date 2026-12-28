-- Employer "My account": the business's name, district, sub-district and map pin, saved once and used to
-- pre-fill each new listing. The employer can still change them per listing (e.g. another branch).
-- One row per employer account. Private to its owner; the public sees only what goes into a listing.

create table public.businesses (
  id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  district text check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong')),
  subdistrict text check (char_length(subdistrict) <= 40),
  -- Pin inside จ.เชียงราย (with a margin), or none.
  lat double precision check (lat between 19 and 20.7),
  lng double precision check (lng between 99.2 and 100.8),
  updated_at timestamptz not null default now(),
  check ((lat is null) = (lng is null))
);

alter table public.businesses enable row level security;
grant select, insert, update on public.businesses to authenticated;

create policy "employer reads own business" on public.businesses
  for select to authenticated using (id = (select auth.uid()));
create policy "employer saves own business" on public.businesses
  for insert to authenticated with check (id = (select auth.uid()) and public.is_recruiter());
create policy "employer edits own business" on public.businesses
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()) and public.is_recruiter());
create policy "admin reads businesses" on public.businesses
  for select to authenticated using (public.is_admin());
create policy "suspended accounts: no access" on public.businesses
  as restrictive for all to authenticated using (public.is_active()) with check (public.is_active());

-- Exact pin on a listing (null = sub-district centre, as before). Public, like the sub-district:
-- the form says the pin is shown on the map.
alter table public.listings
  add column lat double precision check (lat between 19 and 20.7),
  add column lng double precision check (lng between 99.2 and 100.8),
  add constraint listings_pin_pair check ((lat is null) = (lng is null));
grant select (lat, lng) on public.listings to anon, authenticated;
grant insert (lat, lng), update (lat, lng) on public.listings to authenticated;
