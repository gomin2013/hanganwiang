// `listings` rows (supabase/migrations) -> the Job shape the UI already renders.
import { useEffect, useState } from "react"

import { supabase } from "@/lib/supabase"
import { districtOf, type DistrictId, type Doc, type Job, type JobType, type WageUnit } from "@/mock/jobs"

export type Row = {
  id: number
  code: string // random, for public links
  received_at: string
  status: string
  district: DistrictId
  sample: boolean
  employer: string
  subdistrict: string
  job_title: string
  job_type: JobType
  wage: string
  wage_unit: WageUnit
  headcount: number | null
  hours: string | null
  docs: Doc[]
  detail: string
  contact_name?: string | null // not in COLS: owner/admin only, via listing_contacts()
  phone?: string
  line?: string | null // like phone: listing_contacts() only
  messenger?: string | null
  job_title_lo: string | null
  job_title_my: string | null
  detail_lo: string | null
  detail_my: string | null
  job_title_en: string | null
  detail_en: string | null
  artwork: string | null
  qualifications: string | null
  qualifications_lo: string | null
  qualifications_my: string | null
  qualifications_en: string | null
  benefits: string | null
  benefits_lo: string | null
  benefits_my: string | null
  benefits_en: string | null
  langs: TrLang[] // languages the team translates into; Thai is the original
  lat: number | null // exact pin set by the employer; null = sub-district centre
  lng: number | null
  edited_at?: string | null // mine/all scopes only: changed after approval, not yet re-checked by the team
  review_note?: string | null // the team's "needs changes" note
}

export type TrLang = "lo" | "my" | "en"
export const trLangs: { id: TrLang; label: string; en: string }[] = [
  { id: "lo", label: "ลาว", en: "Lao" },
  { id: "my", label: "พม่า", en: "Burmese" },
  { id: "en", label: "อังกฤษ", en: "English" },
]

// Column grants (no `*`): anon may read only these.
export const COLS =
  "id,code,received_at,status,district,sample,employer,subdistrict,job_title,job_type,wage,wage_unit,headcount,hours,docs,detail,job_title_lo,job_title_my,detail_lo,detail_my,job_title_en,detail_en,artwork,qualifications,qualifications_lo,qualifications_my,qualifications_en,benefits,benefits_lo,benefits_my,benefits_en,langs,lat,lng"

// No exact pin: the sub-district centre (mock/jobs districts) + a stable offset, so pins don't stack.
const offset = (id: number, salt: number) => ((((id * 9301 + salt * 49297) % 233280) / 233280) - 0.5) * 0.02

export function rowToJob(r: Row): Job {
  const d = districtOf(r.district)
  // Own keys only: subdistrict is free text from the public form ("constructor" must not hit Object.prototype).
  const [lat, lng] = Object.hasOwn(d.subdistricts, r.subdistrict) ? d.subdistricts[r.subdistrict] : Object.values(d.subdistricts)[0]
  const [wage = 0, wageMax] = (r.wage.replace(/,/g, "").match(/\d+/g) ?? []).map(Number)
  const days = Math.floor((Date.now() - new Date(r.received_at).getTime()) / 86_400_000)
  return {
    id: String(r.id),
    code: r.code,
    title: { th: r.job_title, en: r.job_title_en || r.job_title, lo: r.job_title_lo || r.job_title, my: r.job_title_my || r.job_title },
    desc: { th: r.detail, en: r.detail_en || r.detail, lo: r.detail_lo || r.detail, my: r.detail_my || r.detail },
    employer: r.employer,
    subdistrict: r.subdistrict,
    district: d.id,
    sample: r.sample,
    lat: r.lat ?? lat + offset(r.id, 1),
    lng: r.lng ?? lng + offset(r.id, 2),
    type: r.job_type,
    wage,
    wageMax,
    unit: r.wage_unit,
    hours: r.hours ?? "",
    docs: r.docs,
    startNow: false,
    postedDays: Math.max(0, days),
    applicants: 0,
    views: 0,
    status: r.status === "live" ? "live" : r.status === "closed" ? "expired" : "draft",
    description: r.detail,
    phone: r.phone,
    contactName: r.contact_name ?? undefined,
    headcount: r.headcount ?? undefined,
    rawStatus: r.status,
    artwork: r.artwork ?? undefined,
    // Optional sections: each language falls back to the Thai text, like desc.
    quals: r.qualifications ? { th: r.qualifications, en: r.qualifications_en || r.qualifications, lo: r.qualifications_lo || r.qualifications, my: r.qualifications_my || r.qualifications } : undefined,
    benefits: r.benefits ? { th: r.benefits, en: r.benefits_en || r.benefits, lo: r.benefits_lo || r.benefits, my: r.benefits_my || r.benefits } : undefined,
  }
}

// Fetch once per mount. RLS already limits rows per role; `scope` narrows it.
// ponytail: no cache/realtime; add when the list gets big or edits need to show live.
export type Scope = { live: true } | { mine: string[] } | { all: true } | { code: string }

export function useListings(scope: Scope, reload = 0) {
  const [state, setState] = useState<{ jobs: Job[]; rows: Row[]; loading: boolean; error: string | null }>({
    jobs: [],
    rows: [],
    loading: true,
    error: null,
  })
  const key = JSON.stringify(scope)
  useEffect(() => {
    if (!supabase) {
      setState({ jobs: [], rows: [], loading: false, error: "no-backend" })
      return
    }
    const cols: string = "mine" in scope || "all" in scope ? `${COLS},edited_at,review_note` : COLS
    let q = supabase.from("listings").select(cols).order("received_at", { ascending: false })
    if ("live" in scope) q = q.eq("status", "live")
    if ("mine" in scope) q = q.in("owner", scope.mine)
    if ("code" in scope) q = q.eq("code", scope.code)
    let current = true
    q.then(({ data, error }) => {
      if (!current) return
      const rows = (data ?? []) as unknown as Row[]
      setState({ jobs: rows.map(rowToJob), rows, loading: false, error: error?.message ?? null })
    })
    return () => {
      current = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, reload])
  return state
}
