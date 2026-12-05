# Supabase (phase 1)

One table, `listings`, filled by the landing form. Migration: `migrations/20261205000000_listings.sql`.

## Setup (owner, once)
1. supabase.com → New project · region **Southeast Asia (Singapore)** · free plan.
2. SQL Editor → paste and run the migration file.
3. Project Settings → API Keys: copy the project URL and the **publishable** key (`sb_publishable_…`). Never the secret key.
4. Local: `fnox set VITE_SUPABASE_URL` and `fnox set VITE_SUPABASE_PUBLISHABLE_KEY`.
5. GitHub → repo Settings → Secrets and variables → Actions → **Variables**: the same two names (used by `.github/workflows/pages.yml`).

The publishable key is public by design: RLS lets it insert into `listings` and nothing else.

## Daily use
Table Editor → `listings`: read `new` rows, set `status`, fill `job_title_lo/my`, `detail_lo/my` (ADR-007).

## Limits to know
- Free projects pause after 7 days without traffic: open the dashboard to resume.
- Data sits in Singapore: say so in the privacy policy (PDPA cross-border transfer).
