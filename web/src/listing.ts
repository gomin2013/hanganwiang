// Form fields -> a `listings` row (supabase/migrations). Pure, so `npm test` can run it in Node.
export type Row = {
  consent: boolean
  lang: string
  employer: string
  subdistrict: string
  job_title: string
  job_type: string
  wage: string
  wage_unit: string
  headcount: number | null
  hours: string | null
  docs: string[]
  detail: string
  contact_name: string | null
  phone: string
}

// Returns null for a bot (hidden honeypot field filled): drop it silently.
export function toRow(data: FormData): Row | null {
  if (String(data.get("website") ?? "")) return null
  const s = (k: string) => String(data.get(k) ?? "").trim()
  const opt = (k: string) => s(k) || null
  return {
    consent: data.get("consent") === "yes",
    lang: s("lang"),
    employer: s("employer"),
    subdistrict: s("subdistrict"),
    job_title: s("jobTitle"),
    job_type: s("jobType"),
    wage: s("wage"),
    wage_unit: s("wageUnit"),
    headcount: s("headcount") ? Number(s("headcount")) : null,
    hours: opt("hours"),
    docs: data.getAll("docs").map(String).filter(Boolean),
    detail: s("detail"),
    contact_name: opt("contactName"),
    phone: s("phone"),
  }
}
