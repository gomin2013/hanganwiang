-- Contact form spam guard. The publishable key is public, so a bot can skip the page and post to the API:
-- the cap has to live in the database. No IP is stored (PDPA), so guests share one cap.
-- ponytail: one shared guest bucket, so a flood can lock real guests out for 10 minutes. Upgrade path:
-- Cloudflare Turnstile verified in an Edge Function, then revoke the direct anon insert.
create function public.tickets_rate_limit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  cap int := case when new.user_id is null then 20 else 5 end;
begin
  -- One bucket at a time, so parallel inserts cannot all pass the count. The count below is a new statement,
  -- so it sees rows committed by whoever held the lock before.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('tickets:' || coalesce(new.user_id::text, 'guest'), 0));
  if (select count(*) from public.tickets
      where user_id is not distinct from new.user_id and created_at > now() - interval '10 minutes')
     >= cap then
    raise exception 'rate limit' using errcode = 'P0429';
  end if;
  return new;
end; $$;

-- Rows of one multi-row INSERT do not see each other in the count above: allow one row per statement.
create function public.tickets_one_row() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) from new_rows) > 1 then
    raise exception 'one ticket at a time' using errcode = 'P0429';
  end if;
  return null;
end; $$;
revoke execute on function public.tickets_rate_limit(), public.tickets_one_row() from public, anon, authenticated;

create trigger tickets_rate_limit before insert on public.tickets
  for each row execute function public.tickets_rate_limit();
create trigger tickets_one_row after insert on public.tickets
  referencing new table as new_rows for each statement execute function public.tickets_one_row();
