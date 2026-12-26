-- Grants nobody uses (security review 2026-12-26). RLS already refused the inserts, and the API has no TRUNCATE,
-- but TRUNCATE skips RLS, so no app role should hold it.
revoke truncate, references, trigger on public.businesses from anon, authenticated;
-- Guests stopped posting listings in 20261224010000; their column grants were left behind.
revoke insert on public.listings from anon;
revoke insert (consent, lang, employer, district, subdistrict, job_title, job_type, wage, wage_unit, headcount, hours, docs, detail, contact_name, phone)
  on public.listings from anon;
