// Mock people and tickets. Invented names, no contact details.
export type Stage = "new" | "shortlist" | "interview" | "hired" | "rejected"

export type Candidate = {
  id: string
  name: string
  initials: string
  langs: string[]
  docs: string
  subdistrict: string
  lat: number
  lng: number
  skills: string[]
  available: string
  match: number // AI match score, premium feature (mock)
  summary: string
}

export const candidates: Candidate[] = [
  { id: "c1", name: "สมพร ใจคำ", initials: "สพ", langs: ["ไทย", "คำเมือง"], docs: "บัตรประชาชนไทย", subdistrict: "เวียง", lat: 20.276, lng: 100.083, skills: ["เสิร์ฟ", "แคชเชียร์"], available: "เริ่มได้ทันที", match: 92, summary: "เคยเสิร์ฟร้านอาหารริมโขง 2 ปี ขยัน ตรงเวลา" },
  { id: "c2", name: "บุญมา ແສງສີ", initials: "บม", langs: ["ลาว", "ไทย"], docs: "MOU", subdistrict: "บ้านแซว", lat: 20.221, lng: 100.186, skills: ["ยกของ", "ขับโฟล์คลิฟต์"], available: "จันทร์-เสาร์", match: 88, summary: "ทำงานโกดังท่าเรือ 3 ปี ขับโฟล์คลิฟต์ได้" },
  { id: "c3", name: "นันทนา ศรีวงศ์", initials: "นท", langs: ["ไทย", "อังกฤษ"], docs: "บัตรประชาชนไทย", subdistrict: "ศรีดอนมูล", lat: 20.311, lng: 100.058, skills: ["ต้อนรับ", "อังกฤษ"], available: "กะเช้า", match: 85, summary: "จบการโรงแรม พูดอังกฤษได้ดี เคยฝึกงานรีสอร์ท" },
  { id: "c4", name: "จายแสง", initials: "จส", langs: ["ไทใหญ่", "พม่า", "ไทย"], docs: "บัตรชมพู", subdistrict: "แม่เงิน", lat: 20.207, lng: 100.168, skills: ["สวน", "ก่อสร้าง"], available: "เริ่มได้ทันที", match: 74, summary: "งานสวนและก่อสร้าง แข็งแรง ทำงานเป็นทีมได้" },
  { id: "c5", name: "ปวีณา อินต๊ะ", initials: "ปว", langs: ["ไทย"], docs: "บัตรประชาชนไทย", subdistrict: "เวียง", lat: 20.269, lng: 100.087, skills: ["ขายของ", "แอดมินออนไลน์"], available: "ทำที่บ้านได้", match: 81, summary: "ขายของออนไลน์ ตอบแชทเร็ว ถ่ายรูปสินค้าได้" },
  { id: "c6", name: "คำพอน ພົມມະວົງ", initials: "คพ", langs: ["ลาว", "ไทย"], docs: "MOU", subdistrict: "เวียง", lat: 20.282, lng: 100.081, skills: ["แม่บ้าน", "ซักรีด"], available: "จันทร์-ศุกร์", match: 79, summary: "แม่บ้านโรงแรม 4 ปี ละเอียด รับผิดชอบดี" },
  { id: "c7", name: "ธนกฤต ปัญญา", initials: "ธก", langs: ["ไทย"], docs: "บัตรประชาชนไทย", subdistrict: "โยนก", lat: 20.225, lng: 100.031, skills: ["ขับรถ", "ซ่อมรถ"], available: "เริ่มได้ทันที", match: 77, summary: "มีใบขับขี่ ท.2 ซ่อมรถจักรยานยนต์ได้" },
  { id: "c8", name: "หมิว ลาหู่", initials: "หม", langs: ["ลาหู่", "ไทย"], docs: "บัตรประชาชนไทย", subdistrict: "ป่าสัก", lat: 20.251, lng: 100.045, skills: ["สวนชา", "ครัว"], available: "ส.-อา.", match: 70, summary: "เก็บชาและช่วยครัว ตื่นเช้าได้" },
]

export type Application = { id: string; candidateId: string; jobId: string; stage: Stage; appliedDays: number }

export const applications: Application[] = [
  { id: "a1", candidateId: "c1", jobId: "j100", stage: "new", appliedDays: 0 },
  { id: "a2", candidateId: "c3", jobId: "j100", stage: "new", appliedDays: 1 },
  { id: "a3", candidateId: "c5", jobId: "j100", stage: "shortlist", appliedDays: 2 },
  { id: "a4", candidateId: "c6", jobId: "j100", stage: "interview", appliedDays: 3 },
  { id: "a5", candidateId: "c8", jobId: "j100", stage: "rejected", appliedDays: 5 },
  { id: "a6", candidateId: "c2", jobId: "j105", stage: "new", appliedDays: 0 },
  { id: "a7", candidateId: "c4", jobId: "j105", stage: "shortlist", appliedDays: 1 },
  { id: "a8", candidateId: "c7", jobId: "j106", stage: "hired", appliedDays: 6 },
]

export type Ticket = {
  id: string
  from: "candidate" | "recruiter"
  who: string
  topic: string
  preview: string
  lang: "th" | "lo" | "my" | "en"
  status: "new" | "open" | "closed"
  hoursAgo: number
}

export const tickets: Ticket[] = [
  { id: "t1", from: "candidate", who: "บุญมา", topic: "สมัครแล้วไม่มีคนตอบ", preview: "สมัครงานท่าเรือไป 3 วันแล้ว อยากรู้ว่านายจ้างเห็นหรือยัง", lang: "lo", status: "new", hoursAgo: 1 },
  { id: "t2", from: "recruiter", who: "ครัวริมโขง", topic: "โอนเงินแล้วเครดิตไม่เข้า", preview: "แนบสลิป PromptPay 299 บาท เมื่อเช้า", lang: "th", status: "new", hoursAgo: 2 },
  { id: "t3", from: "candidate", who: "จายแสง", topic: "แจ้งประกาศน่าสงสัย", preview: "ประกาศให้โอนค่าชุดก่อนเริ่มงาน", lang: "my", status: "open", hoursAgo: 5 },
  { id: "t4", from: "recruiter", who: "รีสอร์ทดอยสามเหลี่ยม", topic: "ขอใบกำกับภาษี", preview: "ต้องการใบกำกับภาษีเต็มรูปแบบ แพ็กเกจธุรกิจ", lang: "th", status: "open", hoursAgo: 20 },
  { id: "t5", from: "candidate", who: "ปวีณา", topic: "ลืมวิธีแก้โปรไฟล์", preview: "อยากเพิ่มทักษะถ่ายรูปสินค้า", lang: "th", status: "closed", hoursAgo: 30 },
]

export const flagged = [
  { id: "f1", jobTitle: "พนักงานคาสิโน รายได้ดี", employer: "ไม่ระบุ", reason: "งานที่อาจผิดกฎหมาย / ให้ข้ามแดน", ai: 0.94 },
  { id: "f2", jobTitle: "ผู้ช่วยครัว", employer: "ร้านอาหารบ้านแซว", reason: "ค่าจ้างต่ำกว่าค่าแรงขั้นต่ำ (250/วัน)", ai: 0.81 },
  { id: "f3", jobTitle: "แพ็กสินค้าที่บ้าน", employer: "Online Work TH", reason: "ขอให้โอนค่าสมัครก่อน", ai: 0.89 },
]
