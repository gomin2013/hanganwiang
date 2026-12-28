-- 5th district: Wiang Chiang Rung (อ.เวียงเชียงรุ้ง: ทุ่งก่อ, ดงมหาวัน, ป่าซาง) + 4 sample listings, same shape as
-- 20261223040000_districts_samples.sql (sample = true, dummy phone, "(ตัวอย่าง)" in the name).

alter table public.listings drop constraint listings_district_check;
alter table public.listings add constraint listings_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung'));
alter table public.resumes drop constraint resumes_district_check;
alter table public.resumes add constraint resumes_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung'));

insert into public.listings
  (status, consent, lang, sample, district, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount,
   hours, docs, detail, phone, received_at, job_title_lo, job_title_my)
values
  ('live', true, 'th', true, 'wiang-chiang-rung', 'สวนยางพารา (ตัวอย่าง)', 'ป่าซาง', 'คนกรีดยาง', 'daily', '380', 'day', 3,
   '03:00-09:00', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: กรีดยาง เก็บน้ำยาง ดูแลสวน', '000-000-0000', now() - interval '2 days', 'ຄົນກີດຢາງ', 'ရော်ဘာခြစ်သူ'),
  ('live', true, 'th', true, 'wiang-chiang-rung', 'โรงสีข้าว (ตัวอย่าง)', 'ทุ่งก่อ', 'คนงานโรงสี', 'fulltime', '10500', 'month', 2,
   '08:00-17:00 หยุดวันอาทิตย์', '{thaiId,mou}', 'งานตัวอย่าง: ขนกระสอบข้าว ดูแลเครื่องสี ทำความสะอาด', '000-000-0000', now() - interval '1 day', 'ຄົນງານໂຮງສີ', 'ဆန်စက်အလုပ်သမား'),
  ('live', true, 'th', true, 'wiang-chiang-rung', 'ร้านขายของชำ (ตัวอย่าง)', 'ดงมหาวัน', 'พนักงานขายของ', 'parttime', '50', 'hour', 1,
   '16:00-21:00', '{thaiId,pinkCard}', 'งานตัวอย่าง: ขายของ คิดเงิน จัดชั้นวาง', '000-000-0000', now() - interval '3 days', 'ພະນັກງານຂາຍ', 'အရောင်းဝန်ထမ်း'),
  ('live', true, 'th', true, 'wiang-chiang-rung', 'ฟาร์มไก่ไข่ (ตัวอย่าง)', 'ทุ่งก่อ', 'คนงานฟาร์ม', 'daily', '350', 'day', 2,
   '06:00-15:00', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: ให้อาหาร เก็บไข่ ทำความสะอาดโรงเรือน', '000-000-0000', now() - interval '4 days', 'ຄົນງານຟາມ', 'မွေးမြူရေးခြံအလုပ်သမား');

update public.listings l set job_title_en = v.t, detail_en = v.d from (values
 ('คนกรีดยาง', 'Rubber tapper', 'Sample job: tap rubber trees, collect latex, look after the plantation'),
 ('คนงานโรงสี', 'Rice mill worker', 'Sample job: carry rice sacks, look after the mill machines, clean up'),
 ('พนักงานขายของ', 'Shop assistant', 'Sample job: sell goods, take payment, stock the shelves'),
 ('คนงานฟาร์ม', 'Farm worker', 'Sample job: feed the hens, collect eggs, clean the henhouses')) v(th, t, d)
where l.sample and l.district = 'wiang-chiang-rung' and l.job_title = v.th;
