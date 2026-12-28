-- Employers edit their own listings (ADR-018). A live listing stays live: the Thai text changes at once, other languages
-- keep the old translation until the team redoes it, and edited_at puts it in the team's "edited" queue (/admin).
-- The team then clears edited_at (checked) or takes it down with a note (status 'rejected' = "ต้องแก้ไข" + review_note).
-- Editing a listing that is new / checked / rejected sends it (back) to review ('new').
alter table public.listings
  add column edited_at   timestamptz,
  add column review_note text constraint listings_review_note_len check (length(review_note) <= 500),
  -- Name + phone as the team last approved them. Hidden-employer matching (ADR-017) uses these, so an edit cannot
  -- rename a listing to probe who hides which shop, or to slip out of being hidden, before the team re-checks it.
  -- No grants: read only by security definer functions.
  add column approved_employer text,
  add column approved_phone    text;
update public.listings set approved_employer = employer, approved_phone = phone where approved_at is not null;
-- Owners and the team see their rows (RLS); on someone else's live row it only says when it changed.
grant select (edited_at, review_note) on public.listings to authenticated;
-- Team only: the admin update policy; employers have no update policy and go through edit_listing().
grant update (edited_at, review_note) on public.listings to authenticated;

-- f = the form's Thai fields (as in formToListing). The table's checks validate every value.
-- ponytail: no rate limit on edits (owner only, one row each); add one if edits are used to churn live text.
create function public.edit_listing(listing_id bigint, f jsonb) returns text
language plpgsql security definer set search_path = '' as $$
declare s text;
begin
  update public.listings l set
    employer       = f->>'employer',
    district       = f->>'district',
    subdistrict    = f->>'subdistrict',
    job_title      = f->>'job_title',
    job_type       = f->>'job_type',
    wage           = f->>'wage',
    wage_unit      = f->>'wage_unit',
    headcount      = (f->>'headcount')::int,
    hours          = nullif(f->>'hours', ''),
    docs           = array(select jsonb_array_elements_text(coalesce(f->'docs', '[]'))),
    detail         = f->>'detail',
    qualifications = nullif(f->>'qualifications', ''),
    benefits       = nullif(f->>'benefits', ''),
    contact_name   = nullif(f->>'contact_name', ''),
    phone          = f->>'phone',
    artwork        = nullif(f->>'artwork', ''),
    langs          = array(select jsonb_array_elements_text(coalesce(f->'langs', '[]'))),
    lat            = (f->>'lat')::double precision,
    lng            = (f->>'lng')::double precision,
    status         = case when l.status = 'live' then 'live' else 'new' end,
    edited_at      = case when l.status = 'live' then now() end
  where l.id = listing_id and l.owner = (select auth.uid()) and not l.sample
    and l.status in ('new', 'checked', 'live', 'rejected') and public.is_recruiter()
  returning l.status into s;
  if s is null then raise exception 'listing not found or not editable'; end if;
  return s;
end $$;
revoke execute on function public.edit_listing(bigint, jsonb) from public, anon;
grant execute on function public.edit_listing(bigint, jsonb) to authenticated;

create or replace function public.listings_approved_at() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    new.approved_at := old.approved_at;
  else
    new.approved_at := null;
  end if;
  -- Taken down by the team = no longer counts as approved.
  if new.status = 'rejected' then
    new.approved_at := null;
  end if;
  if new.status = 'live' and new.approved_at is null then
    new.approved_at := now();
  end if;
  -- Going live, or the team clearing the edited flag = the team has seen the latest text.
  if new.status = 'live' and (tg_op = 'INSERT' or old.status is distinct from 'live'
                              or (old.edited_at is not null and new.edited_at is null)) then
    new.edited_at := null;
    new.review_note := null;
    new.approved_employer := new.employer;
    new.approved_phone := new.phone;
  end if;
  return new;
end; $$;

-- The "needs changes" notification carries the team's note.
create or replace function public.notify_listings() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p jsonb := jsonb_build_object('listing_id', new.id, 'code', new.code, 'title', public.listing_titles(new));
begin
  if new.sample or (tg_op = 'UPDATE' and new.status is not distinct from old.status) then
    return null;
  end if;
  if new.owner is not null and new.status in ('live', 'rejected') then
    insert into public.notifications (user_id, kind, payload)
    values (new.owner, case new.status when 'live' then 'listing_live' else 'listing_rejected' end,
            case when new.status = 'rejected' then p || jsonb_build_object('note', new.review_note) else p end);
  end if;
  if tg_op = 'UPDATE' and new.status = 'closed' then
    insert into public.notifications (user_id, kind, payload)
    select a.candidate, 'job_closed', p from public.applications a
    where a.listing_id = new.id and a.status <> 'rejected';
  end if;
  return null;
end $$;

-- Same as 20261226090000_resume_hidden_employers.sql, but on the approved name + phone (see approved_employer).
create or replace function public.is_hidden_employer(hidden text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from (select public.employer_key(x) as k from unnest(hidden) x) h
    join (
      select public.employer_key(l.approved_employer) as k, right(regexp_replace(l.approved_phone, '[^0-9]', '', 'g'), 8) as tel
      from public.listings l
      where l.owner = (select auth.uid()) and l.approved_at is not null
    ) me on
      (length(me.tel) = 8 and strpos(regexp_replace(h.k, '[^0-9]', '', 'g'), me.tel) > 0)
      or (h.k <> '' and h.k = me.k)
      or (length(h.k) >= 3 and strpos(me.k, h.k) > 0)
      or (length(me.k) >= 3 and strpos(h.k, me.k) > 0)
  )
$$;
