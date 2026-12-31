import { Bookmark, Clock, MapPin, Zap } from "lucide-react"
import { Link } from "react-router"

import { JobArt, artFor } from "@/components/job-art"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"
import { wageLabel, type Job } from "@/mock/jobs"

export const unitKey = { day: "perDay", month: "perMonth", hour: "perHour" } as const

export function JobTypeBadge({ type }: { type: Job["type"] }) {
  const { t } = usePrefs()
  const tone = {
    daily: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
    parttime: "bg-violet-100 text-violet-900 dark:bg-violet-400/15 dark:text-violet-200",
    fulltime: "bg-brand-soft text-brand-strong",
  }[type]
  return <Badge className={cn("border-0 font-medium", tone)}>{t(type)}</Badge>
}

export function Posted({ days }: { days: number }) {
  const { t } = usePrefs()
  return <>{days === 0 ? t("today") : `${days} ${t("daysAgo")}`}</>
}

type Props = {
  job: Job
  active?: boolean
  saved?: boolean
  onHover?: (id: string | null) => void
  onToggleSave?: (id: string) => void
  // Quick view: a plain click on desktop opens the side panel instead of the job page.
  onOpen?: (code: string, e: React.MouseEvent) => void
  open?: boolean
}

// Example job from the team (listings.sample): always labelled, never callable.
export function SampleBadge({ className }: { className?: string }) {
  const { t } = usePrefs()
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center rounded-md border border-dashed border-amber-400 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-300",
        className,
      )}
    >
      {t("sampleJob")}
    </span>
  )
}

// Shape of a JobCard while the list loads. index staggers the pulse down the list.
export function JobCardSkeleton({ index = 0 }: { index?: number }) {
  const bar = (className: string) => <Skeleton className={cn("motion-reduce:animate-none", className)} style={{ animationDelay: `${index * 150}ms` }} />
  return (
    <div data-job-skeleton aria-hidden className="rounded-xl border bg-card p-4">
      {bar("h-5 w-2/5")}
      {bar("mt-1.5 h-4 w-3/5")}
      {bar("mt-2 h-5 w-20")}
      {bar("mt-3 h-6 w-28")}
      <div className="mt-3 flex gap-3">
        {bar("h-5 w-14")}
        {bar("h-5 w-36")}
      </div>
    </div>
  )
}

export function JobCard({ job, active, saved, onHover, onToggleSave, onOpen, open }: Props) {
  const { lang, t } = usePrefs()
  return (
    <article
      data-job-card
      aria-current={open || undefined}
      onMouseEnter={() => onHover?.(job.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "group relative isolate overflow-hidden rounded-xl border bg-card p-4 transition-[border-color,box-shadow] duration-200",
        active || open ? "border-primary shadow-[0_0_0_3px_var(--brand-soft)]" : "hover:border-foreground/20",
      )}
    >
      {/* Picture as the card background: right side, fading in from the left, muted (half saturation, lower opacity) so it stays behind the text. */}
      <JobArt
        art={artFor(job)}
        bare
        className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-3/5 opacity-45 saturate-50 [mask-image:linear-gradient(to_right,transparent,black_75%)] dark:opacity-25"
      />
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          {/* White rounded backing so text stays readable over the background picture. */}
          <div className="-mx-1.5 w-fit max-w-full rounded-md bg-card/85 px-1.5 py-0.5">
          <Link
            to={`/jobs/${job.code}`}
            onClick={(e) => onOpen?.(job.code, e)}
            className="block truncate text-[15px] font-semibold after:absolute after:inset-0 focus-visible:outline-none"
          >
            {job.title[lang]}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{job.employer}</p>
          </div>
          {job.sample && <SampleBadge className="mt-1.5" />}
        </div>
        <button
          type="button"
          aria-label={saved ? t("saved") : t("save")}
          aria-pressed={saved}
          onClick={() => onToggleSave?.(job.id)}
          className="relative z-10 -m-1.5 grid size-9 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Bookmark className={cn("size-[18px]", saved && "fill-primary text-primary")} />
        </button>
      </div>

      <p className="mt-3 text-lg font-semibold tabular">
        {wageLabel(job)}
        <span className="text-sm font-normal text-muted-foreground">{t(unitKey[job.unit])}</span>
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted-foreground">
        <JobTypeBadge type={job.type} />
        <span className="inline-flex items-center gap-x-3 gap-y-1.5 rounded-md bg-card/85 px-1.5 py-0.5">
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" />
          ต.{job.subdistrict}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="size-3.5" />
          <Posted days={job.postedDays} />
        </span>
        {job.startNow && (
          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
            <Zap className="size-3.5" />
            {t("startNow")}
          </span>
        )}
        </span>
      </div>
    </article>
  )
}
