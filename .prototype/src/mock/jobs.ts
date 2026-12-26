// Job shape the UI renders (real rows are mapped in lib/listings.ts) + display helpers.
// ponytail: file kept at mock/ to avoid churn in every import; move to lib/ on the next big refactor.
import type { Lang } from "@/lib/i18n"

export type JobType = "daily" | "parttime" | "fulltime"
export type WageUnit = "day" | "month" | "hour"
export type Doc = "thaiId" | "mou" | "pinkCard"

export type Job = {
  id: string
  code: string // random, used in links: /jobs/<code>
  title: Record<Lang, string>
  employer: string
  subdistrict: string
  district?: DistrictId
  // Example job from the team (listings.sample): badge, no call button, admin deletes it later.
  sample?: boolean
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
  // Real listings only (lib/listings.ts).
  desc?: Record<Lang, string>
  phone?: string
  contactName?: string
  headcount?: number
  rawStatus?: string
  // Picture key (components/job-art.tsx); unset = picked from the title.
  artwork?: string
  quals?: Record<Lang, string>
  benefits?: Record<Lang, string>
}

export type DistrictId = "chiang-saen" | "mae-sai" | "mae-chan" | "mueang-chiang-rai" | "wiang-chai" | "wiang-chiang-rung" | "chiang-khong"

// Districts of Chiang Rai the board covers (listings.district). centre = [lng, lat] the map flies to.
// subdistricts: [lat, lng] pin centres (no address field yet, see lib/listings.ts). Same names exist in more
// than one district (เวียง), so they are kept per district. Listed in route order: the border towns down to the
// city, then east to the Mekong.
export const districts: {
  id: DistrictId
  name: Record<Lang, string>
  centre: [number, number]
  zoom: number
  subdistricts: Record<string, [number, number]>
}[] = [
  {
    id: "chiang-saen",
    name: { th: "เชียงแสน", lo: "ຊຽງແສນ", my: "ချင်းဆိန်", en: "Chiang Saen" },
    centre: [100.085, 20.275],
    zoom: 11.4,
    subdistricts: {
      เวียง: [20.275, 100.085],
      ป่าสัก: [20.25, 100.04],
      บ้านแซว: [20.22, 100.19],
      ศรีดอนมูล: [20.31, 100.055],
      แม่เงิน: [20.205, 100.17],
      โยนก: [20.222, 100.03],
    },
  },
  {
    id: "mae-sai",
    name: { th: "แม่สาย", lo: "ແມ່ສາຍ", my: "မဲဆိုင်", en: "Mae Sai" },
    centre: [99.89, 20.4],
    zoom: 11.6,
    subdistricts: {
      แม่สาย: [20.43, 99.88],
      เวียงพางคำ: [20.42, 99.895],
      ห้วยไคร้: [20.33, 99.86],
      เกาะช้าง: [20.415, 99.95],
    },
  },
  {
    id: "mae-chan",
    name: { th: "แม่จัน", lo: "ແມ່ຈັນ", my: "မယ်ချန်", en: "Mae Chan" },
    centre: [99.87, 20.15],
    zoom: 11.6,
    subdistricts: {
      แม่จัน: [20.146, 99.852],
      จันจว้า: [20.215, 99.93],
      ป่าซาง: [20.12, 99.88],
      ศรีค้ำ: [20.1, 99.84],
    },
  },
  {
    id: "mueang-chiang-rai",
    name: { th: "เมืองเชียงราย", lo: "ເມືອງຊຽງຣາຍ", my: "ချင်းရိုင်မြို့", en: "Mueang Chiang Rai" },
    centre: [99.84, 19.92],
    zoom: 12,
    subdistricts: {
      เวียง: [19.91, 99.835],
      รอบเวียง: [19.895, 99.815],
      บ้านดู่: [19.97, 99.86],
      ริมกก: [19.935, 99.845],
    },
  },
  {
    id: "wiang-chai",
    name: { th: "เวียงชัย", lo: "ວຽງໄຊ", my: "ဝီယန်ချိုင်", en: "Wiang Chai" },
    centre: [99.975, 19.87],
    zoom: 11.4,
    subdistricts: {
      เวียงชัย: [19.881, 99.931],
      เวียงเหนือ: [19.91, 99.926],
      เมืองชุม: [19.892, 99.966],
      ดอนศิลา: [19.825, 100.023],
      ผางาม: [19.869, 100.043],
    },
  },
  {
    id: "wiang-chiang-rung",
    name: { th: "เวียงเชียงรุ้ง", lo: "ວຽງຊຽງຮຸ້ງ", my: "ဝီယန်ချင်းရုန်း", en: "Wiang Chiang Rung" },
    centre: [100.06, 20.015],
    zoom: 11.8,
    subdistricts: {
      ทุ่งก่อ: [20.0, 100.045],
      ดงมหาวัน: [20.025, 100.0],
      ป่าซาง: [20.035, 100.11],
    },
  },
  {
    id: "chiang-khong",
    name: { th: "เชียงของ", lo: "ຊຽງຂອງ", my: "ချင်းခေါင်", en: "Chiang Khong" },
    centre: [100.37, 20.15],
    zoom: 10.6,
    subdistricts: {
      เวียง: [20.27, 100.405],
      สถาน: [20.214, 100.394],
      ศรีดอนชัย: [20.152, 100.425],
      ห้วยซ้อ: [20.036, 100.289],
    },
  },
]
export const districtOf = (id: string | undefined) => districts.find((d) => d.id === id) ?? districts[0]

// The sub-district whose pin centre is closest to a point; null when all are over ~25 km away (off the board's area).
export function nearestPlace(lat: number, lng: number) {
  const km = ([a, b]: [number, number]) => Math.hypot((a - lat) * 111, (b - lng) * 104) // 104 = km per degree at 20° N
  const [best] = districts
    .flatMap((district) => Object.entries(district.subdistricts).map(([subdistrict, at]) => ({ district, subdistrict, km: km(at) })))
    .sort((a, b) => a.km - b.km)
  return best.km <= 25 ? best : null
}

export function wageLabel(j: Pick<Job, "wage" | "wageMax" | "unit">, short = false) {
  const k = (n: number) => (short && n >= 1000 ? `${Math.round(n / 100) / 10}k` : n.toLocaleString("th-TH"))
  const range = j.wageMax ? `${k(j.wage)}-${k(j.wageMax)}` : k(j.wage)
  return `฿${range}`
}
