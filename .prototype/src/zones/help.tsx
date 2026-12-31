import { useMemo, useState } from "react"
import {
  BadgeCheck,
  ChevronDown,
  ChevronRight,
  FileText,
  LifeBuoy,
  Megaphone,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { Link } from "react-router"

import { HelpDemo } from "@/components/help-demo"
import { useCandidateDemo, useEmployerDemo } from "@/components/help-scenes"
import { candidateHelp, employerHelp, type HelpGroup, type HelpTopic } from "@/lib/help"
import { dict, type Key } from "@/lib/i18n"
import { L } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"
import { Page } from "@/zones/candidate/pages"

const topicIcon: Record<HelpTopic, LucideIcon> = {
  account: UserRound,
  resume: FileText,
  search: Search,
  safety: ShieldCheck,
  posting: Megaphone,
  applicants: Users,
  rules: BadgeCheck,
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// Marks every search word inside a question so the visitor sees why it matched.
function Highlight({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text
  const parts = text.split(new RegExp(`(${words.map(escape).join("|")})`, "gi"))
  return parts.map((p, i) =>
    i % 2 ? (
      <mark key={i} className="rounded-sm bg-primary/15 px-0.5 text-foreground">
        {p}
      </mark>
    ) : (
      p
    ),
  )
}

// Help centre per zone (layout after the EZHire help centre): search, topic cards, animated walk-through
// (components/help-scenes.tsx), then questions by topic. The search box never takes focus by itself, so phones
// don't open the keyboard until the visitor taps it. Contact form has its own page.
export function HelpPage({ from = "candidate", guest = false }: { from?: "candidate" | "recruiter"; guest?: boolean }) {
  const { t: tc, lang } = usePrefs()
  // The employer area is Thai / English only, so its chrome follows its questions.
  const zoneLang = from === "candidate" ? lang : lang === "en" ? "en" : "th"
  const t = (k: Key) => (from === "candidate" ? tc(k) : (dict[zoneLang][k] ?? dict.th[k]))
  const groups: HelpGroup[] = from === "candidate" ? candidateHelp[lang] : employerHelp[zoneLang as "th" | "en"]
  const candidateDemo = useCandidateDemo()
  const employerDemo = useEmployerDemo()
  const demo = from === "candidate" ? candidateDemo : employerDemo
  const base = from === "candidate" || guest ? "" : "/employer"

  const [query, setQuery] = useState("")
  const [toggled, setToggled] = useState<Record<string, boolean>>({})
  const words = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query])
  const shown = useMemo(
    () =>
      words.length
        ? groups
            .map((g) => ({ ...g, items: g.items.filter((f) => words.every((w) => `${f.q} ${f.a}`.toLowerCase().includes(w))) }))
            .filter((g) => g.items.length)
        : groups,
    [groups, words],
  )
  const found = shown.reduce((n, g) => n + g.items.length, 0)
  // A short result list opens by itself; the visitor can still close each one.
  const openByDefault = words.length > 0 && found <= 3
  const search = (v: string) => {
    setQuery(v)
    setToggled({})
  }
  const goTo = (id: HelpTopic) => document.getElementById(`topic-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })

  return (
    <Page className="max-w-4xl">
      <header className="relative overflow-hidden rounded-3xl border bg-gradient-to-b from-primary/[0.07] to-transparent px-5 pt-10 pb-8 text-center sm:px-10 sm:pt-14 sm:pb-10">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <LifeBuoy className="size-6" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">{t("helpTitle")}</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">{t("helpSubtitle")}</p>
        <div role="search" className="relative mx-auto mt-6 max-w-xl">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={query}
            onChange={(e) => search(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && search("")}
            placeholder={t("helpSearch")}
            aria-label={t("helpSearch")}
            autoComplete="off"
            enterKeyHint="search"
            className="h-12 w-full rounded-full border bg-background pr-12 pl-11 text-base shadow-sm outline-none transition-shadow placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => search("")}
              aria-label={t("helpClear")}
              className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </header>

      {!words.length && (
        <>
          <nav aria-label={t("helpTopics")} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {groups.map((g) => {
              const Icon = topicIcon[g.id]
              return (
                <a
                  key={g.id}
                  href={`#topic-${g.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    goTo(g.id)
                  }}
                  className="group flex flex-col gap-3 rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block text-sm leading-snug font-medium">{g.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{t("helpCount").replace("{n}", String(g.items.length))}</span>
                  </span>
                </a>
              )
            })}
          </nav>

          <section className="mt-10">
            <h2 className="text-lg font-semibold tracking-tight">{from === "candidate" ? t("guideTitle") : L("วิธีใช้งานสำหรับนายจ้าง", "How it works for employers")}</h2>
            <div className="mt-4">
              <HelpDemo url={`hanganwiang.com${from === "candidate" ? "" : "/employer"}`} {...demo} />
            </div>
          </section>

          <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 p-4 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" />
            <p>
              {t("scamWarn")} {t("scamWarnReport")}
            </p>
          </div>
        </>
      )}

      <section className={words.length ? "mt-6" : "mt-10"}>
        <h2 className="text-lg font-semibold tracking-tight" aria-live="polite">
          {words.length ? t("helpFound").replace("{n}", String(found)) : t("faq")}
        </h2>
        {words.length > 0 && !found && <p className="mt-3 text-sm text-muted-foreground">{t("helpNone")}</p>}
        {shown.map((g) => {
          const Icon = topicIcon[g.id]
          return (
            <section key={g.id} id={`topic-${g.id}`} className="mt-6 scroll-mt-20">
              <h3 className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <Icon className="size-4 text-primary" />
                {g.title}
              </h3>
              <div className="mt-2 divide-y overflow-hidden rounded-2xl border bg-card">
                {g.items.map((f, i) => {
                  const key = `${g.id}:${f.q}`
                  const open = toggled[key] ?? openByDefault
                  const panel = `help-${g.id}-${i}`
                  return (
                    <div key={f.q}>
                      <button
                        type="button"
                        aria-expanded={open}
                        aria-controls={panel}
                        onClick={() => setToggled((s) => ({ ...s, [key]: !open }))}
                        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left font-medium transition-colors hover:bg-muted/50"
                      >
                        <span>
                          <Highlight text={f.q} words={words} />
                        </span>
                        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform duration-200", open && "rotate-180 text-primary")} />
                      </button>
                      <div
                        id={panel}
                        inert={!open}
                        className={cn("grid transition-[grid-template-rows] duration-200 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
                      >
                        <p className="overflow-hidden px-4 text-sm leading-relaxed text-muted-foreground">
                          <span className="block pb-4">{f.a}</span>
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          )
        })}
      </section>

      <Link
        to={`${base}/contact`}
        className="group mt-10 flex flex-col gap-4 rounded-2xl border bg-muted/40 p-5 transition-colors hover:border-primary/40 sm:flex-row sm:items-center sm:p-6"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <LifeBuoy className="size-5" />
        </span>
        <span className="grow">
          <span className="block font-semibold">{t("helpStill")}</span>
          <span className="block text-sm text-muted-foreground">{t("contactAdminHint")}</span>
        </span>
        <span className="inline-flex items-center gap-1 self-start rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground sm:self-auto">
          {t("contactAdmin")}
          <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </Link>
    </Page>
  )
}
