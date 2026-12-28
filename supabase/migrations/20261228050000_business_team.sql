-- One business, up to 5 employer accounts (ADR-019). The founder (businesses.id = their account) is always an admin
-- and can't be removed or demoted, so every team keeps an admin. Admins edit the business and the team; members
-- post, edit and close the team's listings and see its applicants. Listings keep their own owner (who posted):
-- "mine" becomes "owned by someone on my team" through on_team().
-- Joining is clean only: an account that already has a business or listings is refused (the app explains what to do).

create table public.business_members (
  user_id     uuid primary key references auth.users (id) on delete cascade, -- one business per account
  business_id uuid not null references public.businesses (id) on delete cascade,
  role        text not null check (role in ('admin', 'member')),
  joined_at   timestamptz not null default now()
);
create index on public.business_members (business_id);
alter table public.business_members enable row level security;

-- Existing businesses: their founder is the first admin.
insert into public.business_members (user_id, business_id, role) select id, id, 'admin' from public.businesses;

create function public.business_founder() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.business_members (user_id, business_id, role) values (new.id, new.id, 'admin') on conflict do nothing;
  return null;
end $$;
revoke execute on function public.business_founder() from public, anon, authenticated;
create trigger business_founder after insert on public.businesses for each row execute function public.business_founder();

create function public.my_business() returns uuid
language sql stable security definer set search_path = '' as $$
  select business_id from public.business_members where user_id = (select auth.uid())
$$;

-- u is the caller, or on the caller's team.
create function public.on_team(u uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select u = (select auth.uid()) or exists (
    select 1 from public.business_members a join public.business_members b on b.business_id = a.business_id
    where a.user_id = (select auth.uid()) and b.user_id = u)
$$;

create function public.is_business_admin(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.business_members
                 where user_id = (select auth.uid()) and business_id = b and role = 'admin') and public.is_recruiter()
$$;
revoke execute on function public.my_business(), public.on_team(uuid), public.is_business_admin(uuid) from public, anon;
grant execute on function public.my_business(), public.on_team(uuid), public.is_business_admin(uuid) to authenticated;

grant select on public.business_members to authenticated;
create policy "team reads its members" on public.business_members
  for select to authenticated using (business_id = (select public.my_business()));
create policy "suspended accounts: no access" on public.business_members
  as restrictive for all to authenticated using (public.is_active()) with check (public.is_active());

-- Businesses: the whole team reads it, admins edit it. A new row only from an account on no other team.
drop policy "employer reads own business" on public.businesses;
drop policy "employer saves own business" on public.businesses;
drop policy "employer edits own business" on public.businesses;
create policy "team reads its business" on public.businesses
  for select to authenticated using (id = (select auth.uid()) or id = (select public.my_business()));
create policy "employer saves own business" on public.businesses
  for insert to authenticated with check (id = (select auth.uid()) and public.is_recruiter()
    and coalesce((select public.my_business()), id) = id);
create policy "team admin edits business" on public.businesses
  for update to authenticated using (public.is_business_admin(id)) with check (public.is_business_admin(id));

-- Invites: a link with a code, used once, for 7 days. Admins see and cancel their team's open invites.
create table public.business_invites (
  code        text primary key default replace(gen_random_uuid()::text, '-', ''),
  business_id uuid not null references public.businesses (id) on delete cascade,
  role        text not null check (role in ('admin', 'member')),
  created_by  uuid references auth.users (id) on delete set null default auth.uid(),
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days'
);
create index on public.business_invites (business_id);
alter table public.business_invites enable row level security;
grant select, delete on public.business_invites to authenticated;
create policy "team admin reads invites" on public.business_invites
  for select to authenticated using (public.is_business_admin(business_id));
create policy "team admin cancels invites" on public.business_invites
  for delete to authenticated using (public.is_business_admin(business_id));

-- Members + open invites stay within 5.
create function public.create_invite(invite_role text) returns text
language plpgsql security definer set search_path = '' as $$
declare b uuid := public.my_business(); c text;
begin
  if b is null or not public.is_business_admin(b) then raise exception 'team admin only'; end if;
  if invite_role not in ('admin', 'member') then raise exception 'bad role'; end if;
  if (select count(*) from public.business_members where business_id = b)
     + (select count(*) from public.business_invites where business_id = b and expires_at > now()) >= 5 then
    raise exception 'team_full';
  end if;
  insert into public.business_invites (business_id, role) values (b, invite_role) returning code into c;
  return c;
end $$;

-- What the join page shows before accepting: the business name and the role (nothing for a bad / old code).
create function public.invite_info(invite_code text) returns table (business text, role text)
language sql stable security definer set search_path = '' as $$
  select b.name, i.role from public.business_invites i join public.businesses b on b.id = i.business_id
  where i.code = invite_code and i.expires_at > now()
$$;

-- drop_own: the joiner's own business, with nobody else on it, is deleted to join (the app asks first). Listings
-- always block: they stay with the account that posted them (ponytail: no moving listings between businesses).
create function public.accept_invite(invite_code text, drop_own boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare i public.business_invites; me uuid := auth.uid();
begin
  select * into i from public.business_invites where code = invite_code and expires_at > now() for update;
  if i.code is null then raise exception 'invite_invalid'; end if;
  if not public.is_recruiter() then raise exception 'not_employer'; end if;
  if exists (select 1 from public.business_members where user_id = me and business_id = i.business_id) then
    raise exception 'already_member';
  end if;
  if exists (select 1 from public.listings where owner = me)
     or exists (select 1 from public.listing_requests where owner = me) then
    raise exception 'has_listings';
  end if;
  if exists (select 1 from public.business_members where user_id = me) then
    if not drop_own or exists (select 1 from public.business_members where user_id = me and business_id <> me)
       or exists (select 1 from public.business_members where business_id = me and user_id <> me) then
      raise exception 'has_business';
    end if;
    delete from public.businesses where id = me;
  end if;
  if (select count(*) from public.business_members where business_id = i.business_id) >= 5 then raise exception 'team_full'; end if;
  insert into public.business_members (user_id, business_id, role) values (me, i.business_id, i.role);
  delete from public.business_invites where code = i.code;
  return i.business_id;
end $$;

-- The team page: who is on it. label = email, or the LINE name for LINE accounts (as in admin_users).
create function public.team_members()
returns table (user_id uuid, role text, label text, joined_at timestamptz, founder boolean)
language sql stable security definer set search_path = '' as $$
  select m.user_id, m.role,
    coalesce(nullif(u.email, '')::text,
      (select 'LINE: ' || (x.identity_data->>'name') from auth.identities x where x.user_id = u.id and x.provider = 'custom:line' limit 1)),
    m.joined_at, m.user_id = m.business_id
  from public.business_members m join auth.users u on u.id = m.user_id
  where m.business_id = public.my_business()
  order by m.joined_at
$$;

-- Admins change another account's role. The founder stays an admin.
create function public.set_member_role(member uuid, new_role text) returns void
language plpgsql security definer set search_path = '' as $$
declare b uuid := public.my_business();
begin
  if b is null or not public.is_business_admin(b) then raise exception 'team admin only'; end if;
  if new_role not in ('admin', 'member') then raise exception 'bad role'; end if;
  if member = b then raise exception 'founder stays admin'; end if;
  update public.business_members set role = new_role where user_id = member and business_id = b;
end $$;

-- Admins remove another account; anyone but the founder can leave. Their own listings stay theirs.
create function public.remove_member(member uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare b uuid := public.my_business();
begin
  if b is null or not (member = auth.uid() or public.is_business_admin(b)) then raise exception 'team admin only'; end if;
  if member = b then raise exception 'founder stays'; end if;
  delete from public.business_members where user_id = member and business_id = b;
end $$;

revoke execute on function public.create_invite(text), public.invite_info(text), public.accept_invite(text, boolean), public.team_members(),
  public.set_member_role(uuid, text), public.remove_member(uuid) from public, anon;
grant execute on function public.create_invite(text), public.invite_info(text), public.accept_invite(text, boolean), public.team_members(),
  public.set_member_role(uuid, text), public.remove_member(uuid) to authenticated;

-- ---- "own" becomes "the team's" ----

drop policy "recruiter reads own listings" on public.listings;
create policy "team reads its listings" on public.listings
  for select to authenticated using (public.on_team(owner));

drop policy "employer sees applications to own listings" on public.applications;
create policy "team sees applications to its listings" on public.applications
  for select to authenticated
  using (exists (select 1 from public.listings l where l.id = listing_id and public.on_team(l.owner)));

-- AI requests: the team sees each other's (who asked for what).
drop policy if exists "recruiter reads own requests" on public.listing_requests;
create policy "team reads its requests" on public.listing_requests
  for select to authenticated using (public.on_team(owner));

-- Same as 20261224090000_suspended_accounts.sql, any team member closes.
create or replace function public.close_listing(listing_id bigint) returns void
  language sql security definer set search_path = '' as $$
    update public.listings set status = 'closed'
    where id = listing_id and public.on_team(owner) and status in ('new', 'checked', 'live') and public.is_active()
  $$;

-- Same as 20261223100000_notifications.sql.
create or replace function public.owns_open_listing(lid bigint) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.listings l where l.id = lid and public.on_team(l.owner)
                 and l.approved_at is not null and l.status in ('live', 'closed') and not l.sample)
$$;

-- Same as 20261228030000_line_messenger.sql.
create or replace function public.listing_contacts(ids bigint[])
returns table (id bigint, contact_name text, phone text, line text, messenger text)
language sql stable security definer set search_path = '' as $$
  select l.id, l.contact_name, l.phone, l.line, l.messenger
  from public.listings l
  where l.id = any (ids)
    and (public.on_team(l.owner) or (select public.is_admin()))
$$;

-- Same as 20261228030000_line_messenger.sql.
create or replace function public.edit_listing(listing_id bigint, f jsonb) returns text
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
    line           = nullif(f->>'line', ''),
    messenger      = nullif(f->>'messenger', ''),
    artwork        = nullif(f->>'artwork', ''),
    langs          = array(select jsonb_array_elements_text(coalesce(f->'langs', '[]'))),
    lat            = (f->>'lat')::double precision,
    lng            = (f->>'lng')::double precision,
    status         = case when l.status = 'live' then 'live' else 'new' end,
    edited_at      = case when l.status = 'live' then now() end
  where l.id = listing_id and public.on_team(l.owner) and not l.sample
    and l.status in ('new', 'checked', 'live', 'rejected') and public.is_recruiter()
  returning l.status into s;
  if s is null then raise exception 'listing not found or not editable'; end if;
  return s;
end $$;

-- Same as 20261228030000_line_messenger.sql: any approved listing of the team opens "Find people".
create or replace function public.published_resumes()
returns table (id uuid, updated_at timestamptz, full_name text, phone text, district text, languages text[], docs text[],
               job_types text[], wants text, experience text, skills text, about text, gender text, age int, nationality text,
               line text, messenger text)
language sql stable security definer set search_path = '' as $$
  select r.id, r.updated_at, r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types,
         r.wants, r.experience, r.skills, r.about,
         case when r.show_personal then r.gender end,
         case when r.show_personal then extract(year from age(r.birth_date))::int end,
         case when r.show_personal then r.nationality end,
         r.line, r.messenger
  from public.resumes r
  where r.published and r.review = 'approved' and public.is_recruiter()
    and exists (select 1 from public.listings l
                where public.on_team(l.owner) and l.approved_at is not null and l.status in ('live', 'closed')
                  and not l.sample)
    and not public.is_hidden_employer(r.hidden_employers)
  order by r.updated_at desc
$$;

-- Same as 20261228030000_line_messenger.sql.
create or replace function public.my_applicants()
returns table (application_id bigint, created_at timestamptz, status text, listing_id bigint, job_title text,
               full_name text, phone text, district text, languages text[], docs text[], job_types text[],
               wants text, experience text, skills text, about text, gender text, age int, nationality text,
               line text, messenger text)
language sql stable security definer set search_path = '' as $$
  select a.id, a.created_at, a.status, l.id, l.job_title,
         r.full_name, r.phone, r.district, r.languages, r.docs, r.job_types, r.wants, r.experience, r.skills, r.about,
         case when r.show_personal then r.gender end,
         case when r.show_personal then extract(year from age(r.birth_date))::int end,
         case when r.show_personal then r.nationality end,
         r.line, r.messenger
  from public.applications a
  join public.listings l on l.id = a.listing_id
  join public.resumes r on r.id = a.candidate
  where public.on_team(l.owner) and public.is_recruiter() and not l.sample
    and l.approved_at is not null and l.status in ('live', 'closed')
    and r.published and r.review = 'approved'
  order by a.created_at desc
$$;

-- Same as 20261228020000_edit_listing.sql (approved name + phone): a seeker hiding from the business hides from the whole team.
create or replace function public.is_hidden_employer(hidden text[]) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from (select public.employer_key(x) as k from unnest(hidden) x) h
    join (
      select public.employer_key(l.approved_employer) as k, right(regexp_replace(l.approved_phone, '[^0-9]', '', 'g'), 8) as tel
      from public.listings l
      where public.on_team(l.owner) and l.approved_at is not null
    ) me on
      (length(me.tel) = 8 and strpos(regexp_replace(h.k, '[^0-9]', '', 'g'), me.tel) > 0)
      or (h.k <> '' and h.k = me.k)
      or (length(h.k) >= 3 and strpos(me.k, h.k) > 0)
      or (length(me.k) >= 3 and strpos(h.k, me.k) > 0)
  )
$$;

-- Same as 20261223100000_notifications.sql; a new applicant notifies everyone on the poster's team.
create or replace function public.notify_applications() returns trigger
language plpgsql security definer set search_path = '' as $$
declare l public.listings;
begin
  select * into l from public.listings where id = new.listing_id;
  if tg_op = 'INSERT' then
    if l.owner is not null then
      insert into public.notifications (user_id, kind, payload, dedupe)
      select t.u, 'new_applicant', jsonb_build_object('listing_id', l.id, 'application_id', new.id, 'title', public.listing_titles(l)),
             'applicant:' || l.id || ':' || md5(new.candidate::text)
      from (select l.owner as u
            union
            select b.user_id from public.business_members a join public.business_members b on b.business_id = a.business_id
            where a.user_id = l.owner) t
      on conflict (user_id, dedupe) where dedupe is not null do nothing;
    end if;
  elsif new.status is distinct from old.status and new.status in ('seen', 'shortlist', 'rejected')
        and l.approved_at is not null and l.status in ('live', 'closed') and not l.sample then
    insert into public.notifications (user_id, kind, payload, dedupe)
    values (new.candidate, 'application_status', jsonb_build_object('listing_id', l.id, 'status', new.status, 'title', public.listing_titles(l)),
            'status:' || l.id || ':' || new.status)
    on conflict (user_id, dedupe) where dedupe is not null do nothing;
  end if;
  return null;
end $$;
