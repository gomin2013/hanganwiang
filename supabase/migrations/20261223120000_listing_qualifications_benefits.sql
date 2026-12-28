-- Two more sections on the job page (like other Thai job boards): คุณสมบัติ (qualifications: gender / age /
-- education / skills when the job needs them, written by the employer; no separate gender or age fields,
-- decided 2026-12-23) and สวัสดิการ (benefits). Both optional, translated by the team like detail.
alter table public.listings
  add column qualifications    text constraint listings_qualifications_len check (length(qualifications) <= 1000),
  add column qualifications_lo text constraint listings_qualifications_lo_len check (length(qualifications_lo) <= 2000),
  add column qualifications_my text constraint listings_qualifications_my_len check (length(qualifications_my) <= 2000),
  add column qualifications_en text constraint listings_qualifications_en_len check (length(qualifications_en) <= 1000),
  add column benefits          text constraint listings_benefits_len check (length(benefits) <= 1000),
  add column benefits_lo       text constraint listings_benefits_lo_len check (length(benefits_lo) <= 2000),
  add column benefits_my       text constraint listings_benefits_my_len check (length(benefits_my) <= 2000),
  add column benefits_en       text constraint listings_benefits_en_len check (length(benefits_en) <= 1000);

grant select (qualifications, qualifications_lo, qualifications_my, qualifications_en,
              benefits, benefits_lo, benefits_my, benefits_en) on public.listings to anon, authenticated;
-- Employers write the Thai text; the team (admin policy) writes the translations.
grant insert (qualifications, benefits) on public.listings to authenticated;
grant update (qualifications_lo, qualifications_my, qualifications_en,
              benefits_lo, benefits_my, benefits_en) on public.listings to authenticated;
