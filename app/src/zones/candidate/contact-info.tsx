// Text under the /contact form, in the page language. The form alone is too short for search engines.
// Facts only, same as lib/help.ts and privacy.tsx (reply time, 30 days, no fees): change them together.
import { Link } from "react-router"

import type { Lang } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"

type Info = { title: string; items: [string, string][]; helpBefore: string; help: string; messengerBefore: string }

const info: Record<Lang, Info> = {
  th: {
    title: "เรื่องที่ทีมงานช่วยได้",
    items: [
      ["ประกาศน่าสงสัย", "บอกชื่อร้าน ลิงก์ประกาศ และสิ่งที่เขาขอจากคุณ เราไม่เก็บเงินคนหางานทุกกรณี และนายจ้างในเว็บก็เก็บเงินผู้สมัครไม่ได้ ถ้ามีคนขอให้โอนเงินเพื่อแลกกับงาน อย่าโอน แล้วแจ้งเรา"],
      ["บัญชีและการเข้าสู่ระบบ", "เข้าไม่ได้ ไม่ได้รับอีเมลยืนยัน หรือหน้าเว็บทำงานผิดปกติ บอกว่าใช้มือถือหรือคอมพิวเตอร์ และเห็นข้อความอะไรบนจอ ไม่ต้องส่งรหัสผ่านหรือรหัส OTP มาให้เรา"],
      ["นายจ้างและประกาศงาน", "ถามวิธีลงประกาศ ผลการตรวจ คำแปล หรือตำแหน่งหมุดบนแผนที่ บอกชื่อร้านและชื่อตำแหน่งงาน ทีมงานจะหาประกาศได้เร็วขึ้น"],
      ["ข้อมูลส่วนตัวของคุณ", "ขอดู ขอแก้ หรือขอลบข้อมูลและบัญชีได้ทุกเมื่อ เราดำเนินการให้ภายใน 30 วัน"],
    ],
    helpBefore: "คำถามที่พบบ่อยมีคำตอบอยู่แล้วในหน้า",
    help: "ช่วยเหลือ",
    messengerBefore: "ถ้าสะดวกแชต ทักเพจของเราได้ทาง",
  },
  lo: {
    title: "ເລື່ອງທີ່ທີມງານຊ່ວຍໄດ້",
    items: [
      ["ປະກາດໜ້າສົງໄສ", "ບອກຊື່ຮ້ານ ລິ້ງປະກາດ ແລະສິ່ງທີ່ເຂົາຂໍຈາກທ່ານ ພວກເຮົາບໍ່ເກັບເງິນຄົນຊອກວຽກທຸກກໍລະນີ ແລະນາຍຈ້າງໃນເວັບກໍເກັບເງິນຜູ້ສະໝັກບໍ່ໄດ້ ຖ້າມີຄົນຂໍໃຫ້ໂອນເງິນເພື່ອແລກກັບວຽກ ຢ່າໂອນ ແລ້ວແຈ້ງພວກເຮົາ"],
      ["ບັນຊີ ແລະການເຂົ້າສູ່ລະບົບ", "ເຂົ້າບໍ່ໄດ້ ບໍ່ໄດ້ຮັບອີເມວຢືນຢັນ ຫຼືໜ້າເວັບເຮັດວຽກຜິດປົກກະຕິ ບອກວ່າໃຊ້ມືຖືຫຼືຄອມພິວເຕີ ແລະເຫັນຂໍ້ຄວາມຫຍັງຢູ່ໜ້າຈໍ ບໍ່ຕ້ອງສົ່ງລະຫັດຜ່ານຫຼືລະຫັດ OTP ມາໃຫ້ພວກເຮົາ"],
      ["ນາຍຈ້າງ ແລະປະກາດວຽກ", "ຖາມວິທີລົງປະກາດ ຜົນການກວດ ຄຳແປ ຫຼືຕຳແໜ່ງໝຸດເທິງແຜນທີ່ ບອກຊື່ຮ້ານ ແລະຊື່ຕຳແໜ່ງວຽກ ທີມງານຈະຊອກປະກາດໄດ້ໄວຂຶ້ນ"],
      ["ຂໍ້ມູນສ່ວນຕົວຂອງທ່ານ", "ຂໍເບິ່ງ ຂໍແກ້ ຫຼືຂໍລຶບຂໍ້ມູນ ແລະບັນຊີໄດ້ທຸກເວລາ ພວກເຮົາດຳເນີນການໃຫ້ພາຍໃນ 30 ວັນ"],
    ],
    helpBefore: "ຄຳຖາມທີ່ພົບເລື້ອຍມີຄຳຕອບຢູ່ແລ້ວໃນໜ້າ",
    help: "ຊ່ວຍເຫຼືອ",
    messengerBefore: "ຖ້າສະດວກແຊັດ ທັກເພຈຂອງພວກເຮົາໄດ້ທາງ",
  },
  my: {
    title: "အဖွဲ့က ကူညီနိုင်သည့် အကြောင်းအရာများ",
    items: [
      ["သံသယဖြစ်ဖွယ် ကြော်ငြာ", "ဆိုင်အမည်၊ ကြော်ငြာလင့်ခ်နှင့် သင့်ထံမှ တောင်းဆိုသည့်အရာကို ပြောပြပါ။ အလုပ်ရှာသူထံမှ မည်သည့်အခါမျှ ငွေမယူပါ။ ဝဘ်ဆိုက်ရှိ အလုပ်ရှင်များလည်း လျှောက်ထားသူထံမှ ငွေမယူရပါ။ အလုပ်အတွက် ငွေလွှဲခိုင်းလျှင် မလွှဲပါနှင့်၊ ကျွန်ုပ်တို့ကို အကြောင်းကြားပါ။"],
      ["အကောင့်နှင့် အကောင့်ဝင်ခြင်း", "အကောင့်ဝင်မရခြင်း၊ အတည်ပြုအီးမေးလ် မရခြင်း သို့မဟုတ် ဝဘ်ဆိုက် ပုံမှန်အလုပ်မလုပ်ခြင်း ဖြစ်ပါက ဖုန်း သို့မဟုတ် ကွန်ပျူတာ သုံးသည်ကိုနှင့် မျက်နှာပြင်ပေါ်ရှိ စာကို ပြောပြပါ။ စကားဝှက် သို့မဟုတ် OTP ကုဒ်ကို မပို့ပါနှင့်။"],
      ["အလုပ်ရှင်နှင့် အလုပ်ကြော်ငြာ", "ကြော်ငြာတင်နည်း၊ စစ်ဆေးမှုရလဒ်၊ ဘာသာပြန် သို့မဟုတ် မြေပုံပေါ်ရှိ တည်နေရာအကြောင်း မေးနိုင်ပါသည်။ ဆိုင်အမည်နှင့် အလုပ်ရာထူးကို ရေးပေးပါက ကြော်ငြာကို ပိုမြန်စွာ ရှာနိုင်ပါသည်။"],
      ["သင့်ကိုယ်ရေးအချက်အလက်", "သင့်အချက်အလက်နှင့် အကောင့်ကို ကြည့်ရန်၊ ပြင်ရန် သို့မဟုတ် ဖျက်ရန် အချိန်မရွေး တောင်းဆိုနိုင်ပါသည်။ ရက် ၃၀ အတွင်း ဆောင်ရွက်ပေးပါသည်။"],
    ],
    helpBefore: "မေးလေ့ရှိသော မေးခွန်းများ၏ အဖြေကို ဤစာမျက်နှာတွင် ကြည့်ပါ -",
    help: "အကူအညီ",
    messengerBefore: "ချတ်ဖြင့် ဆက်သွယ်လိုပါက ကျွန်ုပ်တို့၏ စာမျက်နှာသို့ စာပို့ပါ -",
  },
  en: {
    title: "What we can help with",
    items: [
      ["Suspicious listings", "Tell us the shop name, the link to the listing and what they asked you for. We never charge job seekers, and employers on this site may not charge applicants. If someone asks you to transfer money in exchange for a job, do not pay, and tell us."],
      ["Accounts and signing in", "If you can't log in, didn't get the confirmation email, or a page isn't working, tell us whether you use a phone or a computer and what the screen says. Never send us your password or an OTP code."],
      ["Employers and job listings", "Ask how to post a job, or about a review result, a translation or a map pin. Include the shop name and job title so we can find your listing faster."],
      ["Your personal data", "You can ask to see, correct or delete your data and account at any time. We do it within 30 days."],
    ],
    helpBefore: "Common questions are already answered in",
    help: "Help",
    messengerBefore: "If you prefer to chat, message our page on",
  },
}

export function ContactInfo() {
  const { lang } = usePrefs()
  const x = info[lang]
  const link = "font-medium text-brand-strong underline-offset-4 hover:underline"
  return (
    <section aria-labelledby="contact-info" className="mt-10 border-t pt-8 text-sm leading-relaxed text-muted-foreground">
      <h2 id="contact-info" className="text-lg font-semibold text-foreground">{x.title}</h2>
      <div className="mt-4 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {x.items.map(([title, body]) => (
          <div key={title}>
            <h3 className="font-medium text-foreground">{title}</h3>
            <p className="mt-1">{body}</p>
          </div>
        ))}
      </div>
      <p className="mt-6">
        {x.helpBefore} <Link to="/help" className={link}>{x.help}</Link>
      </p>
      <p className="mt-1">
        {x.messengerBefore} <a href="https://m.me/hanganwiang" target="_blank" rel="noreferrer" className={link}>Messenger</a>
      </p>
    </section>
  )
}
