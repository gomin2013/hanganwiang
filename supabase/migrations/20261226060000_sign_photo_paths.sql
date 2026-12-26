-- Replaces can_add_sign_photo() (20261226050000). Counting files did not hold: a signed upload URL is checked when it is
-- made, not when it is used, so URLs made in advance (or parallel uploads) passed the cap.
-- Now the names are the cap: <uid>/<UTC hour>-<0..9>, plus .pdf for a PDF. An account has 10 photo and 10 PDF names per
-- hour, whatever the order, and an existing file cannot be overwritten (no update policy).
create function public.new_sign_photo_path(pdf boolean) returns text
language plpgsql stable security invoker set search_path = '' as $$
declare
  p text;
begin
  select n.path into p
  from (select i, (select auth.uid())::text || '/' || to_char(now() at time zone 'utc', 'YYYYMMDDHH24') || '-' || i || case when pdf then '.pdf' else '' end as path
        from generate_series(0, 9) i) n
  where not exists (select 1 from storage.objects o where o.bucket_id = 'listing-photos' and o.name = n.path)
  order by n.i limit 1;
  if p is null then raise exception 'rate limit' using errcode = 'P0429'; end if;
  return p;
end; $$;
revoke execute on function public.new_sign_photo_path(boolean) from public, anon;
grant execute on function public.new_sign_photo_path(boolean) to authenticated;

-- The previous hour is accepted too, for an upload that starts just before the hour ends.
alter policy "recruiter uploads sign photos" on storage.objects
  with check (bucket_id = 'listing-photos' and public.is_recruiter()
    and split_part(name, '/', 1) = (select auth.uid())::text
    and split_part(name, '/', 2) ~ '^[0-9]{10}-[0-9](\.pdf)?$' and split_part(name, '/', 3) = '' and name !~ '/$'
    and left(split_part(name, '/', 2), 10) in (to_char(now() at time zone 'utc', 'YYYYMMDDHH24'), to_char((now() - interval '1 hour') at time zone 'utc', 'YYYYMMDDHH24')));
drop function public.can_add_sign_photo();
