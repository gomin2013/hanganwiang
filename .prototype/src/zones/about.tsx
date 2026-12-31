// /about (job seekers, 4 languages) and /employer/about (employers: Thai or English, like the rest of /employer).
// Facts only: what the site does today (steering/product.md). Change these when pricing or scope changes.
import { Building2, Globe, HandCoins, Languages, MapPin, Phone, Send, ShieldCheck, Sparkles } from "lucide-react"
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { useRef, type ComponentType, type ReactNode } from "react"
import { Link } from "react-router"

import { L } from "@/lib/locale"
import { FilmDialog, type Chapter, type FilmUi } from "@/components/film-dialog"
import { still } from "@/components/job-panel"
import { Button } from "@/components/ui/button"
import type { Lang } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"

type Point = { icon: ComponentType<{ className?: string }>; title: string; body: string }

function About({ kicker, title, intro, points, cta, video }: { kicker: string; title: string; intro: string; points: Point[]; cta: ReactNode; video: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  // Heading block, then the points one by one.
  useGSAP(
    () => {
      if (still()) return
      gsap
        .timeline({ defaults: { ease: "power3.out", duration: 0.6 } })
        .from("[data-rise]", { autoAlpha: 0, y: 18, stagger: 0.08 })
        .from("li", { autoAlpha: 0, y: 14, stagger: 0.06, duration: 0.45 }, "-=0.3")
    },
    { scope: root },
  )
  return (
    <div ref={root} className="mx-auto w-full max-w-4xl px-4 py-10 lg:px-6">
      <p data-rise className="text-sm font-medium text-brand-strong">{kicker}</p>
      <h1 data-rise className="mt-2 max-w-2xl text-3xl leading-tight font-semibold tracking-tight md:text-4xl">{title}</h1>
      <p data-rise className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{intro}</p>
      <div data-rise className="mt-6">{cta}</div>
      {video}
      <ul className="mt-10 grid gap-x-8 gap-y-6 border-t pt-8 sm:grid-cols-2">
        {points.map((p) => (
          <li key={p.title} className="flex gap-3">
            <p.icon className="mt-0.5 size-5 shrink-0 text-primary" />
            <div>
              <p className="font-medium">{p.title}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{p.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

type Text = { kicker: string; title: string; intro: string; cta: string; video: string; points: [string, string][] }

// Film controls and chapter labels. Chapter times are the scene starts in public/film/<side>/index.html.
const filmUi: Record<Lang, FilmUi> = {
  th: { play: "เล่นวิดีโอ", pause: "หยุดชั่วคราว", replay: "เล่นอีกครั้ง", mute: "ปิดเสียง", unmute: "เปิดเสียง", fullscreen: "เต็มจอ", seek: "ตำแหน่งในวิดีโอ", close: "ปิด", chapters: "บท", captions: "คำบรรยาย", failed: "เปิดวิดีโอไม่ได้ ลองโหลดหน้าใหม่อีกครั้ง" },
  lo: { play: "ຫຼິ້ນວິດີໂອ", pause: "ຢຸດຊົ່ວຄາວ", replay: "ຫຼິ້ນອີກຄັ້ງ", mute: "ປິດສຽງ", unmute: "ເປີດສຽງ", fullscreen: "ເຕັມຈໍ", seek: "ຕຳແໜ່ງໃນວິດີໂອ", close: "ປິດ", chapters: "ບົດ", captions: "ຄຳບັນຍາຍ (ແປໂດຍ AI)", failed: "ເປີດວິດີໂອບໍ່ໄດ້ ລອງໂຫຼດໜ້າໃໝ່ອີກຄັ້ງ" },
  my: { play: "ဗီဒီယို ဖွင့်ရန်", pause: "ခဏရပ်ရန်", replay: "ပြန်ဖွင့်ရန်", mute: "အသံပိတ်ရန်", unmute: "အသံဖွင့်ရန်", fullscreen: "မျက်နှာပြင်အပြည့်", seek: "ဗီဒီယို အနေအထား", close: "ပိတ်ရန်", chapters: "အခန်းများ", captions: "စာတန်းထိုး (AI ဘာသာပြန်)", failed: "ဗီဒီယို ဖွင့်မရပါ၊ စာမျက်နှာကို ပြန်ဖွင့်ကြည့်ပါ" },
  en: { play: "Play video", pause: "Pause", replay: "Replay", mute: "Mute", unmute: "Unmute", fullscreen: "Full screen", seek: "Video position", close: "Close", chapters: "Chapters", captions: "Captions (AI-translated)", failed: "The video could not open. Try reloading the page." },
}
const seekerChapters: [number, Record<Lang, string>][] = [
  [0, { th: "เริ่มต้น", lo: "ເລີ່ມຕົ້ນ", my: "အစ", en: "Start" }],
  [37.71, { th: "แผนที่", lo: "ແຜນທີ່", my: "မြေပုံ", en: "Map" }],
  [49.11, { th: "แบบงาน", lo: "ປະເພດວຽກ", my: "အလုပ်အမျိုးအစား", en: "Job types" }],
  [61.81, { th: "หน้างาน", lo: "ໜ້າວຽກ", my: "အလုပ်အသေးစိတ်", en: "Job details" }],
  [80.31, { th: "ภาษา", lo: "ພາສາ", my: "ဘာသာစကား", en: "Languages" }],
  [94.21, { th: "เรซูเม่", lo: "ຊີວະປະຫວັດ", my: "ကိုယ်ရေးရာဇဝင်", en: "Résumé" }],
  [113.41, { th: "สมัครงาน", lo: "ສະໝັກວຽກ", my: "လျှောက်ရန်", en: "Apply" }],
  [126.11, { th: "แจ้งเตือน", lo: "ແຈ້ງເຕືອນ", my: "အသိပေးချက်", en: "Notifications" }],
]

const seeker: Record<Lang, Text> = {
  th: {
    kicker: "เกี่ยวกับหางานเวียง",
    title: "งานใกล้บ้านในเชียงรายและเชียงใหม่ อ่านได้ทั้งไทย ลาว พม่า อังกฤษ",
    intro: "เรารวมประกาศงานจากร้าน ที่พัก สวน และบริษัทใน จ.เชียงราย (เชียงแสน แม่สาย แม่จัน เมืองเชียงราย เวียงชัย เวียงเชียงรุ้ง เชียงของ) และ จ.เชียงใหม่ (แม่อาย ฝาง ไชยปราการ เมืองเชียงใหม่) ให้ค้นง่ายในที่เดียว แทนการเลื่อนหาในกลุ่ม Facebook",
    cta: "ดูงานทั้งหมด",
    video: "วิดีโอวิธีหางานและสมัครงาน 2 นาทีครึ่ง",
    points: [
      ["ฟรีสำหรับคนหางาน", "ดูงานได้เลยไม่ต้องมีบัญชี จะสมัครงานค่อยสมัครสมาชิก ไม่มีค่าธรรมเนียม เราไม่เก็บเงินคนหางานทุกกรณี"],
      ["ส่งเรซูเม่สมัครได้เลย", "ทำเรซูเม่ครั้งเดียว ทีมงานตรวจให้ แล้วกดสมัครงานไหนก็ได้ นายจ้างติดต่อกลับทางเบอร์โทร LINE หรือ Messenger ไม่มีค่านายหน้า"],
      ["อ่านได้ 4 ภาษา", "ทีมงานแปลประกาศเป็นภาษาลาว พม่า และอังกฤษ ตามที่นายจ้างเลือก เปลี่ยนภาษาได้ที่มุมขวาบน"],
      ["บอกเอกสารที่รับ", "ทุกประกาศระบุว่ารับบัตรประชาชน MOU หรือบัตรชมพู"],
      ["งานในพื้นที่จริง", "ทุกประกาศมีตำบลและหมุดบนแผนที่ เลือกงานใกล้บ้านได้"],
      ["ตรวจก่อนขึ้นเว็บ", "ทีมงานตรวจทุกประกาศ ถ้ามีคนขอเงินเพื่อแลกงาน แจ้งเราได้ทันที"],
    ],
  },
  lo: {
    kicker: "ກ່ຽວກັບຫາງານວຽງ",
    title: "ວຽກໃກ້ບ້ານໃນຊຽງຣາຍ ແລະ ຊຽງໃໝ່ ອ່ານໄດ້ທັງໄທ ລາວ ມຽນມາ ອັງກິດ",
    intro: "ພວກເຮົາລວບລວມປະກາດວຽກຈາກຮ້ານ ທີ່ພັກ ສວນ ແລະບໍລິສັດໃນແຂວງຊຽງຣາຍ (ຊຽງແສນ ແມ່ສາຍ ແມ່ຈັນ ເມືອງຊຽງຣາຍ ວຽງໄຊ ວຽງຊຽງຮຸ້ງ ຊຽງຂອງ) ແລະ ແຂວງຊຽງໃໝ່ (ແມ່ອາຍ ຝາງ ໄຊປາການ ເມືອງຊຽງໃໝ່) ໃຫ້ຊອກງ່າຍໃນບ່ອນດຽວ",
    cta: "ເບິ່ງວຽກທັງໝົດ",
    video: "ວິດີໂອວິທີຊອກວຽກ ແລະສະໝັກວຽກ 2 ນາທີເຄິ່ງ (ສຽງພາສາໄທ)",
    points: [
      ["ຟຣີສຳລັບຄົນຊອກວຽກ", "ເບິ່ງວຽກໄດ້ເລີຍບໍ່ຕ້ອງມີບັນຊີ ຈະສະໝັກວຽກຈຶ່ງສະໝັກສະມາຊິກ ບໍ່ມີຄ່າທຳນຽມ ພວກເຮົາບໍ່ເກັບເງິນຄົນຊອກວຽກທຸກກໍລະນີ"],
      ["ສົ່ງຊີວະປະຫວັດສະໝັກໄດ້ເລີຍ", "ເຮັດຊີວະປະຫວັດຄັ້ງດຽວ ທີມງານກວດໃຫ້ ແລ້ວກົດສະໝັກວຽກໃດກໍໄດ້ ນາຍຈ້າງຕິດຕໍ່ກັບທາງເບີໂທ LINE ຫຼື Messenger ບໍ່ມີຄ່ານາຍໜ້າ"],
      ["ອ່ານໄດ້ 4 ພາສາ", "ທີມງານແປປະກາດເປັນພາສາລາວ ມຽນມາ ແລະ ອັງກິດ ຕາມທີ່ນາຍຈ້າງເລືອກ ປ່ຽນພາສາໄດ້ທີ່ມຸມຂວາເທິງ"],
      ["ບອກເອກະສານທີ່ຮັບ", "ທຸກປະກາດລະບຸວ່າຮັບບັດປະຈຳຕົວ MOU ຫຼືບັດສີບົວ"],
      ["ວຽກໃນພື້ນທີ່ແທ້", "ທຸກປະກາດມີຕາແສງ ແລະໝຸດເທິງແຜນທີ່ ເລືອກວຽກໃກ້ບ້ານໄດ້"],
      ["ກວດກ່ອນຂຶ້ນເວັບ", "ທີມງານກວດທຸກປະກາດ ຖ້າມີຄົນຂໍເງິນເພື່ອແລກວຽກ ແຈ້ງພວກເຮົາໄດ້ທັນທີ"],
    ],
  },
  my: {
    kicker: "ဟန်ငန်ဝီယန်း အကြောင်း",
    title: "ချင်းရိုင်နှင့် ချင်းမိုင်ရှိ အိမ်နီးအလုပ်များ၊ ထိုင်း လာအို မြန်မာ အင်္ဂလိပ် ဘာသာဖြင့် ဖတ်နိုင်",
    intro: "ချင်းရိုင် (ချင်းဆိန်၊ မဲဆိုင်၊ မယ်ချန်၊ ချင်းရိုင်မြို့၊ ဝီယန်ချိုင်၊ ဝီယန်ချင်းရုန်း၊ ချင်းခေါင်) နှင့် ချင်းမိုင် (မယ်အိုင်၊ ဖန်၊ ချိုင်ပရာကန်၊ ချင်းမိုင်မြို့) ရှိ ဆိုင်များ၊ တည်းခိုခန်းများ၊ ခြံများနှင့် ကုမ္ပဏီများ၏ အလုပ်ကြော်ငြာများကို တစ်နေရာတည်းတွင် လွယ်ကူစွာ ရှာနိုင်အောင် စုစည်းထားပါသည်",
    cta: "အလုပ်အားလုံး ကြည့်ရန်",
    video: "အလုပ်ရှာနည်းနှင့် လျှောက်နည်း ဗီဒီယို ၂ မိနစ်ခွဲ (ထိုင်းဘာသာ အသံ)",
    points: [
      ["အလုပ်ရှာသူများအတွက် အခမဲ့", "အကောင့်မရှိဘဲ အလုပ်များကို ကြည့်နိုင်သည်၊ အလုပ်လျှောက်ရန်သာ အကောင့်လိုသည်၊ အခကြေးငွေ မရှိပါ။ အလုပ်ရှာသူထံမှ မည်သည့်အခါမျှ ငွေမယူပါ"],
      ["ကိုယ်ရေးရာဇဝင်ဖြင့် လျှောက်ပါ", "ကိုယ်ရေးရာဇဝင် တစ်ခါရေးပါ၊ အဖွဲ့က စစ်ပေးမည်၊ ပြီးလျှင် မည်သည့်အလုပ်ကိုမဆို လျှောက်ပါ။ အလုပ်ရှင်က ဖုန်း၊ LINE သို့မဟုတ် Messenger ဖြင့် ပြန်ဆက်သွယ်မည်၊ ကော်မရှင် မရှိ"],
      ["ဘာသာ ၄ မျိုးဖြင့် ဖတ်နိုင်", "အလုပ်ရှင်ရွေးသည့်အတိုင်း ကြော်ငြာများကို အဖွဲ့က လာအို၊ မြန်မာနှင့် အင်္ဂလိပ်ဘာသာသို့ ပြန်ဆိုပေးသည်။ ညာဘက်အပေါ်ထောင့်တွင် ဘာသာပြောင်းနိုင်သည်"],
      ["လက်ခံသော စာရွက်စာတမ်း", "ကြော်ငြာတိုင်းတွင် မှတ်ပုံတင်၊ MOU သို့မဟုတ် ပန်းရောင်ကတ် လက်ခံမခံ ဖော်ပြထားသည်"],
      ["ဒေသတွင်း အလုပ်အစစ်", "ကြော်ငြာတိုင်းတွင် ရပ်ကွက်နှင့် မြေပုံပေါ်တွင် တည်နေရာ ပါရှိသည်"],
      ["မတင်မီ စစ်ဆေးသည်", "ကြော်ငြာတိုင်းကို အဖွဲ့က စစ်ဆေးသည်။ အလုပ်အတွက် ငွေတောင်းသူရှိပါက ချက်ချင်း အကြောင်းကြားပါ"],
    ],
  },
  en: {
    kicker: "About HaNganWiang",
    title: "Jobs near home in Chiang Rai and Chiang Mai, in Thai, Lao, Burmese and English",
    intro: "We gather job posts from shops, guesthouses, farms and companies in Chiang Rai (Chiang Saen, Mae Sai, Mae Chan, Mueang Chiang Rai, Wiang Chai, Wiang Chiang Rung, Chiang Khong) and Chiang Mai (Mae Ai, Fang, Chai Prakan, Mueang Chiang Mai) into one place that is easy to search, instead of scrolling Facebook groups.",
    cta: "See all jobs",
    video: "How to find and apply for a job, 2.5-minute video (in Thai)",
    points: [
      ["Free for job seekers", "Browse without an account; you only need one to apply. No fees. We never charge job seekers."],
      ["Apply with your résumé", "Write a résumé once, the team checks it, then apply to any job. The employer gets back to you by phone, LINE or Messenger. No commission."],
      ["Read it in 4 languages", "The team translates posts into Lao, Burmese and English, as the employer picks. Switch language at the top right."],
      ["Documents accepted", "Every post says whether it takes a Thai ID, MOU or pink card."],
      ["Real local jobs", "Every post has its sub-district and a pin on the map, so you can pick jobs near home."],
      ["Checked before going live", "The team checks every post. If anyone asks you for money in exchange for a job, tell us."],
    ],
  },
}
const seekerIcons = [HandCoins, Send, Languages, ShieldCheck, MapPin, Sparkles]

export function AboutPage() {
  const { lang } = usePrefs()
  const x = seeker[lang]
  return (
    <About
      kicker={x.kicker}
      title={x.title}
      intro={x.intro}
      video={<FilmDialog side="seeker" lang={lang} title={x.video} ui={filmUi[lang]} chapters={seekerChapters.map(([at, label]): Chapter => ({ at, label: label[lang] }))} />}
      points={x.points.map(([title, body], i) => ({ icon: seekerIcons[i], title, body }))}
      cta={
        <Button asChild size="lg">
          <Link to="/">{x.cta}</Link>
        </Button>
      }
    />
  )
}

export function EmployerAboutPage() {
  return (
    <About
      kicker={L("เกี่ยวกับหางานเวียง สำหรับนายจ้าง", "About HaNganWiang for employers")}
      title={L("หาคนในพื้นที่ ทั้งคนไทย ลาว พม่า และคนที่อ่านอังกฤษ จากประกาศเดียว", "Reach local Thai, Lao, Burmese and English-reading workers with one listing")}
      intro={L(
        "ลงประกาศครั้งเดียว ทีมงานตรวจและแปลให้ คนหางานใน 11 อำเภอของเชียงรายและเชียงใหม่ เห็นประกาศในภาษาของตัวเอง แล้วส่งเรซูเม่มาสมัคร",
        "Post once and the team checks and translates it. Job seekers in 11 districts of Chiang Rai and Chiang Mai read it in their own language and apply with a résumé",
      )}
      video={
        <FilmDialog
          side="employer"
          lang={L("th", "en")}
          title={L("วิดีโอวิธีลงประกาศและดูผู้สมัคร 2 นาทีกว่า", "How to post a job and see applicants, 2-minute video (in Thai)")}
          ui={filmUi[L("th", "en") as Lang]}
          chapters={[
            { at: 0, label: L("เริ่มต้น", "Start") },
            { at: 32.63, label: L("สมัครสมาชิก", "Sign up") },
            { at: 42.23, label: L("บัญชีของฉัน", "My account") },
            { at: 58.83, label: L("ลงประกาศ", "Post a job") },
            { at: 81.23, label: L("ตรวจ + แปล", "Check + translate") },
            { at: 95.73, label: L("แผนที่", "Map") },
            { at: 105.93, label: L("ผู้สมัคร", "Applicants") },
            { at: 121.93, label: L("แจ้งเตือน", "Notifications") },
          ]}
        />
      }
      points={[
        { icon: HandCoins, title: L("ช่วงทดลองลงประกาศฟรี", "Free to post during the trial"), body: L("ไม่มีค่าลงประกาศ ไม่มีค่านายหน้าต่อคนที่จ้าง", "No posting fee and no fee per hire") },
        { icon: Languages, title: L("แปลเป็นลาว พม่า อังกฤษให้", "Translated into Lao, Burmese and English"), body: L("ทีมงานแปลเป็นภาษาที่คุณเลือก ให้แรงงานข้ามชาติและคนที่อ่านอังกฤษเข้าใจตรงกัน", "The team translates into the languages you pick, so migrant workers and English readers understand the same thing") },
        { icon: Sparkles, title: L("ไม่ต้องพิมพ์เองก็ได้", "No need to type it all"), body: L("วางข้อความเดิมจาก Facebook หรืออัปโหลดรูปใบประกาศรับสมัคร ทีมงานใช้ AI ทำประกาศให้ บันทึกสาขาและผู้ติดต่อไว้ (อย่างละสูงสุด 5) ระบบกรอกฟอร์มให้ อนุมัติแล้วก็ยังแก้ประกาศเองได้", "Paste your old Facebook post or upload a photo of your job notice; the team uses AI to make the listing. Save your branches and contacts (up to 5 each) and the form fills itself; you can still edit a listing after approval") },
        { icon: Phone, title: L("ผู้สมัครส่งเรซูเม่มาให้", "Applicants send you a résumé"), body: L("แจ้งเตือนที่เมนู \"ผู้สมัคร\" เรซูเม่ผ่านการตรวจจากทีมงานแล้ว ดูแล้วโทรหรือทัก LINE / Messenger ตามที่ผู้สมัครใส่ไว้ ไม่ต้องเปิดเผยเบอร์ของคุณในประกาศ ร้านเดียวใช้ร่วมกันได้สูงสุด 5 บัญชี", "You are notified under \"Applicants\". Résumés are checked by the team; call or message the applicant on the phone, LINE or Messenger in the résumé, without putting your own number in the listing. Up to 5 accounts can share one business") },
        { icon: ShieldCheck, title: L("ตรวจตามกฎหมาย", "Checked against the law"), body: L("เราตรวจว่าประกาศไม่เรียกเก็บเงินผู้สมัคร และระบุเอกสารทำงานที่รับ (MOU, บัตรชมพู) ชัดเจน", "We check that listings never charge applicants and clearly state the work documents accepted (MOU, pink card)") },
        { icon: Globe, title: L("ไม่ใช่บริษัทจัดหางาน", "Not a recruitment agency"), body: L("เราเป็นกระดานประกาศ ไม่จัดส่งคนงานและไม่ถือเงินค่าจ้าง การจ้างงานตกลงกันเองระหว่างคุณกับผู้สมัคร", "We are a job board: we do not supply workers or hold wages. You and the applicant agree on the job yourselves") },
      ]}
      cta={
        <div className="flex flex-wrap gap-2">
          <Button asChild size="lg">
            <Link to="/employer/post">
              <Building2 className="size-4" />
              {L("ลงประกาศ", "Post a job")}
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/employer/help">{L("วิธีใช้งาน", "How it works")}</Link>
          </Button>
        </div>
      }
    />
  )
}
