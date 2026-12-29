// /terms: rules of the board. Keep in line with steering/constraints.md (board, not a placement agency;
// no fees from job seekers; foreign workers only with legal documents). Thai is the source; lo / my / en are
// AI translations for reading convenience (the note on top says the Thai version prevails).
import { Link } from "react-router"

import type { Lang } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"

type Text = {
  title: string
  meta: string
  note?: string
  sections: { title: string; items: string[] }[]
  privacyBefore: string
  privacy: string
  contactBefore: string
  contact: string
  law: string
}

const text: Record<Lang, Text> = {
  th: {
    title: "ข้อกำหนดการใช้งาน",
    meta: "หางานเวียง (โครงการทดลอง) · ปรับปรุงล่าสุด 25 ธันวาคม 2569",
    sections: [
      {
        title: "หางานเวียงคืออะไร",
        items: [
          "กระดานประกาศงานใน จ.เชียงราย และ จ.เชียงใหม่ นายจ้างลงประกาศ คนหางานส่งเรซูเม่สมัคร นายจ้างโทรกลับและตกลงกันเอง",
          "เราไม่ใช่บริษัทจัดหางาน ไม่คัดเลือก ไม่จับคู่ ไม่รับสมัครงานแทนนายจ้าง และไม่เป็นคู่สัญญาการจ้างงาน",
          "ช่วงทดลองใช้ฟรีทุกอย่าง ถ้าจะมีบริการที่เสียเงิน จะแจ้งราคาให้ชัดก่อนเสมอ",
        ],
      },
      {
        title: "นายจ้างที่ลงประกาศ",
        items: [
          "ให้ข้อมูลจริง: ชื่อร้าน งาน ค่าจ้าง เวลาทำงาน และเบอร์ที่ติดต่อได้",
          "ห้ามเรียกเก็บเงินจากคนหางานทุกกรณี เช่น ค่าสมัคร ค่าชุด ค่ามัดจำ",
          "ทำตามกฎหมายแรงงาน รวมถึงค่าแรงขั้นต่ำ และรับแรงงานต่างด้าวเฉพาะที่มีเอกสารถูกต้อง (เช่น MOU บัตรชมพู)",
          'ปิดประกาศเมื่อได้คนแล้ว (กดปิดได้ที่ "ประกาศของฉัน")',
        ],
      },
      {
        title: "คนหางาน",
        items: [
          "ใส่ข้อมูลในเรซูเม่ตามจริง และต้องอายุ 15 ปีขึ้นไป",
          "ตรวจสอบนายจ้างก่อนเริ่มงาน และอย่าโอนเงินให้ใครเพื่อแลกกับงาน",
          'เจอประกาศน่าสงสัย แจ้งทีมงานได้ที่ปุ่ม "แจ้งประกาศน่าสงสัย" ในหน้าประกาศ หรือหน้าติดต่อทีมงาน',
        ],
      },
      {
        title: "สิ่งที่ทีมงานทำได้",
        items: [
          "ตรวจ แก้คำผิด แปลภาษา ไม่ให้ขึ้นเว็บ หรือนำประกาศออก เมื่อข้อมูลไม่ครบ ไม่จริง ผิดกฎหมาย หรือมีคนแจ้งว่าหลอกลวง",
          "ระงับบัญชีที่ทำผิดข้อกำหนดนี้",
        ],
      },
      {
        title: "ขอบเขตความรับผิดชอบ",
        items: [
          "ประกาศเป็นข้อมูลจากนายจ้าง เราตรวจเบื้องต้นแต่รับรองไม่ได้ว่าถูกต้องทั้งหมด",
          "การตกลงจ้างงาน ค่าจ้าง และเรื่องที่เกิดหลังติดต่อกัน เป็นเรื่องระหว่างนายจ้างกับคนหางาน",
          "เว็บอาจปิดปรับปรุงหรือหยุดให้บริการชั่วคราวได้",
        ],
      },
    ],
    privacyBefore: "ข้อมูลส่วนบุคคลดู",
    privacy: "นโยบายความเป็นส่วนตัว",
    contactBefore: "มีคำถาม",
    contact: "ติดต่อทีมงาน",
    law: "ใช้กฎหมายไทย ถ้าเราแก้ข้อกำหนด จะแก้หน้านี้และวันที่ด้านบน",
  },
  en: {
    title: "Terms of use",
    meta: "HaNganWiang (trial project) · Last updated 25 December 2026",
    note: "Translated for convenience. If this differs from the Thai version, the Thai version applies.",
    sections: [
      {
        title: "What HaNganWiang is",
        items: [
          "A job board for Chiang Rai and Chiang Mai provinces. Employers post jobs, job seekers apply with a résumé, and employers call them back and agree terms themselves.",
          "We are not a recruitment agency. We don't select, match or recruit for employers, and we are not a party to any employment contract.",
          "Everything is free during the trial. If a paid service comes later, we will always show the price clearly first.",
        ],
      },
      {
        title: "Employers who post",
        items: [
          "Give true information: shop name, job, wage, working hours and a phone number that works.",
          "Never charge job seekers anything, such as application fees, uniform fees or deposits.",
          "Follow labour law, including the minimum wage, and hire foreign workers only with legal documents (such as MOU or a pink card).",
          'Close the listing once you have hired (close it under "My listings").',
        ],
      },
      {
        title: "Job seekers",
        items: [
          "Keep your résumé true, and you must be 15 or older.",
          "Check the employer before you start work, and never pay anyone to get a job.",
          'If a listing looks suspicious, tell the team with the "Report a suspicious listing" button on the listing or on the contact page.',
        ],
      },
      {
        title: "What the team may do",
        items: [
          "Check, correct, translate, refuse or remove listings that are incomplete, untrue, illegal, or reported as scams.",
          "Suspend accounts that break these terms.",
        ],
      },
      {
        title: "Limits of responsibility",
        items: [
          "Listings come from employers. We do a basic check but cannot guarantee everything is correct.",
          "Hiring agreements, wages and anything after you contact each other are between the employer and the job seeker.",
          "The site may close for maintenance or stop temporarily.",
        ],
      },
    ],
    privacyBefore: "For personal data, see the",
    privacy: "Privacy policy",
    contactBefore: "Questions?",
    contact: "Contact the team",
    law: "Thai law applies. If we change these terms, we will update this page and the date above.",
  },
  lo: {
    title: "ຂໍ້ກຳນົດການນຳໃຊ້",
    meta: "ຫາງານວຽງ (ໂຄງການທົດລອງ) · ປັບປຸງລ່າສຸດ 25 ທັນວາ 2026",
    note: "ແປເພື່ອຄວາມສະດວກ ຖ້າຂັດກັບສະບັບພາສາໄທ ໃຫ້ຖືສະບັບພາສາໄທ",
    sections: [
      {
        title: "ຫາງານວຽງແມ່ນຫຍັງ",
        items: [
          "ກະດານປະກາດວຽກໃນ ແຂວງຊຽງຣາຍ ນາຍຈ້າງລົງປະກາດ ຄົນຊອກວຽກສົ່ງຊີວະປະຫວັດສະໝັກ ນາຍຈ້າງໂທກັບ ແລະ ຕົກລົງກັນເອງ",
          "ພວກເຮົາບໍ່ແມ່ນບໍລິສັດຈັດຫາງານ ບໍ່ຄັດເລືອກ ບໍ່ຈັບຄູ່ ບໍ່ຮັບສະໝັກວຽກແທນນາຍຈ້າງ ແລະ ບໍ່ເປັນຄູ່ສັນຍາການຈ້າງງານ",
          "ຊ່ວງທົດລອງໃຊ້ຟຣີທຸກຢ່າງ ຖ້າຈະມີບໍລິການທີ່ເສຍເງິນ ຈະແຈ້ງລາຄາໃຫ້ຊັດເຈນກ່ອນສະເໝີ",
        ],
      },
      {
        title: "ນາຍຈ້າງທີ່ລົງປະກາດ",
        items: [
          "ໃຫ້ຂໍ້ມູນແທ້: ຊື່ຮ້ານ ວຽກ ຄ່າຈ້າງ ເວລາເຮັດວຽກ ແລະ ເບີທີ່ຕິດຕໍ່ໄດ້",
          "ຫ້າມເກັບເງິນຈາກຄົນຊອກວຽກທຸກກໍລະນີ ເຊັ່ນ ຄ່າສະໝັກ ຄ່າຊຸດ ຄ່າມັດຈຳ",
          "ເຮັດຕາມກົດໝາຍແຮງງານ ລວມທັງຄ່າແຮງຂັ້ນຕ່ຳ ແລະ ຮັບແຮງງານຕ່າງດ້າວສະເພາະທີ່ມີເອກະສານຖືກຕ້ອງ (ເຊັ່ນ MOU ບັດສີບົວ)",
          'ປິດປະກາດເມື່ອໄດ້ຄົນແລ້ວ (ກົດປິດໄດ້ທີ່ "ປະກາດຂອງຂ້ອຍ")',
        ],
      },
      {
        title: "ຄົນຊອກວຽກ",
        items: [
          "ໃສ່ຂໍ້ມູນໃນຊີວະປະຫວັດຕາມຈິງ ແລະ ຕ້ອງມີອາຍຸ 15 ປີຂຶ້ນໄປ",
          "ກວດສອບນາຍຈ້າງກ່ອນເລີ່ມວຽກ ແລະ ຢ່າໂອນເງິນໃຫ້ໃຜເພື່ອແລກກັບວຽກ",
          'ພົບປະກາດໜ້າສົງໄສ ແຈ້ງທີມງານໄດ້ທີ່ປຸ່ມ "ແຈ້ງປະກາດໜ້າສົງໄສ" ໃນໜ້າປະກາດ ຫຼື ໜ້າຕິດຕໍ່ທີມງານ',
        ],
      },
      {
        title: "ສິ່ງທີ່ທີມງານເຮັດໄດ້",
        items: [
          "ກວດ ແກ້ຄຳຜິດ ແປພາສາ ບໍ່ໃຫ້ຂຶ້ນເວັບ ຫຼື ເອົາປະກາດອອກ ເມື່ອຂໍ້ມູນບໍ່ຄົບ ບໍ່ແທ້ ຜິດກົດໝາຍ ຫຼື ມີຄົນແຈ້ງວ່າຫຼອກລວງ",
          "ລະງັບບັນຊີທີ່ເຮັດຜິດຂໍ້ກຳນົດນີ້",
        ],
      },
      {
        title: "ຂອບເຂດຄວາມຮັບຜິດຊອບ",
        items: [
          "ປະກາດເປັນຂໍ້ມູນຈາກນາຍຈ້າງ ພວກເຮົາກວດເບື້ອງຕົ້ນ ແຕ່ຮັບຮອງບໍ່ໄດ້ວ່າຖືກຕ້ອງທັງໝົດ",
          "ການຕົກລົງຈ້າງງານ ຄ່າຈ້າງ ແລະ ເລື່ອງທີ່ເກີດຫຼັງຕິດຕໍ່ກັນ ເປັນເລື່ອງລະຫວ່າງນາຍຈ້າງກັບຄົນຊອກວຽກ",
          "ເວັບອາດປິດປັບປຸງ ຫຼື ຢຸດໃຫ້ບໍລິການຊົ່ວຄາວໄດ້",
        ],
      },
    ],
    privacyBefore: "ຂໍ້ມູນສ່ວນບຸກຄົນ ເບິ່ງ",
    privacy: "ນະໂຍບາຍຄວາມເປັນສ່ວນຕົວ",
    contactBefore: "ມີຄຳຖາມ",
    contact: "ຕິດຕໍ່ທີມງານ",
    law: "ໃຊ້ກົດໝາຍໄທ ຖ້າພວກເຮົາແກ້ຂໍ້ກຳນົດ ຈະແກ້ໜ້ານີ້ ແລະ ວັນທີດ້ານເທິງ",
  },
  my: {
    title: "အသုံးပြုမှုစည်းကမ်းများ",
    meta: "HaNganWiang (စမ်းသပ်စီမံကိန်း) · နောက်ဆုံးပြင်ဆင်ချိန် ၂၀၂၆ ဒီဇင်ဘာ ၂၅",
    note: "အဆင်ပြေစေရန် ဘာသာပြန်ထားခြင်းဖြစ်သည်။ ထိုင်းဘာသာမူနှင့် ကွဲလွဲပါက ထိုင်းဘာသာမူကို အတည်ယူပါ။",
    sections: [
      {
        title: "HaNganWiang ဆိုတာ ဘာလဲ",
        items: [
          "ချင်းရိုင်ပြည်နယ်ရှိ အလုပ်ကြော်ငြာဘုတ်။ အလုပ်ရှင်များက ကြော်ငြာတင်ပြီး အလုပ်ရှာသူများက ကိုယ်ရေးရာဇဝင်ဖြင့် လျှောက်ကာ အလုပ်ရှင်က ပြန်ဖုန်းဆက်၍ ကိုယ်တိုင်သဘောတူကြသည်။",
          "ကျွန်ုပ်တို့သည် အလုပ်အကိုင်အေဂျင်စီ မဟုတ်ပါ။ ရွေးချယ်ခြင်း၊ ချိတ်ဆက်ပေးခြင်း၊ အလုပ်ရှင်ကိုယ်စား လျှောက်လွှာလက်ခံခြင်း မပြုပါ၊ အလုပ်ခန့်ထားမှုစာချုပ်၏ အဖွဲ့ဝင်လည်း မဟုတ်ပါ။",
          "စမ်းသပ်ကာလအတွင်း အားလုံးအခမဲ့ဖြစ်သည်။ ငွေပေးရသော ဝန်ဆောင်မှုရှိလာပါက ဈေးနှုန်းကို အမြဲ ကြိုတင်ရှင်းလင်းစွာ ပြပါမည်။",
        ],
      },
      {
        title: "ကြော်ငြာတင်သော အလုပ်ရှင်များ",
        items: [
          "မှန်ကန်သော အချက်အလက်ပေးပါ- ဆိုင်အမည်၊ အလုပ်၊ လုပ်ခ၊ အလုပ်ချိန်နှင့် ဆက်သွယ်၍ရသော ဖုန်းနံပါတ်။",
          "အလုပ်ရှာသူထံမှ မည်သည့်ငွေကိုမျှ မတောင်းရ၊ ဥပမာ လျှောက်လွှာခ၊ ယူနီဖောင်းခ၊ စပေါ်ငွေ။",
          "အလုပ်သမားဥပဒေ (အနည်းဆုံးလုပ်ခ အပါအဝင်) ကို လိုက်နာပြီး တရားဝင်စာရွက်စာတမ်းရှိသော (ဥပမာ MOU၊ ပန်းရောင်ကတ်) နိုင်ငံခြားအလုပ်သမားများကိုသာ ခန့်ပါ။",
          'လူရပြီးပါက ကြော်ငြာကို ပိတ်ပါ ("ကျွန်ုပ်၏ကြော်ငြာများ" တွင် ပိတ်နိုင်သည်)။',
        ],
      },
      {
        title: "အလုပ်ရှာသူများ",
        items: [
          "ကိုယ်ရေးရာဇဝင်တွင် မှန်ကန်စွာ ဖြည့်ပါ၊ အသက် ၁၅ နှစ်နှင့်အထက် ဖြစ်ရမည်။",
          "အလုပ်မစမီ အလုပ်ရှင်ကို စစ်ဆေးပါ၊ အလုပ်ရဖို့ မည်သူ့ကိုမျှ ငွေမလွှဲပါနှင့်။",
          'သံသယဖြစ်ဖွယ် ကြော်ငြာတွေ့ပါက ကြော်ငြာစာမျက်နှာရှိ "သံသယဖြစ်ဖွယ် ကြော်ငြာ အကြောင်းကြား" ခလုတ် သို့မဟုတ် ဆက်သွယ်ရန်စာမျက်နှာမှ အဖွဲ့ထံ အကြောင်းကြားပါ။',
        ],
      },
      {
        title: "အဖွဲ့က ပြုလုပ်နိုင်သည်များ",
        items: [
          "အချက်အလက်မပြည့်စုံ၊ မမှန်၊ ဥပဒေနှင့်မညီ သို့မဟုတ် လိမ်လည်မှုဟု တိုင်ကြားခံရသော ကြော်ငြာများကို စစ်ဆေး၊ ပြင်ဆင်၊ ဘာသာပြန်၊ ငြင်းပယ် သို့မဟုတ် ဖယ်ရှားနိုင်သည်။",
          "ဤစည်းကမ်းကို ချိုးဖောက်သော အကောင့်များကို ဆိုင်းငံ့နိုင်သည်။",
        ],
      },
      {
        title: "တာဝန်ယူမှု နယ်နိမိတ်",
        items: [
          "ကြော်ငြာများသည် အလုပ်ရှင်ထံမှ အချက်အလက်ဖြစ်သည်။ အခြေခံစစ်ဆေးသော်လည်း အားလုံးမှန်ကန်ကြောင်း အာမမခံနိုင်ပါ။",
          "အလုပ်ခန့်သဘောတူညီချက်၊ လုပ်ခနှင့် ဆက်သွယ်ပြီးနောက် ဖြစ်ပေါ်သည့်ကိစ္စများသည် အလုပ်ရှင်နှင့် အလုပ်ရှာသူကြား ကိစ္စဖြစ်သည်။",
          "ဝဘ်ဆိုက်ကို ပြုပြင်ရန် ပိတ်ခြင်း သို့မဟုတ် ယာယီရပ်ဆိုင်းခြင်း ရှိနိုင်သည်။",
        ],
      },
    ],
    privacyBefore: "ကိုယ်ရေးအချက်အလက်အတွက်",
    privacy: "ကိုယ်ရေးအချက်အလက်မူဝါဒ",
    contactBefore: "မေးခွန်းရှိပါက",
    contact: "အဖွဲ့ကို ဆက်သွယ်ရန်",
    law: "ထိုင်းဥပဒေကို အသုံးပြုသည်။ စည်းကမ်းများ ပြင်ဆင်ပါက ဤစာမျက်နှာနှင့် အထက်ပါရက်စွဲကို ပြင်ပါမည်။",
  },
}

export function TermsPage() {
  const { lang } = usePrefs()
  const x = text[lang]
  return (
    <article className="mx-auto grid w-full max-w-3xl gap-8 px-4 py-8 text-[15px] leading-relaxed lg:px-6">
      <header className="grid gap-1">
        <h1 className="text-2xl font-semibold">{x.title}</h1>
        <p className="text-sm text-muted-foreground">{x.meta}</p>
        {x.note && <p className="mt-2 rounded-lg bg-muted p-3 text-sm text-muted-foreground">{x.note}</p>}
      </header>

      {x.sections.map((s) => (
        <section key={s.title} className="grid gap-2">
          <h2 className="text-lg font-semibold">{s.title}</h2>
          <ul className="list-disc space-y-1 pl-5">
            {s.items.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm text-muted-foreground">
        {x.privacyBefore}{" "}
        <Link to="/privacy" className="font-medium text-primary underline-offset-4 hover:underline">
          {x.privacy}
        </Link>{" "}
        · {x.contactBefore}{" "}
        <Link to="/contact" className="font-medium text-primary underline-offset-4 hover:underline">
          {x.contact}
        </Link>{" "}
        · {x.law}
      </p>
    </article>
  )
}
