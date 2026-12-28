-- LINE accounts have no email: /admin/users shows (and searches) their LINE display name in its place.
-- "LINE: " in front, because a display name can be written to look like someone's email; the name comes from
-- auth.identities (written by the sign-in), not from user_metadata, which the user can edit.
-- Same signature as 20261224080000_admin_users.sql, so the live site keeps working.

create or replace function public.admin_users()
returns table (id uuid, email text, provider text, role text, created_at timestamptz, last_sign_in_at timestamptz,
  banned boolean, listings bigint, has_resume boolean, applications bigint)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'admin only'; end if;
  return query
    select u.id, coalesce(nullif(u.email, '')::text,
        (select 'LINE: ' || (i.identity_data->>'name') from auth.identities i where i.user_id = u.id and i.provider = 'custom:line' limit 1)), coalesce(u.raw_app_meta_data->>'provider', 'email'), p.role, u.created_at,
      u.last_sign_in_at, coalesce(u.banned_until > now(), false),
      (select count(*) from public.listings l where l.owner = u.id),
      exists (select 1 from public.resumes r where r.id = u.id),
      (select count(*) from public.applications a where a.candidate = u.id)
    from auth.users u left join public.profiles p on p.id = u.id
    order by u.created_at desc;
end $$;
