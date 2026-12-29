-- Chiang Mai province, 4 districts: Mae Ai, Fang, Chai Prakan, Mueang Chiang Mai (.prototype/src/mock/jobs.ts)
-- + 2 invented sample listings each. Pins: the bounding box grows south and west to cover Chiang Mai town.
-- Minimum wage 2026 (MOL notice 14, from 1 Jul 2025): Mueang Chiang Mai 380, Fang/Mae Ai/Chai Prakan 357 a day;
-- hotels (types 2-4) 400 nationwide. Samples pay at least 380 (400 for the hotel).

alter table public.listings drop constraint listings_district_check;
alter table public.listings add constraint listings_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong', 'wiang-chai',
                      'mae-ai', 'fang', 'chai-prakan', 'mueang-chiang-mai'));
alter table public.resumes drop constraint resumes_district_check;
alter table public.resumes add constraint resumes_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong', 'wiang-chai',
                      'mae-ai', 'fang', 'chai-prakan', 'mueang-chiang-mai'));
alter table public.businesses drop constraint businesses_district_check;
alter table public.businesses add constraint businesses_district_check
  check (district in ('chiang-saen', 'mae-sai', 'mae-chan', 'mueang-chiang-rai', 'wiang-chiang-rung', 'chiang-khong', 'wiang-chai',
                      'mae-ai', 'fang', 'chai-prakan', 'mueang-chiang-mai'));

alter table public.listings drop constraint listings_lat_check;
alter table public.listings add constraint listings_lat_check check (lat between 18.5 and 20.7);
alter table public.listings drop constraint listings_lng_check;
alter table public.listings add constraint listings_lng_check check (lng between 98.7 and 100.8);
alter table public.businesses drop constraint businesses_lat_check;
alter table public.businesses add constraint businesses_lat_check check (lat between 18.5 and 20.7);
alter table public.businesses drop constraint businesses_lng_check;
alter table public.businesses add constraint businesses_lng_check check (lng between 98.7 and 100.8);

create or replace function public.valid_branches(v jsonb) returns boolean
language sql immutable set search_path = '' as $$
  select jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= 4
    and not exists (
      select 1 from jsonb_array_elements(v) b
      where jsonb_typeof(b) <> 'object'
         or char_length(coalesce(b->>'name', '')) not between 1 and 120
         or char_length(coalesce(b->>'district', '')) > 40
         or char_length(coalesce(b->>'subdistrict', '')) > 40
         or coalesce(jsonb_typeof(b->'lat'), 'null') not in ('null', 'number')
         or coalesce(jsonb_typeof(b->'lng'), 'null') not in ('null', 'number')
         or (coalesce(jsonb_typeof(b->'lat'), 'null') = 'number') <> (coalesce(jsonb_typeof(b->'lng'), 'null') = 'number')
         or (jsonb_typeof(b->'lat') = 'number'
             and not ((b->>'lat')::double precision between 18.5 and 20.7 and (b->>'lng')::double precision between 98.7 and 100.8))
         or (select count(*) from jsonb_object_keys(b) k where k not in ('name', 'district', 'subdistrict', 'lat', 'lng')) > 0)
$$;

insert into public.listings
  (status, consent, lang, sample, district, employer, subdistrict, job_title, job_type, wage, wage_unit, headcount,
   hours, docs, phone, received_at, job_title_lo, job_title_my, job_title_en,
   detail, detail_en, qualifications, qualifications_en, benefits, benefits_en)
values
  ('live', true, 'th', true, 'fang', 'สวนส้มสายน้ำผึ้ง (ตัวอย่าง)', 'แม่คะ', 'คนงานสวนส้ม', 'daily', '380', 'day', 6,
   '07:00-16:00 หยุดวันอาทิตย์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '1 day',
   'ຄົນງານສວນສົ້ມ', 'လိမ္မော်ခြံအလုပ်သမား', 'Orange orchard worker',
   'ตัดแต่งกิ่ง ใส่ปุ๋ย ฉีดน้ำ
เก็บส้มใส่ตะกร้า ขนขึ้นรถ
คัดผลเสียออก
ช่วงเก็บผลอาจมีโอที',
   'Prune, fertilise and water the trees
Pick oranges into baskets and load the truck
Sort out damaged fruit
Overtime in harvest season',
   'อายุ 18 ปีขึ้นไป
ทำงานกลางแจ้งได้ ปีนบันไดได้
ไม่ต้องมีประสบการณ์',
   '18 or older
Fine working outdoors, can climb a ladder
No experience needed',
   'มีที่พักในสวน
จ่ายค่าแรงทุกสัปดาห์
โอทีตามกฎหมาย',
   'Housing on the farm
Paid weekly
Overtime paid by law'),
  ('live', true, 'th', true, 'fang', 'ร้านวัสดุก่อสร้าง (ตัวอย่าง)', 'เวียง', 'พนักงานขายหน้าร้าน', 'fulltime', '11500', 'month', 1,
   '08:00-17:30 จันทร์-เสาร์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '2 days',
   'ພະນັກງານຂາຍໜ້າຮ້ານ', 'ဆိုင်အရောင်းဝန်ထမ်း', 'Shop sales assistant',
   'ต้อนรับลูกค้า แนะนำสินค้า
คิดเงิน ออกบิล
จัดของขึ้นชั้น นับสต็อก
ช่วยยกของขึ้นรถลูกค้า',
   'Greet customers and help them choose
Take payment and write bills
Stock shelves and count stock
Help load goods into customers'' vehicles',
   'อายุ 18 ปีขึ้นไป
อ่านเขียนไทยได้ คิดเลขได้
ขับมอเตอร์ไซค์ได้จะดีมาก',
   '18 or older
Reads and writes Thai, good with numbers
Motorbike licence is a plus',
   'ประกันสังคม
มีข้าวกลางวัน
เบี้ยขยันรายเดือน',
   'Social security
Lunch provided
Monthly attendance bonus'),
  ('live', true, 'th', true, 'mae-ai', 'รีสอร์ทริมน้ำกก (ตัวอย่าง)', 'ท่าตอน', 'แม่บ้านรีสอร์ท', 'fulltime', '12000', 'month', 2,
   '08:00-17:00 หยุด 1 วันต่อสัปดาห์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '1 day',
   'ແມ່ບ້ານຣີສອດ', 'အပန်းဖြေစခန်း သန့်ရှင်းရေးဝန်ထမ်း', 'Resort housekeeper',
   'ทำความสะอาดห้องพักและห้องน้ำ
เปลี่ยนผ้าปูที่นอน ผ้าเช็ดตัว
ดูแลพื้นที่ส่วนกลางและสวน
ช่วงเทศกาลอาจมีโอที',
   'Clean guest rooms and bathrooms
Change bed sheets and towels
Look after shared areas and the garden
Overtime in the busy season',
   'อายุ 18 ปีขึ้นไป
ละเอียด ตรงเวลา
ไม่ต้องมีประสบการณ์ สอนงานให้',
   '18 or older
Careful and on time
No experience needed, we train you',
   'มีที่พัก
อาหาร 2 มื้อ
ประกันสังคม',
   'Housing provided
2 meals a day
Social security'),
  ('live', true, 'th', true, 'mae-ai', 'สวนลิ้นจี่ (ตัวอย่าง)', 'แม่นาวาง', 'คนงานสวนลิ้นจี่', 'daily', '380', 'day', 4,
   '06:30-15:30 หยุดวันอาทิตย์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '3 days',
   'ຄົນງານສວນລິ້ນຈີ່', 'လိုင်ချီးခြံအလုပ်သမား', 'Lychee orchard worker',
   'ตัดแต่งกิ่ง ถางหญ้า ใส่ปุ๋ย
เก็บลิ้นจี่ มัดช่อ ใส่ตะกร้า
คัดและชั่งน้ำหนัก',
   'Prune, clear grass and fertilise
Pick lychees, tie bunches, fill baskets
Sort and weigh the fruit',
   'อายุ 18 ปีขึ้นไป
ทำงานกลางแจ้งได้
มาเป็นคู่ได้',
   '18 or older
Fine working outdoors
Couples welcome',
   'มีที่พักในสวน
มีข้าวกลางวัน
จ่ายค่าแรงทุกสัปดาห์',
   'Housing on the farm
Lunch provided
Paid weekly'),
  ('live', true, 'th', true, 'chai-prakan', 'โรงคัดบรรจุส้ม (ตัวอย่าง)', 'ปงตำ', 'พนักงานคัดบรรจุ', 'daily', '380', 'day', 8,
   '07:00-16:00 จันทร์-เสาร์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '2 days',
   'ພະນັກງານຄັດບັນຈຸ', 'ရွေးချယ်ထုပ်ပိုးဝန်ထမ်း', 'Fruit packing worker',
   'คัดส้มตามขนาดและสี
ล้าง เช็ด ติดสติกเกอร์
บรรจุลัง ชั่งน้ำหนัก
ยกลังขึ้นรถส่งของ',
   'Grade oranges by size and colour
Wash, wipe and label the fruit
Pack and weigh crates
Load crates onto the truck',
   'อายุ 18 ปีขึ้นไป
ยืนทำงานได้ทั้งวัน
ไม่ต้องมีประสบการณ์',
   '18 or older
Can stand all day
No experience needed',
   'โอทีตามกฎหมาย
มีข้าวกลางวัน
ประกันสังคม',
   'Overtime paid by law
Lunch provided
Social security'),
  ('live', true, 'th', true, 'chai-prakan', 'ร้านอาหารตามสั่ง (ตัวอย่าง)', 'ศรีดงเย็น', 'ผู้ช่วยครัว', 'parttime', '50', 'hour', 1,
   '10:00-14:00 และ 17:00-20:00', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '4 days',
   'ຜູ້ຊ່ວຍຄົວ', 'မီးဖိုချောင်လက်ထောက်', 'Kitchen helper',
   'หั่นผัก เตรียมวัตถุดิบ
ล้างจาน ทำความสะอาดครัว
ช่วยจัดอาหารใส่กล่อง',
   'Chop vegetables and prepare ingredients
Wash dishes and clean the kitchen
Help pack takeaway boxes',
   'อายุ 18 ปีขึ้นไป
คล่องแคล่ว สะอาด
ไม่ต้องมีประสบการณ์',
   '18 or older
Quick and tidy
No experience needed',
   'อาหาร 1 มื้อ
จ่ายค่าแรงทุกวัน',
   '1 meal a day
Paid daily'),
  ('live', true, 'th', true, 'mueang-chiang-mai', 'โรงแรมในเมือง (ตัวอย่าง)', 'ช้างคลาน', 'แม่บ้านโรงแรม', 'fulltime', '12500', 'month', 3,
   'กะเช้า 08:00-17:00 หยุด 1 วันต่อสัปดาห์', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '1 day',
   'ແມ່ບ້ານໂຮງແຮມ', 'ဟိုတယ် သန့်ရှင်းရေးဝန်ထမ်း', 'Hotel housekeeper',
   'ทำความสะอาดห้องพักตามรายการ
เปลี่ยนผ้าปูที่นอน เติมของใช้ในห้อง
แจ้งของเสียหรือของลืมให้หัวหน้า',
   'Clean the rooms on your list
Change sheets and restock supplies
Report damage or lost items to the supervisor',
   'อายุ 18 ปีขึ้นไป
ละเอียด ตรงเวลา
พูดไทยหรืออังกฤษพื้นฐานได้จะดีมาก',
   '18 or older
Careful and on time
Basic Thai or English is a plus',
   'ประกันสังคม
ค่าบริการ (service charge)
อาหาร 1 มื้อ ชุดยูนิฟอร์ม',
   'Social security
Service charge
1 meal a day, uniform provided'),
  ('live', true, 'th', true, 'mueang-chiang-mai', 'คาเฟ่ย่านนิมมาน (ตัวอย่าง)', 'สุเทพ', 'บาริสต้า', 'parttime', '55', 'hour', 1,
   '08:00-13:00 หรือ 13:00-18:00', '{thaiId,mou,pinkCard}', '000-000-0000', now() - interval '2 days',
   'ບາຣິສຕ້າ', 'ဘာရစ္စတာ', 'Barista',
   'ชงกาแฟและเครื่องดื่มตามสูตร
รับออร์เดอร์ คิดเงิน
ทำความสะอาดเครื่องชงและโต๊ะ',
   'Make coffee and drinks to the recipe
Take orders and payment
Clean the machine and tables',
   'อายุ 18 ปีขึ้นไป
ยิ้มแย้ม พูดคุยกับลูกค้าได้
ไม่ต้องมีประสบการณ์ สอนชงให้',
   '18 or older
Friendly with customers
No experience needed, we teach you',
   'เครื่องดื่มฟรีระหว่างกะ
ทิปแบ่งเท่ากัน
จ่ายค่าแรงทุกสัปดาห์',
   'Free drinks on shift
Tips shared equally
Paid weekly');
