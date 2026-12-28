-- Guests send the contact form through the `contact` Edge Function (Turnstile checked there, insert as service_role).
-- APPLY ONLY AFTER the function and the new contact page are live: until then guests insert directly.
-- Signed-in users still insert under RLS: signing in is behind the captcha, and tickets_rate_limit caps them.
revoke insert on public.tickets from anon;
revoke insert (from_role, topic, detail, contact) on public.tickets from anon;
alter policy "anyone sends" on public.tickets to authenticated;
