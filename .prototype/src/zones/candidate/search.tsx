import { List, Map as MapIcon, Search, SearchX, ShieldCheck, Zap } from "lucide-react"
import { useMemo, useState } from "react"

import { JobCard } from "@/components/job-card"
import { inBounds, JobMap, type Bounds } from "@/components/job-map"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { usePrefs } from "@/lib/prefs"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { districts, liveJobs, type JobType } from "@/mock/jobs"

type TypeFilter = "all" | JobType

export function SearchPage() {
  const { t, lang } = usePrefs()
  const { saved, toggleSaved } = useStore()
  const [q, setQ] = useState("")
  const [type, setType] = useState<TypeFilter>("all")
  const [foreignOk, setForeignOk] = useState(false)
  const [startNow, setStartNow] = useState(false)
  const [bounds, setBounds] = useState<Bounds | null>(null)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [mobileView, setMobileView] = useState<"list" | "map">("list")

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return liveJobs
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
  }, [q, type, foreignOk, startNow])

  const visible = filtered.filter((j) => inBounds(j, bounds))
  const anyFilter = q || type !== "all" || foreignOk || startNow || bounds

  const clear = () => {
    setQ("")
    setType("all")
    setForeignOk(false)
    setStartNow(false)
    setBounds(null)
  }

  return (
    <div className="flex h-[calc(100dvh-3.5rem-4rem)] flex-col md:h-[calc(100dvh-3.5rem)]">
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
          <Select defaultValue="chiang-saen">
            <SelectTrigger className="h-10! w-40 shrink-0" aria-label={t("district")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {districts.map((d) => (
                <SelectItem key={d.id} value={d.id} disabled={!d.open}>
                  อ.{d.th}
                  {!d.open && <span className="text-xs text-muted-foreground"> เร็วๆ นี้</span>}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          <Chip on={foreignOk} onClick={() => setForeignOk((x) => !x)} icon={ShieldCheck}>
            {t("foreignOk")}
          </Chip>
          <Chip on={startNow} onClick={() => setStartNow((x) => !x)} icon={Zap}>
            {t("startNow")}
          </Chip>
          </div>
        </div>
      </div>

      {/* List + map */}
      <div className="relative mx-auto grid min-h-0 w-full max-w-[1600px] flex-1 md:grid-cols-[minmax(360px,440px)_1fr]">
        <section
          aria-label={t("list")}
          className={cn("min-h-0 overflow-y-auto px-4 py-4 lg:px-6", mobileView === "map" && "hidden md:block")}
        >
          <div className="mb-3 flex items-baseline justify-between gap-3">
            <h1 className="text-sm text-muted-foreground">
              <span className="text-base font-semibold text-foreground tabular">{visible.length}</span> {t("jobsFound")}
            </h1>
            {anyFilter && (
              <Button variant="link" size="sm" className="h-auto p-0" onClick={clear}>
                {t("clearFilters")}
              </Button>
            )}
          </div>
          {visible.length === 0 ? (
            <div className="grid place-items-center rounded-xl border border-dashed px-6 py-14 text-center">
              <SearchX className="size-8 text-muted-foreground" />
              <p className="mt-3 font-medium">{t("noResults")}</p>
              <p className="mt-1 max-w-[30ch] text-sm text-muted-foreground">{t("noResultsHint")}</p>
              <Button variant="outline" className="mt-4" onClick={clear}>
                {t("clearFilters")}
              </Button>
            </div>
          ) : (
            <div className="grid gap-3">
              {visible.map((j) => (
                <JobCard
                  key={j.id}
                  job={j}
                  active={j.id === activeId}
                  saved={saved.has(j.id)}
                  onHover={setActiveId}
                  onToggleSave={toggleSaved}
                />
              ))}
            </div>
          )}
          {lang !== "th" && (
            <p className="mt-4 text-center text-xs text-muted-foreground">{t("autoTranslated")}</p>
          )}
        </section>

        <JobMap
          jobs={filtered}
          activeId={activeId}
          onHover={setActiveId}
          onSearchArea={setBounds}
          className={cn("min-h-0 border-l", mobileView === "list" && "hidden md:block")}
        />

        {/* Mobile list/map toggle, floating like Airbnb / Agoda */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center md:hidden">
          <Button
            className="pointer-events-auto h-11 rounded-full px-5 shadow-lg"
            onClick={() => setMobileView((v) => (v === "list" ? "map" : "list"))}
          >
            {mobileView === "list" ? <MapIcon className="size-4" /> : <List className="size-4" />}
            {mobileView === "list" ? t("map") : t("list")}
          </Button>
        </div>
      </div>
    </div>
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
