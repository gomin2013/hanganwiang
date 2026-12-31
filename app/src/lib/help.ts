// Help page questions, grouped by topic. Job seekers read all four languages; the employer area is Thai / English.
// Every answer must match what the app does today: check the screen before changing a sentence here.
// Lao and Burmese wait for a native speaker's check (tasks/README.md).
import type { Lang } from "@/lib/i18n"

export type QA = { q: string; a: string }
export type HelpTopic = "account" | "resume" | "search" | "safety" | "posting" | "applicants" | "rules"
export type HelpGroup = { id: HelpTopic; title: string; items: QA[] }

export const candidateHelp: Record<Lang, HelpGroup[]> = {
  th: [
    {
      id: "account",
      title: "บัญชีและการเข้าสู่ระบบ",
      items: [
        { q: "ต้องสมัครสมาชิกไหม", a: "ดูและแชร์งานได้เลยโดยไม่ต้องมีบัญชี ถ้าจะบันทึกงานที่สนใจ ต้องเข้าสู่ระบบ (งานที่บันทึกเก็บไว้ในเครื่องนี้) ถ้าจะสมัครงาน ต้องมีเรซูเม่ที่ทีมงานตรวจแล้วด้วย" },
        { q: "สมัครสมาชิกยังไง", a: "กด \"เข้าสู่ระบบ\" มุมขวาบน เลือกแท็บ \"หางาน\" แล้วเข้าด้วย Google, LINE หรือสมัครด้วยอีเมล ถ้าสมัครด้วยอีเมล ต้องกดลิงก์ยืนยันในอีเมลก่อน (ถ้าไม่เห็น ดูในโฟลเดอร์สแปม)" },
        { q: "เปลี่ยนบัญชีคนหางานเป็นนายจ้างได้ไหม", a: "ไม่ได้ 1 บัญชีเป็นได้ประเภทเดียว ถ้าจะลงประกาศงานด้วย ให้สมัครบัญชีนายจ้างด้วยอีเมลอื่น" },
        { q: "ลืมรหัสผ่าน", a: "ในหน้าเข้าสู่ระบบ กด \"ลืมรหัสผ่าน?\" ใส่อีเมลที่ใช้สมัคร แล้วกดลิงก์ในอีเมลเพื่อตั้งรหัสใหม่ ลิงก์ใช้ได้ 1 ชั่วโมง ถ้าคุณเข้าด้วย Google หรือ LINE ให้เปลี่ยนรหัสผ่านที่บัญชีนั้น" },
        { q: "เปลี่ยนรหัสผ่าน หรือเชื่อมบัญชี Google", a: "ไปที่เมนู \"บัญชีของฉัน\" เปลี่ยนรหัสผ่านต้องใส่รหัสผ่านปัจจุบันด้วย และเชื่อม Google ไว้ เพื่อเข้าได้ทั้งสองแบบ" },
        { q: "ใส่รูปโปรไฟล์ได้ไหม", a: "ได้ ที่เมนู \"บัญชีของฉัน\" กด \"เพิ่มรูป\" เปลี่ยนหรือลบได้ทุกเมื่อ ไม่บังคับ นายจ้างไม่เห็นรูปนี้ และไม่แสดงในเรซูเม่" },
        { q: "ลบบัญชี", a: "แจ้งที่ \"ติดต่อทีมงาน\" เราจะลบบัญชีและข้อมูลของคุณให้ภายใน 30 วัน" },
      ],
    },
    {
      id: "resume",
      title: "เรซูเม่และการสมัครงาน",
      items: [
        { q: "ทำเรซูเม่ยังไง", a: "ไปที่เมนู \"เรซูเม่\" กรอกเอง หรือเล่าเรื่องตัวเองสั้นๆ ภาษาไหนก็ได้ ให้ทีมงานเรียบเรียงเป็นภาษาไทยให้ (ภายใน 1 วันทำการ) แล้วคุณเลือกใช้หรือไม่ก็ได้ ไม่ต้องใส่รูป" },
        { q: "ทำไมต้องรอทีมงานตรวจเรซูเม่", a: "เพื่อให้นายจ้างได้ข้อมูลที่อ่านรู้เรื่องและไม่มีอะไรผิดกฎ ทีมงานตรวจภายใน 1 วันทำการ ถ้าต้องแก้ จะบอกว่าแก้ตรงไหน แก้แล้วบันทึกใหม่ได้เลย" },
        { q: "ใครเห็นเรซูเม่และเบอร์โทรของฉัน", a: "ยังไม่เผยแพร่ = เห็นแค่คุณกับทีมงาน · กดเผยแพร่ = นายจ้างที่มีประกาศผ่านการตรวจแล้วค้นเจอ และติดต่อทางเบอร์โทร LINE หรือ Messenger ที่คุณใส่ไว้ · กดสมัครงาน = นายจ้างของงานนั้นเห็น · เพศ อายุ และสัญชาติ แสดงเมื่อคุณติ๊กให้แสดงเท่านั้น หยุดเผยแพร่หรือลบเรซูเม่ได้ทุกเมื่อ" },
        { q: "ไม่อยากให้ที่ทำงานปัจจุบันเห็นเรซูเม่ ทำยังไง", a: "ไปที่เมนู \"เรซูเม่\" ช่อง \"ซ่อนจากนายจ้างปัจจุบัน\" ใส่ชื่อร้านหรือเบอร์โทรของร้าน บรรทัดละ 1 ราย แล้วกดบันทึก ร้านนั้นจะไม่เห็นคุณในหน้าหาคน ใส่ทั้งชื่อและเบอร์จะแม่นกว่า เพราะถ้าร้านใช้ชื่อและเบอร์อื่น ระบบจะจับไม่ได้ และถ้าคุณสมัครงานของร้านนั้น ร้านจะเห็นเรซูเม่" },
        { q: "อายุเท่าไหร่ถึงสมัครได้", a: "15 ปีขึ้นไป ตามกฎหมายแรงงาน" },
        { q: "สมัครแล้วจะเป็นยังไงต่อ", a: "นายจ้างจะติดต่อกลับทางเบอร์โทร LINE หรือ Messenger ในเรซูเม่ ดูได้ที่เมนู \"สมัครแล้ว\" ว่านายจ้างดูแล้ว สนใจ หรือยังไม่เหมาะ และมีแจ้งเตือนที่รูปกระดิ่ง ถ้าเปลี่ยนใจ กด \"ยกเลิกการสมัคร\" ได้" },
      ],
    },
    {
      id: "search",
      title: "ค้นหางาน",
      items: [
        { q: "อ่านเป็นภาษาลาวหรือพม่าได้ไหม", a: "ได้ เปลี่ยนภาษาที่ปุ่มภาษามุมขวาบน ประกาศแปลเป็นลาว พม่า หรืออังกฤษโดยทีมงาน ตามที่นายจ้างเลือก ประกาศที่ไม่ได้แปลจะแสดงเป็นภาษาไทย" },
        { q: "หางานใกล้บ้านบนแผนที่", a: "เลือกอำเภอ แล้วเลื่อนหรือซูมแผนที่ไปตรงที่อยากทำงาน ป้ายบนแผนที่บอกว่ากำลังดูแถวไหน และเห็นกี่งาน กดป้ายค่าจ้างบนแผนที่เพื่อดูงานนั้น" },
        { q: "แชร์งานให้เพื่อนยังไง", a: "เปิดประกาศแล้วกด \"แชร์\" เลือกคัดลอกลิงก์ LINE, Facebook, WhatsApp หรืออีเมล ถ้าอยู่ด้วยกัน เลือก \"QR code\" ให้เพื่อนสแกนด้วยกล้องมือถือ หรือบันทึกเป็นรูปส่งต่อได้ คนรับเปิดดูได้เลยไม่ต้องมีบัญชี" },
        { q: "\"งานตัวอย่าง\" คืออะไร", a: "ประกาศที่ทีมงานใส่ไว้ให้เห็นว่าประกาศหน้าตาแบบไหน ไม่ใช่งานจริง สมัครไม่ได้ และจะลบออกเมื่อมีงานจริงเข้ามา" },
        { q: "ไม่มีบัตรประชาชนไทย สมัครได้ไหม", a: "ดูที่ \"เอกสารที่รับ\" ในประกาศ บางงานรับ MOU / พาสปอร์ต หรือบัตรชมพู นายจ้างต้องรับเฉพาะคนที่มีเอกสารทำงานถูกต้อง" },
      ],
    },
    {
      id: "safety",
      title: "ความปลอดภัย",
      items: [
        { q: "ต้องจ่ายเงินไหม", a: "ไม่ต้อง หางานเวียงไม่เก็บเงินคนหางานทุกกรณี ถ้าใครขอให้โอนเงินค่าสมัคร ค่าชุด หรือค่ามัดจำ เพื่อแลกกับงาน ให้แจ้งเราทันที" },
        { q: "เจอประกาศน่าสงสัย", a: "กด \"แจ้งประกาศน่าสงสัย\" ในหน้าประกาศ หรือแจ้งที่ \"ติดต่อทีมงาน\" ทีมงานจะตรวจและนำประกาศออกถ้าไม่ปลอดภัย" },
      ],
    },
  ],
  en: [
    {
      id: "account",
      title: "Account and sign-in",
      items: [
        { q: "Do I need an account?", a: "You can browse and share jobs without one. To save jobs, log in (saved jobs stay on this device). To apply, you also need a résumé the team has checked." },
        { q: "How do I sign up?", a: "Press \"Log in\" at the top right, choose the \"Find a job\" tab, then use Google, LINE or sign up with email. With email, press the confirmation link we send first (check spam if you don't see it)." },
        { q: "Can I switch my job seeker account to an employer one?", a: "No. One account has one type. To post jobs too, sign up for an employer account with another email." },
        { q: "I forgot my password", a: "On the sign-in page press \"Forgot password?\", enter your email and open the link we send to set a new password. The link works for 1 hour. If you sign in with Google or LINE, change your password there." },
        { q: "Change my password or connect Google", a: "Go to \"My account\". Changing the password needs your current one. Connect Google there to sign in either way." },
        { q: "Can I add a profile photo?", a: "Yes. Go to \"My account\" and press \"Add photo\". Change or remove it any time. It is optional, employers don't see it, and it is not on your résumé." },
        { q: "Delete my account", a: "Tell us through \"Contact the team\". We delete your account and data within 30 days." },
      ],
    },
    {
      id: "resume",
      title: "Résumé and applying",
      items: [
        { q: "How do I make a résumé?", a: "Go to \"Résumé\". Fill it in yourself, or tell us about yourself briefly in any language and the team writes it up in Thai (within 1 working day). You choose whether to use it. No photo needed." },
        { q: "Why does the team check my résumé?", a: "So employers get something clear and within the rules. We check within 1 working day. If something needs changing we say what; fix it and save again." },
        { q: "Who sees my résumé and phone number?", a: "Not published = only you and the team · Published = employers with a listing the team has approved can find you and reach you by the phone, LINE or Messenger you entered · Applied = the employer of that job sees it · Gender, age and nationality show only if you tick the box. Unpublish or delete your résumé at any time." },
        { q: "How do I hide my résumé from my current employer?", a: "Open Résumé, find \"Hide from my current employer\", enter the business name or its phone number, one per line, and save. That employer will not see you in Find people. Enter both the name and the phone to be safer: we cannot recognise a business that uses another name and phone. If you apply to that employer's job, they will see your résumé." },
        { q: "How old do I need to be?", a: "15 or older, as Thai labour law requires." },
        { q: "What happens after I apply?", a: "The employer contacts you by the phone, LINE or Messenger in your résumé. Under \"Applied\" you see whether they viewed it, are interested or it's not a fit, and the bell shows notifications. Changed your mind? Press \"Withdraw\"." },
      ],
    },
    {
      id: "search",
      title: "Finding jobs",
      items: [
        { q: "Can I read in Lao or Burmese?", a: "Yes. Change the language with the button at the top right. The team translates listings into Lao, Burmese or English, as the employer picks; listings not translated show in Thai." },
        { q: "Jobs near me on the map", a: "Pick a district, move or zoom the map to where you want to work. The label on the map says which area you are looking at and how many jobs are in view. Press a wage pin to see that job." },
        { q: "How do I share a job with a friend?", a: "Open the listing and press \"Share\": copy the link, or send it by LINE, Facebook, WhatsApp or email. Together in person? Pick \"QR code\" and let them scan it with their phone camera, or save it as a picture. They can open it without an account." },
        { q: "What is a \"Sample job\"?", a: "A listing the team added to show what listings look like. It isn't a real job, you can't apply, and it goes once real jobs come in." },
        { q: "No Thai ID card. Can I still apply?", a: "Check \"Work documents accepted\" on the listing. Some jobs accept MOU / passport or a pink card. Employers may hire only people with valid work documents." },
      ],
    },
    {
      id: "safety",
      title: "Staying safe",
      items: [
        { q: "Do I have to pay?", a: "No. HaNganWiang never charges job seekers. If anyone asks you to pay an application, uniform or deposit fee to get a job, tell us straight away." },
        { q: "A listing looks suspicious", a: "Press \"Report a suspicious listing\" on the listing, or use \"Contact the team\". We check it and remove it if it isn't safe." },
      ],
    },
  ],
  lo: [
    {
      id: "account",
      title: "ບັນຊີ ແລະ ການເຂົ້າສູ່ລະບົບ",
      items: [
        { q: "ຕ້ອງສະໝັກສະມາຊິກບໍ", a: "ເບິ່ງ ແລະ ແບ່ງປັນວຽກໄດ້ເລີຍໂດຍບໍ່ຕ້ອງມີບັນຊີ ຖ້າຈະບັນທຶກວຽກ ຕ້ອງເຂົ້າສູ່ລະບົບ (ວຽກທີ່ບັນທຶກເກັບໄວ້ໃນເຄື່ອງນີ້) ຖ້າຈະສະໝັກວຽກ ຕ້ອງມີຊີວະປະຫວັດທີ່ທີມງານກວດແລ້ວນຳ" },
        { q: "ສະໝັກສະມາຊິກແນວໃດ", a: "ກົດ \"ເຂົ້າສູ່ລະບົບ\" ມຸມຂວາເທິງ ເລືອກແຖບ \"ຊອກວຽກ\" ແລ້ວເຂົ້າດ້ວຍ Google, LINE ຫຼື ສະໝັກດ້ວຍອີເມວ ຖ້າສະໝັກດ້ວຍອີເມວ ຕ້ອງກົດລິ້ງຢືນຢັນໃນອີເມວກ່ອນ (ຖ້າບໍ່ເຫັນ ໃຫ້ເບິ່ງໃນໂຟນເດີສະແປມ)" },
        { q: "ປ່ຽນບັນຊີຄົນຊອກວຽກເປັນນາຍຈ້າງໄດ້ບໍ", a: "ບໍ່ໄດ້ 1 ບັນຊີເປັນໄດ້ປະເພດດຽວ ຖ້າຈະລົງປະກາດວຽກນຳ ໃຫ້ສະໝັກບັນຊີນາຍຈ້າງດ້ວຍອີເມວອື່ນ" },
        { q: "ລືມລະຫັດຜ່ານ", a: "ໃນໜ້າເຂົ້າສູ່ລະບົບ ກົດ \"ລືມລະຫັດຜ່ານ?\" ໃສ່ອີເມວທີ່ໃຊ້ສະໝັກ ແລ້ວກົດລິ້ງໃນອີເມວເພື່ອຕັ້ງລະຫັດໃໝ່ ລິ້ງໃຊ້ໄດ້ 1 ຊົ່ວໂມງ ຖ້າທ່ານເຂົ້າດ້ວຍ Google ຫຼື LINE ໃຫ້ປ່ຽນລະຫັດຜ່ານທີ່ບັນຊີນັ້ນ" },
        { q: "ປ່ຽນລະຫັດຜ່ານ ຫຼື ເຊື່ອມບັນຊີ Google", a: "ໄປທີ່ເມນູ \"ບັນຊີຂອງຂ້ອຍ\" ປ່ຽນລະຫັດຜ່ານຕ້ອງໃສ່ລະຫັດຜ່ານປັດຈຸບັນນຳ ແລະ ເຊື່ອມ Google ໄວ້ ເພື່ອເຂົ້າໄດ້ທັງສອງແບບ" },
        { q: "ໃສ່ຮູບໂປຣໄຟລ໌ໄດ້ບໍ", a: "ໄດ້ ທີ່ເມນູ \"ບັນຊີຂອງຂ້ອຍ\" ກົດ \"ເພີ່ມຮູບ\" ປ່ຽນ ຫຼື ລຶບໄດ້ທຸກເວລາ ບໍ່ບັງຄັບ ນາຍຈ້າງບໍ່ເຫັນຮູບນີ້ ແລະ ບໍ່ສະແດງໃນຊີວະປະຫວັດ" },
        { q: "ລຶບບັນຊີ", a: "ແຈ້ງທີ່ \"ຕິດຕໍ່ທີມງານ\" ພວກເຮົາຈະລຶບບັນຊີ ແລະ ຂໍ້ມູນຂອງທ່ານພາຍໃນ 30 ວັນ" },
      ],
    },
    {
      id: "resume",
      title: "ຊີວະປະຫວັດ ແລະ ການສະໝັກວຽກ",
      items: [
        { q: "ເຮັດຊີວະປະຫວັດແນວໃດ", a: "ໄປທີ່ເມນູ \"ຊີວະປະຫວັດ\" ຂຽນເອງ ຫຼື ເລົ່າເລື່ອງຕົນເອງສັ້ນໆ ພາສາໃດກໍໄດ້ ໃຫ້ທີມງານຮຽບຮຽງເປັນພາສາໄທໃຫ້ (ພາຍໃນ 1 ວັນເຮັດການ) ແລ້ວທ່ານເລືອກໃຊ້ ຫຼື ບໍ່ກໍໄດ້ ບໍ່ຕ້ອງໃສ່ຮູບ" },
        { q: "ເປັນຫຍັງຕ້ອງລໍທີມງານກວດຊີວະປະຫວັດ", a: "ເພື່ອໃຫ້ນາຍຈ້າງໄດ້ຂໍ້ມູນທີ່ອ່ານເຂົ້າໃຈ ແລະ ບໍ່ຜິດກົດ ທີມງານກວດພາຍໃນ 1 ວັນເຮັດການ ຖ້າຕ້ອງແກ້ ຈະບອກວ່າແກ້ບ່ອນໃດ ແກ້ແລ້ວບັນທຶກໃໝ່ໄດ້ເລີຍ" },
        { q: "ໃຜເຫັນຊີວະປະຫວັດ ແລະ ເບີໂທຂອງຂ້ອຍ", a: "ຍັງບໍ່ເຜີຍແຜ່ = ເຫັນແຕ່ທ່ານກັບທີມງານ · ກົດເຜີຍແຜ່ = ນາຍຈ້າງທີ່ມີປະກາດຜ່ານການກວດແລ້ວຊອກພົບ ແລະ ຕິດຕໍ່ທາງເບີໂທ LINE ຫຼື Messenger ທີ່ທ່ານໃສ່ໄວ້ · ກົດສະໝັກວຽກ = ນາຍຈ້າງຂອງວຽກນັ້ນເຫັນ · ເພດ ອາຍຸ ແລະ ສັນຊາດ ສະແດງເມື່ອທ່ານໝາຍໃຫ້ສະແດງເທົ່ານັ້ນ ຢຸດເຜີຍແຜ່ ຫຼື ລຶບຊີວະປະຫວັດໄດ້ທຸກເວລາ" },
        { q: "ບໍ່ຢາກໃຫ້ບ່ອນເຮັດວຽກປັດຈຸບັນເຫັນຊີວະປະຫວັດ ເຮັດແນວໃດ", a: "ໄປທີ່ໜ້າຊີວະປະຫວັດ ຫ້ອງ \"ເຊື່ອງຈາກນາຍຈ້າງປັດຈຸບັນ\" ໃສ່ຊື່ຮ້ານ ຫຼື ເບີໂທຂອງຮ້ານ ແຖວລະ 1 ຮ້ານ ແລ້ວກົດບັນທຶກ ຮ້ານນັ້ນຈະບໍ່ເຫັນທ່ານໃນໜ້າຊອກຄົນ ໃສ່ທັງຊື່ ແລະ ເບີຈະດີກວ່າ ເພາະຖ້າຮ້ານໃຊ້ຊື່ ແລະ ເບີອື່ນ ລະບົບຈະບໍ່ຮູ້ ແລະ ຖ້າທ່ານສະໝັກວຽກຂອງຮ້ານນັ້ນ ຮ້ານຈະເຫັນຊີວະປະຫວັດ" },
        { q: "ອາຍຸເທົ່າໃດຈຶ່ງສະໝັກໄດ້", a: "15 ປີຂຶ້ນໄປ ຕາມກົດໝາຍແຮງງານໄທ" },
        { q: "ສະໝັກແລ້ວຈະເປັນແນວໃດຕໍ່", a: "ນາຍຈ້າງຈະຕິດຕໍ່ກັບທາງເບີໂທ LINE ຫຼື Messenger ໃນຊີວະປະຫວັດ ເບິ່ງໄດ້ທີ່ເມນູ \"ສະໝັກແລ້ວ\" ວ່ານາຍຈ້າງເບິ່ງແລ້ວ ສົນໃຈ ຫຼື ຍັງບໍ່ເໝາະ ແລະ ມີແຈ້ງເຕືອນທີ່ຮູບກະດິ່ງ ຖ້າປ່ຽນໃຈ ກົດຍົກເລີກການສະໝັກໄດ້" },
      ],
    },
    {
      id: "search",
      title: "ຊອກວຽກ",
      items: [
        { q: "ອ່ານເປັນພາສາລາວ ຫຼື ມຽນມາໄດ້ບໍ", a: "ໄດ້ ປ່ຽນພາສາທີ່ປຸ່ມພາສາມຸມຂວາເທິງ ປະກາດແປເປັນລາວ ມຽນມາ ຫຼື ອັງກິດໂດຍທີມງານ ຕາມທີ່ນາຍຈ້າງເລືອກ ປະກາດທີ່ບໍ່ໄດ້ແປຈະສະແດງເປັນພາສາໄທ" },
        { q: "ຊອກວຽກໃກ້ບ້ານໃນແຜນທີ່", a: "ເລືອກເມືອງ ແລ້ວເລື່ອນ ຫຼື ຊູມແຜນທີ່ໄປບ່ອນທີ່ຢາກເຮັດວຽກ ປ້າຍເທິງແຜນທີ່ບອກວ່າກຳລັງເບິ່ງແຖວໃດ ແລະ ເຫັນຈັກວຽກ ກົດປ້າຍຄ່າຈ້າງໃນແຜນທີ່ເພື່ອເບິ່ງວຽກນັ້ນ" },
        { q: "ແບ່ງປັນວຽກໃຫ້ໝູ່ແນວໃດ", a: "ເປີດປະກາດແລ້ວກົດ \"ແບ່ງປັນ\" ເລືອກສຳເນົາລິ້ງ LINE, Facebook, WhatsApp ຫຼື ອີເມວ ຖ້າຢູ່ນຳກັນ ເລືອກ \"QR code\" ໃຫ້ໝູ່ສະແກນດ້ວຍກ້ອງໂທລະສັບ ຫຼື ບັນທຶກເປັນຮູບສົ່ງຕໍ່ໄດ້ ຜູ້ຮັບເປີດເບິ່ງໄດ້ເລີຍບໍ່ຕ້ອງມີບັນຊີ" },
        { q: "\"ວຽກຕົວຢ່າງ\" ແມ່ນຫຍັງ", a: "ປະກາດທີ່ທີມງານໃສ່ໄວ້ໃຫ້ເຫັນວ່າປະກາດເປັນແນວໃດ ບໍ່ແມ່ນວຽກແທ້ ສະໝັກບໍ່ໄດ້ ແລະ ຈະລຶບອອກເມື່ອມີວຽກແທ້ເຂົ້າມາ" },
        { q: "ບໍ່ມີບັດປະຈຳຕົວໄທ ສະໝັກໄດ້ບໍ", a: "ເບິ່ງທີ່ \"ເອກະສານທີ່ຮັບ\" ໃນປະກາດ ບາງວຽກຮັບ MOU / ໜັງສືຜ່ານແດນ ຫຼື ບັດສີບົວ ນາຍຈ້າງຕ້ອງຮັບສະເພາະຄົນທີ່ມີເອກະສານເຮັດວຽກຖືກຕ້ອງ" },
      ],
    },
    {
      id: "safety",
      title: "ຄວາມປອດໄພ",
      items: [
        { q: "ຕ້ອງຈ່າຍເງິນບໍ", a: "ບໍ່ຕ້ອງ ຫາງານວຽງບໍ່ເກັບເງິນຄົນຊອກວຽກທຸກກໍລະນີ ຖ້າໃຜຂໍໃຫ້ໂອນເງິນຄ່າສະໝັກ ຄ່າເຄື່ອງແບບ ຫຼື ຄ່າມັດຈຳ ເພື່ອແລກກັບວຽກ ໃຫ້ແຈ້ງພວກເຮົາທັນທີ" },
        { q: "ພົບປະກາດໜ້າສົງໄສ", a: "ກົດ \"ແຈ້ງປະກາດໜ້າສົງໄສ\" ໃນໜ້າປະກາດ ຫຼື ແຈ້ງທີ່ \"ຕິດຕໍ່ທີມງານ\" ທີມງານຈະກວດ ແລະ ເອົາປະກາດອອກຖ້າບໍ່ປອດໄພ" },
      ],
    },
  ],
  my: [
    {
      id: "account",
      title: "အကောင့်နှင့် အကောင့်ဝင်ခြင်း",
      items: [
        { q: "အကောင့် လိုပါသလား", a: "အကောင့်မရှိဘဲ အလုပ်ကြည့်ခြင်းနှင့် မျှဝေခြင်း ပြုလုပ်နိုင်သည်။ အလုပ်သိမ်းရန် အကောင့်ဝင်ပါ (သိမ်းထားသောအလုပ်များ ဤစက်ထဲတွင်သာ ရှိသည်)။ လျှောက်ရန် အဖွဲ့စစ်ဆေးပြီးသော ကိုယ်ရေးရာဇဝင်လည်း လိုသည်။" },
        { q: "အကောင့် ဘယ်လိုဖွင့်ရမလဲ", a: "ညာဘက်အပေါ်ရှိ \"အကောင့်ဝင်ရန်\" ကိုနှိပ်ပါ၊ \"အလုပ်ရှာ\" tab ကိုရွေးပြီး Google, LINE ဖြင့်ဝင်ပါ သို့မဟုတ် အီးမေးလ်ဖြင့် စာရင်းသွင်းပါ။ အီးမေးလ်ဖြင့်ဆိုလျှင် အီးမေးလ်ထဲရှိ အတည်ပြုလင့်ခ်ကို အရင်နှိပ်ပါ (မတွေ့ပါက spam folder တွင်ကြည့်ပါ)။" },
        { q: "အလုပ်ရှာသူအကောင့်ကို အလုပ်ရှင်အကောင့် ပြောင်းလို့ရလား", a: "မရပါ။ အကောင့်တစ်ခုသည် အမျိုးအစားတစ်ခုသာ ဖြစ်နိုင်သည်။ ကြော်ငြာတင်လိုပါက အခြားအီးမေးလ်ဖြင့် အလုပ်ရှင်အကောင့် ဖွင့်ပါ။" },
        { q: "စကားဝှက် မေ့သွားသည်", a: "အကောင့်ဝင်စာမျက်နှာတွင် \"စကားဝှက် မေ့နေပါသလား\" ကိုနှိပ်ပါ၊ စာရင်းသွင်းထားသော အီးမေးလ်ထည့်ပြီး အီးမေးလ်ထဲရှိ လင့်ခ်ဖြင့် စကားဝှက်အသစ်သတ်မှတ်ပါ။ လင့်ခ်သည် ၁ နာရီသာ အသုံးပြုနိုင်သည်။ Google သို့မဟုတ် LINE ဖြင့်ဝင်ပါက ထိုအကောင့်တွင် စကားဝှက်ပြောင်းပါ။" },
        { q: "စကားဝှက်ပြောင်းခြင်း သို့မဟုတ် Google ချိတ်ဆက်ခြင်း", a: "\"ကျွန်ုပ်၏အကောင့်\" သို့သွားပါ။ စကားဝှက်ပြောင်းရန် လက်ရှိစကားဝှက် လိုသည်။ နည်းလမ်းနှစ်မျိုးလုံးဖြင့် ဝင်နိုင်ရန် Google ကို ထိုနေရာတွင် ချိတ်ဆက်ပါ။" },
        { q: "ပရိုဖိုင်ပုံ ထည့်လို့ရလား", a: "ရပါသည်။ \"ကျွန်ုပ်၏အကောင့်\" တွင် \"ပုံထည့်ရန်\" ကိုနှိပ်ပါ။ အချိန်မရွေး ပြောင်းနိုင်၊ ဖျက်နိုင်သည်။ မထည့်လည်းရပါသည်။ အလုပ်ရှင်များ ဤပုံကို မမြင်ရပါ၊ ကိုယ်ရေးရာဇဝင်တွင်လည်း မပြပါ။" },
        { q: "အကောင့်ဖျက်ခြင်း", a: "\"အဖွဲ့ကို ဆက်သွယ်ရန်\" မှ အကြောင်းကြားပါ။ သင့်အကောင့်နှင့် အချက်အလက်များကို ရက် ၃၀ အတွင်း ဖျက်ပေးမည်။" },
      ],
    },
    {
      id: "resume",
      title: "ကိုယ်ရေးရာဇဝင်နှင့် လျှောက်ခြင်း",
      items: [
        { q: "ကိုယ်ရေးရာဇဝင် ဘယ်လိုလုပ်ရမလဲ", a: "\"ကိုယ်ရေးရာဇဝင်\" သို့သွားပါ။ ကိုယ်တိုင်ဖြည့်ပါ သို့မဟုတ် မည်သည့်ဘာသာဖြင့်မဆို ကိုယ့်အကြောင်း အတိုချုံးပြောပြပါ၊ အဖွဲ့က ထိုင်းဘာသာဖြင့် ရေးပေးမည် (အလုပ်ရက် ၁ ရက်အတွင်း)။ သုံးမသုံး သင်ရွေးနိုင်သည်။ ဓာတ်ပုံ မလိုပါ။" },
        { q: "အဖွဲ့က ဘာကြောင့် ကိုယ်ရေးရာဇဝင် စစ်ဆေးရသလဲ", a: "အလုပ်ရှင်များ နားလည်လွယ်ပြီး စည်းမျဉ်းနှင့်ကိုက်ညီသော အချက်အလက်ရရန် ဖြစ်သည်။ အလုပ်ရက် ၁ ရက်အတွင်း စစ်ဆေးသည်။ ပြင်ရန်လိုပါက ဘာပြင်ရမလဲ ပြောပြမည်၊ ပြင်ပြီး ပြန်သိမ်းပါ။" },
        { q: "ကျွန်ုပ်၏ ကိုယ်ရေးရာဇဝင်နှင့် ဖုန်းနံပါတ်ကို ဘယ်သူမြင်ရသလဲ", a: "မထုတ်ပြန်ရသေး = သင်နှင့် အဖွဲ့သာ · ထုတ်ပြန်ပြီး = စစ်ဆေးပြီးသော ကြော်ငြာရှိသည့် အလုပ်ရှင်များ ရှာတွေ့ပြီး သင်ထည့်ထားသော ဖုန်း၊ LINE သို့မဟုတ် Messenger ဖြင့် ဆက်သွယ်နိုင်သည် · လျှောက်ပြီး = ထိုအလုပ်၏ အလုပ်ရှင် မြင်သည် · လိင်၊ အသက်နှင့် နိုင်ငံသား သင်အမှန်ခြစ်မှသာ ပြသည်။ အချိန်မရွေး ထုတ်ပြန်မှုရပ်ခြင်း သို့မဟုတ် ဖျက်ခြင်း ပြုနိုင်သည်။" },
        { q: "လက်ရှိအလုပ်ရှင် မမြင်စေချင်လျှင် ဘာလုပ်ရမလဲ", a: "ကိုယ်ရေးရာဇဝင် စာမျက်နှာရှိ \"လက်ရှိအလုပ်ရှင်ထံမှ ဖျောက်ထားရန်\" တွင် ဆိုင်အမည် သို့မဟုတ် ဆိုင်ဖုန်းနံပါတ်ကို တစ်ကြောင်းလျှင် တစ်ခု ထည့်ပြီး သိမ်းပါ။ ထိုဆိုင်သည် လူရှာသည့်စာမျက်နှာတွင် သင့်ကို မမြင်ရပါ။ အမည်နှင့် ဖုန်း နှစ်ခုလုံး ထည့်လျှင် ပိုသေချာသည်။ ဆိုင်က အခြားအမည်နှင့် ဖုန်းကို သုံးလျှင် စနစ်က မသိနိုင်ပါ။ ထိုဆိုင်၏ အလုပ်ကို လျှောက်လျှင် ဆိုင်က မြင်ရပါမည်။" },
        { q: "အသက် ဘယ်လောက်ရှိမှ လျှောက်လို့ရလဲ", a: "ထိုင်းအလုပ်သမားဥပဒေအရ အသက် ၁၅ နှစ်နှင့်အထက်။" },
        { q: "လျှောက်ပြီးရင် ဘာဖြစ်မလဲ", a: "အလုပ်ရှင်က ကိုယ်ရေးရာဇဝင်ပါ ဖုန်း၊ LINE သို့မဟုတ် Messenger ဖြင့် ပြန်ဆက်သွယ်မည်။ \"လျှောက်ထားပြီး\" တွင် ကြည့်ပြီး၊ စိတ်ဝင်စားသည် သို့မဟုတ် မသင့်တော်သေး ဟု မြင်နိုင်ပြီး ခေါင်းလောင်းတွင် အသိပေးချက်များ ရှိသည်။ စိတ်ပြောင်းပါက လျှောက်ထားမှုကို ပယ်ဖျက်နိုင်သည်။" },
      ],
    },
    {
      id: "search",
      title: "အလုပ်ရှာခြင်း",
      items: [
        { q: "လာအို သို့မဟုတ် မြန်မာဘာသာဖြင့် ဖတ်လို့ရလား", a: "ရပါသည်။ ညာဘက်အပေါ်ရှိ ဘာသာစကားခလုတ်ဖြင့် ပြောင်းပါ။ အလုပ်ရှင်ရွေးသည့်အတိုင်း အဖွဲ့က လာအို၊ မြန်မာ သို့မဟုတ် အင်္ဂလိပ်ဘာသာ ပြန်ပေးသည်။ ဘာသာမပြန်ထားသော ကြော်ငြာများ ထိုင်းဘာသာဖြင့် ပြသည်။" },
        { q: "မြေပုံပေါ်တွင် အိမ်နီးအလုပ် ရှာခြင်း", a: "ခရိုင်ကိုရွေးပြီး အလုပ်လုပ်လိုသောနေရာသို့ မြေပုံကို ရွှေ့ သို့မဟုတ် ချဲ့ပါ။ မြေပုံပေါ်ရှိ စာတန်းက မည်သည့်နေရာကို ကြည့်နေသည်နှင့် အလုပ်ဘယ်နှစ်ခု မြင်ရသည်ကို ပြသည်။ အလုပ်ကိုကြည့်ရန် မြေပုံပေါ်ရှိ လုပ်ခကို နှိပ်ပါ။" },
        { q: "အလုပ်ကို သူငယ်ချင်းထံ ဘယ်လိုမျှဝေရမလဲ", a: "ကြော်ငြာကိုဖွင့်ပြီး \"မျှဝေရန်\" ကိုနှိပ်ပါ။ လင့်ခ်ကူးယူပါ သို့မဟုတ် LINE၊ Facebook၊ WhatsApp၊ အီးမေးလ်ဖြင့် ပို့ပါ။ အတူရှိနေပါက \"QR code\" ကိုရွေးပြီး ဖုန်းကင်မရာဖြင့် စကင်ဖတ်ခိုင်းပါ သို့မဟုတ် ပုံအဖြစ် သိမ်းပြီး ပို့ပါ။ လက်ခံသူသည် အကောင့်မလိုဘဲ ကြည့်နိုင်သည်။" },
        { q: "\"နမူနာအလုပ်\" ဆိုတာ ဘာလဲ", a: "ကြော်ငြာပုံစံ မြင်ရအောင် အဖွဲ့က ထည့်ထားသော ကြော်ငြာ ဖြစ်သည်။ အလုပ်အစစ် မဟုတ်ပါ၊ လျှောက်၍မရပါ၊ အလုပ်အစစ်များ ဝင်လာလျှင် ဖယ်ရှားမည်။" },
        { q: "ထိုင်းမှတ်ပုံတင် မရှိဘူး၊ လျှောက်လို့ရလား", a: "ကြော်ငြာရှိ \"လက်ခံသော စာရွက်စာတမ်း\" ကိုကြည့်ပါ။ အချို့အလုပ်များ MOU / ပတ်စပို့ သို့မဟုတ် ပန်းရောင်ကတ် လက်ခံသည်။ အလုပ်ရှင်များသည် တရားဝင် အလုပ်စာရွက်စာတမ်းရှိသူများကိုသာ ခန့်ရမည်။" },
      ],
    },
    {
      id: "safety",
      title: "ဘေးကင်းရေး",
      items: [
        { q: "ငွေပေးရမလား", a: "မပေးရပါ။ HaNganWiang သည် အလုပ်ရှာသူထံမှ မည်သည့်အခါမျှ ငွေမယူပါ။ အလုပ်ရဖို့ လျှောက်လွှာခ၊ ယူနီဖောင်းခ သို့မဟုတ် စပေါ်ငွေ လွှဲခိုင်းသူရှိပါက ချက်ချင်း အကြောင်းကြားပါ။" },
        { q: "သံသယဖြစ်ဖွယ် ကြော်ငြာ တွေ့သည်", a: "ကြော်ငြာစာမျက်နှာရှိ \"သံသယဖြစ်ဖွယ် ကြော်ငြာ အကြောင်းကြား\" ကိုနှိပ်ပါ သို့မဟုတ် \"အဖွဲ့ကို ဆက်သွယ်ရန်\" မှ ပြောပါ။ အဖွဲ့က စစ်ဆေးပြီး ဘေးမကင်းပါက ဖယ်ရှားမည်။" },
      ],
    },
  ],
}

export const employerHelp: Record<"th" | "en", HelpGroup[]> = {
  th: [
    {
      id: "account",
      title: "บัญชีและข้อมูลร้าน",
      items: [
        { q: "สมัครบัญชีนายจ้างยังไง", a: "กด \"เข้าสู่ระบบ\" เลือกแท็บ \"สำหรับนายจ้าง\" แล้วเข้าด้วย Google, LINE หรือสมัครด้วยอีเมล (กดลิงก์ยืนยันในอีเมลก่อน) ส่งลิงก์สมัครให้ร้านอื่นได้ที่ hanganwiang.com/sign_up?as=employer" },
        { q: "ใช้บัญชีเดียวทั้งหางานและลงประกาศได้ไหม", a: "ไม่ได้ 1 บัญชีเป็นได้ประเภทเดียว ถ้าอยากหางานด้วย ให้สมัครบัญชีคนหางานด้วยอีเมลอื่น" },
        { q: "\"บัญชีของฉัน\" ใช้ทำอะไร", a: "บันทึกชื่อร้าน อำเภอ ตำบล และปักหมุดที่ตั้งร้านบนแผนที่ไว้ครั้งเดียว ตอนลงประกาศ ข้อมูลจะกรอกให้อัตโนมัติ และยังแก้ในแต่ละประกาศได้" },
        { q: "มีหลายสาขา / หลายผู้ติดต่อ", a: "ใน \"บัญชีของฉัน\" บันทึกร้านหลัก แล้วเพิ่มสาขา (รวมสูงสุด 5 ที่ เช่น \"ร้านหมูกระทะ สาขาบ้านแซว\") และผู้ติดต่อ (สูงสุด 5 คน มีเบอร์ LINE Messenger) ตอนลงประกาศเลือกสาขาและผู้ติดต่อจากรายการ ระบบกรอกให้ แก้ในประกาศนั้นได้ ข้อมูลในบัญชีไม่เปลี่ยน" },
        { q: "ร้านเดียว ใช้หลายบัญชีได้ไหม", a: "ได้ สูงสุด 5 บัญชี ที่ \"ทีมร้าน\" แอดมินกดเชิญสมาชิกหรือแอดมิน แล้วส่งลิงก์ให้ทาง LINE หรือ Messenger (ใช้ได้ครั้งเดียว ภายใน 7 วัน) · แอดมิน: แก้ข้อมูลร้าน สาขา ผู้ติดต่อ และเชิญ/เอาคนออก · สมาชิก: ลงประกาศ แก้/ปิดประกาศของร้าน ดูผู้สมัคร · บัญชีที่จะเข้าร่วมต้องยังไม่มีประกาศ ถ้ามีข้อมูลร้านของตัวเองอยู่ เลือกลบแล้วเข้าร่วมได้" },
        { q: "ใส่รูปโปรไฟล์หรือโลโก้ร้านได้ไหม", a: "ใส่ได้ที่ \"บัญชีของฉัน\" แต่ตอนนี้เห็นเฉพาะคุณ ยังไม่แสดงในประกาศ" },
        { q: "ลืมรหัสผ่าน / เปลี่ยนรหัสผ่าน / เชื่อม Google", a: "ลืมรหัสผ่าน: กด \"ลืมรหัสผ่าน?\" ในหน้าเข้าสู่ระบบ ลิงก์ในอีเมลใช้ได้ 1 ชั่วโมง · เปลี่ยนรหัสผ่านและเชื่อม Google: ที่ \"บัญชีของฉัน\" · ถ้าเข้าด้วย Google หรือ LINE ให้เปลี่ยนรหัสผ่านที่บัญชีนั้น" },
        { q: "ลบบัญชี", a: "แจ้งที่ \"ติดต่อทีมงาน\" เราจะลบบัญชีและข้อมูลให้ภายใน 30 วัน" },
      ],
    },
    {
      id: "posting",
      title: "ลงประกาศ",
      items: [
        { q: "ลงประกาศได้กี่แบบ", a: "3 แบบ: กรอกฟอร์มเอง · วางข้อความประกาศเดิม (เช่น ที่เคยโพสต์ในกลุ่ม) · อัปโหลดรูปหรือ PDF ใบประกาศ สองแบบหลังทีมงานใช้ AI ช่วยแยกข้อมูลแล้วทำประกาศให้" },
        { q: "ส่งแล้วประกาศขึ้นเว็บเลยไหม", a: "ยัง ทีมงานตรวจว่าครบและไม่ผิดกฎหมาย แปลเป็นภาษาที่คุณเลือก แล้วจึงเปิดรับ ดูสถานะใน \"ประกาศของฉัน\": รอตรวจ → ตรวจแล้ว → เปิดรับ ถ้าขึ้น \"ต้องแก้ไข\" จะมีหมายเหตุจากทีมงาน" },
        { q: "ควรเลือกแปลภาษาไหน", a: "เลือกภาษาของคนที่อยากรับ รับเฉพาะคนไทย = ไม่ต้องเลือก · รับแรงงานลาว = ลาว · รับแรงงานพม่าที่พูดอังกฤษได้ = พม่า + อังกฤษ แปลฟรีช่วงทดลอง" },
        { q: "ใครเห็นเบอร์โทร / LINE ในประกาศ", a: "ชื่อผู้ติดต่อ เบอร์โทร LINE และ Messenger ในประกาศไม่แสดงบนเว็บ ทีมงานใช้ติดต่อคุณเรื่องประกาศเท่านั้น คนหางานสมัครด้วยเรซูเม่ แล้วคุณโทรกลับเอง ส่วนชื่อร้าน ตำบล และหมุดบนแผนที่ แสดงให้ทุกคนเห็น" },
        { q: "แก้ประกาศหลังส่งแล้ว", a: "กด \"แก้ไข\" ที่ประกาศใน \"ประกาศของฉัน\" ประกาศที่เปิดรับอยู่ยังเปิดรับต่อ ภาษาอื่นแสดงคำแปลเดิมจนทีมงานตรวจและแปลใหม่ ถ้าทีมงานเห็นว่าต้องแก้ จะระงับประกาศพร้อมบอกว่าแก้อะไร แก้แล้วทีมงานอนุมัติใหม่ ประกาศที่ยังรอตรวจหรือต้องแก้ไข แก้แล้วจะกลับไปรอตรวจ ประกาศที่ปิดแล้วแก้ไม่ได้" },
        { q: "แชร์ประกาศ หรือพิมพ์ QR ติดหน้าร้าน", a: "ประกาศที่ขึ้นว่า \"เปิดรับ\" มีปุ่ม \"แชร์\" ใน \"ประกาศของฉัน\" ส่งลิงก์ทาง LINE, Facebook, WhatsApp หรืออีเมลได้ หรือเลือก \"QR code\" เลือกสี กด \"บันทึกรูป\" แล้วพิมพ์ติดหน้าร้าน คนสแกนแล้วเห็นประกาศทันที เมื่อปิดรับแล้ว ลิงก์และ QR เดิมจะเปิดไม่เจอประกาศ อย่าลืมเอาป้ายออก" },
        { q: "ได้คนแล้ว", a: "กด \"ปิดรับ\" ใน \"ประกาศของฉัน\" ประกาศจะหายจากหน้าเว็บ" },
      ],
    },
    {
      id: "applicants",
      title: "ผู้สมัครและหาคน",
      items: [
        { q: "รู้ได้ยังไงว่ามีคนสมัคร", a: "มีตัวเลขที่เมนู \"ผู้สมัคร\" และแจ้งเตือนที่รูปกระดิ่ง ในเมนูผู้สมัครเห็นเรซูเม่ เบอร์โทร และ LINE / Messenger (ถ้าผู้สมัครใส่ไว้) กดโทรหรือเพิ่มเพื่อนได้เลย" },
        { q: "\"สนใจ\" / \"ยังไม่เหมาะ\" คืออะไร", a: "ทำเครื่องหมายผู้สมัครไว้จัดการเอง ผู้สมัครเห็นสถานะนี้ในบัญชีของเขา จะได้ไม่ต้องรอ" },
        { q: "เมนู \"หาคน\" คืออะไร", a: "ดูเรซูเม่ที่คนหางานเผยแพร่ไว้ กรองตามอำเภอและประเภทงาน แล้วโทรหาเรื่องงานได้ เห็นเมื่อร้านมีประกาศจริงที่ทีมงานตรวจผ่านแล้วอย่างน้อย 1 ประกาศ ใช้เบอร์เพื่อติดต่อเรื่องงานเท่านั้น" },
      ],
    },
    {
      id: "rules",
      title: "ค่าใช้จ่ายและกฎ",
      items: [
        { q: "ลงประกาศเสียเงินไหม", a: "ช่วงทดลองฟรีทั้งหมด ทั้งลงประกาศ แปลภาษา และดูผู้สมัคร ถ้าจะมีแพ็กเกจเสียเงิน จะแจ้งราคาให้ชัดก่อนเสมอ" },
        { q: "รับแรงงานลาวหรือพม่าได้ไหม", a: "ได้ เฉพาะผู้ที่มีเอกสารทำงานถูกต้อง (เช่น MOU / พาสปอร์ต บัตรชมพู) ระบุในประกาศว่ารับเอกสารแบบไหน" },
        { q: "เก็บเงินผู้สมัครได้ไหม", a: "ไม่ได้ทุกกรณี เช่น ค่าสมัคร ค่าชุด ค่ามัดจำ ประกาศที่ขอเงินจะถูกลบ และบัญชีอาจถูกระงับ" },
        { q: "ค่าจ้างต้องเท่าไหร่", a: "ไม่ต่ำกว่าค่าแรงขั้นต่ำของจังหวัดและอำเภอที่ทำงาน และทำตามกฎหมายแรงงาน ทีมงานไม่เปิดประกาศที่ผิดกฎหมาย" },
      ],
    },
  ],
  en: [
    {
      id: "account",
      title: "Account and business details",
      items: [
        { q: "How do I sign up as an employer?", a: "Press \"Log in\", choose the \"For employers\" tab, then use Google, LINE or sign up with email (press the confirmation link first). Send other shops the sign-up link: hanganwiang.com/sign_up?as=employer" },
        { q: "Can one account both look for work and post jobs?", a: "No. One account has one type. To look for work too, sign up for a job seeker account with another email." },
        { q: "What is \"My account\" for?", a: "Save your business name, district, sub-district and a pin on the map once. They fill in by themselves when you post, and you can still change them on each listing." },
        { q: "I have more than one branch or contact", a: "In \"My account\", save the main place, then add branches (5 places in all, e.g. \"Mookata, Ban Saew branch\") and contacts (up to 5 people, with phone, LINE and Messenger). When posting, pick the branch and contact from the list and they are filled in; you can still change them on that listing. Your account stays the same." },
        { q: "Can several accounts share one business?", a: "Yes, up to 5. On \"Business team\", an admin invites a member or an admin and sends the link over LINE or Messenger (works once, within 7 days) · Admins: edit the business, branches and contacts, invite and remove people · Members: post, edit and close the business's listings, see applicants · The joining account must have no listings yet; if it has its own business details, it can delete them and join." },
        { q: "Can I add a profile photo or shop logo?", a: "Yes, in \"My account\". For now only you see it; it is not shown on listings." },
        { q: "Forgot or change password / connect Google", a: "Forgot: press \"Forgot password?\" on the sign-in page; the email link works for 1 hour · Change password and connect Google: in \"My account\" · Signed in with Google or LINE? Change your password there." },
        { q: "Delete my account", a: "Tell us through \"Contact the team\". We delete the account and its data within 30 days." },
      ],
    },
    {
      id: "posting",
      title: "Posting jobs",
      items: [
        { q: "How can I post?", a: "Three ways: fill in the form · paste your old post (e.g. from a Facebook group) · upload a photo or PDF of your job notice. For the last two, the team uses AI to pull out the details and makes the listing for you." },
        { q: "Does my listing go online straight away?", a: "Not yet. The team checks it is complete and legal, translates it into the languages you picked, then opens it. See the status in \"My listings\": In review → Checked → Open. \"Needs changes\" comes with a note from the team." },
        { q: "Which languages should I pick?", a: "The languages of the people you want to hire. Thai staff only = none · Lao workers = Lao · Burmese workers who speak English = Burmese + English. Translation is free during the trial." },
        { q: "Who sees the phone or LINE on my listing?", a: "The contact name, phone, LINE and Messenger are not shown on the site; the team uses them only to reach you about the listing. Job seekers apply with a résumé and you call them back. The business name, sub-district and map pin are public." },
        { q: "Change a listing after sending it", a: "Press \"Edit\" on the listing in \"My listings\". An open listing stays open; other languages show the old translation until the team checks and re-translates it. If the team finds something to fix, they take the listing down with a note; fix it and the team approves it again. Listings still in review or needing changes go back to review after you save. Closed listings can't be edited." },
        { q: "Share a listing, or print a QR code for the shop front", a: "Listings marked \"Open\" have a \"Share\" button in \"My listings\". Send the link by LINE, Facebook, WhatsApp or email, or pick \"QR code\", choose a colour, press \"Save picture\" and print it. People scan it and see the listing. Once you close the listing, its link and QR code no longer show it, so take the sign down." },
        { q: "I've hired someone", a: "Press \"Close\" in \"My listings\". The listing comes off the site." },
      ],
    },
    {
      id: "applicants",
      title: "Applicants and finding people",
      items: [
        { q: "How do I know someone applied?", a: "A number shows on \"Applicants\" and the bell shows a notification. Under Applicants you see the résumé, phone number and LINE / Messenger (if the applicant added them) and can call or add them straight away." },
        { q: "What do \"Interested\" / \"Not a fit\" do?", a: "They mark applicants for your own tracking. The applicant sees this status in their account, so they aren't left waiting." },
        { q: "What is \"Find people\"?", a: "Résumés job seekers have published, filtered by district and job type. You see them once your business has at least 1 real listing approved by the team. Call them about work only." },
      ],
    },
    {
      id: "rules",
      title: "Costs and rules",
      items: [
        { q: "Does posting cost money?", a: "Everything is free during the trial: posting, translation and applicants. If paid plans come, prices are shown clearly first." },
        { q: "Can I hire Lao or Burmese workers?", a: "Yes, only those with valid work documents (e.g. MOU / passport, pink card). State in the listing which documents you accept." },
        { q: "Can I charge applicants?", a: "Never: no application, uniform or deposit fees. Listings that ask for money are removed and the account may be suspended." },
        { q: "What wage must I pay?", a: "At least the minimum wage for the province and district of the job, following Thai labour law. The team does not open listings that break the law." },
      ],
    },
  ],
}
