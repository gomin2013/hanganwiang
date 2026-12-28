-- Which languages a listing is translated into, picked by the employer (Thai is always the original).
-- Thai-only job = '{}', Lao + Burmese workers = '{lo,my}', Burmese who speak English = '{my,en}'.
-- The team translates only these; seekers in another language see the Thai text (the app's fallback).
-- Default = all three, as before this column existed.

alter table public.listings
  add column langs text[] not null default '{lo,my,en}' check (langs <@ '{lo,my,en}');
grant select (langs) on public.listings to anon, authenticated;
grant insert (langs), update (langs) on public.listings to authenticated;

alter table public.listing_requests
  add column langs text[] not null default '{lo,my,en}' check (langs <@ '{lo,my,en}');
grant insert (langs) on public.listing_requests to authenticated;
