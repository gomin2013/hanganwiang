-- /admin/users: the team lists accounts and can suspend one. auth.users is not readable from the browser,
-- so both go through security definer functions that check is_admin() first.

create function public.admin_users()
returns table (id uuid, email text, provider text, role text, created_at timestamptz, last_sign_in_at timestamptz,
  banned boolean, listings bigint, has_resume boolean, applications bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return query
    select u.id, u.email::text, coalesce(u.raw_app_meta_data->>'provider', 'email'), p.role, u.created_at,
      u.last_sign_in_at, coalesce(u.banned_until > now(), false),
      (select count(*) from public.listings l where l.owner = u.id),
      exists (select 1 from public.resumes r where r.id = u.id),
      (select count(*) from public.applications a where a.candidate = u.id)
    from auth.users u left join public.profiles p on p.id = u.id
    order by u.created_at desc;
end $$;

-- Suspend = auth bans the account and its sessions are deleted, so no new sign-in and no token refresh.
-- ponytail: an access token already issued stays valid until it expires (JWT expiry, 1 h); add an is_active()
-- check to the RLS policies if a suspension must bite sooner. Finite date: auth (Go) cannot parse 'infinity'.
-- Admin accounts cannot be suspended here.
create function public.admin_set_banned(uid uuid, ban boolean)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  if exists (select 1 from public.profiles where id = uid and role = 'admin') then
    raise exception 'cannot suspend an admin';
  end if;
  update auth.users set banned_until = case when ban then now() + interval '100 years' end where id = uid;
  if ban then delete from auth.sessions where user_id = uid; end if;
end $$;

revoke execute on function public.admin_users(), public.admin_set_banned(uuid, boolean) from public, anon;
grant execute on function public.admin_users(), public.admin_set_banned(uuid, boolean) to authenticated;
