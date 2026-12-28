-- Supabase's "enable RLS on new tables" helper is an event-trigger function; nobody needs to call it over
-- the API (security advisor lint 0028/0029). Event triggers still run it without EXECUTE.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
