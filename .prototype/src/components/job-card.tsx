import { Bookmark, Clock, MapPin, Zap } from "lucide-react"
import { Link } from "react-router"

import { Badge } from "@/components/ui/badge"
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
}

export function JobCard({ job, active, saved, onHover, onToggleSave }: Props) {
  const { lang, t } = usePrefs()
  return (
    <article
      onMouseEnter={() => onHover?.(job.id)}
      onMouseLeave={() => onHover?.(null)}
      className={cn(
        "group relative rounded-xl border bg-card p-4 transition-[border-color,box-shadow] duration-200",
        active ? "border-primary shadow-[0_0_0_3px_var(--brand-soft)]" : "hover:border-foreground/20",
      )}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <Link
            to={`/c/jobs/${job.id}`}
            className="block truncate text-[15px] font-semibold after:absolute after:inset-0 focus-visible:outline-none"
          >
            {job.title[lang]}
          </Link>
          <p className="truncate text-sm text-muted-foreground">{job.employer}</p>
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
      </div>
    </article>
  )
}
