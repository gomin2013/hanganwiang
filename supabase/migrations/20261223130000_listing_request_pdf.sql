-- Listing uploads may also be a PDF (a printed/typed job notice), not only a photo. Same 10 MB limit and
-- the same private, per-recruiter folder policies; only the allowed types grow. Word files stay out:
-- the team's AI cannot read them and they can carry macros, so employers save them as PDF or a photo.
update storage.buckets
set allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'application/pdf']
where id = 'listing-photos';
