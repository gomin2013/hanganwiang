-- photo_path comes from the employer's browser, and the team's tools delete that file when the request closes
-- (20261227010000_admin_deletes_sign_photos.sql). So a request may only name a file in the employer's own folder,
-- in the shape new_sign_photo_path() gives.
alter policy "recruiter sends a request" on public.listing_requests
  with check (
    owner = (select auth.uid()) and public.is_recruiter()
    and (photo_path is null or photo_path ~ ('^' || (select auth.uid())::text || '/[0-9]{10}-[0-9](\.pdf)?$'))
  );
