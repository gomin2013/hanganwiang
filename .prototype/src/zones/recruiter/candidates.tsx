// /employer/candidates: published résumés, for signed-in employers only (rpc published_resumes: no row access).
// Thai like the rest of /employer. Seekers consented to employers calling them about work, nothing else:
// the page says so, and offers no export.
import { L } from "@/lib/locale"
import { ContactLinks } from "@/components/contact-field"
import { DocBadge } from "@/components/doc-badge"
import { SelectField } from "@/components/select-field"
import { Phone, UsersRound } from "lucide-react"
import { useEffect, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { usePrefs } from "@/lib/prefs"
import { langNames, type Resume, personalTh } from "@/lib/resumes"
import { supabase } from "@/lib/supabase"
import { districtOf, districts, type JobType } from "@/mock/jobs"
import { Empty } from "@/zones/candidate/pages"

const typeLabel: Record<JobType, string> = { daily: L("รายวัน", "Daily"), parttime: L("พาร์ทไทม์", "Part-time"), fulltime: L("ประจำ", "Full-time") }
const docLabel: Record<string, string> = { thaiId: L("บัตรประชาชนไทย", "Thai ID card"), mou: "MOU", pinkCard: L("บัตรชมพู", "Pink card") }

export function CandidatesPage() {
  const { t } = usePrefs()
  const [rows, setRows] = useState<(Resume & { age: number | null })[]>([])
  const [error, setError] = useState("")
  const [district, setDistrict] = useState("")
  const [type, setType] = useState("")

  useEffect(() => {
    supabase!
      .rpc("published_resumes")
      .then(({ data, error }) => (error ? setError(error.message) : setRows((data ?? []) as (Resume & { age: number | null })[])))
  }, [])

  const shown = rows.filter((r) => (!district || r.district === district) && (!type || r.job_types.includes(type as JobType)))

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-4 p-4 lg:p-6">
      <div>
        <h1 className="text-xl font-semibold">{L("หาคน", "Find people")}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {L(
            "คนหางานที่ยินยอมให้นายจ้างเห็นเรซูเม่และโทรมาเรื่องงาน ใช้เบอร์เพื่อติดต่อเรื่องงานเท่านั้น ห้ามนำไปใช้อย่างอื่นหรือส่งต่อ",
            "Job seekers who agreed to let employers see their résumé and call about work. Use the number for work only; never use it for anything else or pass it on",
          )}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {/* Radix items cannot use "" as a value: "all" stands for no filter. */}
        <SelectField
          value={district || "all"}
          onValueChange={(v) => setDistrict(v === "all" ? "" : v)}
          aria-label={t("district")}
          className="h-9! w-auto"
          options={[{ value: "all", label: L("ทุกอำเภอ", "All districts") }, ...districts.map((d) => ({ value: d.id, label: L(d.name.th, d.name.en) }))]}
        />
        <SelectField
          value={type || "all"}
          onValueChange={(v) => setType(v === "all" ? "" : v)}
          aria-label={L("ประเภทงาน", "Job type")}
          className="h-9! w-auto"
          options={[{ value: "all", label: L("ทุกประเภทงาน", "All job types") }, ...Object.entries(typeLabel).map(([v, l]) => ({ value: v, label: l }))]}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {!error && shown.length === 0 && (
        <Empty
          icon={UsersRound}
          title={L("ยังไม่มีเรซูเม่ให้ดู", "No résumés to show yet")}
          hint={L(
            "เรซูเม่แสดงเฉพาะนายจ้างที่มีประกาศผ่านการตรวจจากทีมงานแล้วอย่างน้อย 1 ประกาศ เพื่อกันคนเก็บเบอร์โทรไปใช้อย่างอื่น",
            "Résumés are shown only to employers with at least 1 listing approved by the team, so phone numbers are not harvested",
          )}
        />
      )}
      {shown.map((r) => (
        <article key={r.id} className="rounded-xl border p-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-medium">
                {r.full_name}
                {personalTh(r) && <span className="ml-2 text-sm font-normal text-muted-foreground">{personalTh(r)}</span>}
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
            {r.job_types.map((x) => (
              <Badge key={x} variant="secondary">{typeLabel[x]}</Badge>
            ))}
            {r.languages.map((x) => (
              <Badge key={x} variant="outline">{langNames[x]}</Badge>
            ))}
            {r.docs.map((x) => (
              <DocBadge key={x} id={x} label={docLabel[x]} className="py-0.5 text-xs" />
            ))}
          </div>
          {(r.experience || r.skills || r.about) && (
            <dl className="mt-3 grid gap-2 text-sm">
              {[
                [L("ประสบการณ์", "Experience"), r.experience],
                [L("ทักษะ", "Skills"), r.skills],
                [L("เกี่ยวกับตัวเอง", "About"), r.about],
              ].map(([l, v]) =>
                v ? (
                  <div key={l}>
                    <dt className="text-muted-foreground">{l}</dt>
                    <dd className="whitespace-pre-line">{v}</dd>
                  </div>
                ) : null,
              )}
            </dl>
          )}
        </article>
      ))}
    </div>
  )
}
