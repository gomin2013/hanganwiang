-- A listing's picture on job cards: a key from the app's drawn library (components/job-art.tsx).
-- null = the app picks one from the job title. Employers can ask the team (contact page) for a new picture,
-- which the team adds to the library for everyone. No employer photos: no people, and the look stays even.
-- (Gender / age: not separate fields for now, decided 2026-12-23. Employers write them in the job detail.)
alter table public.listings
  add column artwork text constraint listings_artwork_key check (artwork ~ '^[a-z0-9-]{1,40}$');

grant select (artwork) on public.listings to anon, authenticated;
grant insert (artwork), update (artwork) on public.listings to authenticated;
