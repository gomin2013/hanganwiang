-- Sample listings: fuller detail, qualifications and benefits (th + en; lo/my fall back to Thai). Ids = the live
-- project's sample rows (5-24), guarded by l.sample so a real listing is never touched. The page's sample banner
-- already says it is not a real job, so the text does not repeat it.
update public.listings l set detail = v.dt, detail_en = v.de, qualifications = v.qt, qualifications_en = v.qe,
  benefits = v.bt, benefits_en = v.be
from (values
(5, 'รับออร์เดอร์ลูกค้าและแนะนำเมนูปลาแม่น้ำโขง
เสิร์ฟอาหาร เครื่องดื่ม และเก็บโต๊ะหลังลูกค้ากลับ
เตรียมร้านก่อนเปิด จัดโต๊ะ เติมน้ำแข็งและเครื่องปรุง
ช่วงเทศกาลและวันหยุดยาวลูกค้าเยอะ มีนักท่องเที่ยวลาวและจีน', 'Take orders and suggest the Mekong river fish dishes
Serve food and drinks, clear tables after guests leave
Set up before opening: tables, ice, condiments
Busy on holidays and long weekends, with Lao and Chinese tourists', 'อายุ 18 ปีขึ้นไป
ยิ้มแย้ม คล่องแคล่ว ยืนเดินได้ทั้งวัน
พูดลาวหรือจีนได้บ้างจะดีมาก
ไม่มีประสบการณ์สอนงานให้', '18 or older
Friendly and quick, can be on your feet all day
Some Lao or Chinese is a plus
No experience needed, we train you', 'อาหาร 2 มื้อ
ทิปแบ่งเท่ากันทุกสัปดาห์
จ่ายค่าแรงทุกวันเสาร์', '2 meals a day
Tips shared equally every week
Paid every Saturday'),
(6, 'ตัดหญ้าใต้ต้นลำไยด้วยเครื่องตัดหญ้าสะพาย
ใส่ปุ๋ย พ่นยาตามรอบ และตัดแต่งกิ่งหลังเก็บผล
ช่วงฤดูเก็บ (ก.ค.-ส.ค.) เก็บลำไย คัดเกรด ใส่ตะกร้า
สวน 30 ไร่ ทำงานเป็นทีม 5 คน', 'Cut grass under the longan trees with a brush cutter
Fertilise, spray on schedule, prune after harvest
In season (Jul-Aug): pick longan, grade it, pack baskets
30-rai orchard, team of 5', 'อายุ 18 ปีขึ้นไป
แข็งแรง ทำงานกลางแจ้งได้ ไม่กลัวที่สูง (ขึ้นบันไดเก็บผล)
ใช้เครื่องตัดหญ้าเป็นจะพิจารณาก่อน', '18 or older
Fit, fine working outdoors and on ladders
Brush-cutter experience preferred', 'มีที่พักในสวน ฟรีค่าน้ำค่าไฟ
มีข้าวกลางวัน
ช่วงฤดูเก็บมีค่าแรงพิเศษตามน้ำหนักที่เก็บ', 'Free housing on the farm, water and power included
Lunch provided
Extra pay by weight during harvest season'),
(7, 'ทำความสะอาดห้องพัก 12 ห้อง เปลี่ยนผ้าปูที่นอนและผ้าเช็ดตัว
ซักรีดด้วยเครื่องซักผ้า ตากผ้า พับเก็บ
ทำความสะอาดล็อบบี้ ระเบียง และห้องน้ำส่วนกลาง
แจ้งเจ้าของเมื่อของในห้องชำรุด', 'Clean 12 guest rooms, change sheets and towels
Machine wash, dry and fold the laundry
Clean the lobby, balconies and shared bathrooms
Report anything broken in the rooms to the owner', 'อายุ 20 ปีขึ้นไป
ละเอียด สะอาด ซื่อสัตย์
ทำงานแม่บ้านโรงแรมหรือที่พักมาก่อนจะดีมาก', '20 or older
Careful, tidy and honest
Hotel or guesthouse housekeeping experience is a plus', 'ประกันสังคม
ห้องพักฟรีสำหรับพนักงาน
โบนัสปลายปีตามยอดห้องพัก
อาหารกลางวัน', 'Social security
Free staff room
Year-end bonus based on occupancy
Lunch provided'),
(8, 'ชงกาแฟเอสเปรสโซ ลาเต้ และเครื่องดื่มเย็นตามเมนู
รับออร์เดอร์ คิดเงินผ่านเครื่อง POS และรับโอน
ทำความสะอาดเครื่องชงและหน้าร้านก่อนปิด
ร้านอยู่ริมโขง ลูกค้าส่วนใหญ่เป็นนักท่องเที่ยวช่วงเสาร์-อาทิตย์', 'Make espresso, lattes and cold drinks from the menu
Take orders, use the POS and take bank transfers
Clean the machine and counter before closing
Riverside shop, mostly weekend tourists', 'อายุ 18 ปีขึ้นไป นักเรียนนักศึกษาทำได้
ชงกาแฟเป็นหรือเคยฝึกมาจะดีมาก ไม่เป็นสอนให้
ทำงานได้ทุกเสาร์-อาทิตย์', '18 or older, students welcome
Barista experience a plus, otherwise we train you
Free every Saturday and Sunday', 'เครื่องดื่มฟรีระหว่างกะ
ฝึกชงกาแฟจากบาริสต้าของร้าน
จ่ายค่าแรงทุกวันอาทิตย์', 'Free drinks during your shift
Barista training from our staff
Paid every Sunday'),
(9, 'ขายสินค้าหน้าร้านค้าส่ง (ขนม ของใช้ เครื่องสำอาง)
แนะนำสินค้า คิดราคาส่ง-ปลีก รับเงินสดและโอน
จัดเรียงสินค้า ติดป้ายราคา เช็คสต็อกทุกเย็น
ลูกค้ามีทั้งไทย พม่า และจีน', 'Sell at a wholesale shop (snacks, household goods, cosmetics)
Help customers, work out wholesale and retail prices, take cash and transfers
Arrange stock, price tags, count stock every evening
Thai, Myanmar and Chinese customers', 'อายุ 18 ปีขึ้นไป
พูดพม่าหรือไทใหญ่ได้จะพิจารณาเป็นพิเศษ
คิดเลขคล่อง ซื่อสัตย์', '18 or older
Speaking Burmese or Shan is a strong plus
Good with numbers, honest', 'อาหารกลางวัน
ค่าคอมมิชชั่นเมื่อขายส่งได้ตามเป้า
จ่ายทุกสัปดาห์', 'Lunch provided
Commission when wholesale targets are met
Paid weekly'),
(10, 'ขนสินค้าขึ้นลงรถบรรทุกและรถกระบะ
จัดเรียงสินค้าในโกดังและรถตามใบส่งของ
งานอยู่แถวด่านพรมแดนแม่สาย บางวันต้องรอรถเข้า
ทำงานเป็นทีม 4-6 คน', 'Load and unload trucks and pickups
Stack goods in the warehouse and trucks by the delivery note
Near the Mae Sai border checkpoint, some waiting for trucks
Teams of 4-6', 'อายุ 18 ปีขึ้นไป
แข็งแรง ยกของ 25-30 กก. ได้
ตรงต่อเวลา มาทำงานได้ทุกวัน', '18 or older
Fit, can lift 25-30 kg
On time, can work every day', 'ค่าล่วงเวลาหลัง 15:00 ชั่วโมงละ 60 บาท
น้ำดื่มและข้าวกลางวัน
จ่ายทุกวันศุกร์', 'Overtime after 15:00 at 60 baht/hour
Drinking water and lunch
Paid every Friday'),
(11, 'เตรียมวัตถุดิบ ล้าง หั่น และแบ่งใส่กล่อง
ช่วยกุ๊กผัด ทอด ตักข้าว ช่วงเที่ยงลูกค้าเยอะ
ล้างจาน ล้างครัว ทิ้งขยะ และปิดร้าน
ร้านอาหารตามสั่งใกล้ตลาด ขายวันละประมาณ 150 จาน', 'Prep ingredients: wash, chop, portion into boxes
Help the cook fry and plate, busy at lunch
Wash dishes, clean the kitchen, take out rubbish, close up
Made-to-order restaurant near the market, about 150 plates a day', 'อายุ 18 ปีขึ้นไป
รักความสะอาด ทำงานเร็ว
เคยทำงานครัวมาก่อนจะดีมาก', '18 or older
Clean and fast
Kitchen experience is a plus', 'ประกันสังคม
อาหาร 2 มื้อ
มีห้องพักใกล้ร้าน (หักค่าห้อง 1,000 บาท/เดือน)
ขึ้นเงินเดือนเมื่อผ่านทดลองงาน 3 เดือน', 'Social security
2 meals a day
Room near the shop (1,000 baht/month deducted)
Pay rise after a 3-month probation'),
(12, 'ต้อนรับแขก เช็คอิน เช็คเอาท์ ด้วยระบบจองของโรงแรม
รับโทรศัพท์ ตอบข้อความจากเว็บจองห้อง
แนะนำที่เที่ยว จองรถรับส่งให้แขก
รับเงินและปิดยอดประจำกะ', 'Welcome guests, check them in and out in the booking system
Answer the phone and messages from booking sites
Suggest places to visit, book transfers
Take payments and close the shift''s takings', 'อายุ 20 ปีขึ้นไป
พูดอังกฤษสื่อสารได้ ใช้คอมพิวเตอร์เป็น
ทำงานเป็นกะได้ รวมกะดึกสัปดาห์ละ 1-2 คืน', '20 or older
Conversational English, comfortable with computers
Can work shifts, including 1-2 night shifts a week', 'ประกันสังคม
ชุดยูนิฟอร์ม
อาหารระหว่างกะ
ค่ากะดึก 100 บาท/คืน
วันหยุด 6 วัน/เดือน', 'Social security
Uniform
Meals during shifts
Night-shift allowance 100 baht/night
6 days off a month'),
(13, 'เก็บยอดชา (1 ยอด 2 ใบ) ด้วยมือ ใส่ตะกร้าสะพายหลัง
ชั่งน้ำหนักและคัดใบเสียออก ส่งเข้าโรงอบ
ช่วงนอกฤดูเก็บ ช่วยดายหญ้าและใส่ปุ๋ย
ไร่อยู่บนเนิน มีรถรับส่งจากหมู่บ้าน', 'Hand-pick tea shoots (one bud, two leaves) into a back basket
Weigh and sort out bad leaves, send to the drying house
Off season: weeding and fertilising
Hillside farm, transport from the village', 'อายุ 18 ปีขึ้นไป
เดินขึ้นลงเนินได้ทั้งวัน
มือไว ละเอียด', '18 or older
Can walk up and down slopes all day
Quick and careful hands', 'รถรับส่งฟรีจากหมู่บ้าน
มีที่พักคนงานในไร่
ค่าแรงพิเศษเมื่อเก็บเกิน 30 กก./วัน', 'Free transport from the village
Worker housing on the farm
Extra pay above 30 kg a day'),
(14, 'ขับรถกระบะส่งวัสดุก่อสร้าง (ปูน เหล็ก ทราย) ให้ลูกค้าในอำเภอและอำเภอใกล้เคียง
ช่วยยกของขึ้นลงรถกับเด็กท้ายรถ
เก็บเงินปลายทางและส่งยอดให้ร้านทุกเย็น
ดูแลรถให้พร้อมใช้ เติมน้ำมัน เช็คลมยาง', 'Drive a pickup delivering building materials (cement, steel, sand) in the district and nearby
Help load and unload with the helper
Collect cash on delivery and hand it in every evening
Keep the truck ready: fuel, tyre pressure', 'อายุ 22 ปีขึ้นไป
มีใบขับขี่รถยนต์ (ท.2 จะดีมาก)
รู้เส้นทางในแม่จันและเชียงราย
ไม่ดื่มสุราระหว่างงาน', '22 or older
Car driving licence (truck licence preferred)
Knows the roads around Mae Chan and Chiang Rai
No drinking on the job', 'ประกันสังคม
เบี้ยเลี้ยงเที่ยวละ 50 บาทเมื่อส่งนอกอำเภอ
โบนัสปลายปี
ชุดยูนิฟอร์ม', 'Social security
50 baht per trip outside the district
Year-end bonus
Uniform'),
(15, 'เสิร์ฟก๋วยเตี๋ยวและเครื่องดื่ม รับเงิน
ล้างชาม เก็บโต๊ะ เช็ดโต๊ะ
ช่วยลวกเส้นเมื่อหน้าร้านยุ่ง
ร้านเปิดทุกวัน ทำงานช่วงเที่ยง 4 ชั่วโมง เลือกวันได้', 'Serve noodles and drinks, take payment
Wash bowls, clear and wipe tables
Help cook noodles when it gets busy
Open daily, 4-hour lunch shift, choose your days', 'อายุ 15 ปีขึ้นไป นักเรียนช่วงปิดเทอมทำได้
ทำงานได้อย่างน้อย 3 วัน/สัปดาห์', '15 or older, students on school holiday welcome
At least 3 days a week', 'ก๋วยเตี๋ยวฟรี 1 ชาม/กะ
จ่ายค่าแรงทุกวัน', 'A free bowl of noodles each shift
Paid daily'),
(16, 'ปลูกหน่อสับปะรด ดายหญ้า ใส่ปุ๋ย
เก็บสับปะรดช่วงฤดู ตัดจุก คัดขนาด ขึ้นรถส่งโรงงาน
ทำงานกลางแจ้งในไร่ 50 ไร่
มีงานเกือบทั้งปี ช่วงเก็บ (เม.ย.-มิ.ย.) งานเยอะที่สุด', 'Plant pineapple shoots, weed, fertilise
At harvest: pick, trim, size and load for the factory
Outdoor work on a 50-rai farm
Work most of the year, busiest at harvest (Apr-Jun)', 'อายุ 18 ปีขึ้นไป
แข็งแรง ทนแดดได้
มาเป็นคู่หรือเป็นทีมได้', '18 or older
Fit, fine in the sun
Couples or teams welcome', 'มีที่พักคนงาน
ข้าวกลางวัน
สับปะรดกลับบ้านช่วงฤดูเก็บ', 'Worker housing
Lunch provided
Take-home pineapples during harvest'),
(17, 'ชงกาแฟและเครื่องดื่มตามเมนู ทั้งร้อนและเย็น
ดูแลลูกค้าในร้าน รับออร์เดอร์จากแอปเดลิเวอรี่
ตั้งเครื่องบดตอนเช้า ทำความสะอาดเครื่องและร้านตอนปิด
นับสต็อกนม กาแฟ และแก้ว สัปดาห์ละครั้ง', 'Make hot and cold drinks from the menu
Look after customers, take delivery-app orders
Dial in the grinder each morning, clean the machine and shop at closing
Count milk, coffee and cups once a week', 'อายุ 18 ปีขึ้นไป
มีประสบการณ์บาริสต้าอย่างน้อย 6 เดือน
พูดอังกฤษพื้นฐานได้', '18 or older
At least 6 months as a barista
Basic English', 'ประกันสังคม
เครื่องดื่มและอาหารกลางวันฟรี
ทิปแบ่งทุกสัปดาห์
คอร์สลาเต้อาร์ตฟรี', 'Social security
Free drinks and lunch
Tips shared weekly
Free latte-art course'),
(18, 'เสิร์ฟอาหารและเครื่องดื่มในร้านช่วงไนท์บาซาร์
รับออร์เดอร์ แนะนำเมนู คิดเงิน
เก็บโต๊ะ ล้างแก้ว ช่วยปิดร้านตอนดึก
นักท่องเที่ยวต่างชาติเยอะ ช่วงพ.ย.-ก.พ.', 'Serve food and drinks at the night bazaar restaurant
Take orders, suggest dishes, take payment
Clear tables, wash glasses, help close late
Lots of foreign tourists Nov-Feb', 'อายุ 18 ปีขึ้นไป
พูดอังกฤษหรือจีนได้บ้าง
ทำงานกลางคืนได้ อย่างน้อย 4 วัน/สัปดาห์', '18 or older
Some English or Chinese
Can work nights, at least 4 days a week', 'อาหารเย็น 1 มื้อ
ทิปแบ่งทุกคืน
มีรถส่งกลับบ้านหลังร้านปิด (ในเขตเมือง)', 'Dinner provided
Tips shared every night
Ride home after closing (inside town)'),
(19, 'ตรวจเช็คและซ่อมรถจักรยานยนต์ เครื่องยนต์ ระบบเบรก ระบบไฟ
เปลี่ยนน้ำมันเครื่อง ยาง โซ่ และอะไหล่ตามรอบ
ประเมินราคาซ่อมให้ลูกค้าก่อนลงมือ
ดูแลเครื่องมือและความสะอาดในร้าน', 'Check and repair motorcycles: engine, brakes, electrics
Oil changes, tyres, chains and scheduled parts
Quote the repair to the customer before starting
Look after the tools and keep the shop clean', 'อายุ 18 ปีขึ้นไป
ประสบการณ์ซ่อมรถจักรยานยนต์อย่างน้อย 1 ปี หรือจบ ปวช. ช่างยนต์
ขับขี่รถจักรยานยนต์ได้ (มีใบขับขี่)', '18 or older
At least 1 year fixing motorcycles, or a vocational certificate in auto mechanics
Can ride a motorcycle (with licence)', 'ประกันสังคม
ค่าคอมมิชชั่นตามงานซ่อม
ชุดช่างและเครื่องมือของร้าน
หยุดวันอาทิตย์ และวันหยุดนักขัตฤกษ์', 'Social security
Commission on repair jobs
Work clothes and shop tools provided
Sundays and public holidays off'),
(20, 'ผสมปูน ยกอิฐ เหล็ก และวัสดุส่งให้ช่าง
ช่วยงานก่อ ฉาบ เทพื้น ตามที่หัวหน้าช่างสั่ง
ทำความสะอาดหน้างานทุกเย็น
งานบ้านพัก 2 ชั้น คาดว่าเสร็จใน 6 เดือน', 'Mix cement, carry bricks, steel and materials to the builders
Help with bricklaying, plastering and floors as the foreman directs
Clean the site every evening
Two-storey house, about 6 months of work', 'อายุ 18 ปีขึ้นไป
แข็งแรง ทำงานกลางแจ้งได้
เคยทำงานก่อสร้างจะได้ค่าแรงเพิ่ม', '18 or older
Fit, fine working outdoors
More pay with construction experience', 'มีแคมป์คนงาน ฟรีน้ำไฟ
หมวกนิรภัยและถุงมือ
โอทีหลัง 17:00 ชั่วโมงละ 60 บาท
จ่ายทุก 15 วัน', 'Worker camp, free water and power
Hard hat and gloves provided
Overtime after 17:00 at 60 baht/hour
Paid every 15 days'),
(21, 'กรีดยางตอนเช้ามืด 03:00-06:00 ประมาณ 400 ต้น/วัน
เก็บน้ำยาง ใส่น้ำกรด ทำยางแผ่นหรือส่งน้ำยางสด
ดูแลสวน ตัดหญ้า ใส่ปุ๋ย ช่วงหยุดกรีด (หน้าแล้ง)
สวนอยู่ห่างตัวอำเภอ 8 กม.', 'Tap rubber trees before dawn, 03:00-06:00, about 400 trees a day
Collect latex, add acid, make sheets or sell fresh latex
Look after the plantation in the dry season when tapping stops
Plantation 8 km from town', 'อายุ 18 ปีขึ้นไป
กรีดยางเป็น หรือพร้อมฝึก 2 สัปดาห์
ตื่นเช้ามืดได้ มีรถจักรยานยนต์จะดีมาก', '18 or older
Can tap rubber, or ready for 2 weeks of training
Fine with early mornings, own motorcycle a plus', 'มีบ้านพักในสวน
แบ่งรายได้ 40% จากยางที่ขายได้ หรือรับรายวันตามประกาศ
ไฟฉายคาดหัวและมีดกรีดให้', 'House on the plantation
Either a 40% share of rubber sales or the daily wage shown
Head torch and tapping knife provided'),
(22, 'ขนกระสอบข้าวเปลือกและข้าวสารขึ้นลงรถ
ดูแลเครื่องสีข้าวตามที่หัวหน้าสอน เติมข้าวเปลือก เก็บรำและแกลบ
ทำความสะอาดโรงสีและลานตาก
ช่วงฤดูเก็บเกี่ยว (พ.ย.-ม.ค.) งานเยอะ มีโอที', 'Load and unload sacks of paddy and milled rice
Run the mill as the foreman shows you, feed paddy, bag bran and husks
Clean the mill and drying yard
Harvest season (Nov-Jan) is busy, with overtime', 'อายุ 18 ปีขึ้นไป
แข็งแรง ยกกระสอบ 50 กก. ได้
ไม่แพ้ฝุ่น', '18 or older
Fit, can lift 50 kg sacks
Not allergic to dust', 'ประกันสังคม
ข้าวสารเดือนละ 1 กระสอบ
มีห้องพักในโรงสี
โอทีช่วงฤดูเก็บเกี่ยว', 'Social security
A sack of rice every month
Room at the mill
Overtime in harvest season'),
(23, 'ขายของในร้านชำ คิดเงิน ทอนเงิน รับโอน
จัดของเข้าชั้น เช็ควันหมดอายุ
รับของจากรถส่งสินค้าและนับให้ตรงใบส่ง
ร้านอยู่ติดถนนใหญ่ ลูกค้าเยอะช่วงเย็น', 'Sell in a grocery shop, take cash and transfers, give change
Stock the shelves, check expiry dates
Receive deliveries and check them against the note
Shop on the main road, busiest in the evening', 'อายุ 15 ปีขึ้นไป นักเรียนทำได้
คิดเลขเร็ว ซื่อสัตย์
ทำงานได้จันทร์-ศุกร์ หรือเลือกวันได้', '15 or older, students welcome
Quick with numbers, honest
Monday-Friday, or choose your days', 'ขนมและน้ำดื่มระหว่างกะ
จ่ายทุกสัปดาห์', 'Snacks and drinks during your shift
Paid weekly'),
(24, 'ให้อาหารและน้ำไก่ไข่ 5,000 ตัว วันละ 2 รอบ
เก็บไข่ คัดไข่ร้าวออก บรรจุแผง
ทำความสะอาดโรงเรือน เก็บมูลไก่
บันทึกจำนวนไข่และไก่ป่วยให้เจ้าของทุกวัน', 'Feed and water 5,000 laying hens twice a day
Collect eggs, remove cracked ones, pack trays
Clean the henhouses, collect manure
Record egg counts and sick birds for the owner daily', 'อายุ 18 ปีขึ้นไป
ไม่แพ้ขนสัตว์และกลิ่น
ทำงานได้ทุกวัน (สลับวันหยุดกับเพื่อน)', '18 or older
Not allergic to feathers or smells
Can work any day (days off swapped with co-workers)', 'ที่พักในฟาร์ม ฟรีน้ำไฟ
ไข่ไก่ฟรีทุกวัน
ชุดและรองเท้าบูท', 'Housing on the farm, free water and power
Free eggs every day
Work clothes and boots provided')
) v(id, dt, de, qt, qe, bt, be)
where l.id = v.id and l.sample;
