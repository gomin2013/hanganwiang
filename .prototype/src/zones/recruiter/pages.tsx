import { Inbox, Camera, CircleCheck, ClipboardPaste, Pencil, PenLine, Phone, Plus, Send, Sparkles, Upload } from "lucide-react"
import { toast } from "@/lib/toast"
import { ArtPicker } from "@/components/job-art"
import { ProfilePhoto } from "@/components/profile-photo"
import { SelectField } from "@/components/select-field"
import { AccountSecurity } from "@/components/account-security"
import { LocationFields, useBusiness, type Business } from "@/components/business-fields"
import { BranchesEditor, ContactsEditor } from "@/components/business-lists"
import { ContactPair } from "@/components/contact-field"
import { DocIcon, type DocId } from "@/components/doc-badge"
import { useEffect, useState } from "react"
import { Link, useNavigate, useParams } from "react-router"

import { ShareMenu } from "@/components/share-menu"
import { JobTypeBadge, unitKey } from "@/components/job-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth"
import { COLS, trLangs, useListings, type Row } from "@/lib/listings"
import { L } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { wageLabel, type DistrictId } from "@/mock/jobs"
import { Empty } from "@/zones/candidate/pages"
import { useNewApplicants } from "@/zones/recruiter/shell"

const Wrap = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("mx-auto w-full max-w-6xl p-4 lg:p-6", className)}>{children}</div>
)

export const statusLabel: Record<string, string> = {
  new: L("รอตรวจ", "In review"),
  checked: L("ตรวจแล้ว", "Checked"),
  live: L("เปิดรับ", "Open"),
  rejected: L("ต้องแก้ไข", "Needs changes"),
  closed: L("ปิดแล้ว", "Closed"),
}
export const statusTone: Record<string, string> = {
  new: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
  checked: "bg-brand-soft text-brand-strong",
  live: "bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200",
  rejected: "bg-red-100 text-red-900 dark:bg-red-400/15 dark:text-red-200",
  closed: "bg-muted text-muted-foreground",
}

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("rounded-md px-2 py-1 text-xs font-medium", statusTone[status])}>{statusLabel[status] ?? status}</span>
}

type Request = { id: number; created_at: string; kind: "paste" | "photo"; text: string | null; status: string; note: string | null }

// AI requests not yet turned into a listing (done ones show up as the listing itself).
function useMyRequests(owners: string[]) {
  const [requests, setRequests] = useState<Request[]>([])
  useEffect(() => {
    supabase!
      .from("listing_requests")
      .select("id,created_at,kind,text,status,note")
      .in("owner", owners)
      .neq("status", "done")
      .order("created_at", { ascending: false })
      .then(({ data }) => setRequests((data ?? []) as Request[]))
  }, [owners.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  return requests
}

export function JobsPage() {
  const { t } = usePrefs()
  const { teamIds } = useBusiness()
  const [reload, setReload] = useState(0)
  const { jobs, rows, loading, error } = useListings({ mine: teamIds }, reload)
  const requests = useMyRequests(teamIds)
  const fresh = useNewApplicants()

  const close = async (id: string) => {
    if (!confirm(L("ปิดประกาศนี้? คนหางานจะไม่เห็นอีก", "Close this listing? Job seekers will no longer see it."))) return
    const { error } = await supabase!.rpc("close_listing", { listing_id: Number(id) })
    if (error) toast.error(L("ปิดประกาศไม่สำเร็จ", "Could not close the listing"), { description: error.message })
    else toast.success(L("ปิดรับสมัครแล้ว", "Listing closed"))
    setReload((n) => n + 1)
  }

  if (loading) return null
  return (
    <Wrap>
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{L("ประกาศใหม่ต้องผ่านการตรวจของทีมงานก่อนขึ้นเว็บ", "New listings are checked by the team before they go online")}</p>
        <Button asChild size="sm">
          <Link to="/employer/post"><Plus className="size-4" />{L("ลงประกาศ", "Post a job")}</Link>
        </Button>
      </div>
      {error && <p className="mb-4 text-sm text-destructive">{error}</p>}
      {fresh > 0 && (
        <Link to="/employer/applicants" className="mb-4 flex items-center gap-3 rounded-xl border border-primary bg-brand-soft/50 p-4 transition-colors hover:bg-brand-soft">
          <Inbox className="size-5 shrink-0 text-primary" />
          <span className="grow font-medium">{L(`มีผู้สมัครใหม่ ${fresh} คน ส่งเรซูเม่มาแล้ว`, `${fresh} new applicant${fresh > 1 ? "s" : ""} sent a résumé`)}</span>
          <span className="text-sm text-primary">{L("ดูผู้สมัคร", "See applicants")}</span>
        </Link>
      )}
      {requests.length > 0 && (
        <ul className="mb-4 divide-y rounded-xl border">
          {requests.map((r) => (
            <li key={r.id} className="flex items-start gap-3 p-3 text-sm">
              {r.kind === "photo" ? <Camera className="mt-0.5 size-4 shrink-0 text-primary" /> : <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />}
              <div className="min-w-0 flex-1">
                <p className="font-medium">{r.kind === "photo" ? L("รูปใบประกาศรับสมัคร", "Job notice photo") : L("ข้อความที่วาง", "Pasted text")}</p>
                {r.text && <p className="truncate text-muted-foreground">{r.text}</p>}
                {r.status === "rejected" && r.note && <p className="mt-1 text-destructive">{L("ทีมงาน", "Team")}: {r.note}</p>}
              </div>
              <span className={cn("shrink-0 rounded-md px-2 py-1 text-xs font-medium", r.status === "rejected" ? statusTone.rejected : statusTone.new)}>
                {r.status === "rejected" ? statusLabel.rejected : L("รอทีมงานแยกข้อมูล", "Waiting for the team")}
              </span>
            </li>
          ))}
        </ul>
      )}
      {jobs.length === 0 && requests.length === 0 ? (
        <Empty icon={Plus} title={L("ยังไม่มีประกาศ", "No listings yet")} hint={L("ลงประกาศแรกได้ฟรี ใช้เวลาราว 2 นาที", "Your first listing is free and takes about 2 minutes")} action={<Button asChild><Link to="/employer/post">{L("ลงประกาศ", "Post a job")}</Link></Button>} />
      ) : jobs.length > 0 && (
        // Phones: each row becomes a small block, so status, share and close are in view without swiping sideways.
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-sm max-sm:block sm:min-w-[560px]">
            <thead className="bg-muted/50 max-sm:hidden text-left text-xs text-muted-foreground">
              <tr>
                <th className="p-3 font-medium">{L("ตำแหน่ง", "Position")}</th>
                <th className="p-3 font-medium">{L("ค่าจ้าง", "Wage")}</th>
                <th className="p-3 font-medium">{L("สถานะ", "Status")}</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody className="divide-y max-sm:block">
              {jobs.map((j, i) => (
                <tr key={j.id} className="hover:bg-muted/30 max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-3 max-sm:gap-y-2 max-sm:p-3 max-sm:[&>td]:p-0">
                  <td className="p-3">
                    <p className="font-medium">{j.title.th}</p>
                    <div className="mt-1"><JobTypeBadge type={j.type} /></div>
                    {j.rawStatus === "rejected" && rows[i].review_note && <p className="mt-1 text-destructive">{L("ทีมงาน", "Team")}: {rows[i].review_note}</p>}
                    {j.rawStatus === "live" && rows[i].edited_at && <p className="mt-1 text-xs text-muted-foreground">{L("แก้แล้ว · ภาษาอื่นแสดงคำแปลเดิมจนทีมงานแปลใหม่", "Edited · other languages show the old translation until the team updates it")}</p>}
                  </td>
                  <td className="p-3 tabular max-sm:text-right">
                    {wageLabel(j)}
                    <span className="text-muted-foreground">{t(unitKey[j.unit])}</span>
                  </td>
                  <td className="p-3"><StatusBadge status={j.rawStatus!} /></td>
                  <td className="flex justify-end gap-2 p-3 max-sm:[&_button]:h-9">
                    {j.rawStatus === "live" && <ShareMenu job={j} />}
                    {j.rawStatus !== "closed" && !j.sample && (
                      <Button asChild size="sm" variant="outline">
                        <Link to={`/employer/jobs/${j.id}/edit`}><Pencil className="size-4" />{L("แก้ไข", "Edit")}</Link>
                      </Button>
                    )}
                    {j.rawStatus !== "closed" && j.rawStatus !== "rejected" && (
                      <Button size="sm" variant="outline" onClick={() => close(j.id)}>{L("ปิดรับ", "Close")}</Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Wrap>
  )
}

const docOptions = [
  { id: "thaiId", label: L("บัตรประชาชนไทย", "Thai ID card") },
  { id: "mou", label: L("MOU / พาสปอร์ต", "MOU / passport") },
  { id: "pinkCard", label: L("บัตรชมพู", "Pink card") },
]
const consentText = L(
  "ยินยอมให้หางานเวียงแสดงชื่อร้านและรายละเอียดงานบนเว็บ ชื่อผู้ติดต่อ เบอร์โทร LINE และ Messenger ไม่แสดงบนเว็บ ทีมงานใช้ติดต่อคุณเรื่องประกาศนี้เท่านั้น",
  "I agree that HaNganWiang shows the business name and job details on the site. The contact name, phone, LINE and Messenger are not shown; the team uses them only to reach you about this listing",
)

// Form -> listings insert payload. Same checks as the public form (web/) and the table constraints.
export function formToListing(f: FormData) {
  const s = (k: string) => String(f.get(k) ?? "").trim()
  return {
    consent: f.get("consent") === "yes",
    lang: "th",
    employer: s("employer"),
    district: s("district"),
    subdistrict: s("subdistrict"),
    job_title: s("jobTitle"),
    job_type: s("jobType"),
    wage: s("wage"),
    wage_unit: s("wageUnit"),
    headcount: s("headcount") ? Number(s("headcount")) : null,
    hours: s("hours") || null,
    docs: f.getAll("docs").map(String),
    detail: s("detail"),
    contact_name: s("contactName") || null,
    phone: s("phone"),
    line: s("line") || null,
    messenger: s("messenger") || null,
    artwork: s("artwork") || null,
    qualifications: s("qualifications") || null,
    benefits: s("benefits") || null,
    langs: f.getAll("langs").map(String),
    lat: s("lat") ? Number(s("lat")) : null,
    lng: s("lng") ? Number(s("lng")) : null,
  }
}

// Which languages the team translates the listing into (listings.langs / listing_requests.langs).
// Thai-only jobs need none; a job for Burmese workers who speak English = พม่า + อังกฤษ.
export function LangsField({ defaultValue = ["lo", "my", "en"] }: { defaultValue?: string[] }) {
  return (
    <fieldset className="grid gap-2 sm:col-span-2">
      <legend className="mb-2 text-sm font-medium">{L("แปลประกาศเป็นภาษา", "Translate the listing into")}</legend>
      <div className="flex flex-wrap gap-4">
        {trLangs.map((l) => (
          <label key={l.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="langs" value={l.id} defaultChecked={defaultValue.includes(l.id)} className="size-4 accent-primary" />
            {L(l.label, l.en)}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        {L(
          "ภาษาไทยมีอยู่แล้ว · เลือกภาษาของคนที่คุณอยากรับ เช่น รับเฉพาะคนไทย = ไม่ต้องเลือก · รับแรงงานพม่าที่พูดอังกฤษได้ = พม่า + อังกฤษ",
          "Thai is always included · pick the languages of the people you want to hire, e.g. Thai staff only = none · Burmese workers who speak English = Burmese + English",
        )}
      </p>
    </fieldset>
  )
}

// Picture on the job card. Unset = picked from the job title. Nothing fits: ask the team for a new one.
function ArtField({ initial = null }: { initial?: string | null }) {
  const [art, setArt] = useState<string | null>(initial)
  return (
    <fieldset className="grid gap-2 sm:col-span-2">
      <legend className="mb-2 text-sm font-medium">{L("ภาพประกอบ", "Picture")}</legend>
      <ArtPicker name="artwork" value={art} onChange={setArt} autoLabel={L("อัตโนมัติ", "Auto")} />
      <p className="text-xs text-muted-foreground">
        {L("อัตโนมัติ = เลือกจากชื่อตำแหน่ง · ไม่มีภาพที่ตรงกับงาน?", "Auto = picked from the job title · nothing fits?")}{" "}
        <Link to="/employer/contact?topic=artwork" className="text-primary underline-offset-4 hover:underline">{L("ขอให้ทีมงานวาดภาพใหม่", "Ask the team for a new picture")}</Link>
      </p>
    </fieldset>
  )
}

// Usual pay unit per job type, so a monthly job does not go out as "11,000 a day". Still editable.
const unitOf: Record<string, string> = { daily: "day", parttime: "hour", fulltime: "month" }

// The listing inputs, shared by the recruiter's own form and the admin "AI request" form.
// defaults = the employer's saved business ("My account"): main place or a saved branch, and a saved contact; still editable here.
// row = an existing listing being edited (all fields start from it instead).
// mine = false: the team fills it in for an employer (no "this is my account" tick).
export function ListingFields({ consent = true, langs, defaults, row, mine }: { consent?: boolean; langs?: string[]; defaults?: Business | null; row?: Row; mine?: boolean }) {
  const [unit, setUnit] = useState<string>(row?.wage_unit ?? "day")
  // Saved branches / contacts ("My account") to start a new listing from; the inputs remount (key) when one is picked.
  const places = defaults ? [defaults, ...(defaults.branches ?? [])] : []
  const people = defaults?.contacts ?? []
  const [pi, setPi] = useState(0)
  const [ci, setCi] = useState(0)
  const place = row ? { name: row.employer, district: row.district, subdistrict: row.subdistrict, lat: row.lat, lng: row.lng } : places[pi]
  const who = row ? { name: row.contact_name, phone: row.phone, line: row.line, messenger: row.messenger } : people[ci]
  return (
    <>
      {!row && places.length > 1 && (
        <F label={L("สาขา", "Branch")} id="branch" wide>
          <SelectField id="branch" value={String(pi)} onValueChange={(v) => setPi(Number(v))} options={places.map((p, i) => ({ value: String(i), label: [p.name, p.subdistrict && `ต.${p.subdistrict}`].filter(Boolean).join(" · ") }))} />
        </F>
      )}
      <F label={L("ชื่อร้าน / กิจการ", "Business name")} id="employer" wide><Input key={pi} id="employer" name="employer" required maxLength={120} defaultValue={place?.name} placeholder={L("เช่น ร้านอาหารริมโขง", "e.g. Riverside Restaurant")} className="h-10" /></F>
      <LocationFields key={`place${pi}`} defaults={place} />
      <F label={L("ตำแหน่ง", "Position")} id="jobTitle" wide><Input id="jobTitle" name="jobTitle" required maxLength={120} defaultValue={row?.job_title} placeholder={L("เช่น พนักงานเสิร์ฟ", "e.g. Waiter")} className="h-10" /></F>
      <F label={L("ประเภทงาน", "Job type")} id="jobType">
        <SelectField id="jobType" name="jobType" defaultValue={row?.job_type ?? "daily"} onValueChange={(v) => setUnit(unitOf[v])} options={[{ value: "daily", label: L("รายวัน", "Daily") }, { value: "parttime", label: L("พาร์ทไทม์", "Part-time") }, { value: "fulltime", label: L("ประจำ", "Full-time") }]} />
      </F>
      <F label={L("จำนวนที่รับ", "People needed")} id="headcount"><Input id="headcount" name="headcount" type="number" min={1} max={999} defaultValue={row?.headcount ?? undefined} placeholder={L("เช่น 2", "e.g. 2")} className="h-10" /></F>
      <F label={L("ค่าจ้าง (บาท)", "Wage (baht)")} id="wage"><Input id="wage" name="wage" required maxLength={40} defaultValue={row?.wage} placeholder={L("เช่น 400 หรือ 11000-12500", "e.g. 400 or 11000-12500")} className="h-10" /></F>
      <F label={L("ต่อ", "Per")} id="wageUnit">
        <SelectField id="wageUnit" name="wageUnit" value={unit} onValueChange={setUnit} options={[{ value: "day", label: L("วัน", "Day") }, { value: "month", label: L("เดือน", "Month") }, { value: "hour", label: L("ชั่วโมง", "Hour") }]} />
      </F>
      <F label={L("เวลาทำงาน", "Working hours")} id="hours" wide><Input id="hours" name="hours" maxLength={120} defaultValue={row?.hours ?? undefined} placeholder={L("เช่น 08:00-17:00 หยุดวันอาทิตย์", "e.g. 08:00-17:00, Sundays off")} className="h-10" /></F>
      <fieldset className="grid gap-2 sm:col-span-2">
        <legend className="mb-2 text-sm font-medium">{L("เอกสารที่รับ", "Work documents accepted")}</legend>
        <div className="flex flex-wrap gap-4">
          {docOptions.map((d) => (
            <label key={d.id} className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="docs" value={d.id} defaultChecked={row?.docs.includes(d.id as DocId)} className="size-4 accent-primary" />
              <DocIcon id={d.id as DocId} />
              {d.label}
            </label>
          ))}
        </div>
      </fieldset>
      <F label={L("รายละเอียดงาน", "Job details")} id="detail" wide><Textarea id="detail" name="detail" required maxLength={2000} rows={4} defaultValue={row?.detail} placeholder={L("ทำอะไรบ้าง เช่น รับออร์เดอร์ เสิร์ฟอาหาร ล้างจาน", "What the work is, e.g. take orders, serve food, wash dishes")} /></F>
      <F label={L("คุณสมบัติ (ถ้ามี)", "Requirements (optional)")} id="qualifications" wide><Textarea id="qualifications" name="qualifications" maxLength={1000} rows={3} defaultValue={row?.qualifications ?? undefined} placeholder={L("เช่น อายุ 18 ปีขึ้นไป · ยกของหนักได้ · พูดลาว/พม่าได้ · เพศ (เฉพาะเมื่อจำเป็นต่องาน)", "e.g. 18 or older · can lift heavy things · speaks Lao/Burmese · gender (only if the job needs it)")} /></F>
      <F label={L("สวัสดิการ (ถ้ามี)", "Benefits (optional)")} id="benefits" wide><Textarea id="benefits" name="benefits" maxLength={1000} rows={3} defaultValue={row?.benefits ?? undefined} placeholder={L("เช่น มีอาหารกลางวัน · ที่พัก · เบี้ยขยัน · โอที", "e.g. lunch · housing · attendance bonus · overtime")} /></F>
      <LangsField defaultValue={row?.langs ?? langs} />
      <ArtField initial={row?.artwork} />
      {!row && people.length > 1 && (
        <F label={L("ผู้ติดต่อ", "Contact")} id="contactPick" wide>
          <SelectField id="contactPick" value={String(ci)} onValueChange={(v) => setCi(Number(v))} options={people.map((c, i) => ({ value: String(i), label: [c.name, c.phone].filter(Boolean).join(" · ") }))} />
        </F>
      )}
      <F label={L("ชื่อผู้ติดต่อ", "Contact name")} id="contactName"><Input key={ci} id="contactName" name="contactName" maxLength={80} autoComplete="name" defaultValue={who?.name ?? undefined} placeholder={L("เช่น พี่นก", "e.g. Nok")} className="h-10" /></F>
      <F label={L("เบอร์โทร", "Phone")} id="phone">
        <Input key={ci} id="phone" name="phone" type="tel" required pattern="\+?[0-9][0-9 \-]{7,14}" autoComplete="tel" defaultValue={who?.phone} placeholder={L("เช่น 081 234 5678", "e.g. 081 234 5678")} className="h-10" />
      </F>
      <ContactPair key={`who${ci}`} line={who?.line} messenger={who?.messenger} mine={mine} />
      {consent ? <Consent /> : <input type="hidden" name="consent" value="yes" />}
    </>
  )
}

function Consent() {
  return (
    <label className="flex items-start gap-2 text-sm sm:col-span-2">
      <input type="checkbox" name="consent" value="yes" required className="mt-0.5 size-4 accent-primary" />
      <span>
        {consentText} ·{" "}
        <Link to="/privacy" target="_blank" className="text-primary underline-offset-4 hover:underline">
          {L("นโยบายความเป็นส่วนตัว", "Privacy policy")}
        </Link>
      </span>
    </label>
  )
}

const noFee = (
  <p className="flex items-center gap-1.5 text-xs text-muted-foreground sm:col-span-2">
    <Phone className="size-3.5" />{L("ห้ามเรียกเก็บเงินจากผู้สมัคร ประกาศที่ขอค่าสมัครจะถูกลบ", "Never charge applicants. Listings that ask for a fee are removed")}
  </p>
)

export function PostJobPage() {
  const { business, loading } = useBusiness()
  const [done, setDone] = useState<null | "form" | "request">(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [photo, setPhoto] = useState<File | null>(null)
  const tooBig = !!photo && photo.size > 10 * 1024 * 1024
  // Phones start on the short way (a photo of the notice), wide screens on the form. Tabs already opened stay
  // mounted, so looking at another one does not wipe what was typed.
  const [tab, setTab] = useState(() => (window.matchMedia("(min-width: 640px)").matches ? "form" : "photo"))
  const [opened, setOpened] = useState([tab])
  const keep = (v: string) => ({ value: v, forceMount: opened.includes(v) || undefined, className: "mt-4 data-[state=inactive]:hidden" }) as const

  const run = async (fn: () => Promise<{ error: { message: string; code?: string } | null }>, kind: "form" | "request") => {
    setBusy(true)
    setError("")
    const { error } = await fn()
    setBusy(false)
    if (error?.code === "P0429") setError(L("ส่งได้ไม่เกิน 10 รายการต่อชั่วโมง รอสักครู่แล้วลองใหม่", "You can send up to 10 per hour. Wait a while and try again"))
    else if (error) setError(L("ส่งไม่สำเร็จ ตรวจข้อมูลแล้วลองใหม่", "Could not send. Check the details and try again") + " (" + error.message + ")")
    else {
      setDone(kind)
      toast.success(kind === "form" ? L("ส่งประกาศแล้ว รอทีมงานตรวจ", "Listing sent for review") : L("ส่งให้ทีมงานแล้ว", "Sent to the team"))
    }
  }

  const submitForm = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const row = formToListing(new FormData(e.currentTarget))
    run(async () => await supabase!.from("listings").insert(row), "form")
  }
  // AI help is a request to the team, not an instant result (ADR-012).
  const submitPaste = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const text = String(f.get("text") ?? "").trim()
    run(async () => await supabase!.from("listing_requests").insert({ kind: "paste", text, consent: true, langs: f.getAll("langs").map(String) }), "request")
  }
  const submitPhoto = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!photo) return
    const langs = new FormData(e.currentTarget).getAll("langs").map(String)
    run(async () => {
      // The database picks the file name: that is the hourly cap (migrations/20261226060000_sign_photo_paths.sql).
      const { data: path, error } = await supabase!.rpc("new_sign_photo_path", { pdf: photo.type === "application/pdf" })
      if (error) return { error }
      const up = await supabase!.storage.from("listing-photos").upload(path, photo, { contentType: photo.type })
      if (up.error) return { error: up.error }
      return await supabase!.from("listing_requests").insert({ kind: "photo", photo_path: path, consent: true, langs })
    }, "request")
  }

  if (done)
    return (
      <Wrap className="max-w-3xl">
        <div className="rounded-xl border bg-brand-soft p-5 text-brand-strong">
          <p className="flex items-center gap-2 font-medium"><CircleCheck className="size-5" />{L("ส่งแล้ว", "Sent")}</p>
          <p className="mt-1 text-sm">
            {done === "form"
              ? L("ทีมงานจะตรวจและแปลเป็นภาษาที่คุณเลือก แล้วประกาศจะขึ้นเว็บ", "The team will check it, translate it into the languages you picked, and put it online")
              : L("ทีมงานจะแยกข้อมูลเป็นประกาศให้ ตรวจ แปล แล้วขึ้นเว็บ ดูสถานะได้ที่ \"ประกาศของฉัน\"", "The team will turn it into a listing, check and translate it, then put it online. See the status in \"My listings\"")}
          </p>
          <div className="mt-4 flex gap-2">
            <Button asChild variant="outline"><Link to="/employer">{L("ดูประกาศของฉัน", "See my listings")}</Link></Button>
            <Button variant="ghost" onClick={() => (setDone(null), setPhoto(null))}>{L("ลงอีกประกาศ", "Post another")}</Button>
          </div>
        </div>
      </Wrap>
    )

  return (
    <Wrap className="max-w-3xl">
      <h2 className="text-xl font-semibold">{L("ลงประกาศงาน", "New job listing")}</h2>
      {!loading && !business && (
        <p className="mt-3 rounded-xl border bg-brand-soft px-4 py-3 text-sm text-brand-strong">
          {L("บันทึกชื่อร้านและที่ตั้งไว้ที่", "Save your business name and location in")}{" "}
          <Link to="/employer/profile" className="font-medium underline underline-offset-4">{L("บัญชีของฉัน", "My account")}</Link>{" "}
          {L("แล้วประกาศต่อไปจะกรอกให้อัตโนมัติ", "and they fill in by themselves on your next listings")}
        </p>
      )}
      <p className="mt-1 text-sm text-muted-foreground">{L("ช่วงทดลอง: ลงประกาศฟรี · เราแปลเป็นภาษาลาว พม่า หรืออังกฤษให้ตามที่คุณเลือก", "Trial period: posting is free · we translate into Lao, Burmese or English, as you choose")}</p>
      <Tabs value={tab} className="mt-5" onValueChange={(v) => (setTab(v), setOpened((o) => [...o, v]), setError(""))}>
        <TabsList className="max-sm:h-10! max-sm:w-full max-sm:[&_svg]:hidden">
          <TabsTrigger value="form"><PenLine className="size-4" />{L("กรอกเอง", "Fill in")}</TabsTrigger>
          <TabsTrigger value="paste"><ClipboardPaste className="size-4" />{L("วางข้อความ", "Paste text")}</TabsTrigger>
          <TabsTrigger value="photo"><Upload className="size-4" />{L("อัปโหลดใบประกาศ", "Upload a notice")}</TabsTrigger>
        </TabsList>
        <TabsContent {...keep("form")}>
          <form className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2 [&_:invalid]:scroll-mt-28" onSubmit={submitForm}>
            {!loading && <ListingFields defaults={business} />}
            {noFee}
            <Button type="submit" className="h-10 sm:justify-self-start" disabled={busy}>{L("ส่งประกาศ", "Submit listing")}</Button>
          </form>
        </TabsContent>
        <TabsContent {...keep("paste")}>
          <form className="grid gap-3 rounded-xl border p-4" onSubmit={submitPaste}>
            <Label htmlFor="text">{L("วางข้อความประกาศเดิม (เช่น ที่เคยโพสต์ในกลุ่ม) ทีมงานจะใช้ AI แยกเป็นช่องและตรวจให้", "Paste your old job post (e.g. from a Facebook group). The team uses AI to sort it into fields and checks it")}</Label>
            <Textarea id="text" name="text" required maxLength={4000} rows={6} className="min-h-36" placeholder={L("รับสมัครพนักงานเสิร์ฟ 2 อัตรา ค่าแรง 400/วัน ทำงาน 10 โมงถึง 1 ทุ่ม โทร 08x-xxx-xxxx", "Hiring 2 waiters, 400 baht/day, 10am to 7pm, call 08x-xxx-xxxx")} />
            <p className="text-xs text-muted-foreground">{L("ใส่ชื่อร้าน ตำบล ค่าจ้าง และเบอร์โทรในข้อความด้วย", "Include the business name, sub-district, wage and phone number")}</p>
            <LangsField />
            <Consent />
            <Button type="submit" className="h-10 justify-self-start" disabled={busy}>
              <Send className="size-4" />{L("ส่งให้ทีมงาน", "Send to the team")}
            </Button>
          </form>
        </TabsContent>
        <TabsContent {...keep("photo")}>
          <form className="grid gap-3 rounded-xl border p-4" onSubmit={submitPhoto}>
            <label className="grid cursor-pointer place-items-center rounded-xl border border-dashed px-6 py-12 text-center hover:bg-muted/40">
              <Camera className="size-8 text-muted-foreground" />
              <span className="mt-3 font-medium">{photo ? photo.name : L("ถ่ายรูป หรือเลือกรูป / ไฟล์ PDF ใบประกาศรับสมัคร", "Take a photo, or choose a photo / PDF of your job notice")}</span>
              <span className="mt-1 text-sm text-muted-foreground">{L("ทีมงานจะใช้ AI อ่านข้อความแล้วทำเป็นประกาศให้ · รูปหรือ PDF ไม่เกิน 10 MB (ไฟล์ Word ให้บันทึกเป็น PDF ก่อน)", "The team uses AI to read it and makes the listing for you · photo or PDF up to 10 MB (save Word files as PDF first)")}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
                className="sr-only"
                onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
              />
            </label>
            {tooBig && <p role="alert" className="text-sm text-destructive">{L("ไฟล์นี้ใหญ่เกิน 10 MB เลือกรูปที่เล็กลง หรือแคปหน้าจอรูปนั้นแล้วส่งแทน", "This file is over 10 MB. Choose a smaller one, or send a screenshot of it")}</p>}
            <LangsField />
            <Consent />
            <Button type="submit" className="h-10 justify-self-start" disabled={busy || !photo || tooBig}>
              <Send className="size-4" />{L("ส่งให้ทีมงาน", "Send to the team")}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
      {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    </Wrap>
  )
}

// Edit an own listing (ADR-018). Live stays live and goes to the team's "edited" queue; anything else goes back to review.
export function EditJobPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [row, setRow] = useState<Row | null | undefined>(undefined)
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    Promise.all([
      supabase!.from("listings").select(`${COLS},edited_at,review_note`).eq("id", Number(id)).maybeSingle(),
      supabase!.rpc("listing_contacts", { ids: [Number(id)] }),
    ]).then(([l, c]) => setRow(l.data ? ({ ...(l.data as Row), ...((c.data as Partial<Row>[] | null)?.[0] ?? {}) }) : null))
  }, [id])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    const { data, error } = await supabase!.rpc("edit_listing", { listing_id: Number(id), f: formToListing(new FormData(e.currentTarget)) })
    setBusy(false)
    if (error) return toast.error(L("บันทึกไม่สำเร็จ", "Could not save"), { description: error.message })
    toast.success(data === "live" ? L("บันทึกแล้ว ประกาศยังเปิดรับอยู่", "Saved. The listing is still open") : L("บันทึกแล้ว ส่งให้ทีมงานตรวจอีกครั้ง", "Saved and sent to the team for review"))
    navigate("/employer")
  }

  if (row === undefined) return null
  if (!row || row.sample || row.status === "closed")
    return <Wrap className="max-w-3xl"><Empty icon={Pencil} title={L("แก้ประกาศนี้ไม่ได้", "This listing cannot be edited")} hint={L("ประกาศที่ปิดแล้วแก้ไม่ได้ ลงประกาศใหม่แทน", "Closed listings cannot be edited. Post a new one instead")} action={<Button asChild><Link to="/employer">{L("ประกาศของฉัน", "My listings")}</Link></Button>} /></Wrap>
  return (
    <Wrap className="max-w-3xl">
      <h2 className="text-xl font-semibold">{L("แก้ไขประกาศ", "Edit listing")}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {row.status === "live"
          ? L("ประกาศยังเปิดรับระหว่างที่ทีมงานตรวจการแก้ไข · ภาษาอื่นแสดงคำแปลเดิมจนทีมงานแปลใหม่", "The listing stays open while the team checks your changes · other languages show the old translation until the team updates it")
          : L("บันทึกแล้วประกาศจะกลับไปรอทีมงานตรวจ", "After saving, the listing goes back to the team for review")}
      </p>
      {row.status === "rejected" && row.review_note && <p className="mt-3 rounded-xl border border-destructive/40 px-4 py-3 text-sm text-destructive">{L("ทีมงาน", "Team")}: {row.review_note}</p>}
      <form className="mt-5 grid gap-4 rounded-xl border p-4 sm:grid-cols-2 [&_:invalid]:scroll-mt-28" onSubmit={submit}>
        <ListingFields row={row} consent={false} />
        {noFee}
        <Button type="submit" className="h-10 sm:justify-self-start" disabled={busy}>{L("บันทึก", "Save")}</Button>
      </form>
    </Wrap>
  )
}

function F({ label, id, wide, children }: { label: string; id: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("grid gap-2", wide && "sm:col-span-2")}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

const plans = [
  { name: L("ทดลองใช้", "Trial"), price: "฿0", note: L("ช่วงทดลอง", "trial period"), items: [L("ลงประกาศไม่จำกัด", "Unlimited listings"), L("ดูเบอร์ผู้สมัครฟรี", "Applicant phone numbers free"), L("แปลประกาศเป็นลาว/พม่า/อังกฤษให้ฟรี", "Free Lao / Burmese / English translation")], current: true },
  { name: L("ร้านค้า", "Shop"), price: "฿299", note: L("/เดือน", "/month"), items: [L("ประกาศไม่จำกัด", "Unlimited listings"), L("ปลดล็อกเบอร์ไม่จำกัด", "Unlimited phone unlocks"), L("ป้ายร้านยืนยันแล้ว", "Verified business badge")] },
  { name: L("ธุรกิจ", "Business"), price: "฿990", note: L("/เดือน", "/month"), items: [L("ทุกอย่างในร้านค้า", "Everything in Shop"), L("จัดอันดับผู้สมัครที่ตรงงาน", "Best-match applicant ranking"), L("คำถามคัดกรองก่อนสมัคร", "Screening questions"), L("หลายสาขา", "Multiple branches")] },
]

export function BillingPage() {
  return (
    <Wrap>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <section key={p.name} className={cn("flex flex-col rounded-xl border bg-card p-5", p.current ? "border-primary ring-1 ring-primary" : "opacity-70")}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{p.name}</h3>
              {p.current ? <Badge>{L("ใช้อยู่", "Current")}</Badge> : <Badge variant="secondary">{L("เร็วๆ นี้", "Coming soon")}</Badge>}
            </div>
            <p className="mt-3">
              <span className="text-3xl font-semibold tabular">{p.price}</span>
              <span className="text-sm text-muted-foreground">{p.note}</span>
            </p>
            <ul className="mt-4 grid flex-1 gap-2 text-sm">
              {p.items.map((i) => <li key={i} className="before:mr-2 before:text-primary before:content-['✓']">{i}</li>)}
            </ul>
            <Button variant="outline" className="mt-5" disabled>
              {p.current ? L("แพ็กเกจปัจจุบัน", "Your plan") : L("ยังไม่พร้อมให้บริการ", "Not available yet")}
            </Button>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{L("แพ็กเกจเสียเงินยังไม่เปิด ราคาเป็นร่าง · ไม่เก็บเงินจากคนหางาน", "Paid plans are not open yet and prices are a draft · job seekers never pay")}</p>
    </Wrap>
  )
}

// "My account": sign-in email, plus the business details that pre-fill every new listing.
export function AccountPage() {
  const { session, signOut } = useAuth()
  const { business, loading, reload, bizId, isAdmin } = useBusiness()
  const [busy, setBusy] = useState(false)
  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const s = (k: string) => String(f.get(k) ?? "").trim()
    setBusy(true)
    const row = {
      name: s("employer"),
      district: (s("district") || null) as DistrictId | null,
      subdistrict: s("subdistrict") || null,
      lat: s("lat") ? Number(s("lat")) : null,
      lng: s("lng") ? Number(s("lng")) : null,
      updated_at: new Date().toISOString(),
    }
    // An admin who is not the founder can't insert under the founder's id: update the existing row instead.
    const { error } = business
      ? await supabase!.from("businesses").update(row).eq("id", bizId)
      : await supabase!.from("businesses").upsert({ id: bizId, ...row })
    setBusy(false)
    if (error) return toast.error(L("บันทึกไม่สำเร็จ", "Could not save"), { description: error.message })
    toast.success(L("บันทึกข้อมูลร้านแล้ว", "Business details saved"))
    reload()
  }
  return (
    <Wrap className="max-w-3xl">
      <h2 className="text-xl font-semibold">{L("บัญชีของฉัน", "My account")}</h2>
      <ProfilePhoto />
      <dl className="mt-4 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
        <div className="bg-card p-4">
          <dt className="text-xs text-muted-foreground">{L("อีเมล", "Email")}</dt>
          <dd className="mt-1 font-semibold break-all">{session?.user.email || "-"}</dd>
        </div>
        <div className="bg-card p-4">
          <dt className="text-xs text-muted-foreground">{L("บัญชี", "Account")}</dt>
          <dd className="mt-1 font-semibold">{L("นายจ้าง", "Employer")}</dd>
        </div>
      </dl>
      <h3 className="mt-8 font-semibold">{L("ข้อมูลร้าน / กิจการ (ร้านหลัก)", "Business details (main place)")}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{L("ใช้กรอกให้อัตโนมัติตอนลงประกาศ แก้ในแต่ละประกาศได้ เช่น ประกาศของสาขาอื่น", "Filled in for you when you post a job. You can change them on each listing, e.g. for another branch")}</p>
      {!isAdmin && <p className="mt-2 text-sm text-muted-foreground">{L("คุณเป็นสมาชิกของร้านนี้: ใช้ข้อมูลร้านตอนลงประกาศได้ ผู้ดูแล (แอดมิน) ของร้านเป็นคนแก้", "You are a member of this business: you can use its details when posting. Its admins edit them")}</p>}
      {!loading && (
        <fieldset disabled={!isAdmin} className="contents">
          <form className="mt-4 grid gap-4 rounded-xl border p-4 sm:grid-cols-2" onSubmit={save}>
            <F label={L("ชื่อร้าน / กิจการ", "Business name")} id="employer" wide><Input id="employer" name="employer" required maxLength={120} defaultValue={business?.name} placeholder={L("เช่น ร้านหมูกระทะ", "e.g. Mookata Restaurant")} className="h-10" /></F>
            <LocationFields defaults={business} />
            {isAdmin && <Button type="submit" className="h-10 sm:justify-self-start" disabled={busy}>{L("บันทึก", "Save")}</Button>}
          </form>
        </fieldset>
      )}
      {business ? (
        isAdmin && (
          <>
            <BranchesEditor key={`b${business.name}`} bizId={bizId} main={business} initial={business.branches ?? []} />
            <ContactsEditor bizId={bizId} initial={business.contacts ?? []} />
          </>
        )
      ) : (
        !loading && <p className="mt-4 text-sm text-muted-foreground">{L("บันทึกข้อมูลร้านก่อน แล้วเพิ่มสาขาและผู้ติดต่อได้ (สูงสุด 5)", "Save the business first, then add branches and contacts (up to 5)")}</p>
      )}
      <AccountSecurity />
      <Button variant="outline" className="mt-6" onClick={() => signOut()}>{L("ออกจากระบบ", "Sign out")}</Button>
    </Wrap>
  )
}
