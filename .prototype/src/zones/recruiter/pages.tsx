import { Camera, ClipboardPaste, Eye, FileText, Lock, MessageSquare, PenLine, Phone, Sparkles, Star, UsersRound } from "lucide-react"
import { useState } from "react"
import { Link } from "react-router"

import { JobTypeBadge, unitKey } from "@/components/job-card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Map, MapControls, MapMarker, MarkerContent } from "@/components/ui/map"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { usePrefs } from "@/lib/prefs"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { CHIANG_SAEN, jobs, wageLabel } from "@/mock/jobs"
import { candidates, type Stage } from "@/mock/people"
import { Empty } from "@/zones/candidate/pages"

// ponytail: "my jobs" = a fixed slice of mock jobs, real ownership comes with the backend.
const myJobs = [...jobs.slice(0, 6), ...jobs.slice(34, 38)]

const Wrap = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("mx-auto w-full max-w-6xl p-4 lg:p-6", className)}>{children}</div>
)

const statusLabel = { live: "เปิดรับ", paused: "พัก", draft: "ร่าง", expired: "หมดอายุ" } as const
const statusTone = {
  live: "bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200",
  paused: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
  draft: "bg-muted text-muted-foreground",
  expired: "bg-muted text-muted-foreground",
} as const

export function DashboardPage() {
  const { lang } = usePrefs()
  const { pipeline, credits } = useStore()
  const live = myJobs.filter((j) => j.status === "live")
  const views = live.reduce((s, j) => s + j.views, 0)
  const kpis = [
    { label: "ประกาศที่เปิดอยู่", value: live.length },
    { label: "คนดูประกาศ 7 วัน", value: views.toLocaleString("th-TH") },
    { label: "ผู้สมัครใหม่", value: pipeline.filter((a) => a.stage === "new").length },
    { label: "เครดิตคงเหลือ", value: credits.total - credits.used },
  ]
  return (
    <Wrap>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">สวัสดี ครัวริมโขง</p>
          <h2 className="text-xl font-semibold">ภาพรวมสัปดาห์นี้</h2>
        </div>
        <Button asChild>
          <Link to="/r/post">ลงประกาศใหม่</Link>
        </Button>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-card p-4">
            <dt className="text-xs text-muted-foreground">{k.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular">{k.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section>
          <h3 className="text-sm font-semibold">ประกาศที่คนดูมากสุด</h3>
          <ul className="mt-3 divide-y rounded-xl border">
            {[...live].sort((a, b) => b.views - a.views).slice(0, 5).map((j) => (
              <li key={j.id} className="grid grid-cols-[1fr_auto] items-center gap-3 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{j.title[lang]}</p>
                  <div className="mt-1.5 h-1.5 rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(j.views / 460) * 100}%` }} />
                  </div>
                </div>
                <div className="text-right text-xs text-muted-foreground tabular">
                  <span className="inline-flex items-center gap-1"><Eye className="size-3" />{j.views}</span>
                  <br />
                  <span className="inline-flex items-center gap-1"><UsersRound className="size-3" />{j.applicants}</span>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <div className="flex items-baseline justify-between">
            <h3 className="text-sm font-semibold">ผู้สมัครล่าสุด</h3>
            <Link to="/r/applicants" className="text-xs text-primary hover:underline">ดูทั้งหมด</Link>
          </div>
          <ul className="mt-3 divide-y rounded-xl border">
            {pipeline.slice(0, 5).map((a) => {
              const c = candidates.find((x) => x.id === a.candidateId)!
              const j = jobs.find((x) => x.id === a.jobId)!
              return (
                <li key={a.id} className="flex items-center gap-3 p-3">
                  <Avatar className="size-8"><AvatarFallback className="text-xs">{c.initials}</AvatarFallback></Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{c.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{j.title[lang]}</p>
                  </div>
                  <MatchScore value={c.match} />
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </Wrap>
  )
}

function MatchScore({ value }: { value: number }) {
  return (
    <span title="AI match (Premium)" className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-1.5 py-0.5 text-xs font-medium text-brand-strong tabular">
      <Sparkles className="size-3" />
      {value}
    </span>
  )
}

export function JobsPage() {
  const { lang, t } = usePrefs()
  return (
    <Wrap>
      <div className="overflow-x-auto rounded-xl border">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="p-3 font-medium">ตำแหน่ง</th>
              <th className="p-3 font-medium">ค่าจ้าง</th>
              <th className="p-3 font-medium">สถานะ</th>
              <th className="p-3 text-right font-medium">คนดู</th>
              <th className="p-3 text-right font-medium">ผู้สมัคร</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {myJobs.map((j) => (
              <tr key={j.id} className="hover:bg-muted/30">
                <td className="p-3">
                  <p className="font-medium">{j.title[lang]}</p>
                  <div className="mt-1"><JobTypeBadge type={j.type} /></div>
                </td>
                <td className="p-3 tabular">
                  {wageLabel(j)}
                  <span className="text-muted-foreground">{t(unitKey[j.unit])}</span>
                </td>
                <td className="p-3">
                  <span className={cn("rounded-md px-2 py-1 text-xs font-medium", statusTone[j.status])}>{statusLabel[j.status]}</span>
                </td>
                <td className="p-3 text-right tabular">{j.views}</td>
                <td className="p-3 text-right tabular">{j.applicants}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Wrap>
  )
}

export function PostJobPage() {
  const [pasted, setPasted] = useState("")
  const [parsed, setParsed] = useState(false)
  return (
    <Wrap className="max-w-3xl">
      <h2 className="text-xl font-semibold">ลงประกาศงาน</h2>
      <p className="mt-1 text-sm text-muted-foreground">ฟรี 3 ประกาศต่อเดือน · ระบบแปลเป็นลาวและพม่าให้อัตโนมัติ</p>
      <Tabs defaultValue="form" className="mt-5">
        <TabsList>
          <TabsTrigger value="form"><PenLine className="size-4" />กรอกเอง</TabsTrigger>
          <TabsTrigger value="paste"><ClipboardPaste className="size-4" />วางข้อความ</TabsTrigger>
          <TabsTrigger value="photo"><Camera className="size-4" />ถ่ายรูปป้าย</TabsTrigger>
        </TabsList>
        <TabsContent value="form" className="mt-4"><JobForm /></TabsContent>
        <TabsContent value="paste" className="mt-4 grid gap-3">
          <Label htmlFor="paste">วางข้อความประกาศเดิม (เช่น ที่เคยโพสต์ในกลุ่ม) AI จะแยกช่องให้</Label>
          <Textarea id="paste" rows={5} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder="รับสมัครพนักงานเสิร์ฟ 2 อัตรา ค่าแรง 400/วัน ทำงาน 10 โมงถึง 1 ทุ่ม..." />
          <Button className="justify-self-start" disabled={!pasted.trim()} onClick={() => setParsed(true)}>
            <Sparkles className="size-4" />แยกข้อมูลด้วย AI
          </Button>
          {parsed && <JobForm prefill />}
        </TabsContent>
        <TabsContent value="photo" className="mt-4">
          <label className="grid cursor-pointer place-items-center rounded-xl border border-dashed px-6 py-14 text-center hover:bg-muted/40">
            <Camera className="size-8 text-muted-foreground" />
            <span className="mt-3 font-medium">ถ่ายหรือเลือกรูปป้ายรับสมัคร</span>
            <span className="mt-1 text-sm text-muted-foreground">AI อ่านข้อความในรูปแล้วกรอกให้ ตรวจก่อนลงประกาศ</span>
            <input type="file" accept="image/*" capture="environment" className="sr-only" />
          </label>
        </TabsContent>
      </Tabs>
    </Wrap>
  )
}

function JobForm({ prefill }: { prefill?: boolean }) {
  const [done, setDone] = useState(false)
  if (done)
    return (
      <div className="rounded-xl border bg-brand-soft p-5 text-brand-strong">
        <p className="font-medium">ส่งประกาศแล้ว</p>
        <p className="mt-1 text-sm">รอตรวจอัตโนมัติไม่เกิน 10 นาที แล้วจะขึ้นบนแผนที่</p>
      </div>
    )
  return (
    <form className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2" onSubmit={(e) => (e.preventDefault(), setDone(true))}>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="title">ตำแหน่ง</Label>
        <Input id="title" required className="h-10" defaultValue={prefill ? "พนักงานเสิร์ฟ" : ""} />
      </div>
      <div className="grid gap-2">
        <Label>ประเภท</Label>
        <Select defaultValue="daily">
          <SelectTrigger className="h-10! w-full"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="daily">รายวัน</SelectItem>
            <SelectItem value="parttime">พาร์ทไทม์</SelectItem>
            <SelectItem value="fulltime">ประจำ</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="wage">ค่าจ้าง (บาท)</Label>
        <Input id="wage" type="number" min={0} required className="h-10" defaultValue={prefill ? 400 : undefined} />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="hours">เวลาทำงาน</Label>
        <Input id="hours" className="h-10" defaultValue={prefill ? "10:00-19:00" : ""} />
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <Label htmlFor="desc">รายละเอียด</Label>
        <Textarea id="desc" rows={3} defaultValue={prefill ? "เสิร์ฟอาหาร เก็บโต๊ะ 2 อัตรา" : ""} />
      </div>
      <p className="text-xs text-muted-foreground sm:col-span-2">ห้ามเรียกเก็บเงินจากผู้สมัคร ประกาศที่ขอค่าสมัครจะถูกลบ</p>
      <Button type="submit" className="h-10 sm:justify-self-start">ลงประกาศ</Button>
    </form>
  )
}

const stages: { id: Stage; label: string }[] = [
  { id: "new", label: "ใหม่" },
  { id: "shortlist", label: "สนใจ" },
  { id: "interview", label: "นัดคุย" },
  { id: "hired", label: "รับแล้ว" },
  { id: "rejected", label: "ไม่ผ่าน" },
]

export function ApplicantsPage() {
  const { lang } = usePrefs()
  const { pipeline, moveApp } = useStore()
  return (
    <Wrap className="max-w-none">
      {/* ponytail: stage moves via select, drag-and-drop when real users ask */}
      <div className="grid auto-cols-[minmax(240px,1fr)] grid-flow-col gap-3 overflow-x-auto pb-2">
        {stages.map((s) => {
          const items = pipeline.filter((a) => a.stage === s.id)
          return (
            <section key={s.id} className="rounded-xl bg-muted/50 p-2">
              <h3 className="flex items-center justify-between px-1.5 py-1 text-sm font-medium">
                {s.label}
                <span className="text-xs text-muted-foreground tabular">{items.length}</span>
              </h3>
              <div className="mt-1 grid gap-2">
                {items.length === 0 && <p className="px-1.5 py-6 text-center text-xs text-muted-foreground">ว่าง</p>}
                {items.map((a) => {
                  const c = candidates.find((x) => x.id === a.candidateId)!
                  const j = jobs.find((x) => x.id === a.jobId)!
                  return (
                    <article key={a.id} className="rounded-lg border bg-card p-3 shadow-xs">
                      <div className="flex items-center gap-2">
                        <Avatar className="size-7"><AvatarFallback className="text-[10px]">{c.initials}</AvatarFallback></Avatar>
                        <p className="min-w-0 flex-1 truncate text-sm font-medium">{c.name}</p>
                        <MatchScore value={c.match} />
                      </div>
                      <p className="mt-2 truncate text-xs text-muted-foreground">{j.title[lang]} · {c.docs}</p>
                      <Select value={a.stage} onValueChange={(v) => moveApp(a.id, v as Stage)}>
                        <SelectTrigger size="sm" className="mt-2 w-full text-xs" aria-label="ย้ายขั้น"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {stages.map((x) => <SelectItem key={x.id} value={x.id}>{x.label}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
    </Wrap>
  )
}

export function CandidatesPage() {
  const { theme } = usePrefs()
  const [active, setActive] = useState<string | null>(null)
  return (
    <div className="grid h-[calc(100dvh-3.5rem)] md:grid-cols-[minmax(340px,420px)_1fr]">
      <div className="min-h-0 overflow-y-auto p-4">
        <p className="mb-3 text-sm text-muted-foreground">
          <span className="font-semibold text-foreground tabular">{candidates.length}</span> คนเปิดโปรไฟล์ในเชียงแสน
        </p>
        <div className="grid gap-3">
          {candidates.map((c) => (
            <CandidateCard key={c.id} id={c.id} active={active === c.id} onHover={setActive} />
          ))}
        </div>
      </div>
      <div className="hidden min-h-0 border-l md:block">
        <Map theme={theme} center={CHIANG_SAEN} zoom={11.2}>
          <MapControls position="bottom-right" showZoom />
          {candidates.map((c) => (
            <MapMarker key={c.id} longitude={c.lng} latitude={c.lat} onMouseEnter={() => setActive(c.id)} onMouseLeave={() => setActive(null)}>
              <MarkerContent>
                {/* Approximate area only: pin snaps to subdistrict, never home address (PDPA). */}
                <span className={cn("pin grid size-8 place-items-center rounded-full border-2 border-background bg-card text-[10px] font-semibold text-foreground shadow-md transition-transform", active === c.id && "pin-active scale-125 bg-primary text-primary-foreground")}>
                  {c.initials}
                </span>
              </MarkerContent>
            </MapMarker>
          ))}
        </Map>
      </div>
    </div>
  )
}

function CandidateCard({ id, active, onHover }: { id: string; active?: boolean; onHover?: (id: string | null) => void }) {
  const { unlocked, unlock, credits } = useStore()
  const c = candidates.find((x) => x.id === id)!
  const isOpen = unlocked.has(c.id)
  return (
    <article
      onMouseEnter={() => onHover?.(c.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn("rounded-xl border bg-card p-4 transition-colors", active && "border-primary")}
    >
      <div className="flex items-center gap-3">
        <Avatar className="size-10"><AvatarFallback>{c.initials}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{c.name}</p>
          <p className="truncate text-xs text-muted-foreground">ต.{c.subdistrict} · {c.available}</p>
        </div>
        <MatchScore value={c.match} />
      </div>
      <p className="mt-3 text-sm text-pretty">{c.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {c.langs.map((l) => <Badge key={l} variant="secondary">{l}</Badge>)}
        <Badge variant="outline">{c.docs}</Badge>
      </div>
      <div className="mt-3 border-t pt-3">
        {isOpen ? (
          <p className="flex items-center gap-2 text-sm">
            <Phone className="size-4 text-primary" />
            <span className="tabular">08x-xxx-{c.id.slice(1).padStart(4, "0")}</span>
            <span className="text-xs text-muted-foreground">(ตัวอย่าง)</span>
          </p>
        ) : (
          <Button size="sm" variant="outline" disabled={credits.used >= credits.total} onClick={() => unlock(c.id)}>
            <Lock className="size-3.5" />ปลดล็อกเบอร์ · 1 เครดิต
          </Button>
        )}
      </div>
    </article>
  )
}

export function ShortlistPage() {
  const { unlocked } = useStore()
  const ids = [...unlocked]
  return (
    <Wrap className="max-w-3xl">
      {ids.length === 0 ? (
        <Empty icon={Star} title="ยังไม่มีรายชื่อ" hint="ปลดล็อกเบอร์จากหน้าค้นหาคน แล้วรายชื่อจะมาอยู่ที่นี่" />
      ) : (
        <div className="grid gap-3">{ids.map((id) => <CandidateCard key={id} id={id} />)}</div>
      )}
    </Wrap>
  )
}

export function InboxPage() {
  return (
    <Wrap className="max-w-3xl">
      <Empty icon={MessageSquare} title="ยังไม่มีข้อความ" hint="ข้อความจากผู้สมัครจะแสดงที่นี่ ระบบแปลภาษาลาวและพม่าให้" />
    </Wrap>
  )
}

export function CompanyPage() {
  return (
    <Wrap className="max-w-3xl">
      <form className="grid gap-4" onSubmit={(e) => e.preventDefault()}>
        <div className="grid gap-2">
          <Label htmlFor="cname">ชื่อร้าน / บริษัท</Label>
          <Input id="cname" defaultValue="ครัวริมโขง" className="h-10" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="ctype">ประเภทธุรกิจ</Label>
          <Input id="ctype" defaultValue="ร้านอาหาร" className="h-10" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="cabout">เกี่ยวกับร้าน</Label>
          <Textarea id="cabout" rows={3} defaultValue="ร้านอาหารริมแม่น้ำโขง เปิดทุกวัน 10:00-21:00" />
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          <FileText className="size-4 shrink-0" />
          ยืนยันตัวตนร้านด้วยทะเบียนพาณิชย์ เพื่อรับป้าย "ร้านยืนยันแล้ว" (เร็วๆ นี้)
        </div>
        <Button className="h-10 justify-self-start">บันทึก</Button>
      </form>
    </Wrap>
  )
}

// Draft prices from .claude/specs/revenue.md, not final.
const plans = [
  { name: "ฟรี", price: "฿0", note: "ตลอดไป", items: ["3 ประกาศ/เดือน", "แปลลาว/พม่าอัตโนมัติ", "ซื้อเครดิตปลดล็อกเบอร์ ฿15/คน"], current: true },
  { name: "ร้านค้า", price: "฿299", note: "/เดือน", items: ["ประกาศไม่จำกัด", "ปลดล็อกเบอร์ไม่จำกัด", "ป้ายร้านยืนยันแล้ว"] },
  { name: "ธุรกิจ", price: "฿990", note: "/เดือน", items: ["ทุกอย่างในร้านค้า", "AI จัดอันดับผู้สมัคร (match score)", "คำถามคัดกรองก่อนสมัคร", "หลายสาขา"] },
]

export function BillingPage() {
  return (
    <Wrap>
      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((p) => (
          <section key={p.name} className={cn("flex flex-col rounded-xl border bg-card p-5", p.current && "border-primary ring-1 ring-primary")}>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{p.name}</h3>
              {p.current && <Badge>ใช้อยู่</Badge>}
            </div>
            <p className="mt-3">
              <span className="text-3xl font-semibold tabular">{p.price}</span>
              <span className="text-sm text-muted-foreground">{p.note}</span>
            </p>
            <ul className="mt-4 grid flex-1 gap-2 text-sm">
              {p.items.map((i) => <li key={i} className="before:mr-2 before:text-primary before:content-['✓']">{i}</li>)}
            </ul>
            <Button variant={p.current ? "outline" : "default"} className="mt-5" disabled={p.current}>
              {p.current ? "แพ็กเกจปัจจุบัน" : "จ่ายผ่าน PromptPay"}
            </Button>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-foreground">ราคาร่าง ยังไม่ใช่ราคาจริง · ไม่เก็บเงินจากคนหางาน</p>
    </Wrap>
  )
}
