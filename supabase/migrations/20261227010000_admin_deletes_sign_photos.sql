-- PDPA: a job notice photo / PDF is only needed until the team has handled the request. /admin and the admin MCP
-- delete it when they close the request, so the admin needs delete on the bucket. Employers still cannot delete:
-- the hourly upload cap counts the files (20261226060000_sign_photo_paths.sql).
create policy "admin deletes sign photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-photos' and (select public.is_admin()));
