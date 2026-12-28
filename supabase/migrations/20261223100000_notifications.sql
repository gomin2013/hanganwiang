-- In-app notifications, phase N1 (.claude/specs/notifications-plan.md).
-- Rows are written only by the triggers below (security definer); nobody inserts through the API.
-- A row holds a kind + payload, not text: the app words it in the reader's language (4 languages).
-- payload.title = the listing's titles {th, lo, my, en}, so a seeker still sees the job name after it closes
-- (closed listings are not readable by seekers). No other person's name or phone goes in a payload.
-- ponytail: no 90-day cleanup yet (pg_cron is not installed); add a cron delete when the table grows.

create table public.notifications (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references auth.users (id) on delete cascade,
  kind       text not null check (kind in (
               'new_applicant', 'application_status', 'resume_review', 'resume_ai_ready', 'job_closed',
               'listing_live', 'listing_rejected', 'request_done', 'request_rejected')),
  payload    jsonb not null default '{}',
  created_at timestamptz not null default now(),
  read_at    timestamptz,
  -- Same event twice = one row (apply / withdraw / apply again, or flipping an applicant's status back and forth
  -- must not flood the other person). Opaque key, not shown in the app.
  dedupe     text
);
create index on public.notifications (user_id, created_at desc);
create unique index on public.notifications (user_id, dedupe) where dedupe is not null;

alter table public.notifications enable row level security;
revoke all on public.notifications from anon, authenticated;
grant select (id, user_id, kind, payload, created_at, read_at) on public.notifications to authenticated;
grant update (read_at) on public.notifications to authenticated;

create policy "owner reads own notifications" on public.notifications
  for select to authenticated using (user_id = (select auth.uid()));
create policy "owner marks own notifications read" on public.notifications
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Live updates in the app (Realtime respects the select policy above).
alter publication supabase_realtime add table public.notifications;

create function public.listing_titles(l public.listings) returns jsonb
language sql immutable set search_path = '' as $$
  select jsonb_build_object('th', l.job_title, 'lo', l.job_title_lo, 'my', l.job_title_my, 'en', l.job_title_en)
$$;
revoke execute on function public.listing_titles(public.listings) from public, anon, authenticated;

-- Employer: new applicant. Seeker: the employer saw / shortlisted / turned down the application.
create function public.notify_applications() returns trigger
language plpgsql security definer set search_path = '' as $$
declare l public.listings;
begin
  select * into l from public.listings where id = new.listing_id;
  if tg_op = 'INSERT' then
    if l.owner is not null then
      insert into public.notifications (user_id, kind, payload, dedupe)
      values (l.owner, 'new_applicant', jsonb_build_object('listing_id', l.id, 'application_id', new.id, 'title', public.listing_titles(l)),
              'applicant:' || l.id || ':' || md5(new.candidate::text))
      on conflict (user_id, dedupe) where dedupe is not null do nothing;
    end if;
  -- Only while the employer may see the applicant at all (same gate as my_applicants()): not after a takedown.
  elsif new.status is distinct from old.status and new.status in ('seen', 'shortlist', 'rejected')
        and l.approved_at is not null and l.status in ('live', 'closed') and not l.sample then
    insert into public.notifications (user_id, kind, payload, dedupe)
    values (new.candidate, 'application_status', jsonb_build_object('listing_id', l.id, 'status', new.status, 'title', public.listing_titles(l)),
            'status:' || l.id || ':' || new.status)
    on conflict (user_id, dedupe) where dedupe is not null do nothing;
  end if;
  return null;
end $$;
revoke execute on function public.notify_applications() from public, anon, authenticated;
create trigger notify_applications after insert or update of status on public.applications
  for each row execute function public.notify_applications();

-- Seeker: the team's check of the résumé, and the team's rewrite being ready.
create function public.notify_resumes() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.review is distinct from old.review and new.review in ('approved', 'rejected') then
    insert into public.notifications (user_id, kind, payload)
    values (new.id, 'resume_review', jsonb_build_object('review', new.review, 'note', new.review_note));
  end if;
  if new.ai_status = 'ready' and old.ai_status is distinct from 'ready' then
    insert into public.notifications (user_id, kind) values (new.id, 'resume_ai_ready');
  end if;
  return null;
end $$;
revoke execute on function public.notify_resumes() from public, anon, authenticated;
create trigger notify_resumes after update of review, ai_status on public.resumes
  for each row execute function public.notify_resumes();

-- Employers change an applicant's status only on listings that are still up (live / closed after approval),
-- matching my_applicants(): a taken-down listing's applicants can't be marked any more. approved_at is not
-- readable by users, so the check runs in a security definer helper (it answers for the caller's own listings only).
create function public.owns_open_listing(lid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.listings l where l.id = lid and l.owner = (select auth.uid())
                 and l.approved_at is not null and l.status in ('live', 'closed') and not l.sample)
$$;
revoke execute on function public.owns_open_listing(bigint) from public, anon;
grant execute on function public.owns_open_listing(bigint) to authenticated;

drop policy "employer marks applications" on public.applications;
create policy "employer marks applications" on public.applications
  for update to authenticated
  using (public.owns_open_listing(listing_id))
  with check (public.owns_open_listing(listing_id));

-- Employer: listing went live / was turned down. Seekers who applied: the job closed. Samples never notify.
create function public.notify_listings() returns trigger
language plpgsql security definer set search_path = '' as $$
declare p jsonb := jsonb_build_object('listing_id', new.id, 'title', public.listing_titles(new));
begin
  if new.sample or (tg_op = 'UPDATE' and new.status is not distinct from old.status) then
    return null;
  end if;
  if new.owner is not null and new.status in ('live', 'rejected') then
    insert into public.notifications (user_id, kind, payload)
    values (new.owner, case new.status when 'live' then 'listing_live' else 'listing_rejected' end, p);
  end if;
  if tg_op = 'UPDATE' and new.status = 'closed' then
    insert into public.notifications (user_id, kind, payload)
    select a.candidate, 'job_closed', p from public.applications a
    where a.listing_id = new.id and a.status <> 'rejected';
  end if;
  return null;
end $$;
revoke execute on function public.notify_listings() from public, anon, authenticated;
create trigger notify_listings after insert or update of status on public.listings
  for each row execute function public.notify_listings();

-- Employer: the team finished (or turned down) a paste / photo posting request.
create function public.notify_listing_requests() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.status is distinct from old.status and new.status in ('done', 'rejected') then
    insert into public.notifications (user_id, kind, payload)
    values (new.owner, case new.status when 'done' then 'request_done' else 'request_rejected' end,
            jsonb_build_object('request_id', new.id, 'listing_id', new.listing_id, 'note', new.note));
  end if;
  return null;
end $$;
revoke execute on function public.notify_listing_requests() from public, anon, authenticated;
create trigger notify_listing_requests after update of status on public.listing_requests
  for each row execute function public.notify_listing_requests();
