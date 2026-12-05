// Mock data only. Employer names are invented; no real people, phones or listings.
// Coordinates are spread around อ.เชียงแสน (town centre ≈ 20.275 N, 100.085 E).
import type { Lang } from "@/lib/i18n"

export type JobType = "daily" | "parttime" | "fulltime"
export type WageUnit = "day" | "month" | "hour"
export type Doc = "thaiId" | "mou" | "pinkCard"

export type Job = {
  id: string
  title: Record<Lang, string>
  employer: string
  subdistrict: string
  lat: number
  lng: number
  type: JobType
  wage: number
  wageMax?: number
  unit: WageUnit
  hours: string
  docs: Doc[]
  startNow: boolean
  postedDays: number
  applicants: number
  views: number
  status: "live" | "paused" | "draft" | "expired"
  description: string
}

type Template = {
  title: Record<Lang, string>
  type: JobType
  wage: number
  wageMax?: number
  unit: WageUnit
  hours: string
  description: string
}

// lo / my titles: AI translation, not reviewed.
const templates: Template[] = [
  { title: { th: "พนักงานเสิร์ฟ", lo: "ພະນັກງານເສີບ", my: "စားပွဲထိုး", en: "Waiter" }, type: "daily", wage: 400, unit: "day", hours: "10:00-19:00", description: "เสิร์ฟอาหาร เก็บโต๊ะ ดูแลลูกค้านักท่องเที่ยว พูดไทยหรือลาวได้" },
  { title: { th: "ผู้ช่วยครัว", lo: "ຜູ້ຊ່ວຍຄົວ", my: "မီးဖိုချောင်လက်ထောက်", en: "Kitchen helper" }, type: "fulltime", wage: 11000, wageMax: 12500, unit: "month", hours: "09:00-18:00 หยุดวันพุธ", description: "เตรียมวัตถุดิบ ล้างจาน ช่วยพ่อครัว มีอาหารกลางวันให้" },
  { title: { th: "แม่บ้านโรงแรม", lo: "ແມ່ບ້ານໂຮງແຮມ", my: "ဟိုတယ်သန့်ရှင်းရေး", en: "Hotel housekeeper" }, type: "fulltime", wage: 10500, unit: "month", hours: "08:00-17:00", description: "ทำความสะอาดห้องพัก 12-15 ห้องต่อวัน มีที่พักให้" },
  { title: { th: "พนักงานขายหน้าร้าน", lo: "ພະນັກງານຂາຍໜ້າຮ້ານ", my: "အရောင်းဝန်ထမ်း", en: "Shop sales assistant" }, type: "fulltime", wage: 10000, wageMax: 13000, unit: "month", hours: "08:30-17:30", description: "ขายสินค้า จัดชั้นวาง นับสต็อกปลายวัน มีค่าคอม" },
  { title: { th: "คนงานสวน", lo: "ຄົນງານສວນ", my: "ခြံလုပ်သား", en: "Farm worker" }, type: "daily", wage: 380, unit: "day", hours: "07:00-16:00", description: "ดูแลสวนลำไยและสวนผัก รดน้ำ ตัดหญ้า เก็บผลผลิตตามฤดู" },
  { title: { th: "พนักงานยกของท่าเรือ", lo: "ພະນັກງານຍົກເຄື່ອງທ່າເຮືອ", my: "ဆိပ်ကမ်းကုန်ထမ်း", en: "Port loader" }, type: "daily", wage: 450, unit: "day", hours: "06:00-15:00", description: "ขนถ่ายสินค้าขึ้นลงเรือ ต้องแข็งแรง มีอุปกรณ์เซฟตี้ให้" },
  { title: { th: "คนขับรถส่งของ", lo: "ຄົນຂັບລົດສົ່ງເຄື່ອງ", my: "ပစ္စည်းပို့ကားမောင်း", en: "Delivery driver" }, type: "fulltime", wage: 13000, wageMax: 15000, unit: "month", hours: "08:00-17:00", description: "ส่งสินค้าในอำเภอเชียงแสนและแม่สาย มีใบขับขี่ ท.2" },
  { title: { th: "แคชเชียร์", lo: "ພະນັກງານເກັບເງິນ", my: "ငွေကိုင်", en: "Cashier" }, type: "parttime", wage: 55, unit: "hour", hours: "กะเย็น 17:00-22:00", description: "รับเงิน ทอนเงิน ใช้ระบบ POS สอนงานให้" },
  { title: { th: "บาริสต้า", lo: "ບາຣິສຕ້າ", my: "ဘာရစ္စတာ", en: "Barista" }, type: "parttime", wage: 60, unit: "hour", hours: "ส.-อา. 08:00-16:00", description: "ชงกาแฟ ดูแลหน้าร้านริมโขง มีประสบการณ์จะพิจารณาพิเศษ" },
  { title: { th: "พนักงานต้อนรับ", lo: "ພະນັກງານຕ້ອນຮັບ", my: "ဧည့်ကြိုဝန်ထမ်း", en: "Receptionist" }, type: "fulltime", wage: 12000, wageMax: 14000, unit: "month", hours: "กะเช้า/บ่าย", description: "เช็คอินแขก ตอบคำถาม พูดอังกฤษพื้นฐานได้ จีนได้จะดีมาก" },
  { title: { th: "ช่างซ่อมรถจักรยานยนต์", lo: "ຊ່າງສ້ອມລົດຈັກ", my: "ဆိုင်ကယ်ပြင်ဆရာ", en: "Motorbike mechanic" }, type: "fulltime", wage: 12000, wageMax: 16000, unit: "month", hours: "08:00-18:00", description: "ซ่อมบำรุงรถ เปลี่ยนน้ำมัน ยาง มีประสบการณ์ 1 ปีขึ้นไป" },
  { title: { th: "คนขับเรือนำเที่ยว", lo: "ຄົນຂັບເຮືອນຳທ່ຽວ", my: "ခရီးသွားလှေမောင်း", en: "Tour boat driver" }, type: "daily", wage: 500, unit: "day", hours: "09:00-17:00", description: "ขับเรือพานักท่องเที่ยวรอบสามเหลี่ยมทองคำ มีใบอนุญาตขับเรือ" },
  { title: { th: "แอดมินขายออนไลน์", lo: "ແອັດມິນຂາຍອອນລາຍ", my: "အွန်လိုင်းရောင်းချရေး", en: "Online sales admin" }, type: "parttime", wage: 6000, unit: "month", hours: "ทำที่บ้านได้ 4 ชม./วัน", description: "ตอบแชทลูกค้า แพ็กสินค้าชาและของฝาก ใช้มือถือคล่อง" },
  { title: { th: "พนักงานคลังสินค้า", lo: "ພະນັກງານສາງສິນຄ້າ", my: "ဂိုဒေါင်ဝန်ထမ်း", en: "Warehouse worker" }, type: "fulltime", wage: 11500, unit: "month", hours: "07:30-16:30", description: "รับ-จ่ายสินค้า นับสต็อก ขับโฟล์คลิฟต์ได้จะดีมาก" },
]

const employers = [
  { name: "ครัวริมโขง", sub: "เวียง", lat: 20.2742, lng: 100.0896 },
  { name: "บ้านพักสวนเวียงเหนือ", sub: "เวียง", lat: 20.2811, lng: 100.0841 },
  { name: "ร้านของฝากประตูเชียงแสน", sub: "เวียง", lat: 20.2705, lng: 100.0832 },
  { name: "สวนลำไยป่าสัก", sub: "ป่าสัก", lat: 20.2498, lng: 100.0412 },
  { name: "โกดังสินค้าท่าเรือเชียงแสน", sub: "บ้านแซว", lat: 20.2326, lng: 100.1402 },
  { name: "ขนส่งสามเหลี่ยม", sub: "เวียง", lat: 20.2634, lng: 100.0921 },
  { name: "มินิมาร์ทศรีดอนมูล", sub: "ศรีดอนมูล", lat: 20.3121, lng: 100.0547 },
  { name: "กาแฟท่าน้ำ", sub: "เวียง", lat: 20.2779, lng: 100.0919 },
  { name: "รีสอร์ทดอยสามเหลี่ยม", sub: "เวียง", lat: 20.3488, lng: 100.0798 },
  { name: "อู่ช่างแม่เงิน", sub: "แม่เงิน", lat: 20.2042, lng: 100.1712 },
  { name: "เรือนำเที่ยวสบรวก", sub: "เวียง", lat: 20.3531, lng: 100.0836 },
  { name: "ไร่ชาโยนก", sub: "โยนก", lat: 20.2228, lng: 100.0286 },
  { name: "ร้านอาหารบ้านแซว", sub: "บ้านแซว", lat: 20.2189, lng: 100.1925 },
  { name: "ตลาดสดเชียงแสน", sub: "เวียง", lat: 20.2721, lng: 100.0868 },
]

const docSets: Doc[][] = [["thaiId"], ["thaiId", "mou"], ["thaiId", "mou", "pinkCard"], ["thaiId", "pinkCard"]]

// Deterministic pseudo-random so screenshots are stable between runs.
let seed = 7
const rand = () => {
  seed = (seed * 9301 + 49297) % 233280
  return seed / 233280
}

export const jobs: Job[] = Array.from({ length: 40 }, (_, i) => {
  const tpl = templates[i % templates.length]
  const emp = employers[(i * 5) % employers.length]
  const jitter = () => (rand() - 0.5) * 0.018 // ponytail: spread stacked pins; real fix is clustering when listings grow
  const statuses: Job["status"][] = ["live", "live", "live", "live", "paused", "draft", "expired"]
  return {
    id: `j${100 + i}`,
    title: tpl.title,
    employer: emp.name,
    subdistrict: emp.sub,
    lat: emp.lat + jitter(),
    lng: emp.lng + jitter(),
    type: tpl.type,
    wage: tpl.wage,
    wageMax: tpl.wageMax,
    unit: tpl.unit,
    hours: tpl.hours,
    docs: docSets[i % docSets.length],
    startNow: i % 3 === 0,
    postedDays: Math.floor(rand() * 14),
    applicants: Math.floor(rand() * 26),
    views: 40 + Math.floor(rand() * 420),
    status: i < 34 ? "live" : statuses[i % statuses.length],
    description: tpl.description,
  }
})

export const liveJobs = jobs.filter((j) => j.status === "live")

export const CHIANG_SAEN: [number, number] = [100.085, 20.275] // [lng, lat]

export const districts = [
  { id: "chiang-saen", th: "เชียงแสน", open: true },
  { id: "mae-sai", th: "แม่สาย", open: false },
  { id: "mae-chan", th: "แม่จัน", open: false },
  { id: "mueang-chiang-rai", th: "เมืองเชียงราย", open: false },
]

export function wageLabel(j: Pick<Job, "wage" | "wageMax" | "unit">, short = false) {
  const k = (n: number) => (short && n >= 1000 ? `${Math.round(n / 100) / 10}k` : n.toLocaleString("th-TH"))
  const range = j.wageMax ? `${k(j.wage)}-${k(j.wageMax)}` : k(j.wage)
  return `฿${range}`
}
