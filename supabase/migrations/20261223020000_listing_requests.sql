-- "AI" posting help (ADR-012): a recruiter pastes old post text or sends a photo of a sign. Nothing runs
-- automatically: the request waits for the team, who extract the fields (with Claude), create the listing
-- for that recruiter, then translate and publish it as usual.

create table public.listing_requests (
  id         bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  owner      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind       text not null check (kind in ('paste', 'photo')),
  text       text check (length(text) <= 4000),
  photo_path text check (length(photo_path) <= 300),
  consent    boolean not null check (consent),
  status     text not null default 'waiting' check (status in ('waiting', 'done', 'rejected')),
  listing_id bigint references public.listings (id) on delete set null,
  note       text check (length(note) <= 500),
  check ((kind = 'paste' and length(btrim(text)) > 0) or (kind = 'photo' and photo_path is not null))
);
create index on public.listing_requests (owner);
create index on public.listing_requests (status);

alter table public.listing_requests enable row level security;
revoke all on public.listing_requests from anon, authenticated;
grant select on public.listing_requests to authenticated;
grant insert (kind, text, photo_path, consent) on public.listing_requests to authenticated;
grant update (status, listing_id, note) on public.listing_requests to authenticated;

create policy "recruiter sends a request" on public.listing_requests
  for insert to authenticated with check (owner = (select auth.uid()) and public.is_recruiter());
create policy "recruiter reads own requests" on public.listing_requests
  for select to authenticated using (owner = (select auth.uid()));
create policy "admin reads requests" on public.listing_requests
  for select to authenticated using (public.is_admin());
create policy "admin handles requests" on public.listing_requests
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- The team creates the listing on the recruiter's behalf: admin may set owner and status on insert.
-- Recruiters get the same column grant, so their policy now pins status to 'new'.
grant insert (owner, status) on public.listings to authenticated;
drop policy "recruiter posts" on public.listings;
create policy "recruiter posts" on public.listings
  for insert to authenticated
  with check (consent and owner = (select auth.uid()) and status = 'new' and public.is_recruiter());
create policy "admin creates listings" on public.listings
  for insert to authenticated with check (public.is_admin());

-- Sign photos: private bucket, one folder per recruiter (<uid>/<file>). Only the owner and admin can read.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic']);

create policy "recruiter uploads sign photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text and public.is_recruiter());
create policy "owner or admin reads sign photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'listing-photos' and ((storage.foldername(name))[1] = (select auth.uid())::text or public.is_admin()));
