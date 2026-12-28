// /employer/applicants: job seekers who sent their résumé to this employer's listings (rpc my_applicants).
// Opening the page marks new ones as seen (the seeker sees "employer viewed"). Thai like the rest of /employer.
import { toast } from "@/lib/toast"
import { L } from "@/lib/locale"
import { ContactLinks } from "@/components/contact-field"
import { DocBadge } from "@/components/doc-badge"
import { Inbox, Phone } from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { langNames, personalTh } from "@/lib/resumes"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { districtOf } from "@/mock/jobs"
import { Empty } from "@/zones/candidate/pages"

type Applicant = {
  application_id: number
  created_at: string
  status: "new" | "seen" | "shortlist" | "rejected"
  listing_id: number
  job_title: string
  full_name: string
  phone: string
  line: string | null
  messenger: string | null
  district: string
  languages: string[]
  docs: string[]
  job_types: string[]
  wants: string
  experience: string
  skills: string
  about: string
  gender: string | null
  age: number | null
  nationality: string | null
}
const typeLabel: Record<string, string> = { daily: L("รายวัน", "Daily"), parttime: L("พาร์ทไทม์", "Part-time"), fulltime: L("ประจำ", "Full-time") }
const docLabel: Record<string, string> = { thaiId: L("บัตรประชาชนไทย", "Thai ID card"), mou: "MOU", pinkCard: L("บัตรชมพู", "Pink card") }
const statusLabel = { new: L("ใหม่", "New"), seen: L("ดูแล้ว", "Seen"), shortlist: L("สนใจ", "Interested"), rejected: L("ยังไม่เหมาะ", "Not a fit") }

export function ApplicantsPage() {
  const [rows, setRows] = useState<Applicant[] | null>(null)
  const [error, setError] = useState("")

  useEffect(() => {
    supabase!.rpc("my_applicants").then(({ data, error }) => {
      if (error) return setError(error.message)
      setRows((data ?? []) as Applicant[])
      // Seen now; this list keeps showing "ใหม่" until the next visit.
      supabase!.from("applications").update({ status: "seen" }).eq("status", "new").then(() => {})
    })
  }, [])

  const mark = async (id: number, status: "shortlist" | "rejected") => {
    const { error } = await supabase!.from("applications").update({ status }).eq("id", id)
    if (error) return setError(error.message)
    setRows((rs) => rs!.map((r) => (r.application_id === id ? { ...r, status } : r)))
    toast.success(status === "shortlist" ? L("ทำเครื่องหมายว่าสนใจแล้ว", "Marked as interested") : L("ทำเครื่องหมายว่ายังไม่เหมาะแล้ว", "Marked as not a fit"))
  }

  if (!rows) return error ? <p className="text-sm text-destructive">{error}</p> : null
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4 p-4 lg:p-6">
      <div>
        <h1 className="text-xl font-semibold">{L("ผู้สมัคร", "Applicants")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {L(
            "คนหางานที่ส่งเรซูเม่มาสมัครงานของคุณ เรซูเม่ผ่านการตรวจจากทีมงานแล้ว โทรกลับตามเบอร์ในเรซูเม่ ใช้เบอร์เพื่อเรื่องงานนี้เท่านั้น",
            "Job seekers who applied to your jobs with a team-checked résumé. Call back on the number in the résumé, and use it for this job only",
          )}
        </p>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {rows.length === 0 && <Empty icon={Inbox} title={L("ยังไม่มีผู้สมัคร", "No applicants yet")} hint={L("เมื่อคนหางานส่งเรซูเม่มาสมัคร จะแจ้งเตือนที่เมนูนี้", "When a job seeker applies with a résumé, you are notified here")} />}
      {rows.map((r) => (
        <article key={r.application_id} className={cn("rounded-xl border p-4", r.status === "new" && "border-primary")}>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <p className="font-medium">{r.full_name}</p>
                {personalTh(r) && <span className="text-sm text-muted-foreground">{personalTh(r)}</span>}
                <span className={cn("rounded-md px-1.5 py-0.5 text-[11px] font-medium", r.status === "new" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
                  {statusLabel[r.status]}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">
                {L("สมัคร", "Applied for")}: {r.job_title} · {new Date(r.created_at).toLocaleDateString(L("th-TH", "en-GB"))}
              </p>
              <p className="text-sm text-muted-foreground">
                {r.wants || L("ไม่ได้ระบุงานที่อยากทำ", "No preferred job given")} · {L(`อ.${districtOf(r.district).name.th}`, districtOf(r.district).name.en)}
              </p>
            </div>
            <div className="grid max-w-xs justify-items-start gap-2 sm:justify-items-end sm:text-right">
              <Button asChild size="sm">
                <a href={`tel:${r.phone.replace(/[\s-]/g, "")}`}>
                  <Phone className="size-3.5" />
                  {r.phone}
                </a>
              </Button>
              <ContactLinks line={r.line} messenger={r.messenger} end />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {r.job_types.map((x) => <Badge key={x} variant="secondary">{typeLabel[x]}</Badge>)}
            {r.languages.map((x) => <Badge key={x} variant="outline">{langNames[x]}</Badge>)}
            {r.docs.map((x) => <DocBadge key={x} id={x} label={docLabel[x]} className="py-0.5 text-xs" />)}
          </div>
          <dl className="mt-3 grid gap-2 text-sm">
            {[[L("ประสบการณ์", "Experience"), r.experience], [L("ทักษะ", "Skills"), r.skills], [L("เกี่ยวกับตัวเอง", "About"), r.about]].map(([l, v]) =>
              v ? (
                <div key={l}>
                  <dt className="text-muted-foreground">{l}</dt>
                  <dd className="whitespace-pre-line">{v}</dd>
                </div>
              ) : null,
            )}
          </dl>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant={r.status === "shortlist" ? "default" : "outline"} onClick={() => mark(r.application_id, "shortlist")}>
              {L("สนใจ", "Interested")}
            </Button>
            <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => mark(r.application_id, "rejected")}>
              {L("ยังไม่เหมาะ", "Not a fit")}
            </Button>
          </div>
        </article>
      ))}
    </div>
  )
}
