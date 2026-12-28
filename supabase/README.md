# Supabase

Tables: `listings` (job posts), `profiles` (one role per login), `tickets` (contact form). Run the files in
`migrations/` in name order (ADR-009, ADR-011).

## Setup (owner, once)
1. supabase.com → New project · region **Southeast Asia (Singapore)** · free plan.
2. SQL Editor → paste and run each migration file, oldest first.
3. Project Settings → API Keys: copy the project URL and the **publishable** key (`sb_publishable_…`). Never the secret key.
4. Local: `fnox set VITE_SUPABASE_URL` and `fnox set VITE_SUPABASE_PUBLISHABLE_KEY`.
5. GitHub → repo Settings → Secrets and variables → Actions → **Variables**: the same two names (used by `.github/workflows/pages.yml`).

6. Authentication → Sign In / Providers:
   - Email: on. Emails → "Magic Link" template: put `{{ .Token }}` in the body so users get a 6-digit code.
   - Emails → "Confirm signup": subject `ยืนยันอีเมลของคุณ · หางานเวียง`, body = `templates/confirm-signup.html` (edit the `.mjml`, then `npx mjml templates/confirm-signup.mjml -o templates/confirm-signup.html`).
   - Emails → "Reset password": subject `ตั้งรหัสผ่านใหม่ · หางานเวียง`, body = `templates/reset-password.html` (same build step).
   - Email → **Require current password when updating**: on (mandatory). Only the server can enforce it: the app sends
     `current_password`, but with this off Supabase accepts any value. Check: change a test account's password with a
     wrong current password; it must be refused.
   - Email → Minimum password length: 8, the same as the forms in the app (the default is 6).
   - Google: on, with a Google Cloud OAuth client (Web). Authorised redirect URI = the callback URL Supabase shows.
7. Authentication → URL Configuration: Site URL = the live site; Redirect URLs = `https://gomin2013.github.io/hanganwiang/login`,
   `http://localhost:5173/login`, `https://dev.hanganwiang.com/login`.
8. Create the admin account: `fnox set ADMIN_USERNAME` (email), `fnox set ADMIN_PASSWORD`, `fnox set DATABASE_URL`
   (Connect → Session pooler URI with the DB password), then `mise run admin` (`seed-admin.sql`; safe to re-run;
   an existing account with that email gets ADMIN_PASSWORD, is signed out everywhere, and becomes admin). Log in at `/admin/login` (team only; the public `/login` has no password).

9. Captcha (Cloudflare Turnstile, widget `hanganwiang`). Supabase Auth does not support reCAPTCHA. Keep this order, or
   sign-in / the contact form stop working:
   1. Edge Functions → Secrets: `TURNSTILE_SECRET_KEY` (same value as in fnox), then deploy `functions/contact` (`verify_jwt = false`, see `config.toml`)
      and run `migrations/20261226000000_tickets_function_insert.sql`.
   2. Push the site (it sends tokens; Supabase ignores them while the captcha is off) and try the contact form as a guest.
   3. Run `migrations/20261226010000_tickets_guest_captcha.sql` (guests can no longer insert tickets directly).
   4. `mise run mcp:login` once, so the admin MCP server has a session.
   5. Authentication → Attack Protection → Enable Captcha protection → Turnstile + the secret. This covers sign-in, sign-up,
      reset and `/admin/login` at once; Google sign-in is not affected. To undo: switch it off, nothing else to change.

The publishable key is public by design: RLS decides what each role may read or write.

## Daily use
`/admin` on the site: review `new` listings, paste Lao/Burmese text, set live/rejected; read contact tickets.

## Limits to know
- Free projects pause after 7 days without traffic: open the dashboard to resume.
- Built-in email sender allows only a few emails per hour: add custom SMTP (e.g. Resend) before real traffic.
- Data sits in Singapore: say so in the privacy policy (PDPA cross-border transfer).
- Deleting an account does not delete its profile photo: remove the folder `<user id>` in Storage → `avatars` too.
