-- 7th district: Wiang Chai (อ.เวียงชัย: เวียงชัย, เวียงเหนือ, เมืองชุม, ดอนศิลา, ผางาม) + 4 sample listings,
-- same shape as 20261224070000_chiang_khong.sql, plus businesses (table added after that migration).

alter table public.listings drop constraint listings_district_check;
alter table public.listings add constraint listings_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong', 'wiang-chai'));
alter table public.resumes drop constraint resumes_district_check;
alter table public.resumes add constraint resumes_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong', 'wiang-chai'));
alter table public.businesses drop constraint businesses_district_check;
alter table public.businesses add constraint businesses_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong', 'wiang-chai'));

insert into public.listings
  (status, consent, lang, sample, district, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount,
   hours, docs, phone, received_at, job_title_lo, job_title_my, job_title_en,
   detail, detail_en, qualifications, qualifications_en, benefits, benefits_en)
values
  ('live', true, 'th', true, 'wiang-chai', 'โรงงานแปรรูปอาหาร (ตัวอย่าง)', 'เวียงเหนือ', 'พนักงานฝ่ายผลิต', 'fulltime', '11000', 'month', 6,
   '08:00-17:00 จันทร์-เสาร์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '1 day',
   'ພະນັກງານຝ່າຍຜະລິດ', 'ထုတ်လုပ်ရေးဝန်ထမ်း', 'Production worker',
   'คัดและล้างวัตถุดิบ ตัดแต่งตามขนาด
บรรจุถุง ชั่งน้ำหนัก ติดฉลาก
ทำความสะอาดเครื่องและพื้นที่ผลิตหลังเลิกกะ
ทำงานในห้องเย็นบางช่วง มีเสื้อกันหนาวให้',
   'Sort and wash raw produce, cut to size
Fill bags, weigh and label them
Clean the machines and work area after the shift
Some work in a cold room, warm jacket provided',
   'อายุ 18 ปีขึ้นไป
ยืนทำงานได้ทั้งวัน
ไม่ต้องมีประสบการณ์ สอนงานให้',
   '18 or older
Can stand all day
No experience needed, we train you',
   'ประกันสังคม
โอทีตามกฎหมาย
มีรถรับส่งจากตัวเมืองเชียงราย',
   'Social security
Overtime paid by law
Transport from Chiang Rai town'),
  ('live', true, 'th', true, 'wiang-chai', 'โรงสีข้าว (ตัวอย่าง)', 'เมืองชุม', 'คนงานโรงสี', 'daily', '400', 'day', 2,
   '08:00-17:00 จันทร์-เสาร์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '2 days',
   'ຄົນງານໂຮງສີເຂົ້າ', 'ဆန်စက်အလုပ်သမား', 'Rice mill worker',
   'ชั่งและรับข้าวเปลือกจากชาวนา
บรรจุข้าวสารใส่ถุง เย็บปากถุง
ยกกระสอบขึ้นรถส่งของ
กวาดและดูแลความสะอาดโกดัง',
   'Weigh and take in paddy rice from farmers
Fill and stitch bags of milled rice
Load sacks onto the delivery truck
Sweep and keep the warehouse clean',
   'อายุ 18 ปีขึ้นไป
แข็งแรง ยกของ 25 กก. ได้
ไม่แพ้ฝุ่น',
   '18 or older
Fit, can lift 25 kg
No dust allergy',
   'จ่ายค่าแรงทุกสัปดาห์
มีข้าวกลางวันและน้ำดื่ม
มีหน้ากากกันฝุ่นและถุงมือให้',
   'Paid every week
Lunch and drinking water provided
Dust mask and gloves provided'),
  ('live', true, 'th', true, 'wiang-chai', 'ร้านก๋วยเตี๋ยว (ตัวอย่าง)', 'เวียงชัย', 'พนักงานเสิร์ฟ', 'parttime', '50', 'hour', 1,
   '10:00-15:00 หยุดวันพุธ', '{thaiId,pinkCard}', '000-000-0000', now() - interval '3 days',
   'ພະນັກງານເສີບ', 'စားပွဲထိုး', 'Server',
   'รับออร์เดอร์ เสิร์ฟอาหารและน้ำ
เก็บโต๊ะ ล้างจาน
เตรียมผักและเครื่องปรุงก่อนเปิดร้าน
ช่วงเที่ยงลูกค้าเยอะ',
   'Take orders, serve food and drinks
Clear tables, wash dishes
Prepare vegetables and condiments before opening
Busy at lunchtime',
   'อายุ 18 ปีขึ้นไป
พูดไทยสื่อสารได้
ไม่ต้องมีประสบการณ์',
   '18 or older
Can communicate in Thai
No experience needed',
   'อาหาร 1 มื้อ
ทิปแบ่งเท่ากัน
จ่ายค่าแรงทุกวัน',
   '1 meal a day
Tips shared equally
Paid daily'),
  ('live', true, 'th', true, 'wiang-chai', 'สวนผัก (ตัวอย่าง)', 'ดอนศิลา', 'คนงานสวนผัก', 'daily', '380', 'day', 3,
   '06:30-15:30 หยุดวันอาทิตย์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '4 days',
   'ຄົນງານສວນຜັກ', 'ဟင်းသီးဟင်းရွက်ခြံအလုပ်သမား', 'Vegetable farm worker',
   'เพาะกล้า ปลูก รดน้ำ ใส่ปุ๋ย
กำจัดวัชพืช
เก็บผัก ล้าง มัดกำ ใส่ลัง
ส่งผักขึ้นรถตอนบ่าย',
   'Raise seedlings, plant, water and fertilise
Weed the beds
Pick, wash and bundle vegetables, pack crates
Load the truck in the afternoon',
   'อายุ 18 ปีขึ้นไป
ทำงานกลางแจ้งได้
มาเป็นคู่ได้',
   '18 or older
Fine working outdoors
Couples welcome',
   'มีที่พักในสวน
มีข้าวกลางวัน
เก็บผักกลับบ้านได้',
   'Housing on the farm
Lunch provided
Take vegetables home');
