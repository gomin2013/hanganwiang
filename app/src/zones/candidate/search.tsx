import { ChevronLeft, ChevronRight, List, Map as MapIcon, Search, SearchX, ShieldCheck, Zap } from "lucide-react"
import { useMemo, useRef, useState } from "react"
import { Link, useLocation, useMatch, useNavigate, useSearchParams } from "react-router"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"

import { DistrictPicker } from "@/components/district-picker"
import { JobCard, JobCardSkeleton } from "@/components/job-card"
import { JobPanel, opensInPanel, still } from "@/components/job-panel"
import { MapFooter, SiteFooter } from "@/components/site-footer"
import { JobMap } from "@/components/job-map"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { usePrefs } from "@/lib/prefs"
import { useSaveToggle } from "@/lib/store"
import { cn } from "@/lib/utils"
import { useListings } from "@/lib/listings"
import { JobDetailPage } from "@/zones/candidate/pages"
import { districts, type DistrictId, type JobType } from "@/mock/jobs"

type TypeFilter = "all" | JobType

const PER_PAGE = 10

// / and /jobs/<code>: one component for both, so opening the side panel does not reload the list and map.
export function JobsRoute() {
  const code = useMatch("/jobs/:code")?.params.code
  const { state } = useLocation()
  return code && !state?.quick ? <JobDetailPage code={code} /> : <SearchPage />
}

export function SearchPage() {
  const { t, lang } = usePrefs()
  const { saved, toggleSaved } = useSaveToggle()
  const { jobs: liveJobs, loading } = useListings({ live: true })
  // Filters, view and page live in the URL so a link shares exactly this search:
  // ?d=mae-sai&q=เสิร์ฟ&type=daily&foreign=1&now=1&view=list&page=2. Defaults are left out of the URL.
  const [params, setParams] = useSearchParams()
  const { pathname, state } = useLocation()
  const setParam = (k: string, v: string | null) =>
    setParams(
      (p) => {
        if (v) p.set(k, v)
        else p.delete(k)
        if (k !== "page") p.delete("page") // new filter = back to page 1
        return p
      },
      { replace: true, state },
    )
  const urlDistrict = params.get("d")
  const district: DistrictId = districts.some((d) => d.id === urlDistrict)
    ? (urlDistrict as DistrictId)
    : ((localStorage.getItem("hw.district") as DistrictId | null) ?? "chiang-saen")
  const pickDistrict = (d: DistrictId) => {
    localStorage.setItem("hw.district", d)
    setParam("d", d) // also drops ?page
  }
  const q = params.get("q") ?? ""
  const setQ = (v: string) => setParam("q", v)
  const urlType = params.get("type")
  const type: TypeFilter = urlType === "daily" || urlType === "parttime" || urlType === "fulltime" ? urlType : "all"
  const setType = (v: TypeFilter) => setParam("type", v === "all" ? null : v)
  const foreignOk = params.get("foreign") === "1"
  const setForeignOk = (v: boolean) => setParam("foreign", v ? "1" : null)
  const startNow = params.get("now") === "1"
  const setStartNow = (v: boolean) => setParam("now", v ? "1" : null)
  const [activeId, setActiveId] = useState<string | null>(null)
  // "map": desktop = list + map side by side, mobile = map only. "list": list only (wide grid on desktop).
  // No ?view = the screen's default, so a shared link opens well on both phone and desktop.
  const urlView = params.get("view")
  const view: "list" | "map" =
    urlView === "list" || urlView === "map" ? urlView : window.matchMedia("(min-width: 768px)").matches ? "map" : "list"
  const setView = (v: "list" | "map") => setParam("view", v)
  // Quick view: the side panel's URL is the job's own link, /jobs/<code>, with the filters kept behind it.
  // state.quick = opened from this list; anyone else opening the link gets the full page (JobsRoute).
  const navigate = useNavigate()
  const home = pathname.startsWith("/account/search") ? "/account/search" : "/"
  const openJob = pathname.match(/^\/(?:jobs|account\/search)\/([^/]+)/)?.[1] ?? null
  // window.location: the panel closes after an animation, and the filters may have changed meanwhile.
  const setOpenJob = (code: string | null) =>
    navigate(
      { pathname: code ? `${home === "/" ? "/jobs" : home}/${code}` : home, search: window.location.search },
      { replace: true, state: code ? { quick: true } : null },
    )
  const page = Math.max(1, Number(params.get("page")) || 1)
  const setPage = (n: number) => setParam("page", n > 1 ? String(n) : null)
  const listRef = useRef<HTMLElement>(null)

  const counts = useMemo(() => {
    const n: Partial<Record<DistrictId, number>> = {}
    for (const j of liveJobs) if (j.district) n[j.district] = (n[j.district] ?? 0) + 1
    return n
  }, [liveJobs])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return liveJobs
      .filter((j) => j.district === district)
      .filter((j) => type === "all" || j.type === type)
      .filter((j) => !foreignOk || j.docs.includes("mou") || j.docs.includes("pinkCard"))
      .filter((j) => !startNow || j.startNow)
      .filter(
        (j) =>
          !needle ||
          Object.values(j.title).some((x) => x.toLowerCase().includes(needle)) ||
          j.employer.toLowerCase().includes(needle) ||
          j.subdistrict.includes(needle),
      )
      .sort((a, b) => a.postedDays - b.postedDays)
  }, [liveJobs, district, q, type, foreignOk, startNow])

  const pages = Math.max(1, Math.ceil(filtered.length / PER_PAGE))
  const current = Math.min(page, pages)
  const shown = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE)
  // Cards rise in when the result set changes (filters, page), not on hover re-renders.
  const shownKey = shown.map((j) => j.id).join()
  useGSAP(
    () => {
      if (still() || !shownKey) return
      gsap.from("[data-job-card]", { autoAlpha: 0, y: 10, duration: 0.35, ease: "power2.out", stagger: 0.035, clearProps: "all" })
    },
    { scope: listRef, dependencies: [shownKey] },
  )
  const goTo = (n: number) => {
    setPage(n)
    listRef.current?.scrollTo({ top: 0, behavior: "smooth" })
  }
  const anyFilter = q || type !== "all" || foreignOk || startNow

  const clear = () => {
    // Keep district and view: "clear" means the filters.
    setParams((p) => new URLSearchParams([...p].filter(([k]) => k === "d" || k === "view")), { replace: true })
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem)] flex-col">
      {/* Filter bar */}
      <div className="border-b bg-background">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-2 px-4 py-3 lg:px-6">
          <div className="relative min-w-0 flex-1 basis-60 sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t("searchPlaceholder")}
              aria-label={t("searchJobs")}
              className="h-10 pl-9"
            />
          </div>
          {/* One scrollable row on mobile, wraps inline from sm up. */}
          <div className="-mx-4 flex w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 [scrollbar-width:none] sm:contents">
          <DistrictPicker value={district} onChange={pickDistrict} counts={loading ? undefined : counts} />
          <ToggleGroup
            type="single"
            value={type}
            onValueChange={(v) => v && setType(v as TypeFilter)}
            variant="outline"
            className="h-10 shrink-0"
          >
            {(["all", "daily", "parttime", "fulltime"] as const).map((v) => (
              <ToggleGroupItem key={v} value={v} className="h-10 px-3 text-sm">
                {t(v)}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Chip on={foreignOk} onClick={() => setForeignOk(!foreignOk)} icon={ShieldCheck}>
            {t("foreignOk")}
          </Chip>
          <Chip on={startNow} onClick={() => setStartNow(!startNow)} icon={Zap}>
            {t("startNow")}
          </Chip>
          </div>
          {/* Desktop view switch; mobile has the floating button. */}
          <ToggleGroup
            type="single"
            value={view}
            onValueChange={(v) => v && setView(v as "list" | "map")}
            variant="outline"
            className="ml-auto hidden h-10 md:flex"
            aria-label={t("view")}
          >
            <ToggleGroupItem value="map" className="h-10 gap-1.5 px-3 text-sm">
              <MapIcon className="size-4" />
              {t("map")}
            </ToggleGroupItem>
            <ToggleGroupItem value="list" className="h-10 gap-1.5 px-3 text-sm">
              <List className="size-4" />
              {t("list")}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
      </div>

      {/* List + map */}
      <div className={cn("relative mx-auto grid min-h-0 w-full max-w-[1600px] flex-1", view === "map" && "md:grid-cols-[minmax(360px,440px)_1fr]")}>
        <section
          ref={listRef}
          aria-label={t("list")}
          aria-busy={loading}
          className={cn("min-h-0 overflow-y-auto px-4 py-4 lg:px-6", view === "map" ? "hidden md:flex md:flex-col" : "flex flex-col")}
        >
          <div className="mb-3 flex items-baseline justify-between gap-3">
            {/* No count before the jobs arrive: "0 jobs" would read as an empty district. */}
            <h1 aria-live="polite" className="text-sm leading-6 text-muted-foreground">
              {loading ? (
                t("loadingJobs")
              ) : (
                <>
                  <span className="text-base font-semibold text-foreground tabular">{filtered.length}</span> {t("jobsFound")}
                </>
              )}
            </h1>
            {anyFilter && (
              <Button variant="link" size="sm" className="h-auto p-0" onClick={clear}>
                {t("clearFilters")}
              </Button>
            )}
          </div>
          {loading ? (
            <div className={cn("grid gap-3", view === "list" && "md:grid-cols-2 xl:grid-cols-3")}>
              {[0, 1, 2, 3].map((i) => (
                <JobCardSkeleton key={i} index={i} />
              ))}
            </div>
          ) : liveJobs.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed px-6 py-14 text-center">
              <SearchX className="size-8 text-muted-foreground" />
              <p className="mt-3 font-medium">{t("noJobs")}</p>
              <p className="mt-1 max-w-[34ch] text-sm text-muted-foreground">{t("noJobsHint")}</p>
              <Button asChild variant="outline" className="mt-4">
                <Link to="/employer/post">{t("postJob")}</Link>
              </Button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed px-6 py-14 text-center">
              <SearchX className="size-8 text-muted-foreground" />
              <p className="mt-3 font-medium">{t("noResults")}</p>
              <p className="mt-1 max-w-[30ch] text-sm text-muted-foreground">{t("noResultsHint")}</p>
              <Button variant="outline" className="mt-4" onClick={clear}>
                {t("clearFilters")}
              </Button>
            </div>
          ) : (
            <div className={cn("grid gap-3", view === "list" && "md:grid-cols-2 xl:grid-cols-3")}>
              {shown.map((j) => (
                <JobCard
                  key={j.id}
                  job={j}
                  open={j.code === openJob}
                  onOpen={(code, e) => {
                    if (!opensInPanel(e)) return
                    e.preventDefault()
                    setOpenJob(code)
                  }}
                  active={j.id === activeId}
                  saved={saved.has(j.id)}
                  onHover={setActiveId}
                  onToggleSave={toggleSaved}
                />
              ))}
            </div>
          )}
          {pages > 1 && <Pager page={current} pages={pages} total={filtered.length} onPage={goTo} />}
          {lang !== "th" && (
            <p className="mt-4 text-center text-xs text-muted-foreground">{t("autoTranslated")}</p>
          )}
          {view === "list" && home === "/" && lang === "en" && !loading && <EnglishIntro />}
          {/* List view scrolls like a normal page, so it ends with the site footer (map view opens it from a bar pinned under the list: MapFooter). */}
          {view === "list" && (
            <div className="mt-auto pt-10">
              <SiteFooter className="-mx-4 lg:-mx-6" />
            </div>
          )}
          {view === "map" && <MapFooter />}
        </section>

        <JobMap
          jobs={filtered}
          activeId={activeId}
          onHover={setActiveId}
          district={district}
          onOpen={setOpenJob}
          className={cn("min-h-0 border-l", view === "list" && "hidden")}
        />

        {/* Mobile list/map toggle, floating like Airbnb / Agoda */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center md:hidden">
          <Button
            className="pointer-events-auto h-11 rounded-full px-5 shadow-lg"
            onClick={() => setView(view === "list" ? "map" : "list")}
          >
            {view === "list" ? <MapIcon className="size-4" /> : <List className="size-4" />}
            {view === "list" ? t("map") : t("list")}
          </Button>
        </div>
      </div>
      {openJob && <JobPanel code={openJob} codes={shown.map((j) => j.code)} onOpen={setOpenJob} onClose={() => setOpenJob(null)} />}
    </div>
  )
}

// English home page only: the job cards alone leave it with too little text for search engines.
// Same facts as /about (zones/about.tsx): change both together.
function EnglishIntro() {
  const link = "font-medium text-brand-strong underline-offset-4 hover:underline"
  return (
    <section aria-labelledby="intro-title" className="mt-10 border-t pt-8 text-sm leading-relaxed text-muted-foreground">
      <h2 id="intro-title" className="text-lg font-semibold text-foreground">Find local jobs in Chiang Rai and Chiang Mai</h2>
      <p className="mt-2 max-w-[65ch]">
        HaNganWiang lists jobs at shops, guesthouses, farms and companies in Northern Thailand. You can read the site in Thai, Lao, Burmese and
        English. Every post shows its sub-district and a pin on the map, so you can pick work near home.
      </p>
      <div className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-2">
        <div>
          <h3 className="font-medium text-foreground">Districts we cover</h3>
          <p className="mt-1 max-w-[65ch]">
            Chiang Rai: Chiang Saen, Mae Sai, Mae Chan, Mueang Chiang Rai, Wiang Chai, Wiang Chiang Rung and Chiang Khong. Chiang Mai: Mae Ai,
            Fang, Chai Prakan and Mueang Chiang Mai.
          </p>
        </div>
        <div>
          <h3 className="font-medium text-foreground">How to apply</h3>
          <p className="mt-1 max-w-[65ch]">
            Browse without an account. To apply, sign up and write one résumé. Our team checks it, then you can send it to any job. The employer
            replies by phone, LINE or Messenger. <Link to="/help" className={link}>Read the help guide</Link>
          </p>
        </div>
        <div>
          <h3 className="font-medium text-foreground">Migrant workers</h3>
          <p className="mt-1 max-w-[65ch]">
            Every post says which documents the employer accepts: Thai ID, MOU or pink card. Turn on the “Migrant workers welcome” filter to see
            only jobs that take an MOU or pink card.
          </p>
        </div>
        <div>
          <h3 className="font-medium text-foreground">Free for job seekers</h3>
          <p className="mt-1 max-w-[65ch]">
            We never charge job seekers, and we check every post before it goes live. If anyone asks you for money in exchange for a job,{" "}
            <Link to="/contact" className={link}>tell us</Link>.
          </p>
        </div>
      </div>
    </section>
  )
}

function Chip({
  on,
  onClick,
  icon: Icon,
  children,
}: {
  on: boolean
  onClick: () => void
  icon: typeof Zap
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn(
        "inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-sm whitespace-nowrap transition-colors",
        on ? "border-primary bg-brand-soft text-brand-strong" : "hover:bg-muted",
      )}
    >
      <Icon className="size-4" />
      {children}
    </button>
  )
}

// 10 per page: prev / numbers (gaps as "…" past 7 pages) / next.
function Pager({ page, pages, total, onPage }: { page: number; pages: number; total: number; onPage: (n: number) => void }) {
  const nums =
    pages <= 7
      ? Array.from({ length: pages }, (_, i) => i + 1)
      : [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b)
  const { t } = usePrefs()
  const from = (page - 1) * PER_PAGE + 1
  return (
    <nav aria-label="pages" className="mt-5 grid justify-items-center gap-2">
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" className="size-9" disabled={page === 1} onClick={() => onPage(page - 1)} aria-label={t("prev")}>
          <ChevronLeft className="size-4" />
        </Button>
        {nums.map((n, i) => (
          <span key={n} className="flex items-center gap-1">
            {i > 0 && n - nums[i - 1] > 1 && <span className="px-1 text-muted-foreground">…</span>}
            <Button
              variant={n === page ? "default" : "ghost"}
              size="icon"
              className="size-9 tabular"
              aria-current={n === page ? "page" : undefined}
              onClick={() => onPage(n)}
            >
              {n}
            </Button>
          </span>
        ))}
        <Button variant="outline" size="icon" className="size-9" disabled={page === pages} onClick={() => onPage(page + 1)} aria-label={t("next")}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
      <p className="text-xs text-muted-foreground tabular">
        {from}–{Math.min(page * PER_PAGE, total)} / {total}
      </p>
    </nav>
  )
}
