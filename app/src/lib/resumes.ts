import { useEffect, useState } from "react"

import { L } from "@/lib/locale"
import { useAuth } from "@/lib/auth"
import { langs, type Lang } from "@/lib/i18n"
import { supabase } from "@/lib/supabase"
// Job seeker résumés (supabase/migrations/20261223060000_resumes.sql). One row per seeker, id = their user id.
import type { DistrictId, Doc, JobType } from "@/mock/jobs"

export type ResumeText = { wants: string; experience: string; skills: string; about: string }
export type Resume = ResumeText & {
  id: string
  updated_at: string
  full_name: string
  phone: string
  // Optional, normalised (lib/contact.ts); employers see them like the phone.
  line: string | null
  messenger: string | null
  district: DistrictId
  languages: string[]
  docs: Doc[]
  job_types: JobType[]
  ai_status: "none" | "waiting" | "ready"
  ai: Partial<ResumeText> | null
  published: boolean
  // Team check of a published résumé: only "approved" can apply (supabase/migrations/20261223070000_applications.sql).
  review: "none" | "pending" | "approved" | "rejected"
  review_note: string | null
  // "Let the team write it": the seeker's story for the team only, never shown to employers.
  ai_request: string | null
  // Optional, by the seeker. Employers get gender and age only when show_personal (published_resumes / my_applicants).
  gender: "male" | "female" | "other" | null
  birth_date: string | null
  nationality: "thai" | "lao" | "myanmar" | "other" | null
  show_personal: boolean
  // Names or phones of employers who must not see it in "Find people" (is_hidden_employer in the database). Never sent to employers.
  hidden_employers: string[]
}

export const RESUME_COLS =
  "id,updated_at,full_name,phone,line,messenger,district,languages,docs,job_types,wants,experience,skills,about,ai_status,ai,published,review,review_note,ai_request,gender,birth_date,nationality,show_personal,hidden_employers"

// What an employer sees of gender / age / nationality (employer pages: Thai or English). Empty when the seeker did not share.
const genderTh: Record<string, string> = { male: L("ชาย", "Male"), female: L("หญิง", "Female"), other: L("เพศทางเลือก", "Other gender") }
const nationalityTh: Record<string, string> = { thai: L("สัญชาติไทย", "Thai"), lao: L("สัญชาติลาว", "Lao"), myanmar: L("สัญชาติเมียนมา", "Myanmar"), other: L("สัญชาติอื่น", "Other nationality") }
export function personalTh(r: { gender?: string | null; age?: number | null; nationality?: string | null }) {
  return [r.gender && genderTh[r.gender], r.age != null && L(`อายุ ${r.age} ปี`, `age ${r.age}`), r.nationality && nationalityTh[r.nationality]]
    .filter(Boolean)
    .join(" · ")
}

export const textFields = ["wants", "experience", "skills", "about"] as const

// Native names: each reader finds their own language whatever the UI language is.
export const langNames: Record<string, string> = { th: "ไทย", lo: "ລາວ", my: "မြန်မာ", en: "English" }

// Languages a signed-in job seeker said they speak (their saved résumé), to narrow the language menu:
// none = every language, one = that language only (menu hidden), more = just those. null = not a job seeker.
export const RESUME_SAVED = "hw:resume-saved"
export function useSpokenLangs(): Lang[] | null {
  const { session, role } = useAuth()
  const uid = role === "candidate" ? session?.user.id : undefined
  const [spoken, setSpoken] = useState<Lang[] | null>(null)
  useEffect(() => {
    if (!uid || !supabase) return setSpoken(null)
    const load = () =>
      supabase!
        .from("resumes")
        .select("languages")
        .eq("id", uid)
        .maybeSingle()
        .then(({ data }) => setSpoken(((data?.languages ?? []) as Lang[]).filter((l) => langs.some((x) => x.id === l))))
    load()
    window.addEventListener(RESUME_SAVED, load)
    return () => window.removeEventListener(RESUME_SAVED, load)
  }, [uid])
  return spoken
}
