// /privacy: PDPA notice. Lists only what the app really stores (supabase/migrations, localStorage keys hw.*).
// Update this page whenever a table, a stored field, or a service provider changes. Thai is the source; lo / my / en
// are AI translations for reading convenience (the note on top says the Thai version prevails).
import { Link } from "react-router"

import type { Lang } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"

type Row = { who: string; what: string; seen: string }
type Text = {
  title: string
  meta: string
  note?: string
  intro: string
  dataTitle: string
  cols: [string, string, string]
  data: Row[]
  session: string
  useTitle: string
  uses: string[]
  provTitle: string
  providers: string[] // same order as providerNames
  keepTitle: string
  keep: string
  rightsTitle: string
  rightsBefore: string
  contact: string
  rightsAfter: string
  changes: string
}

const providerNames = ["Supabase", "GitHub Pages", "Cloudflare Web Analytics", "Cloudflare Turnstile", "Google", "LINE (LY Corporation)", "CARTO / OpenStreetMap", "AI"]

const text: Record<Lang, Text> = {
  th: {
    title: "นโยบายความเป็นส่วนตัว",
    meta: "หางานเวียง (โครงการทดลอง จ.เชียงราย · เชียงใหม่) · ปรับปรุงล่าสุด 31 ธันวาคม 2569",
    intro:
      "หางานเวียงเป็นกระดานประกาศงาน: นายจ้างลงประกาศ คนหางานส่งเรซูเม่สมัคร แล้วนายจ้างโทรกลับเอง เราเก็บข้อมูลเท่าที่ต้องใช้เพื่อให้เว็บทำงาน ไม่ขายข้อมูล ไม่ใช้โฆษณา และไม่มีคุกกี้ติดตาม",
    dataTitle: "ข้อมูลที่เก็บ และใครเห็น",
    cols: ["ใคร", "ข้อมูล", "ใครเห็น"],
    data: [
      { who: "ทุกคน (ไม่ต้องเข้าสู่ระบบ)", what: "งานที่บันทึก อำเภอที่เลือก ภาษา และธีม เก็บไว้ในเครื่องของคุณเท่านั้น (localStorage) ไม่ส่งมาที่เรา", seen: "คุณคนเดียว" },
      { who: "ผู้มีบัญชี", what: "อีเมล ชื่อผู้ใช้ ประเภทบัญชี (คนหางาน / นายจ้าง) และถ้าเข้าด้วย Google หรือ LINE: ชื่อและรูปโปรไฟล์ที่บริการนั้นส่งมา · รูปโปรไฟล์ที่คุณใส่เอง (ไม่บังคับ)", seen: "คุณ และทีมงาน" },
      { who: "นายจ้างที่ลงประกาศ", what: "ชื่อร้าน ชื่อผู้ติดต่อ เบอร์โทร LINE / Messenger (ถ้ากรอก) อำเภอ ตำบล จุดบนแผนที่ (ถ้าปักหมุด) ตำแหน่งงาน ค่าจ้าง จำนวนคน เวลาทำงาน รายละเอียดงาน", seen: "ทุกคนบนเว็บ หลังทีมงานตรวจแล้ว (ตามที่คุณกดยินยอมตอนส่ง) ยกเว้นชื่อผู้ติดต่อ เบอร์โทร LINE และ Messenger ที่เห็นแค่คุณ คนในทีมร้านของคุณ และทีมงาน" },
      { who: "นายจ้าง (บัญชีของฉัน)", what: "ชื่อร้าน สาขา อำเภอ ตำบล จุดบนแผนที่ และผู้ติดต่อ (ชื่อ เบอร์โทร LINE / Messenger) ที่บันทึกไว้ เพื่อกรอกประกาศให้อัตโนมัติ และรายชื่อบัญชีในทีมร้าน", seen: "คุณ คนในทีมร้านของคุณ และทีมงาน (ขึ้นเว็บเฉพาะเมื่ออยู่ในประกาศที่คุณส่ง)" },
      { who: "นายจ้างที่ส่งคำขอให้ทีมงานช่วย", what: "ข้อความประกาศที่วางมา และรูปใบประกาศรับสมัคร", seen: "คุณ และทีมงาน (ไม่แสดงบนเว็บ ทีมงานนำไปทำเป็นประกาศให้)" },
      { who: "คนหางานที่ทำเรซูเม่", what: "ชื่อ เบอร์โทร LINE / Messenger (ถ้ากรอก) อำเภอ ภาษาที่พูดได้ เอกสารทำงาน ประเภทงานที่สนใจ ประสบการณ์ ทักษะ และข้อความแนะนำตัว และถ้าคุณกรอก: เพศ วันเกิด สัญชาติ (ไม่บังคับ · ไม่เก็บรูป) นายจ้างเห็นแค่เพศ อายุ (ปี) และสัญชาติ เมื่อคุณติ๊กให้แสดงเท่านั้น ไม่เห็นวันเกิด · ชื่อหรือเบอร์ของนายจ้างที่คุณขอให้ซ่อนเรซูเม่ (ไม่บังคับ) ใช้เพื่อซ่อนเท่านั้น นายจ้างไม่เห็นรายการนี้", seen: "คุณ และทีมงาน (ทีมงานใช้ AI ช่วยเรียบเรียงเมื่อคุณขอ) · ถ้าคุณกดเผยแพร่: นายจ้างที่มีประกาศผ่านการตรวจแล้ว เพื่อโทรหาคุณเรื่องงาน หยุดเผยแพร่หรือลบได้ทุกเมื่อ" },
      { who: "คนหางานที่สมัครงาน", what: "งานที่สมัคร วันที่ และสถานะที่นายจ้างตั้ง (ดูแล้ว / สนใจ / ยังไม่เหมาะ)", seen: "คุณ ทีมงาน และนายจ้างเจ้าของประกาศนั้น ซึ่งเห็นเรซูเม่และเบอร์โทรของคุณด้วย (การกดสมัคร = ยินยอมให้นายจ้างรายนั้นเห็น) ยกเลิกการสมัครได้" },
      { who: "ผู้มีบัญชี (การแจ้งเตือน)", what: "เรื่องที่แจ้งคุณในเว็บ เช่น ผลการสมัคร ผลตรวจเรซูเม่ มีผู้สมัครใหม่ (ไม่ใส่ชื่อหรือเบอร์ของคนอื่น) เก็บไว้จนกว่าจะลบบัญชี", seen: "คุณคนเดียว" },
      { who: "ผู้ติดต่อทีมงาน", what: "หัวข้อ รายละเอียด และช่องทางติดต่อกลับที่ให้ไว้", seen: "ทีมงาน" },
    ],
    session: "ตอนเข้าสู่ระบบ เว็บเก็บรหัสเข้าสู่ระบบ (session) ไว้ในเครื่องของคุณ เพื่อไม่ต้องเข้าใหม่ทุกครั้ง · หน้าที่มีเมนูด้านข้างใช้คุกกี้ sidebar_state (7 วัน) จำว่าเมนูเปิดหรือปิดอยู่ ไม่ใช้ติดตาม",
    useTitle: "ใช้ข้อมูลเพื่ออะไร",
    uses: [
      "แสดงประกาศงาน ให้คนหางานสมัคร และนายจ้างติดต่อกลับได้ (อาศัยความยินยอมที่นายจ้างให้ตอนส่งประกาศ)",
      "ให้บัญชีของคุณใช้งานได้: บันทึกงาน ลงประกาศ ดูและปิดประกาศของตัวเอง",
      "ตรวจประกาศ แปลภาษา และดูแลให้ประกาศปลอดภัย",
      "ตอบเรื่องที่คุณติดต่อมา",
    ],
    provTitle: "ผู้ให้บริการที่ข้อมูลผ่าน",
    providers: [
      "ฐานข้อมูล บัญชีผู้ใช้ และรูปใบประกาศ (เซิร์ฟเวอร์ที่สิงคโปร์)",
      "โฮสต์หน้าเว็บ (ได้รับ IP ของคุณตอนเปิดหน้า เหมือนเว็บทั่วไป)",
      "นับจำนวนการเข้าชมแบบรวม: หน้าที่เปิด เว็บที่มาก่อนหน้า ประเทศ เบราว์เซอร์ และความเร็วโหลด (ไม่ใช้คุกกี้ ไม่ติดตามรายบุคคล · ได้รับ IP ของคุณตอนโหลด เหมือนเว็บทั่วไป)",
      "กันบอทตอนสมัคร เข้าสู่ระบบ ลืมรหัสผ่าน และติดต่อทีมงาน (ได้รับ IP และข้อมูลเบราว์เซอร์ของคุณ เพื่อตรวจว่าไม่ใช่บอทเท่านั้น)",
      "เข้าสู่ระบบด้วย Google (เฉพาะเมื่อคุณเลือก) และ Gmail ที่เราใช้ส่งอีเมลถึงคุณ เช่น ยืนยันการสมัคร ตั้งรหัสผ่านใหม่ ตอบเรื่องที่ติดต่อมา",
      "เฉพาะเมื่อคุณเลือกเข้าสู่ระบบด้วย LINE",
      "ภาพแผนที่ (ได้รับ IP ของคุณตอนโหลดแผนที่ เหมือนเว็บทั่วไป)",
      "เครื่องมือ AI: ทีมงานอาจใช้ช่วยแยกข้อมูลและแปลภาษาลาว / พม่า / อังกฤษ จากข้อความหรือรูปใบประกาศที่นายจ้างส่งมา และช่วยตรวจเรซูเม่ที่กดเผยแพร่ (ไม่ส่งเบอร์โทรให้ AI) คนในทีมงานเป็นผู้ตัดสินเสมอ",
    ],
    keepTitle: "เก็บนานแค่ไหน",
    keep: "เก็บจนกว่าคุณจะขอลบ ประกาศที่ปิดแล้วหรือไม่ผ่านการตรวจจะไม่แสดงบนเว็บ แต่ยังอยู่ในระบบจนกว่าจะขอลบ · รูปใบประกาศที่ส่งให้ทีมงานช่วย ลบเมื่อทีมงานปิดคำขอ",
    rightsTitle: "สิทธิ์ของคุณ (พ.ร.บ.คุ้มครองข้อมูลส่วนบุคคล 2562)",
    rightsBefore: "ขอดู ขอสำเนา ขอแก้ ขอลบ หรือถอนความยินยอมได้ทุกเมื่อ (ถอนความยินยอม = นำประกาศออกจากเว็บ) แจ้งผ่าน",
    contact: "ติดต่อทีมงาน",
    rightsAfter: "เราจะดำเนินการภายใน 30 วัน ถ้าไม่พอใจ ร้องเรียนได้ที่สำนักงานคณะกรรมการคุ้มครองข้อมูลส่วนบุคคล (สคส.)",
    changes: "ถ้าเราเปลี่ยนวิธีเก็บหรือใช้ข้อมูล จะแก้หน้านี้และวันที่ด้านบน",
  },
  en: {
    title: "Privacy policy",
    meta: "HaNganWiang (trial project, Chiang Rai · Chiang Mai) · Last updated 31 December 2026",
    note: "Translated for convenience. If this differs from the Thai version, the Thai version applies.",
    intro:
      "HaNganWiang is a job board: employers post jobs, job seekers apply with a résumé, and employers call them back. We keep only the data the site needs to work. We don't sell data, show ads or use tracking cookies.",
    dataTitle: "What we keep, and who sees it",
    cols: ["Who", "Data", "Who sees it"],
    data: [
      { who: "Everyone (no login)", what: "Saved jobs, chosen district, language and theme, kept only on your device (localStorage), never sent to us", seen: "Only you" },
      { who: "Account holders", what: "Email, username, account type (job seeker / employer), and with Google or LINE login: the name and profile picture that service sends. A profile photo you add yourself (optional)", seen: "You and the team" },
      { who: "Employers who post", what: "Shop name, contact name, phone, LINE / Messenger (if given), district, subdistrict, map pin (if set), job title, wage, headcount, hours, job details", seen: "Everyone on the site, after the team checks it (as you agreed when sending), except the contact name, phone, LINE and Messenger, which only you, the accounts in your business team and our team see" },
      { who: "Employers (My account)", what: "Shop name, branches, district, subdistrict, map pin and contacts (name, phone, LINE / Messenger) you save, to fill in your listings for you, and the accounts in your business team", seen: "You, your business team and our team (shown on the site only inside a listing you send)" },
      { who: "Employers asking the team for help", what: "The pasted job text and the photo of the hiring sign", seen: "You and the team (not shown on the site; the team turns it into a listing)" },
      { who: "Job seekers with a résumé", what: "Name, phone, LINE / Messenger (if given), district, languages, work documents, job types wanted, experience, skills and the intro text; if you fill them in, gender, date of birth and nationality (optional; no photo). Employers see only gender, age in years and nationality, and only if you tick to show them; never your date of birth. Names or phone numbers of employers you ask us to hide your résumé from (optional): used only for hiding, never shown to employers", seen: "You and the team (the team uses AI to rewrite it when you ask) · if you publish it: employers with a listing the team has approved, to call you about work. Stop or delete it at any time" },
      { who: "Job seekers who apply", what: "The job applied to, the date, and the status the employer sets (seen / interested / not a fit yet)", seen: "You, the team, and that listing's employer, who also sees your résumé and phone (applying = consent for that employer). You can withdraw." },
      { who: "Account holders (notifications)", what: "What we tell you in the app, such as application updates, your résumé check, or a new applicant (no one else's name or phone). Kept until you delete your account.", seen: "Only you" },
      { who: "People contacting the team", what: "Topic, details and the contact you gave for a reply", seen: "The team" },
    ],
    session: "When you log in, the site keeps a login session on your device so you don't have to log in every time. · Pages with a side menu use a cookie, sidebar_state (7 days), to remember whether the menu is open. It is not used for tracking.",
    useTitle: "What we use it for",
    uses: [
      "Showing job listings so job seekers can apply and employers can call them back (based on the consent employers give when posting)",
      "Making your account work: saving jobs, posting, viewing and closing your own listings",
      "Checking listings, translating, and keeping listings safe",
      "Answering what you send us",
    ],
    provTitle: "Service providers the data passes through",
    providers: [
      "Database, user accounts and sign photos (servers in Singapore)",
      "Hosting the website (it receives your IP address when you open a page, like any website)",
      "Counting visits in total: pages opened, referring site, country, browser and load speed (no cookies, no tracking of individuals; it receives your IP address on load, like any website)",
      "Blocking bots when you sign up, log in, reset a password or contact the team (it receives your IP address and browser details, only to check you're not a bot)",
      "Logging in with Google (only if you choose it), and Gmail, which we use to email you: sign-up confirmation, password reset and replies to what you send us",
      "Only if you choose to log in with LINE",
      "Map images (they receive your IP address when the map loads, like any website)",
      "AI tools: the team may use them to pull out details and translate into Lao / Burmese / English from text or sign photos employers send, and to help check published résumés (your phone number is not sent to AI). A team member always decides.",
    ],
    keepTitle: "How long we keep it",
    keep: "Until you ask us to delete it. Closed or rejected listings are not shown on the site but stay in the system until you ask us to delete them. Sign photos sent for the team's help are deleted when the team closes the request.",
    rightsTitle: "Your rights (Thailand's Personal Data Protection Act 2019)",
    rightsBefore: "You can ask to see, copy, correct or delete your data, or withdraw consent, at any time (withdrawing consent = taking the listing off the site). Tell us through",
    contact: "Contact the team",
    rightsAfter: "We will act within 30 days. If you are not satisfied, you can complain to the Personal Data Protection Committee office (PDPC).",
    changes: "If we change how we keep or use data, we will update this page and the date above.",
  },
  lo: {
    title: "ນະໂຍບາຍຄວາມເປັນສ່ວນຕົວ",
    meta: "ຫາງານວຽງ (ໂຄງການທົດລອງ ແຂວງຊຽງຣາຍ · ຊຽງໃໝ່) · ປັບປຸງລ່າສຸດ 31 ທັນວາ 2026",
    note: "ແປເພື່ອຄວາມສະດວກ ຖ້າຂັດກັບສະບັບພາສາໄທ ໃຫ້ຖືສະບັບພາສາໄທ",
    intro:
      "ຫາງານວຽງເປັນກະດານປະກາດວຽກ: ນາຍຈ້າງລົງປະກາດ ຄົນຊອກວຽກສົ່ງຊີວະປະຫວັດສະໝັກ ແລ້ວນາຍຈ້າງໂທກັບເອງ ພວກເຮົາເກັບຂໍ້ມູນເທົ່າທີ່ຕ້ອງໃຊ້ເພື່ອໃຫ້ເວັບເຮັດວຽກ ບໍ່ຂາຍຂໍ້ມູນ ບໍ່ໃຊ້ໂຄສະນາ ແລະ ບໍ່ມີຄຸກກີ້ຕິດຕາມ",
    dataTitle: "ຂໍ້ມູນທີ່ເກັບ ແລະ ໃຜເຫັນ",
    cols: ["ໃຜ", "ຂໍ້ມູນ", "ໃຜເຫັນ"],
    data: [
      { who: "ທຸກຄົນ (ບໍ່ຕ້ອງເຂົ້າສູ່ລະບົບ)", what: "ວຽກທີ່ບັນທຶກ ເມືອງທີ່ເລືອກ ພາສາ ແລະ ທີມ ເກັບໄວ້ໃນເຄື່ອງຂອງທ່ານເທົ່ານັ້ນ (localStorage) ບໍ່ສົ່ງມາຫາພວກເຮົາ", seen: "ທ່ານຜູ້ດຽວ" },
      { who: "ຜູ້ມີບັນຊີ", what: "ອີເມວ ຊື່ຜູ້ໃຊ້ ປະເພດບັນຊີ (ຄົນຊອກວຽກ / ນາຍຈ້າງ) ແລະ ຖ້າເຂົ້າດ້ວຍ Google ຫຼື LINE: ຊື່ ແລະ ຮູບໂປຣໄຟລ໌ທີ່ບໍລິການນັ້ນສົ່ງມາ · ຮູບໂປຣໄຟລ໌ທີ່ທ່ານໃສ່ເອງ (ບໍ່ບັງຄັບ)", seen: "ທ່ານ ແລະ ທີມງານ" },
      { who: "ນາຍຈ້າງທີ່ລົງປະກາດ", what: "ຊື່ຮ້ານ ຊື່ຜູ້ຕິດຕໍ່ ເບີໂທ LINE / Messenger (ຖ້າໃສ່) ເມືອງ ຕາແສງ ຈຸດໃນແຜນທີ່ (ຖ້າປັກໝຸດ) ຕຳແໜ່ງວຽກ ຄ່າຈ້າງ ຈຳນວນຄົນ ເວລາເຮັດວຽກ ລາຍລະອຽດວຽກ", seen: "ທຸກຄົນໃນເວັບ ຫຼັງທີມງານກວດແລ້ວ (ຕາມທີ່ທ່ານກົດຍິນຍອມຕອນສົ່ງ) ຍົກເວັ້ນຊື່ຜູ້ຕິດຕໍ່ ເບີໂທ LINE ແລະ Messenger ທີ່ເຫັນແຕ່ທ່ານ ຄົນໃນທີມຮ້ານຂອງທ່ານ ແລະ ທີມງານ" },
      { who: "ນາຍຈ້າງ (ບັນຊີຂອງຂ້ອຍ)", what: "ຊື່ຮ້ານ ສາຂາ ເມືອງ ຕາແສງ ຈຸດໃນແຜນທີ່ ແລະ ຜູ້ຕິດຕໍ່ (ຊື່ ເບີໂທ LINE / Messenger) ທີ່ບັນທຶກໄວ້ ເພື່ອຕື່ມປະກາດໃຫ້ອັດຕະໂນມັດ ແລະ ລາຍຊື່ບັນຊີໃນທີມຮ້ານ", seen: "ທ່ານ ຄົນໃນທີມຮ້ານຂອງທ່ານ ແລະ ທີມງານ (ຂຶ້ນເວັບສະເພາະເມື່ອຢູ່ໃນປະກາດທີ່ທ່ານສົ່ງ)" },
      { who: "ນາຍຈ້າງທີ່ຂໍໃຫ້ທີມງານຊ່ວຍ", what: "ຂໍ້ຄວາມປະກາດທີ່ວາງມາ ແລະ ຮູບປ້າຍຮັບສະໝັກ", seen: "ທ່ານ ແລະ ທີມງານ (ບໍ່ສະແດງໃນເວັບ ທີມງານນຳໄປເຮັດເປັນປະກາດໃຫ້)" },
      { who: "ຄົນຊອກວຽກທີ່ເຮັດຊີວະປະຫວັດ", what: "ຊື່ ເບີໂທ LINE / Messenger (ຖ້າໃສ່) ເມືອງ ພາສາທີ່ເວົ້າໄດ້ ເອກະສານເຮັດວຽກ ປະເພດວຽກທີ່ສົນໃຈ ປະສົບການ ທັກສະ ແລະ ຂໍ້ຄວາມແນະນຳຕົວ ແລະ ຖ້າທ່ານຕື່ມ: ເພດ ວັນເກີດ ສັນຊາດ (ບໍ່ບັງຄັບ · ບໍ່ເກັບຮູບ) ນາຍຈ້າງເຫັນແຕ່ເພດ ອາຍຸ (ປີ) ແລະ ສັນຊາດ ເມື່ອທ່ານຕິກໃຫ້ສະແດງເທົ່ານັ້ນ ບໍ່ເຫັນວັນເກີດ · ຊື່ ຫຼື ເບີຂອງນາຍຈ້າງທີ່ທ່ານຂໍໃຫ້ເຊື່ອງຊີວະປະຫວັດ (ບໍ່ບັງຄັບ) ໃຊ້ເພື່ອເຊື່ອງເທົ່ານັ້ນ ນາຍຈ້າງບໍ່ເຫັນລາຍການນີ້", seen: "ທ່ານ ແລະ ທີມງານ (ທີມງານໃຊ້ AI ຊ່ວຍຮຽບຮຽງເມື່ອທ່ານຂໍ) · ຖ້າທ່ານກົດເຜີຍແຜ່: ນາຍຈ້າງທີ່ມີປະກາດຜ່ານການກວດແລ້ວ ເພື່ອໂທຫາທ່ານເລື່ອງວຽກ ຢຸດ ຫຼື ລຶບໄດ້ທຸກເມື່ອ" },
      { who: "ຄົນຊອກວຽກທີ່ສະໝັກວຽກ", what: "ວຽກທີ່ສະໝັກ ວັນທີ ແລະ ສະຖານະທີ່ນາຍຈ້າງຕັ້ງ (ເບິ່ງແລ້ວ / ສົນໃຈ / ຍັງບໍ່ເໝາະ)", seen: "ທ່ານ ທີມງານ ແລະ ນາຍຈ້າງເຈົ້າຂອງປະກາດນັ້ນ ເຊິ່ງເຫັນຊີວະປະຫວັດ ແລະ ເບີໂທຂອງທ່ານນຳ (ການກົດສະໝັກ = ຍິນຍອມໃຫ້ນາຍຈ້າງລາຍນັ້ນເຫັນ) ຍົກເລີກການສະໝັກໄດ້" },
      { who: "ຜູ້ມີບັນຊີ (ການແຈ້ງເຕືອນ)", what: "ເລື່ອງທີ່ແຈ້ງທ່ານໃນເວັບ ເຊັ່ນ ຜົນການສະໝັກ ຜົນກວດຊີວະປະຫວັດ ມີຜູ້ສະໝັກໃໝ່ (ບໍ່ໃສ່ຊື່ຫຼືເບີຂອງຄົນອື່ນ) ເກັບໄວ້ຈົນກວ່າຈະລຶບບັນຊີ", seen: "ທ່ານຄົນດຽວ" },
      { who: "ຜູ້ຕິດຕໍ່ທີມງານ", what: "ຫົວຂໍ້ ລາຍລະອຽດ ແລະ ຊ່ອງທາງຕິດຕໍ່ກັບທີ່ໃຫ້ໄວ້", seen: "ທີມງານ" },
    ],
    session: "ຕອນເຂົ້າສູ່ລະບົບ ເວັບເກັບລະຫັດເຂົ້າສູ່ລະບົບ (session) ໄວ້ໃນເຄື່ອງຂອງທ່ານ ເພື່ອບໍ່ຕ້ອງເຂົ້າໃໝ່ທຸກເທື່ອ · ໜ້າທີ່ມີເມນູດ້ານຂ້າງໃຊ້ຄຸກກີ້ sidebar_state (7 ວັນ) ເພື່ອຈື່ວ່າເມນູເປີດ ຫຼື ປິດຢູ່ ບໍ່ໃຊ້ຕິດຕາມ",
    useTitle: "ໃຊ້ຂໍ້ມູນເພື່ອຫຍັງ",
    uses: [
      "ສະແດງປະກາດວຽກ ໃຫ້ຄົນຊອກວຽກສະໝັກ ແລະ ນາຍຈ້າງຕິດຕໍ່ກັບໄດ້ (ອີງຕາມການຍິນຍອມທີ່ນາຍຈ້າງໃຫ້ຕອນສົ່ງປະກາດ)",
      "ໃຫ້ບັນຊີຂອງທ່ານໃຊ້ງານໄດ້: ບັນທຶກວຽກ ລົງປະກາດ ເບິ່ງ ແລະ ປິດປະກາດຂອງຕົນເອງ",
      "ກວດປະກາດ ແປພາສາ ແລະ ດູແລໃຫ້ປະກາດປອດໄພ",
      "ຕອບເລື່ອງທີ່ທ່ານຕິດຕໍ່ມາ",
    ],
    provTitle: "ຜູ້ໃຫ້ບໍລິການທີ່ຂໍ້ມູນຜ່ານ",
    providers: [
      "ຖານຂໍ້ມູນ ບັນຊີຜູ້ໃຊ້ ແລະ ຮູບປ້າຍ (ເຊີບເວີຢູ່ສິງກະໂປ)",
      "ໂຮສໜ້າເວັບ (ໄດ້ຮັບ IP ຂອງທ່ານຕອນເປີດໜ້າ ຄືກັບເວັບທົ່ວໄປ)",
      "ນັບຈຳນວນການເຂົ້າຊົມແບບລວມ: ໜ້າທີ່ເປີດ ເວັບທີ່ມາກ່ອນໜ້າ ປະເທດ ບຣາວເຊີ ແລະ ຄວາມໄວໃນການໂຫຼດ (ບໍ່ໃຊ້ຄຸກກີ້ ບໍ່ຕິດຕາມລາຍບຸກຄົນ · ໄດ້ຮັບ IP ຂອງທ່ານຕອນໂຫຼດ ຄືກັບເວັບທົ່ວໄປ)",
      "ກັນບອດຕອນສະໝັກ ເຂົ້າສູ່ລະບົບ ລືມລະຫັດຜ່ານ ແລະ ຕິດຕໍ່ທີມງານ (ໄດ້ຮັບ IP ແລະ ຂໍ້ມູນບຣາວເຊີຂອງທ່ານ ເພື່ອກວດວ່າບໍ່ແມ່ນບອດເທົ່ານັ້ນ)",
      "ເຂົ້າສູ່ລະບົບດ້ວຍ Google (ສະເພາະເມື່ອທ່ານເລືອກ) ແລະ Gmail ທີ່ພວກເຮົາໃຊ້ສົ່ງອີເມວຫາທ່ານ ເຊັ່ນ ຢືນຢັນການສະໝັກ ຕັ້ງລະຫັດຜ່ານໃໝ່ ຕອບເລື່ອງທີ່ຕິດຕໍ່ມາ",
      "ສະເພາະເມື່ອທ່ານເລືອກເຂົ້າສູ່ລະບົບດ້ວຍ LINE",
      "ພາບແຜນທີ່ (ໄດ້ຮັບ IP ຂອງທ່ານຕອນໂຫຼດແຜນທີ່ ຄືກັບເວັບທົ່ວໄປ)",
      "ເຄື່ອງມື AI: ທີມງານອາດໃຊ້ຊ່ວຍແຍກຂໍ້ມູນ ແລະ ແປພາສາລາວ / ມຽນມາ / ອັງກິດ ຈາກຂໍ້ຄວາມ ຫຼື ຮູບປ້າຍທີ່ນາຍຈ້າງສົ່ງມາ ແລະ ຊ່ວຍກວດຊີວະປະຫວັດທີ່ກົດເຜີຍແຜ່ (ບໍ່ສົ່ງເບີໂທໃຫ້ AI) ຄົນໃນທີມງານເປັນຜູ້ຕັດສິນສະເໝີ",
    ],
    keepTitle: "ເກັບດົນປານໃດ",
    keep: "ເກັບຈົນກວ່າທ່ານຈະຂໍລຶບ ປະກາດທີ່ປິດແລ້ວ ຫຼື ບໍ່ຜ່ານການກວດຈະບໍ່ສະແດງໃນເວັບ ແຕ່ຍັງຢູ່ໃນລະບົບຈົນກວ່າຈະຂໍລຶບ · ຮູບປ້າຍທີ່ສົ່ງໃຫ້ທີມງານຊ່ວຍ ລຶບເມື່ອທີມງານປິດຄຳຂໍ",
    rightsTitle: "ສິດຂອງທ່ານ (ກົດໝາຍປົກປ້ອງຂໍ້ມູນສ່ວນບຸກຄົນຂອງໄທ 2562)",
    rightsBefore: "ຂໍເບິ່ງ ຂໍສຳເນົາ ຂໍແກ້ ຂໍລຶບ ຫຼື ຖອນການຍິນຍອມໄດ້ທຸກເວລາ (ຖອນການຍິນຍອມ = ເອົາປະກາດອອກຈາກເວັບ) ແຈ້ງຜ່ານ",
    contact: "ຕິດຕໍ່ທີມງານ",
    rightsAfter: "ພວກເຮົາຈະດຳເນີນການພາຍໃນ 30 ວັນ ຖ້າບໍ່ພໍໃຈ ຮ້ອງຮຽນໄດ້ທີ່ສຳນັກງານຄະນະກຳມະການປົກປ້ອງຂໍ້ມູນສ່ວນບຸກຄົນ (ສຄສ.) ຂອງໄທ",
    changes: "ຖ້າພວກເຮົາປ່ຽນວິທີເກັບ ຫຼື ໃຊ້ຂໍ້ມູນ ຈະແກ້ໜ້ານີ້ ແລະ ວັນທີດ້ານເທິງ",
  },
  my: {
    title: "ကိုယ်ရေးအချက်အလက်မူဝါဒ",
    meta: "HaNganWiang (စမ်းသပ်စီမံကိန်း၊ ချင်းရိုင် · ချင်းမိုင်) · နောက်ဆုံးပြင်ဆင်ချိန် ၂၀၂၆ ဒီဇင်ဘာ ၃၁",
    note: "အဆင်ပြေစေရန် ဘာသာပြန်ထားခြင်းဖြစ်သည်။ ထိုင်းဘာသာမူနှင့် ကွဲလွဲပါက ထိုင်းဘာသာမူကို အတည်ယူပါ။",
    intro:
      "HaNganWiang သည် အလုပ်ကြော်ငြာဘုတ်ဖြစ်သည်- အလုပ်ရှင်များက ကြော်ငြာတင်ပြီး အလုပ်ရှာသူများက ကိုယ်ရေးရာဇဝင်ဖြင့် လျှောက်ကာ အလုပ်ရှင်က ပြန်ဖုန်းဆက်သည်။ ဝဘ်ဆိုက်အလုပ်လုပ်ရန် လိုအပ်သော အချက်အလက်သာ သိမ်းသည်။ အချက်အလက် မရောင်းပါ၊ ကြော်ငြာ မပြပါ၊ ခြေရာခံ cookie မသုံးပါ။",
    dataTitle: "သိမ်းသော အချက်အလက်နှင့် မည်သူမြင်နိုင်သနည်း",
    cols: ["မည်သူ", "အချက်အလက်", "မြင်နိုင်သူ"],
    data: [
      { who: "လူတိုင်း (အကောင့်ဝင်ရန်မလို)", what: "သိမ်းထားသောအလုပ်၊ ရွေးထားသောခရိုင်၊ ဘာသာစကားနှင့် theme ကို သင့်စက်တွင်သာ သိမ်းသည် (localStorage)၊ ကျွန်ုပ်တို့ထံ မပို့ပါ", seen: "သင်တစ်ဦးတည်း" },
      { who: "အကောင့်ရှိသူများ", what: "အီးမေးလ်၊ အသုံးပြုသူအမည်၊ အကောင့်အမျိုးအစား (အလုပ်ရှာသူ / အလုပ်ရှင်) နှင့် Google သို့မဟုတ် LINE ဖြင့်ဝင်ပါက ထိုဝန်ဆောင်မှုက ပို့သော အမည်နှင့် ပရိုဖိုင်ပုံ · သင်ကိုယ်တိုင်ထည့်သော ပရိုဖိုင်ပုံ (မထည့်လည်းရ)", seen: "သင်နှင့် အဖွဲ့" },
      { who: "ကြော်ငြာတင်သော အလုပ်ရှင်များ", what: "ဆိုင်အမည်၊ ဆက်သွယ်ရမည့်သူအမည်၊ ဖုန်း၊ LINE / Messenger (ထည့်ပါက)၊ ခရိုင်၊ ကျေးရွာအုပ်စု၊ မြေပုံပေါ်ရှိနေရာ (ချိတ်ထားပါက)၊ ရာထူး၊ လုပ်ခ၊ လူဦးရေ၊ အလုပ်ချိန်၊ အလုပ်အသေးစိတ်", seen: "အဖွဲ့စစ်ဆေးပြီးနောက် ဝဘ်ဆိုက်ရှိ လူတိုင်း (ပို့စဉ် သင်သဘောတူထားသည့်အတိုင်း)၊ ဆက်သွယ်ရမည့်သူအမည်၊ ဖုန်း၊ LINE နှင့် Messenger ကိုမူ သင်၊ သင့်ဆိုင်အဖွဲ့ဝင်များနှင့် HaNganWiang အဖွဲ့သာ မြင်သည်" },
      { who: "အလုပ်ရှင် (ကျွန်ုပ်၏အကောင့်)", what: "ကြော်ငြာများကို အလိုအလျောက်ဖြည့်ရန် သိမ်းထားသော ဆိုင်အမည်၊ ဆိုင်ခွဲ၊ ခရိုင်၊ ကျေးရွာအုပ်စု၊ မြေပုံပေါ်ရှိနေရာနှင့် ဆက်သွယ်ရမည့်သူ (အမည်၊ ဖုန်း၊ LINE / Messenger)၊ ဆိုင်အဖွဲ့ရှိ အကောင့်စာရင်း", seen: "သင်၊ သင့်ဆိုင်အဖွဲ့ဝင်များနှင့် HaNganWiang အဖွဲ့ (သင်ပို့သော ကြော်ငြာထဲတွင်သာ ဝဘ်ဆိုက်ပေါ်ပြသည်)" },
      { who: "အဖွဲ့ထံ အကူအညီတောင်းသော အလုပ်ရှင်များ", what: "ကူးထည့်ထားသော ကြော်ငြာစာသားနှင့် အလုပ်ခေါ်ဆိုင်းဘုတ်ပုံ", seen: "သင်နှင့် အဖွဲ့ (ဝဘ်ဆိုက်တွင် မပြပါ၊ အဖွဲ့က ကြော်ငြာအဖြစ် ပြုလုပ်ပေးသည်)" },
      { who: "ကိုယ်ရေးရာဇဝင်ရေးသော အလုပ်ရှာသူများ", what: "အမည်၊ ဖုန်း၊ LINE / Messenger (ထည့်ပါက)၊ ခရိုင်၊ ပြောနိုင်သောဘာသာ၊ အလုပ်စာရွက်စာတမ်း၊ စိတ်ဝင်စားသော အလုပ်အမျိုးအစား၊ အတွေ့အကြုံ၊ ကျွမ်းကျင်မှုနှင့် မိတ်ဆက်စာ၊ ဖြည့်ပါက ကျား/မ၊ မွေးနေ့နှင့် နိုင်ငံသား (မဖြည့်လည်းရ၊ ဓာတ်ပုံ မသိမ်းပါ)။ သင်ပြရန် ရွေးမှသာ အလုပ်ရှင်သည် ကျား/မ၊ အသက် (နှစ်) နှင့် နိုင်ငံသားကို မြင်ရပြီး မွေးနေ့ကို မမြင်ရပါ · ကိုယ်ရေးရာဇဝင်ကို ဖျောက်ထားရန် သင်ထည့်သော အလုပ်ရှင်အမည် သို့မဟုတ် ဖုန်း (မထည့်လည်းရ) ကို ဖျောက်ရန်သာ သုံးပြီး အလုပ်ရှင်များ မမြင်ရပါ", seen: "သင်နှင့် အဖွဲ့ (သင်တောင်းဆိုလျှင် အဖွဲ့က AI ဖြင့် ပြန်စီပေးသည်) · ထုတ်ပြန်ပါက: အလုပ်ကိစ္စ ဖုန်းဆက်ရန် စစ်ဆေးပြီးသော ကြော်ငြာရှိသည့် အလုပ်ရှင်များ။ အချိန်မရွေး ရပ်ဆိုင်း သို့မဟုတ် ဖျက်နိုင်သည်" },
      { who: "အလုပ်လျှောက်သော အလုပ်ရှာသူများ", what: "လျှောက်ထားသောအလုပ်၊ ရက်စွဲနှင့် အလုပ်ရှင်သတ်မှတ်သော အခြေအနေ (ကြည့်ပြီး / စိတ်ဝင်စား / မသင့်တော်သေးပါ)", seen: "သင်၊ အဖွဲ့နှင့် ထိုကြော်ငြာ၏ အလုပ်ရှင် (သင့်ကိုယ်ရေးရာဇဝင်နှင့် ဖုန်းကိုလည်း မြင်သည်၊ လျှောက်ခြင်း = ထိုအလုပ်ရှင်အား သဘောတူခြင်း)။ ပြန်ရုပ်သိမ်းနိုင်သည်" },
      { who: "အကောင့်ရှိသူများ (အသိပေးချက်)", what: "လျှောက်လွှာရလဒ်၊ ကိုယ်ရေးရာဇဝင် စစ်ဆေးမှုရလဒ်၊ လျှောက်ထားသူအသစ် စသည်ဖြင့် ဝက်ဘ်ပေါ်တွင် သင့်ကို အသိပေးသည့်အရာများ (အခြားသူ၏ အမည် သို့မဟုတ် ဖုန်း မပါ)။ အကောင့်ဖျက်သည်အထိ သိမ်းထားသည်", seen: "သင်တစ်ဦးတည်း" },
      { who: "အဖွဲ့ကို ဆက်သွယ်သူများ", what: "ခေါင်းစဉ်၊ အသေးစိတ်နှင့် ပြန်ဆက်သွယ်ရန် ပေးထားသောနည်းလမ်း", seen: "အဖွဲ့" },
    ],
    session: "အကောင့်ဝင်သောအခါ အကြိမ်တိုင်း ပြန်မဝင်ရစေရန် login session ကို သင့်စက်တွင် သိမ်းထားသည်။ · ဘေးမီနူးပါသော စာမျက်နှာများတွင် မီနူး ဖွင့်ထား/ပိတ်ထားကို မှတ်ရန် sidebar_state cookie (၇ ရက်) ကို သုံးသည်။ ခြေရာခံရန် မသုံးပါ။",
    useTitle: "အချက်အလက်ကို ဘာအတွက် သုံးသနည်း",
    uses: [
      "အလုပ်ရှာသူများ လျှောက်နိုင်ပြီး အလုပ်ရှင်များ ပြန်ဆက်သွယ်နိုင်ရန် ကြော်ငြာများပြသခြင်း (ကြော်ငြာတင်စဉ် အလုပ်ရှင်ပေးသော သဘောတူညီချက်အပေါ် အခြေခံသည်)",
      "သင့်အကောင့် အလုပ်လုပ်စေရန်- အလုပ်သိမ်းခြင်း၊ ကြော်ငြာတင်ခြင်း၊ မိမိကြော်ငြာ ကြည့်ခြင်း/ပိတ်ခြင်း",
      "ကြော်ငြာစစ်ဆေးခြင်း၊ ဘာသာပြန်ခြင်းနှင့် ကြော်ငြာများ ဘေးကင်းအောင် စောင့်ရှောက်ခြင်း",
      "သင်ဆက်သွယ်လာသည်များကို ဖြေကြားခြင်း",
    ],
    provTitle: "အချက်အလက် ဖြတ်သန်းသော ဝန်ဆောင်မှုပေးသူများ",
    providers: [
      "ဒေတာဘေ့စ်၊ အသုံးပြုသူအကောင့်နှင့် ဆိုင်းဘုတ်ပုံများ (စင်္ကာပူရှိ ဆာဗာ)",
      "ဝဘ်ဆိုက် hosting (ဝဘ်ဆိုက်တိုင်းကဲ့သို့ စာမျက်နှာဖွင့်ချိန်တွင် သင့် IP ကို ရရှိသည်)",
      "ဝဘ်ဆိုက်လာရောက်မှု စုစုပေါင်းကို ရေတွက်ရန်- ဖွင့်သောစာမျက်နှာ၊ လာရာဝဘ်ဆိုက်၊ နိုင်ငံ၊ browser နှင့် ဖွင့်ချိန်အမြန်နှုန်း (cookie မသုံးပါ၊ လူတစ်ဦးချင်းကို ခြေရာမခံပါ။ ဝဘ်ဆိုက်တိုင်းကဲ့သို့ ဖွင့်ချိန်တွင် သင့် IP ကို ရရှိသည်)",
      "စာရင်းသွင်းချိန်၊ အကောင့်ဝင်ချိန်၊ စကားဝှက်မေ့ချိန်နှင့် အဖွဲ့ကို ဆက်သွယ်ချိန်တွင် ဘော့များကို တားဆီးရန် (ဘော့ ဟုတ်မဟုတ် စစ်ဆေးရန်အတွက်သာ သင့် IP နှင့် browser အချက်အလက်ကို ရရှိသည်)",
      "Google ဖြင့် အကောင့်ဝင်ခြင်း (ရွေးချယ်မှသာ) နှင့် သင့်ထံ အီးမေးလ်ပို့ရန် ကျွန်ုပ်တို့သုံးသော Gmail (စာရင်းသွင်းမှု အတည်ပြုခြင်း၊ စကားဝှက်အသစ်သတ်မှတ်ခြင်း၊ ဆက်သွယ်လာသည်ကို ဖြေကြားခြင်း)",
      "LINE ဖြင့် အကောင့်ဝင်ရန် ရွေးချယ်မှသာ",
      "မြေပုံပုံများ (ဝဘ်ဆိုက်တိုင်းကဲ့သို့ မြေပုံဖွင့်ချိန်တွင် သင့် IP ကို ရရှိသည်)",
      "AI ကိရိယာများ- အလုပ်ရှင်ပို့သော စာသား သို့မဟုတ် ဆိုင်းဘုတ်ပုံမှ အချက်အလက်ခွဲထုတ်ရန်နှင့် လာအို / မြန်မာ / အင်္ဂလိပ်ဘာသာပြန်ရန် အဖွဲ့က သုံးနိုင်သည်။ ထုတ်ပြန်ထားသော ကိုယ်ရေးရာဇဝင်များ စစ်ဆေးရာတွင်လည်း ကူညီရန် သုံးနိုင်သည် (ဖုန်းနံပါတ်ကို AI ထံ မပို့ပါ)။ အဖွဲ့ဝင်တစ်ဦးက အမြဲ ဆုံးဖြတ်သည်",
    ],
    keepTitle: "မည်မျှကြာ သိမ်းသနည်း",
    keep: "သင်ဖျက်ရန် မတောင်းဆိုမချင်း သိမ်းထားသည်။ ပိတ်ပြီး သို့မဟုတ် စစ်ဆေးမှုမအောင်သော ကြော်ငြာများကို ဝဘ်ဆိုက်တွင် မပြသော်လည်း ဖျက်ရန်မတောင်းမချင်း စနစ်တွင် ရှိနေသည်။ အဖွဲ့ကူညီရန် ပို့ထားသော ဆိုင်းဘုတ်ပုံများကို တောင်းဆိုမှု ပိတ်သောအခါ ဖျက်သည်။",
    rightsTitle: "သင့်အခွင့်အရေး (ထိုင်းနိုင်ငံ ကိုယ်ရေးအချက်အလက်ကာကွယ်ရေးဥပဒေ ၂၀၁၉)",
    rightsBefore: "သင့်အချက်အလက်ကို ကြည့်ရန်၊ မိတ္တူရယူရန်၊ ပြင်ရန်၊ ဖျက်ရန် သို့မဟုတ် သဘောတူညီချက် ရုပ်သိမ်းရန် အချိန်မရွေး တောင်းဆိုနိုင်သည် (ရုပ်သိမ်းခြင်း = ကြော်ငြာကို ဝဘ်ဆိုက်မှ ဖယ်ရှားခြင်း)။ အကြောင်းကြားရန်-",
    contact: "အဖွဲ့ကို ဆက်သွယ်ရန်",
    rightsAfter: "ရက် ၃၀ အတွင်း ဆောင်ရွက်ပေးမည်။ မကျေနပ်ပါက ထိုင်းနိုင်ငံ ကိုယ်ရေးအချက်အလက်ကာကွယ်ရေးကော်မတီရုံး (PDPC) သို့ တိုင်ကြားနိုင်သည်။",
    changes: "အချက်အလက် သိမ်းပုံ သို့မဟုတ် သုံးပုံ ပြောင်းလဲပါက ဤစာမျက်နှာနှင့် အထက်ပါရက်စွဲကို ပြင်ပါမည်။",
  },
}

export function PrivacyPage() {
  const { lang } = usePrefs()
  const x = text[lang]
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-8 px-4 py-8 text-[15px] leading-relaxed lg:px-6">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold">{x.title}</h1>
        <p className="text-sm text-muted-foreground">{x.meta}</p>
        {x.note && <p className="mt-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">{x.note}</p>}
      </header>

      <p>{x.intro}</p>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">{x.dataTitle}</h2>
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm">
            <thead className="bg-muted text-left">
              <tr>
                {x.cols.map((c) => (
                  <th key={c} className="p-3 font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {x.data.map((d) => (
                <tr key={d.who} className="align-top">
                  <td className="p-3 font-medium">{d.who}</td>
                  <td className="p-3">{d.what}</td>
                  <td className="p-3 text-muted-foreground">{d.seen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-muted-foreground">{x.session}</p>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-semibold">{x.useTitle}</h2>
        <ul className="list-disc space-y-1 pl-5">
          {x.uses.map((u) => (
            <li key={u}>{u}</li>
          ))}
        </ul>
      </section>

      <section className="grid gap-3">
        <h2 className="text-lg font-semibold">{x.provTitle}</h2>
        <ul className="divide-y rounded-xl border text-sm">
          {providerNames.map((name, i) => (
            <li key={name} className="grid gap-0.5 p-3 sm:grid-cols-[12rem_1fr]">
              <span className="font-medium">{name}</span>
              <span className="text-muted-foreground">{x.providers[i]}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-semibold">{x.keepTitle}</h2>
        <p>{x.keep}</p>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-semibold">{x.rightsTitle}</h2>
        <p>
          {x.rightsBefore}{" "}
          <Link to="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
            {x.contact}
          </Link>{" "}
          {x.rightsAfter}
        </p>
      </section>

      <p className="text-sm text-muted-foreground">{x.changes}</p>
    </article>
  )
}
