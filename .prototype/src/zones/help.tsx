import { ChevronRight, LifeBuoy, ShieldAlert } from "lucide-react"
import { Link } from "react-router"

import { HelpDemo } from "@/components/help-demo"
import { useCandidateDemo, useEmployerDemo } from "@/components/help-scenes"
import { candidateHelp, employerHelp } from "@/lib/help"
import { L } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { Page } from "@/zones/candidate/pages"

// How-to per zone: animated mock steps (components/help-scenes.tsx) + FAQ. Contact form has its own page.
export function HelpPage({ from = "candidate", guest = false }: { from?: "candidate" | "recruiter"; guest?: boolean }) {
  const { t, lang } = usePrefs()
  const groups = from === "candidate" ? candidateHelp[lang] : employerHelp[lang === "en" ? "en" : "th"]
  const candidateDemo = useCandidateDemo()
  const employerDemo = useEmployerDemo()
  const demo = from === "candidate" ? candidateDemo : employerDemo
  const base = from === "candidate" || guest ? "" : "/employer"
  return (
    <Page className="max-w-4xl">
      <h1 className="text-xl font-semibold">{from === "candidate" ? t("guideTitle") : L("วิธีใช้งานสำหรับนายจ้าง", "How it works for employers")}</h1>
      <div className="mt-6">
        <HelpDemo url={`hanganwiang${from === "candidate" ? "" : "/employer"}`} {...demo} />
      </div>

      <div className="mt-6 flex gap-3 rounded-xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
        <ShieldAlert className="mt-0.5 size-4 shrink-0" />
        <p>
          {t("scamWarn")} {t("scamWarnReport")}
        </p>
      </div>

      <h2 className="mt-8 font-semibold">{t("faq")}</h2>
      {groups.map((g) => (
        <section key={g.title} className="mt-5">
          <h3 className="text-sm font-medium text-muted-foreground">{g.title}</h3>
          <div className="mt-2 divide-y rounded-xl border">
            {g.items.map((f) => (
              <details key={f.q} className="group p-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium marker:hidden">
                  {f.q}
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}

      <Link to={`${base}/contact`} className="mt-6 flex items-center gap-3 rounded-xl border p-4 transition-colors hover:border-primary">
        <LifeBuoy className="size-5 shrink-0 text-primary" />
        <span className="grow">
          <span className="font-medium">{t("contactAdmin")}</span>
          <span className="block text-sm text-muted-foreground">{t("contactAdminHint")}</span>
        </span>
        <ChevronRight className="size-4 text-muted-foreground" />
      </Link>
    </Page>
  )
}
