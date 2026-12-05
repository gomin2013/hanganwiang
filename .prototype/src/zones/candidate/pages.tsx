import { ArrowLeft, Bookmark, Clock, ExternalLink, FileCheck, Flag, MapPin, MessageCircle, Sparkles, Zap } from "lucide-react"
import { useState } from "react"
import { Link, useNavigate, useParams } from "react-router"

import { JobTypeBadge, Posted, unitKey } from "@/components/job-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Map, MapMarker, MarkerContent } from "@/components/ui/map"
import { Textarea } from "@/components/ui/textarea"
import { usePrefs } from "@/lib/prefs"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { jobs, wageLabel } from "@/mock/jobs"

export function Empty({ icon: Icon, title, hint, action }: { icon: typeof Zap; title: string; hint: string; action?: React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-xl border border-dashed px-6 py-16 text-center">
      <Icon className="size-8 text-muted-foreground" />
      <p className="mt-3 font-medium">{title}</p>
      <p className="mt-1 max-w-[34ch] text-sm text-muted-foreground">{hint}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

const Page = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("mx-auto w-full max-w-3xl px-4 py-6 lg:px-6", className)}>{children}</div>
)

export function JobDetailPage() {
  const { id } = useParams()
  const { t, lang, theme } = usePrefs()
  const { myApps, apply, saved, toggleSaved } = useStore()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const job = jobs.find((j) => j.id === id)

  if (!job)
    return (
      <Page>
        <Empty icon={MapPin} title={t("noResults")} hint="" action={<Button onClick={() => navigate("/c")}>{t("back")}</Button>} />
      </Page>
    )

  const hasApplied = myApps.some((a) => a.jobId === job.id)
  const isSaved = saved.has(job.id)

  return (
    <Page className="pb-28 md:pb-6">
      <Button variant="ghost" size="sm" className="-ml-2 mb-3" onClick={() => navigate(-1)}>
        <ArrowLeft className="size-4" />
        {t("back")}
      </Button>

      <div className="flex flex-wrap items-center gap-2">
        <JobTypeBadge type={job.type} />
        {job.startNow && (
          <Badge variant="outline" className="gap-1">
            <Zap className="size-3" />
            {t("startNow")}
          </Badge>
        )}
        <span className="text-xs text-muted-foreground">
          {t("postedAgo")} <Posted days={job.postedDays} />
        </span>
      </div>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">{job.title[lang]}</h1>
      <p className="mt-1 text-muted-foreground">
        {job.employer} · ต.{job.subdistrict} อ.เชียงแสน
      </p>

      <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3">
        <Fact label={t("wage")}>
          <span className="tabular">{wageLabel(job)}</span>
          <span className="text-sm font-normal text-muted-foreground">{t(unitKey[job.unit])}</span>
        </Fact>
        <Fact label={t("hours")}>
          <Clock className="mr-1.5 inline size-4 text-muted-foreground" />
          {job.hours}
        </Fact>
        <Fact label={t("docsAccepted")}>{job.docs.map((d) => t(d)).join(", ")}</Fact>
      </dl>

      <section className="mt-6">
        <h2 className="text-sm font-semibold">{t("aboutJob")}</h2>
        <p className="mt-2 leading-relaxed text-pretty">{job.description}</p>
        {lang !== "th" && <p className="mt-2 text-xs text-muted-foreground">{t("autoTranslated")}</p>}
      </section>

      <section className="mt-6">
        <h2 className="text-sm font-semibold">{t("location")}</h2>
        <div className="mt-2 h-56 overflow-hidden rounded-xl border">
          <Map theme={theme} center={[job.lng, job.lat]} zoom={14} interactive={false}>
            <MapMarker longitude={job.lng} latitude={job.lat} anchor="bottom">
              <MarkerContent>
                <MapPin className="size-8 fill-primary text-primary-foreground" />
              </MarkerContent>
            </MapMarker>
          </Map>
        </div>
      </section>

      <button
        type="button"
        className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:underline"
        onClick={() => navigate("/c/help?topic=scam")}
      >
        <Flag className="size-3.5" />
        {t("reportScam")}
      </button>

      {/* Sticky action bar on mobile, inline on desktop */}
      <div className="fixed inset-x-0 bottom-14 z-20 flex gap-2 border-t bg-background p-3 md:static md:mt-8 md:border-0 md:p-0">
        <Button variant="outline" size="lg" className="h-11" onClick={() => toggleSaved(job.id)} aria-pressed={isSaved}>
          <Bookmark className={cn("size-4", isSaved && "fill-current")} />
          {isSaved ? t("saved") : t("save")}
        </Button>
        <Button size="lg" className="h-11 flex-1 md:flex-none md:px-8" disabled={hasApplied} onClick={() => setOpen(true)}>
          {hasApplied ? t("applied") : t("apply")}
        </Button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("confirmApply")}</DialogTitle>
            <DialogDescription>
              {job.title[lang]} · {job.employer}
            </DialogDescription>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{t("applyNote")}</p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">{t("cancel")}</Button>
            </DialogClose>
            <Button
              onClick={() => {
                apply(job.id)
                setOpen(false)
              }}
            >
              {t("send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Page>
  )
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="bg-card p-4">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-semibold">{children}</dd>
    </div>
  )
}

const statusTone = {
  stSent: "bg-muted text-muted-foreground",
  stViewed: "bg-brand-soft text-brand-strong",
  stShortlist: "bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200",
  stInterview: "bg-emerald-100 text-emerald-900 dark:bg-emerald-400/15 dark:text-emerald-200",
  stClosed: "bg-muted text-muted-foreground line-through",
} as const

export function ApplicationsPage() {
  const { t, lang } = usePrefs()
  const { myApps, saved } = useStore()
  const savedJobs = jobs.filter((j) => saved.has(j.id))
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("myApplications")}</h1>
      <div className="mt-4">
        {myApps.length === 0 ? (
          <Empty
            icon={FileCheck}
            title={t("emptyApplications")}
            hint={t("emptyApplicationsHint")}
            action={<Button asChild><Link to="/c">{t("searchJobs")}</Link></Button>}
          />
        ) : (
          <ul className="divide-y rounded-xl border">
            {myApps.map((a) => {
              const j = jobs.find((x) => x.id === a.jobId)!
              return (
                <li key={a.jobId}>
                  <Link to={`/c/jobs/${j.id}`} className="flex items-center gap-3 p-4 hover:bg-muted/50">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{j.title[lang]}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {j.employer} · <Posted days={a.days} />
                      </p>
                    </div>
                    <span className={cn("shrink-0 rounded-md px-2 py-1 text-xs font-medium", statusTone[a.status])}>
                      {t(a.status)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <h2 className="mt-8 text-sm font-semibold">
        {t("saved")} <span className="text-muted-foreground tabular">({savedJobs.length})</span>
      </h2>
      <ul className="mt-3 divide-y rounded-xl border">
        {savedJobs.map((j) => (
          <li key={j.id}>
            <Link to={`/c/jobs/${j.id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-muted/50">
              <span className="truncate">{j.title[lang]}</span>
              <span className="shrink-0 text-sm font-semibold tabular">
                {wageLabel(j)}
                <span className="font-normal text-muted-foreground">{t(unitKey[j.unit])}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  )
}

export function MessagesPage() {
  const { t } = usePrefs()
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("messages")}</h1>
      <div className="mt-4">
        <Empty icon={MessageCircle} title={t("emptyMessages")} hint={t("emptyMessagesHint")} />
      </div>
    </Page>
  )
}

export function ProfilePage() {
  const { t } = usePrefs()
  const [about, setAbout] = useState("")
  const [drafting, setDrafting] = useState(false)
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("profile")}</h1>
      <form className="mt-4 grid gap-5" onSubmit={(e) => e.preventDefault()}>
        <div className="grid gap-2">
          <Label htmlFor="name">ชื่อเล่น</Label>
          <Input id="name" defaultValue="ต้น" className="h-10" />
        </div>
        <div className="grid gap-2">
          <Label>{t("languagesSpoken")}</Label>
          <div className="flex flex-wrap gap-2">
            {["ไทย", "คำเมือง", "ลาว", "พม่า", "ไทใหญ่", "อังกฤษ", "จีน"].map((l, i) => (
              <label key={l} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm has-checked:border-primary has-checked:bg-brand-soft">
                <input type="checkbox" defaultChecked={i < 2} className="accent-primary" />
                {l}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <Label>{t("workDocs")}</Label>
          <div className="flex flex-wrap gap-2">
            {(["thaiId", "mou", "pinkCard"] as const).map((d, i) => (
              <label key={d} className="inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-sm has-checked:border-primary has-checked:bg-brand-soft">
                <input type="radio" name="doc" defaultChecked={i === 0} className="accent-primary" />
                {t(d)}
              </label>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="about">แนะนำตัว</Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={drafting}
              onClick={() => {
                // ponytail: mock AI draft, real call goes to backend later
                setDrafting(true)
                setTimeout(() => {
                  setAbout("ขยัน ตรงเวลา เคยทำงานร้านอาหาร 1 ปี พูดไทยและคำเมืองได้ พร้อมเริ่มงานทันที")
                  setDrafting(false)
                }, 700)
              }}
            >
              <Sparkles className="size-3.5" />
              {t("aiWriteProfile")}
            </Button>
          </div>
          <Textarea id="about" rows={4} value={about} onChange={(e) => setAbout(e.target.value)} />
        </div>
        <p className="rounded-lg bg-muted p-3 text-xs text-muted-foreground">
          เบอร์โทรและ LINE จะแสดงให้นายจ้างเห็นเมื่อคุณสมัครงานนั้นเท่านั้น (PDPA)
        </p>
        <Button className="h-11 w-full sm:w-auto sm:justify-self-start">{t("save")}</Button>
      </form>
    </Page>
  )
}

export function HelpPage({ from = "candidate" }: { from?: "candidate" | "recruiter" }) {
  const { t, lang } = usePrefs()
  const { addTicket } = useStore()
  const [topic, setTopic] = useState(new URLSearchParams(location.search).get("topic") === "scam" ? t("reportScam") : "")
  const [detail, setDetail] = useState("")
  const [sent, setSent] = useState(false)
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("contactAdmin")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("contactAdminHint")}</p>
      {sent ? (
        <div className="mt-6 rounded-xl border bg-brand-soft p-5 text-brand-strong">
          <p className="font-medium">ส่งเรื่องแล้ว</p>
          <p className="mt-1 text-sm">ทีมงานจะตอบกลับในข้อความ</p>
          <Button variant="outline" className="mt-4" onClick={() => (setSent(false), setTopic(""), setDetail(""))}>
            ส่งเรื่องใหม่
          </Button>
        </div>
      ) : (
        <form
          className="mt-6 grid gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            addTicket({ from, who: from === "candidate" ? "ต้น" : "ครัวริมโขง", topic, preview: detail, lang })
            setSent(true)
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="topic">{t("topic")}</Label>
            <Input id="topic" required value={topic} onChange={(e) => setTopic(e.target.value)} className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="detail">{t("detail")}</Label>
            <Textarea id="detail" required rows={5} value={detail} onChange={(e) => setDetail(e.target.value)} />
          </div>
          <Button type="submit" className="h-11 sm:justify-self-start">
            {t("send")}
          </Button>
        </form>
      )}
    </Page>
  )
}

// Job news (ADR-008): posts the team writes. Never copied listings: other sites get a short title + link out.
// Mock posts are invented; numbers are placeholders, not real facts.
type Post = {
  id: string
  kind: "roundup" | "gov" | "guide"
  title: string
  body: string
  date: string
  links?: { title: string; source: string }[]
}

const kindLabel = { roundup: "สรุปงานรายสัปดาห์", gov: "ข่าวภาครัฐ", guide: "ความรู้" }

const posts: Post[] = [
  {
    id: "p1",
    kind: "roundup",
    title: "งานในเชียงแสน สัปดาห์นี้",
    body: "สัปดาห์นี้มีงานร้านอาหารและโรงแรมริมโขงเพิ่มขึ้น ค่าแรงรายวันอยู่ราว 350–450 บาท ด้านล่างเป็นประกาศจากเว็บอื่น เราไม่ได้ตรวจสอบ กดลิงก์เพื่ออ่านที่ต้นทาง",
    date: "5 ธ.ค.",
    links: [
      { title: "พนักงานเสิร์ฟ ร้านอาหาร อ.เชียงแสน", source: "เว็บหางานภายนอก" },
      { title: "แม่บ้านโรงแรม สามเหลี่ยมทองคำ", source: "เว็บหางานภายนอก" },
    ],
  },
  {
    id: "p2",
    kind: "gov",
    title: "นัดพบแรงงาน จ.เชียงราย เดือนนี้",
    body: "สำนักงานจัดหางานจังหวัดจัดนัดพบแรงงาน มีบริษัทมารับสมัครในงาน เตรียมบัตรประชาชนและสำเนาวุฒิการศึกษาไปด้วย วันเวลาและสถานที่ดูจากประกาศของสำนักงานจัดหางาน",
    date: "3 ธ.ค.",
    links: [{ title: "ประกาศนัดพบแรงงาน", source: "สำนักงานจัดหางานจังหวัดเชียงราย" }],
  },
  {
    id: "p3",
    kind: "guide",
    title: "5 สัญญาณว่าประกาศงานหลอก",
    body: "ให้โอนค่าชุดหรือค่ามัดจำก่อนเริ่มงาน · ค่าแรงสูงเกินจริงแต่บอกงานไม่ชัด · ไม่บอกชื่อร้านหรือที่อยู่ · เร่งให้ตัดสินใจทันที · ขอเลขบัญชีหรือรหัส OTP นายจ้างจริงไม่เก็บเงินคนหางาน",
    date: "1 ธ.ค.",
  },
]

export function NewsPage() {
  const { t } = usePrefs()
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("news")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">ทีมงานเขียนเอง แยกจากประกาศงานบนเว็บนี้ · ลิงก์ภายนอกยังไม่ผ่านการตรวจของเรา</p>
      <div className="mt-6 grid gap-4">
        {posts.map((p) => (
          <article key={p.id} className="rounded-xl border p-4">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Badge variant="secondary">{kindLabel[p.kind]}</Badge>
              <span>{p.date}</span>
            </div>
            <h2 className="mt-2 font-semibold">{p.title}</h2>
            <p className="mt-1 text-sm leading-relaxed">{p.body}</p>
            {p.links && (
              <ul className="mt-3 grid gap-1.5">
                {p.links.map((l) => (
                  <li key={l.title}>
                    <a href="#" onClick={(e) => e.preventDefault()} className="flex items-start gap-2 text-sm text-primary hover:underline">
                      <ExternalLink className="mt-0.5 size-3.5 shrink-0" />
                      <span>
                        {l.title}
                        <span className="block text-xs text-muted-foreground">{l.source}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>
    </Page>
  )
}
