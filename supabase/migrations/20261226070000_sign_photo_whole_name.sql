-- 20261226060000 checked the name piece by piece, so <uid>/<hour>-1//anything passed (its third piece is empty) and the
-- cap did not hold. One pattern for the whole name.
alter policy "recruiter uploads sign photos" on storage.objects
  with check (bucket_id = 'listing-photos' and public.is_recruiter()
    and name ~ ('^' || (select auth.uid())::text || '/[0-9]{10}-[0-9](\.pdf)?$')
    and left(split_part(name, '/', 2), 10) in (to_char(now() at time zone 'utc', 'YYYYMMDDHH24'), to_char((now() - interval '1 hour') at time zone 'utc', 'YYYYMMDDHH24')));
