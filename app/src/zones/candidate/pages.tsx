import { ArrowLeft, Bookmark, Newspaper, Clock, ExternalLink, Flag, MapPin, Send, Zap } from "lucide-react"
import { AccountSecurity } from "@/components/account-security"
import { done } from "@/lib/toast"
import { L } from "@/lib/locale"
import { MapLabels } from "@/components/map-labels"
import { JobArt, artFor } from "@/components/job-art"
import { DocBadge } from "@/components/doc-badge"
import { useRef, useState } from "react"
import { FunctionsHttpError } from "@supabase/supabase-js"
import { Link, useNavigate } from "react-router"

import { Captcha, type CaptchaApi } from "@/components/captcha"
import { ProfilePhoto } from "@/components/profile-photo"
import { ShareMenu } from "@/components/share-menu"
import { ApplyButton } from "@/components/apply-button"
import { JobTypeBadge, Posted, SampleBadge, unitKey } from "@/components/job-card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Map, MapMarker, MarkerContent } from "@/components/ui/map"
import { Textarea } from "@/components/ui/textarea"
import { roleKey } from "@/components/account"
import { useAuth } from "@/lib/auth"
import { useListings } from "@/lib/listings"
import { usePrefs } from "@/lib/prefs"
import { posts } from "@/lib/news"
import { supabase } from "@/lib/supabase"
import { useSaveToggle, useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { districtOf, wageLabel } from "@/mock/jobs"
import { ContactInfo } from "@/zones/candidate/contact-info"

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

export const Page = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("mx-auto w-full max-w-3xl px-4 py-6 lg:px-6", className)}>{children}</div>
)

export function JobDetailPage({ code }: { code: string }) {
  return (
    <Page className="pb-28 md:pb-6">
      <JobDetail code={code} />
    </Page>
  )
}

// Shape of the job page while it loads (page and side panel).
export function JobDetailSkeleton() {
  return (
    <div className="animate-pulse" aria-busy>
      <div className="flex gap-2">
        <div className="h-5 w-16 rounded-md bg-muted" />
        <div className="h-5 w-24 rounded-md bg-muted" />
      </div>
      <div className="mt-4 h-8 w-2/3 rounded-md bg-muted" />
      <div className="mt-2 h-4 w-1/2 rounded-md bg-muted" />
      <div className="mt-6 grid gap-px overflow-hidden rounded-xl border sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-20 bg-muted/60" />
        ))}
      </div>
      <div className="mt-6 grid gap-2">
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-5/6 rounded bg-muted" />
        <div className="h-4 w-3/5 rounded bg-muted" />
      </div>
      <div className="mt-6 h-56 rounded-xl bg-muted/60" />
    </div>
  )
}

// The job page body. panel = inside the search side panel: no back button, action bar not pinned to the screen.
export function JobDetail({ code, panel = false }: { code: string; panel?: boolean }) {
  const { t, lang, theme } = usePrefs()
  const { saved, toggleSaved } = useSaveToggle()
  const navigate = useNavigate()
  const { jobs, loading } = useListings({ code })
  const job = jobs[0]

  if (loading) return <JobDetailSkeleton />
  if (!job || job.rawStatus !== "live")
    return <Empty icon={MapPin} title={t("noResults")} hint="" action={<Button onClick={() => navigate("/")}>{t("back")}</Button>} />

  const isSaved = saved.has(job.id)

  return (
    <div>
      {!panel && (
        <Button variant="ghost" size="sm" className="-ml-2 mb-3" onClick={() => navigate(-1)}>
          <ArrowLeft className="size-4" />
          {t("back")}
        </Button>
      )}

      {job.sample && <p className="mb-4 rounded-lg border border-dashed border-amber-400 bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">{t("sampleNote")}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {job.sample && <SampleBadge />}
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
        <ShareMenu job={job} className="ml-auto" />
      </div>
      <div className="mt-3 flex items-center gap-4">
        <JobArt art={artFor(job)} type={job.type} className="size-16 md:size-20" />
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">{job.title[lang]}</h1>
          <p className="mt-1 text-muted-foreground">
            {job.employer} · ต.{job.subdistrict} · {districtOf(job.district).name[lang]}
          </p>
        </div>
      </div>

      <dl className="mt-6 grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-3">
        <Fact label={t("wage")}>
          <span className="tabular">{wageLabel(job)}</span>
          <span className="text-sm font-normal text-muted-foreground">{t(unitKey[job.unit])}</span>
        </Fact>
        <Fact label={t("hours")}>
          <Clock className="mr-1.5 inline size-4 text-muted-foreground" />
          {job.hours}
        </Fact>
        <Fact label={t("docsAccepted")}>
          <span className="mt-0.5 flex flex-wrap gap-1.5">
            {job.docs.map((d) => <DocBadge key={d} id={d} label={t(d)} />)}
          </span>
        </Fact>
      </dl>

        <section className="mt-6">
        <h2 className="text-sm font-semibold">{t("aboutJob")}</h2>
        <p className="mt-2 leading-relaxed whitespace-pre-line text-pretty">{job.desc?.[lang] ?? job.description}</p>
        {job.headcount && <p className="mt-2 text-sm text-muted-foreground">{t("hiring").replace("{n}", String(job.headcount))}</p>}
      </section>
      {job.quals && <Section title={t("qualifications")}>{job.quals[lang]}</Section>}
      {job.benefits && <Section title={t("benefits")}>{job.benefits[lang]}</Section>}
      {lang !== "th" && <p className="mt-4 text-xs text-muted-foreground">{t("autoTranslated")}</p>}

      <section className="mt-6">
        <h2 className="text-sm font-semibold">{t("location")}</h2>
        <p className="mt-1 text-sm text-muted-foreground">ต.{job.subdistrict} · {districtOf(job.district).name[lang]}</p>
        <div className="mt-2 aspect-[4/3] w-full max-w-lg overflow-hidden rounded-xl border">
          <Map theme={theme} center={[job.lng, job.lat]} zoom={14} interactive={false}>
            <MapLabels />
            <MapMarker longitude={job.lng} latitude={job.lat} anchor="bottom">
              <MarkerContent>
                <MapPin className="size-8 fill-primary text-primary-foreground" />
              </MarkerContent>
            </MapMarker>
          </Map>
        </div>
        <p className="mt-2 text-xs text-muted-foreground">{t("approxLocation")}</p>
      </section>

      <button
        type="button"
        className="mt-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground underline-offset-4 hover:underline"
        onClick={() => navigate("/contact?topic=scam")}
      >
        <Flag className="size-3.5" />
        {t("reportScam")}
      </button>

      {/* Sticky action bar on mobile, inline on desktop */}
      <div className={cn("flex gap-2", panel ? "mt-8" : "fixed inset-x-0 bottom-0 z-20 border-t bg-background p-3 md:static md:mt-8 md:border-0 md:p-0")}>
        <Button variant="outline" size="lg" className="h-11" onClick={() => toggleSaved(job.id)} aria-pressed={isSaved}>
          <Bookmark className={cn("size-4", isSaved && "fill-current")} />
          {isSaved ? t("saved") : t("save")}
        </Button>
        {/* Apply with a team-checked résumé; the employer calls back (ADR-014). Samples cannot be applied to. */}
        {job.sample ? (
          <Button size="lg" className="h-11 flex-1 md:flex-none md:px-8" disabled>
            <Send className="size-4" />
            {t("sampleJob")}
          </Button>
        ) : (
          <ApplyButton jobId={job.id} className="h-11 md:px-8" />
        )}
      </div>
      <p className="mt-3 hidden text-xs text-muted-foreground md:block">{t("scamWarn")}</p>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="mt-2 leading-relaxed whitespace-pre-line text-pretty">{children}</p>
    </section>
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

export function SavedPage() {
  const { t, lang } = usePrefs()
  const { saved } = useStore()
  const { jobs, loading } = useListings({ live: true })
  const savedJobs = jobs.filter((j) => saved.has(j.id))
  if (loading) return null
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("saved")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("savedLocal")}</p>
      <div className="mt-4">
        {savedJobs.length === 0 ? (
          <Empty icon={Bookmark} title={t("noSaved")} hint={t("noSavedHint")} action={<Button asChild><Link to="/">{t("searchJobs")}</Link></Button>} />
        ) : (
          <ul className="divide-y rounded-xl border">
            {savedJobs.map((j) => (
              <li key={j.id}>
                <Link to={`/jobs/${j.code}`} className="flex items-center justify-between gap-3 p-4 hover:bg-muted/50">
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{j.title[lang]}</span>
                    <span className="block truncate text-sm text-muted-foreground">{j.employer}</span>
                  </span>
                  <span className="shrink-0 text-sm font-semibold tabular">
                    {wageLabel(j)}
                    <span className="font-normal text-muted-foreground">{t(unitKey[j.unit])}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Page>
  )
}

export function ProfilePage() {
  const { t } = usePrefs()
  const { session, signOut } = useAuth()
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("profile")}</h1>
      <ProfilePhoto />
      <dl className="mt-4 grid gap-px overflow-hidden rounded-xl border bg-border">
        <Fact label={t("email")}>{session?.user.email || "-"}</Fact>
        <Fact label={t("profile")}>{t(roleKey.candidate)}</Fact>
      </dl>
      <AccountSecurity />
      <Button variant="outline" className="mt-6" onClick={() => signOut()}>
        {t("signOut")}
      </Button>
    </Page>
  )
}

export function ContactPage({ from = "candidate" }: { from?: "candidate" | "recruiter" }) {
  const { t } = usePrefs()
  const { session } = useAuth()
  const [topic, setTopic] = useState({ scam: t("reportScam"), artwork: L("ขอภาพประกอบประกาศใหม่", "Request a new job picture") }[new URLSearchParams(location.search).get("topic") ?? ""] ?? "")
  const [detail, setDetail] = useState("")
  const [contact, setContact] = useState("")
  const [sent, setSent] = useState(false)
  const [error, setError] = useState("")
  // Bot filter: a hidden field people never see, and no human sends within 3 s. Bots get a fake "sent".
  // The real cap is the DB trigger (tickets_rate_limit), since the API can be called without this page.
  const [opened] = useState(Date.now)
  const [busy, setBusy] = useState(false)
  const captcha = useRef<CaptchaApi>(null)
  // Signed in: insert under RLS. Guest: the `contact` Edge Function checks the captcha first. Returns an error code.
  const submit = async (): Promise<string | undefined> => {
    const row = { from_role: from, topic, detail, contact: contact || session?.user.email || null }
    if (session) {
      const { error } = await supabase!.from("tickets").insert(row)
      return error ? error.code || "network" : undefined
    }
    const { error } = await supabase!.functions.invoke("contact", { body: { ...row, token: await captcha.current?.take() } })
    if (!error) return
    return error instanceof FunctionsHttpError ? ((await error.context.json().catch(() => null))?.code ?? "http") : "network"
  }
  const send = async (form: HTMLFormElement) => {
    setError("")
    if (new FormData(form).get("website") || Date.now() - opened < 3000) return setSent(true)
    setBusy(true)
    const code = await submit()
    setBusy(false)
    if (code) setError(code === "P0429" ? t("errTooMany") : t(code === "captcha" ? "errCaptcha" : "errSend"))
    else (setSent(true), done("toastSent"))
  }
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("contactAdmin")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("contactAdminHint")}</p>
      {sent ? (
        <div className="mt-6 rounded-xl border bg-brand-soft p-5 text-brand-strong">
          <p className="font-medium">{t("sent")}</p>
          <p className="mt-1 text-sm">{t("sentHint")}</p>
          <Button variant="outline" className="mt-4" onClick={() => (setSent(false), setTopic(""), setDetail(""))}>
            {t("sendAnother")}
          </Button>
        </div>
      ) : (
        <form className="mt-6 grid gap-4" onSubmit={(e) => (e.preventDefault(), send(e.currentTarget))}>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] size-px opacity-0" />
          <div className="grid gap-2">
            <Label htmlFor="topic">{t("topic")}</Label>
            <Input id="topic" required maxLength={120} placeholder={t("topicEg")} value={topic} onChange={(e) => setTopic(e.target.value)} className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="detail">{t("detail")}</Label>
            <Textarea id="detail" required maxLength={2000} rows={5} className="min-h-32" placeholder={t("detailEg")} value={detail} onChange={(e) => setDetail(e.target.value)} />
            <p className="justify-self-end text-xs text-muted-foreground tabular">{detail.length}/2000</p>
          </div>
          {!session?.user.email && (
            <div className="grid gap-2">
              <Label htmlFor="contact">{t("contactBack")}</Label>
              <Input id="contact" type="email" maxLength={120} autoComplete="email" placeholder={t("contactBackEg")} value={contact} onChange={(e) => setContact(e.target.value)} className="h-10" />
            </div>
          )}
          {!session && <Captcha api={captcha} />}
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button type="submit" className="h-11 px-6 sm:justify-self-start" disabled={busy} aria-busy={busy}>
            <Send />
            {t("send")}
          </Button>
        </form>
      )}
      {from === "candidate" && <ContactInfo />}
    </Page>
  )
}

const kindLabel = { roundup: "สรุปงานรายสัปดาห์", gov: "ข่าวภาครัฐ", guide: "ความรู้" }

export function NewsPage() {
  const { t } = usePrefs()
  return (
    <Page>
      <h1 className="text-xl font-semibold">{t("news")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">ทีมงานเขียนเอง แยกจากประกาศงานบนเว็บนี้ · ลิงก์ภายนอกยังไม่ผ่านการตรวจของเรา</p>
      <div className="mt-6 grid gap-4">
        {posts.length === 0 && <Empty icon={Newspaper} title="ยังไม่มีข่าว" hint="ทีมงานจะเขียนสรุปงานและข่าวที่เป็นประโยชน์ที่นี่" />}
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
