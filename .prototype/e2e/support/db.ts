// Rows the fake Supabase starts with. Shapes follow supabase/migrations (only the columns the app selects).
const day = 86_400_000
const ago = (days: number) => new Date(Date.now() - days * day).toISOString()

// Random in the database; fixed here so a spec can open /jobs/<code>.
export const code = (id: number) => `testCode0${id}`

export const listing = (id: number, over: Record<string, unknown> = {}) => ({
  id,
  code: code(id),
  received_at: ago(id),
  status: "live",
  district: "chiang-saen",
  sample: false,
  employer: `ร้านทดสอบ ${id}`,
  subdistrict: "เวียง",
  job_title: `พนักงานทดสอบ ${id}`,
  job_type: "daily",
  wage: "400",
  wage_unit: "day",
  headcount: 1,
  hours: "08:00-17:00",
  docs: ["thaiId"],
  detail: "รายละเอียดทดสอบ",
  contact_name: null,
  phone: "0812345678",
  job_title_lo: null,
  job_title_my: null,
  detail_lo: null,
  detail_my: null,
  job_title_en: `Test worker ${id}`,
  detail_en: "Test details",
  artwork: null,
  qualifications: null,
  qualifications_lo: null,
  qualifications_my: null,
  qualifications_en: null,
  benefits: null,
  benefits_lo: null,
  benefits_my: null,
  benefits_en: null,
  langs: ["lo", "my", "en"],
  owner: "00000000-0000-0000-0000-000000000002",
  ...over,
})

export const CANDIDATE = "00000000-0000-0000-0000-000000000001"

export const resume = (over: Record<string, unknown> = {}) => ({
  id: CANDIDATE,
  updated_at: ago(0),
  full_name: "ทดสอบ คนหางาน",
  phone: "0899999999",
  district: "chiang-saen",
  languages: ["th"],
  docs: ["thaiId"],
  job_types: ["daily"],
  wants: "",
  experience: "",
  skills: "",
  about: "",
  ai_status: "none",
  ai: null,
  ai_request: null,
  gender: null,
  birth_date: null,
  nationality: null,
  show_personal: false,
  hidden_employers: [],
  published: true,
  review: "approved",
  review_note: null,
  ...over,
})

// A row as the database triggers write it (supabase/migrations/20261223100000_notifications.sql).
export const notice = (id: number, user_id: string, kind: string, payload: Record<string, unknown> = {}, over: Record<string, unknown> = {}) => ({
  id,
  user_id,
  kind,
  payload,
  created_at: new Date(Date.now() - id * 60_000).toISOString(),
  read_at: null,
  ...over,
})

export type Db = Record<string, Record<string, unknown>[]>

export const seed = (): Db => ({
  listings: [
    listing(1, { job_type: "fulltime", wage: "12000", wage_unit: "month" }),
    listing(2, { job_type: "parttime", wage: "55", wage_unit: "hour" }),
    listing(3),
    listing(4, { sample: true, job_title: "งานตัวอย่าง", job_title_en: "Sample job" }),
    listing(5, { district: "mae-sai", subdistrict: "แม่สาย" }),
  ],
  resumes: [],
  applications: [],
  profiles: [],
  tickets: [],
  notifications: [],
})
