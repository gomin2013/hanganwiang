-- /post/ (the no-login form in web/) is retired: employers sign up and post from /employer/post.
-- Drop the anon insert path so listings only come from signed-in employers or admins.
drop policy if exists "anon can submit a listing" on public.listings;
