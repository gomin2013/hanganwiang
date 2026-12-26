-- English translations of listings, next to Lao / Burmese (the team translates; ADR-007). Before this, English
-- readers saw the Thai title and detail.
alter table public.listings
  add column job_title_en text constraint listings_job_title_en_len check (length(job_title_en) <= 120),
  add column detail_en text constraint listings_detail_en_len check (length(detail_en) <= 2000);

grant select (job_title_en, detail_en) on public.listings to anon, authenticated;
grant update (job_title_en, detail_en) on public.listings to authenticated;

-- The sample jobs (matched by their Thai text, not by id).
update public.listings l set job_title_en = v.title_en, detail_en = v.detail_en
from (values
  ('พนักงานเสิร์ฟ', 'งานตัวอย่าง: รับออร์เดอร์ เสิร์ฟอาหาร เก็บโต๊ะ', 'Waiter / Waitress', 'Sample job: take orders, serve food, clear tables'),
  ('คนงานสวน', 'งานตัวอย่าง: ตัดหญ้า ใส่ปุ๋ย เก็บลำไยตามฤดู', 'Orchard worker', 'Sample job: cut grass, fertilise, pick longan in season'),
  ('แม่บ้านทำความสะอาด', 'งานตัวอย่าง: ทำความสะอาดห้องพัก ซักผ้าปูที่นอน', 'Housekeeper', 'Sample job: clean guest rooms, wash bed sheets'),
  ('บาริสต้า', 'งานตัวอย่าง: ชงกาแฟ คิดเงิน ดูแลหน้าร้าน', 'Barista', 'Sample job: make coffee, take payment, look after the counter'),
  ('พนักงานขายหน้าร้าน', 'งานตัวอย่าง: ขายของ จัดสินค้า เช็คสต็อก', 'Shop sales assistant', 'Sample job: sell, arrange goods, check stock'),
  ('คนยกของ', 'งานตัวอย่าง: ขนสินค้าขึ้นลงรถ แถวด่านพรมแดน', 'Loader', 'Sample job: load and unload goods near the border checkpoint'),
  ('ผู้ช่วยครัว', 'งานตัวอย่าง: เตรียมวัตถุดิบ ล้างจาน ช่วยกุ๊ก', 'Kitchen assistant', 'Sample job: prepare ingredients, wash dishes, help the cook'),
  ('พนักงานต้อนรับ', 'งานตัวอย่าง: เช็คอิน เช็คเอาท์ รับโทรศัพท์ พูดอังกฤษได้บ้าง', 'Receptionist', 'Sample job: check guests in and out, answer the phone, some English'),
  ('คนเก็บชา', 'งานตัวอย่าง: เก็บยอดชา คัดใบ', 'Tea picker', 'Sample job: pick tea shoots, sort leaves'),
  ('พนักงานขับรถส่งของ', 'งานตัวอย่าง: ขับรถกระบะส่งของ มีใบขับขี่', 'Delivery driver', 'Sample job: drive a pickup to deliver goods, driving licence needed'),
  ('พนักงานร้าน', 'งานตัวอย่าง: เสิร์ฟ ล้างจาน ช่วงเที่ยง', 'Restaurant staff', 'Sample job: serve and wash dishes at lunchtime'),
  ('คนงานเกษตร', 'งานตัวอย่าง: ปลูก ดูแล และเก็บสับปะรด', 'Farm worker', 'Sample job: plant, tend and harvest pineapples'),
  ('บาริสต้า', 'งานตัวอย่าง: ชงกาแฟ ทำความสะอาดเครื่อง ดูแลลูกค้า', 'Barista', 'Sample job: make coffee, clean the machine, look after customers'),
  ('พนักงานเสิร์ฟ', 'งานตัวอย่าง: เสิร์ฟอาหาร เก็บโต๊ะ ช่วงกลางคืน', 'Waiter / Waitress', 'Sample job: serve food and clear tables, night shift'),
  ('ช่างซ่อมรถจักรยานยนต์', 'งานตัวอย่าง: ซ่อมและบำรุงรักษารถจักรยานยนต์ มีประสบการณ์', 'Motorcycle mechanic', 'Sample job: repair and service motorcycles, experience needed'),
  ('กรรมกรก่อสร้าง', 'งานตัวอย่าง: ผสมปูน ยกของ ช่วยช่าง', 'Construction labourer', 'Sample job: mix cement, carry materials, help the builders')
) as v (job_title, detail, title_en, detail_en)
where l.sample and l.job_title = v.job_title and l.detail = v.detail;
