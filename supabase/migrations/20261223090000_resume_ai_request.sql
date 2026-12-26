-- "Let the team write it" (résumé page tab): the seeker's own story goes to its own column, not into the résumé.
-- Only the seeker and the team read it (row policies on resumes); published_resumes() and my_applicants() never
-- return it, and changing it does not send a published résumé back for review (resumes_guard compares résumé
-- fields only). The story reaches the résumé only when the seeker accepts the team's rewrite (`ai`).
alter table public.resumes
  add column ai_request text check (length(ai_request) <= 1000);

grant insert (ai_request), update (ai_request) on public.resumes to authenticated;
