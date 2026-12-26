// /account/applications: jobs this seeker applied to, with what the employer did (applications.status).
import { Send } from "lucide-react"
import { useEffect, useState } from "react"
import { Link } from "react-router"

import { done, failed } from "@/lib/toast"
import { Button } from "@/components/ui/button"
import type { Key } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { Empty } from "@/zones/candidate/pages"

type App = { id: number; created_at: string; status: "new" | "seen" | "shortlist" | "rejected"; listing_id: number }
const stKey: Record<App["status"], Key> = { new: "stNew", seen: "stViewed", shortlist: "stShortlist", rejected: "stRejected" }

export function ApplicationsPage() {
  const { t, lang } = usePrefs()
  const [apps, setApps] = useState<App[] | null>(null)
  const [titles, setTitles] = useState<Record<number, { code: string; text: string }>>({})
  const [reload, setReload] = useState(0)

  useEffect(() => {
    supabase!
      .from("applications")
      .select("id,created_at,status,listing_id")
      .order("created_at", { ascending: false })
      .then(async ({ data }) => {
        const rows = (data ?? []) as App[]
        setApps(rows)
        // Live listings only are readable; a closed one shows as closed.
        const { data: ls } = await supabase!.from("listings").select("id,code,job_title,employer").in("id", rows.map((r) => r.listing_id))
        setTitles(Object.fromEntries((ls ?? []).map((l) => [l.id, { code: l.code, text: `${l.job_title} · ${l.employer}` }])))
      })
  }, [reload])

  const withdraw = async (id: number) => {
    if (!confirm(t("withdraw") + "?")) return
    const { error } = await supabase!.from("applications").delete().eq("id", id)
    if (error) failed(error.message)
    else done("toastWithdrawn")
    setReload((n) => n + 1)
  }

  if (!apps) return null
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-6">
      <h1 className="text-xl font-semibold">{t("myApplications")}</h1>
      {apps.length === 0 ? (
        <div className="mt-6">
          <Empty icon={Send} title={t("emptyApplications")} hint={t("emptyApplicationsHint")} action={<Button asChild><Link to="/account/search">{t("findJob")}</Link></Button>} />
        </div>
      ) : (
        <ul className="mt-6 divide-y rounded-xl border">
          {apps.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center gap-3 p-4">
              <div className="min-w-0 flex-1">
                {titles[a.listing_id] ? (
                  <Link to={`/jobs/${titles[a.listing_id].code}`} className="font-medium hover:underline">{titles[a.listing_id].text}</Link>
                ) : (
                  <p className="font-medium text-muted-foreground">{t("jobClosedNow")}</p>
                )}
                <p className="text-xs text-muted-foreground">{new Date(a.created_at).toLocaleDateString(lang)}</p>
              </div>
              <span
                className={cn(
                  "rounded-md px-2 py-1 text-xs font-medium",
                  a.status === "shortlist" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                    : a.status === "rejected" ? "bg-muted text-muted-foreground" : "bg-brand-soft text-brand-strong",
                )}
              >
                {t(stKey[a.status])}
              </span>
              {a.status !== "rejected" && (
                <Button size="sm" variant="ghost" className="text-muted-foreground" onClick={() => withdraw(a.id)}>
                  {t("withdraw")}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
