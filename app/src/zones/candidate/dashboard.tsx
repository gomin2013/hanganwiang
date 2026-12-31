// Job seeker's signed-in area at /account, same layout as the employer's /employer (DashboardShell).
import { BellRing } from "lucide-react"
import { Link } from "react-router"

import { DashboardShell } from "@/components/dashboard-shell"
import { candidateNav } from "@/lib/nav"
import { Button } from "@/components/ui/button"
import { accountName, useAuth } from "@/lib/auth"
import { useListings } from "@/lib/listings"
import { useNotifications } from "@/lib/notifications"
import { usePrefs } from "@/lib/prefs"
import { useStore } from "@/lib/store"
import { wageLabel, type Job } from "@/mock/jobs"


export function CandidateDashboard() {
  const { t } = usePrefs()
  const { unread } = useNotifications()
  return (
    <DashboardShell
      home="/"
      groups={candidateNav}
      badges={{ "/account/notifications": unread }}
      footer={
        <div className="rounded-xl border bg-card p-3">
          <p className="text-xs font-medium">{t("alertsSoon")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("alertsHint")}</p>
          <Button asChild size="sm" variant="outline" className="mt-3 w-full">
            <Link to="/account/search">{t("keepSearching")}</Link>
          </Button>
        </div>
      }
    />
  )
}

export function OverviewPage() {
  const { session } = useAuth()
  const { t } = usePrefs()
  const { saved } = useStore()
  const { jobs, loading } = useListings({ live: true })
  const savedJobs = jobs.filter((j) => saved.has(j.id))

  return (
    <div className="mx-auto grid max-w-5xl gap-8 p-4 lg:p-6">
      <div>
        <h2 className="text-xl font-semibold">{t("hello")}</h2>
        <p className="mt-1 truncate text-sm text-muted-foreground">{accountName(session)}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label={t("savedJobs")} value={loading ? "–" : savedJobs.length} to="/account/saved" />
        <Stat label={t("openNow")} value={loading ? "–" : jobs.length} to="/account/search" />
        <div className="flex items-start gap-3 rounded-xl border border-dashed p-4">
          <BellRing className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">{t("alertsSoonInline")}</span>
        </div>
      </div>

      <JobList title={t("recentSaved")} more="/account/saved" jobs={savedJobs.slice(0, 3)} empty={loading ? t("loadingJobs") : `${t("noSaved")} · ${t("noSavedHint")}`} />
      <JobList title={t("newJobs")} more="/account/search" jobs={jobs.slice(0, 5)} empty={loading ? t("loadingJobs") : t("noJobs")} />
    </div>
  )
}

function Stat({ label, value, to }: { label: string; value: number | string; to: string }) {
  return (
    <Link to={to} className="grid gap-1 rounded-xl border p-4 transition-colors hover:border-primary">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-3xl font-semibold tabular">{value}</span>
    </Link>
  )
}

function JobList({ title, more, jobs, empty }: { title: string; more: string; jobs: Job[]; empty: string }) {
  const { lang, t } = usePrefs()
  return (
    <section className="grid gap-3">
      <div className="flex items-baseline justify-between">
        <h3 className="font-medium">{title}</h3>
        <Link to={more} className="text-sm text-primary underline-offset-4 hover:underline">
          {t("seeAll")}
        </Link>
      </div>
      {jobs.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-center text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="divide-y rounded-xl border">
          {jobs.map((j) => (
            <li key={j.id}>
              <Link to={`/jobs/${j.code}`} className="flex items-center justify-between gap-3 p-4 hover:bg-muted/50">
                <span className="min-w-0">
                  <span className="block truncate font-medium">{j.title[lang]}</span>
                  <span className="block truncate text-sm text-muted-foreground">{j.employer}</span>
                </span>
                <span className="shrink-0 text-sm font-semibold tabular">{wageLabel(j)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
