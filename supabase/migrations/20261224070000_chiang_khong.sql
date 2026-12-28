-- 6th district: Chiang Khong (อ.เชียงของ: เวียง, สถาน, ศรีดอนชัย, ห้วยซ้อ) + 4 sample listings, same shape as
-- 20261224030000_wiang_chiang_rung.sql with the fuller texts of 20261224040000_sample_details.sql.

alter table public.listings drop constraint listings_district_check;
alter table public.listings add constraint listings_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong'));
alter table public.resumes drop constraint resumes_district_check;
alter table public.resumes add constraint resumes_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong'));

insert into public.listings
  (status, consent, lang, sample, district, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount,
   hours, docs, phone, received_at, job_title_lo, job_title_my, job_title_en,
   detail, detail_en, qualifications, qualifications_en, benefits, benefits_en)
values
  ('live', true, 'th', true, 'chiang-khong', 'เกสต์เฮาส์ริมโขง (ตัวอย่าง)', 'เวียง', 'พนักงานต้อนรับ', 'fulltime', '11000', 'month', 1,
   '08:00-17:00 หยุดสัปดาห์ละ 1 วัน', '{thaiId,mou}', '000-000-0000', now() - interval '1 day',
   'ພະນັກງານຕ້ອນຮັບ', 'ဧည့်ကြိုဝန်ထမ်း', 'Receptionist',
   'ต้อนรับแขก เช็กอิน เช็กเอาต์ รับจองห้องทางโทรศัพท์และแชต
แนะนำการข้ามสะพานมิตรภาพแห่งที่ 4 ไปห้วยทราย และรถไปหลวงพระบาง
ดูแลความเรียบร้อยของล็อบบี้ รับเงินและปิดยอดประจำวัน
แขกส่วนใหญ่เป็นนักท่องเที่ยวต่างชาติที่เดินทางต่อไปลาว',
   'Greet guests, check them in and out, take bookings by phone and chat
Explain the crossing over Friendship Bridge 4 to Huay Xai and buses to Luang Prabang
Keep the lobby tidy, take payments and close the daily accounts
Most guests are foreign travellers heading on to Laos',
   'อายุ 20 ปีขึ้นไป
พูดอังกฤษสื่อสารได้ พูดลาวได้จะดีมาก
ใช้มือถือและคอมพิวเตอร์พื้นฐานได้',
   '20 or older
Can communicate in English; Lao is a plus
Basic phone and computer skills',
   'มีห้องพักให้ ฟรีค่าน้ำค่าไฟ
อาหาร 1 มื้อ
ประกันสังคมหลังผ่านทดลองงาน 3 เดือน',
   'Free room, water and power included
1 meal a day
Social security after a 3-month trial'),
  ('live', true, 'th', true, 'chiang-khong', 'บริษัทขนส่งสินค้าชายแดน (ตัวอย่าง)', 'สถาน', 'คนงานขนสินค้า', 'daily', '400', 'day', 4,
   '07:00-16:00 จันทร์-เสาร์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '2 days',
   'ຄົນງານຂົນສິນຄ້າ', 'ကုန်ပစ္စည်းထမ်းအလုပ်သမား', 'Loading worker',
   'ขนสินค้าขึ้นลงรถบรรทุกที่ส่งไปลาวและจีน
นับและตรวจของตามใบส่งของ จัดเรียงในโกดัง
ห่อฟิล์มพาเลท ติดป้ายสินค้า
งานเยอะช่วงต้นเดือนและก่อนเทศกาล',
   'Load and unload trucks going to Laos and China
Count and check goods against the delivery note, stack them in the warehouse
Wrap pallets and label goods
Busy at the start of each month and before holidays',
   'อายุ 18 ปีขึ้นไป
แข็งแรง ยกของ 25 กก. ได้
ขับรถยกได้จะพิจารณาก่อน และได้ค่าแรงเพิ่ม',
   '18 or older
Fit, can lift 25 kg
Forklift drivers preferred, with extra pay',
   'จ่ายค่าแรงทุกสัปดาห์
โอทีหลัง 16:00 ชั่วโมงละ 60 บาท
มีน้ำดื่มและข้าวกลางวัน',
   'Paid every week
Overtime after 16:00 at 60 baht an hour
Drinking water and lunch provided'),
  ('live', true, 'th', true, 'chiang-khong', 'ร้านกาแฟริมโขง (ตัวอย่าง)', 'ศรีดอนชัย', 'พนักงานร้านกาแฟ', 'parttime', '50', 'hour', 1,
   '15:00-20:00 ศุกร์-อาทิตย์', '{thaiId,pinkCard}', '000-000-0000', now() - interval '3 days',
   'ພະນັກງານຮ້ານກາເຟ', 'ကော်ဖီဆိုင်ဝန်ထမ်း', 'Café staff',
   'ชงกาแฟและเครื่องดื่ม รับออร์เดอร์ คิดเงิน
เสิร์ฟเค้กและขนม เก็บโต๊ะ ล้างแก้ว
ช่วงเย็นลูกค้ามานั่งชมพระอาทิตย์ตกริมโขง
ปิดร้าน ทำความสะอาดเครื่องชงก่อนกลับ',
   'Make coffee and drinks, take orders, take payment
Serve cakes and snacks, clear tables, wash glasses
In the evening guests come to watch the sunset over the Mekong
Close up and clean the coffee machine before leaving',
   'อายุ 17 ปีขึ้นไป นักเรียนนักศึกษาทำได้
ไม่เคยชงกาแฟสอนให้
ทำงานวันหยุดได้',
   '17 or older, students welcome
No barista experience needed, we train you
Can work weekends',
   'เครื่องดื่มฟรีระหว่างทำงาน
ทิปแบ่งเท่ากัน
จ่ายค่าแรงทุกวันอาทิตย์',
   'Free drinks on shift
Tips shared equally
Paid every Sunday'),
  ('live', true, 'th', true, 'chiang-khong', 'ไร่ข้าวโพด (ตัวอย่าง)', 'ห้วยซ้อ', 'คนงานไร่ข้าวโพด', 'daily', '350', 'day', 5,
   '06:00-15:00 ช่วงฤดูเก็บเกี่ยว', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '4 days',
   'ຄົນງານໄຮ່ສາລີ', 'ပြောင်းခင်းအလုပ်သမား', 'Corn farm worker',
   'หักฝักข้าวโพด ใส่กระสอบ ขนขึ้นรถ
กำจัดวัชพืชและใส่ปุ๋ยก่อนฤดูเก็บ
ไร่ 50 ไร่ ทำงานเป็นทีม
งานช่วงฤดูเก็บเกี่ยวราว 2 เดือน (ต.ค.-พ.ย.)',
   'Pick corn cobs, fill sacks, load the truck
Weed and fertilise before harvest
50-rai farm, team work
Harvest season work for about 2 months (Oct-Nov)',
   'อายุ 18 ปีขึ้นไป
แข็งแรง ทำงานกลางแจ้งได้
มาเป็นกลุ่มหรือครอบครัวได้',
   '18 or older
Fit, fine working outdoors
Groups and families welcome',
   'มีที่พักชั่วคราวในไร่
มีข้าวกลางวันและน้ำดื่ม
มีรถรับส่งจากตัวอำเภอ',
   'Temporary housing on the farm
Lunch and drinking water provided
Transport from the town centre');
