-- Districts + sample listings.
-- 1. listings.district: the board now covers 4 districts of Chiang Rai (old rows = Chiang Saen).
-- 2. listings.sample: example jobs so a new district is not empty. Shown with a "sample job" badge and no call
--    button; phone is a dummy 000 number. Admin deletes them one by one as real jobs come in.

alter table public.listings
  add column district text not null default 'chiang-saen'
    check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai')),
  add column sample boolean not null default false;
create index on public.listings (district);

grant select (district, sample) on public.listings to anon, authenticated;
-- The public form and recruiters pick the district. sample is not granted: only the team (SQL) creates samples.
grant insert (district) on public.listings to anon, authenticated;

-- Admin may delete sample rows only. Real listings are closed / rejected, never deleted from the browser.
grant delete on public.listings to authenticated;
create policy "admin deletes samples" on public.listings
  for delete to authenticated using (sample and public.is_admin());

insert into public.listings
  (status, consent, lang, sample, district, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount,
   hours, docs, detail, phone, received_at, job_title_lo, job_title_my)
values
  -- Chiang Saen
  ('live', true, 'th', true, 'chiang-saen', 'ร้านอาหารริมโขง (ตัวอย่าง)', 'เวียง', 'พนักงานเสิร์ฟ', 'daily', '400', 'day', 2,
   '10:00-20:00 หยุดวันพุธ', '{thaiId,pinkCard}', 'งานตัวอย่าง: รับออร์เดอร์ เสิร์ฟอาหาร เก็บโต๊ะ', '000-000-0000', now() - interval '1 day', 'ພະນັກງານເສີບ', 'စားပွဲထိုး'),
  ('live', true, 'th', true, 'chiang-saen', 'สวนลำไย (ตัวอย่าง)', 'ป่าสัก', 'คนงานสวน', 'daily', '350', 'day', 5,
   '07:00-16:00', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: ตัดหญ้า ใส่ปุ๋ย เก็บลำไยตามฤดู', '000-000-0000', now() - interval '3 days', 'ຄົນງານສວນ', 'ခြံအလုပ်သမား'),
  ('live', true, 'th', true, 'chiang-saen', 'เกสต์เฮาส์ (ตัวอย่าง)', 'เวียง', 'แม่บ้านทำความสะอาด', 'fulltime', '11000', 'month', 1,
   '08:00-17:00 หยุด 4 วัน/เดือน', '{thaiId,mou}', 'งานตัวอย่าง: ทำความสะอาดห้องพัก ซักผ้าปูที่นอน', '000-000-0000', now() - interval '5 days', 'ແມ່ບ້ານ', 'သန့်ရှင်းရေးဝန်ထမ်း'),
  ('live', true, 'th', true, 'chiang-saen', 'ร้านกาแฟ (ตัวอย่าง)', 'บ้านแซว', 'บาริสต้า', 'parttime', '60', 'hour', 1,
   'เสาร์-อาทิตย์ 08:00-14:00', '{thaiId}', 'งานตัวอย่าง: ชงกาแฟ คิดเงิน ดูแลหน้าร้าน', '000-000-0000', now() - interval '2 days', 'ບາຣິສຕ້າ', 'ကော်ဖီဖျော်သူ'),
  -- Mae Sai
  ('live', true, 'th', true, 'mae-sai', 'ร้านค้าส่งตลาดสายลมจอย (ตัวอย่าง)', 'แม่สาย', 'พนักงานขายหน้าร้าน', 'daily', '400', 'day', 2,
   '08:00-18:00', '{thaiId,pinkCard}', 'งานตัวอย่าง: ขายของ จัดสินค้า เช็คสต็อก', '000-000-0000', now() - interval '1 day', 'ພະນັກງານຂາຍ', 'အရောင်းဝန်ထမ်း'),
  ('live', true, 'th', true, 'mae-sai', 'บริษัทขนส่ง (ตัวอย่าง)', 'เวียงพางคำ', 'คนยกของ', 'daily', '420', 'day', 4,
   '06:00-15:00', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: ขนสินค้าขึ้นลงรถ แถวด่านพรมแดน', '000-000-0000', now() - interval '2 days', 'ຄົນຍົກເຄື່ອງ', 'ကုန်ထမ်းသမား'),
  ('live', true, 'th', true, 'mae-sai', 'ร้านอาหารตามสั่ง (ตัวอย่าง)', 'ห้วยไคร้', 'ผู้ช่วยครัว', 'fulltime', '10500', 'month', 1,
   '09:00-19:00 หยุดวันจันทร์', '{thaiId,pinkCard}', 'งานตัวอย่าง: เตรียมวัตถุดิบ ล้างจาน ช่วยกุ๊ก', '000-000-0000', now() - interval '4 days', 'ຜູ້ຊ່ວຍຄົວ', 'မီးဖိုချောင်လက်ထောက်'),
  ('live', true, 'th', true, 'mae-sai', 'โรงแรม (ตัวอย่าง)', 'เกาะช้าง', 'พนักงานต้อนรับ', 'fulltime', '12000', 'month', 1,
   'เป็นกะ 8 ชั่วโมง', '{thaiId}', 'งานตัวอย่าง: เช็คอิน เช็คเอาท์ รับโทรศัพท์ พูดอังกฤษได้บ้าง', '000-000-0000', now() - interval '6 days', 'ພະນັກງານຕ້ອນຮັບ', 'ဧည့်ကြိုဝန်ထမ်း'),
  -- Mae Chan
  ('live', true, 'th', true, 'mae-chan', 'ไร่ชา (ตัวอย่าง)', 'จันจว้า', 'คนเก็บชา', 'daily', '350', 'day', 6,
   '06:30-15:30', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: เก็บยอดชา คัดใบ', '000-000-0000', now() - interval '2 days', 'ຄົນເກັບຊາ', 'လက်ဖက်ခူးသူ'),
  ('live', true, 'th', true, 'mae-chan', 'ร้านวัสดุก่อสร้าง (ตัวอย่าง)', 'แม่จัน', 'พนักงานขับรถส่งของ', 'fulltime', '13000', 'month', 1,
   '08:00-17:00 หยุดวันอาทิตย์', '{thaiId}', 'งานตัวอย่าง: ขับรถกระบะส่งของ มีใบขับขี่', '000-000-0000', now() - interval '3 days', 'ພະນັກງານຂັບລົດສົ່ງເຄື່ອງ', 'ပစ္စည်းပို့ယာဉ်မောင်း'),
  ('live', true, 'th', true, 'mae-chan', 'ร้านก๋วยเตี๋ยว (ตัวอย่าง)', 'ป่าซาง', 'พนักงานร้าน', 'parttime', '50', 'hour', 1,
   '11:00-15:00', '{thaiId,pinkCard}', 'งานตัวอย่าง: เสิร์ฟ ล้างจาน ช่วงเที่ยง', '000-000-0000', now() - interval '1 day', 'ພະນັກງານຮ້ານ', 'ဆိုင်ဝန်ထမ်း'),
  ('live', true, 'th', true, 'mae-chan', 'สวนสับปะรด (ตัวอย่าง)', 'ศรีค้ำ', 'คนงานเกษตร', 'daily', '350', 'day', 3,
   '07:00-16:00', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: ปลูก ดูแล และเก็บสับปะรด', '000-000-0000', now() - interval '5 days', 'ຄົນງານກະສິກຳ', 'စိုက်ပျိုးရေးအလုပ်သမား'),
  -- Mueang Chiang Rai
  ('live', true, 'th', true, 'mueang-chiang-rai', 'คาเฟ่ในเมือง (ตัวอย่าง)', 'เวียง', 'บาริสต้า', 'fulltime', '11500', 'month', 1,
   '07:00-16:00 หยุดสัปดาห์ละ 1 วัน', '{thaiId}', 'งานตัวอย่าง: ชงกาแฟ ทำความสะอาดเครื่อง ดูแลลูกค้า', '000-000-0000', now() - interval '1 day', 'ບາຣິສຕ້າ', 'ကော်ဖီဖျော်သူ'),
  ('live', true, 'th', true, 'mueang-chiang-rai', 'ร้านอาหารไนท์บาซาร์ (ตัวอย่าง)', 'เวียง', 'พนักงานเสิร์ฟ', 'parttime', '55', 'hour', 3,
   '17:00-23:00', '{thaiId,pinkCard}', 'งานตัวอย่าง: เสิร์ฟอาหาร เก็บโต๊ะ ช่วงกลางคืน', '000-000-0000', now() - interval '2 days', 'ພະນັກງານເສີບ', 'စားပွဲထိုး'),
  ('live', true, 'th', true, 'mueang-chiang-rai', 'ร้านซ่อมรถ (ตัวอย่าง)', 'รอบเวียง', 'ช่างซ่อมรถจักรยานยนต์', 'fulltime', '12500', 'month', 1,
   '08:00-17:30', '{thaiId,mou}', 'งานตัวอย่าง: ซ่อมและบำรุงรักษารถจักรยานยนต์ มีประสบการณ์', '000-000-0000', now() - interval '4 days', 'ຊ່າງສ້ອມລົດຈັກ', 'ဆိုင်ကယ်ပြင်ဆရာ'),
  ('live', true, 'th', true, 'mueang-chiang-rai', 'ไซต์ก่อสร้าง (ตัวอย่าง)', 'บ้านดู่', 'กรรมกรก่อสร้าง', 'daily', '400', 'day', 8,
   '08:00-17:00', '{thaiId,mou,pinkCard}', 'งานตัวอย่าง: ผสมปูน ยกของ ช่วยช่าง', '000-000-0000', now() - interval '3 days', 'ກຳມະກອນກໍ່ສ້າງ', 'ဆောက်လုပ်ရေးအလုပ်သမား');
