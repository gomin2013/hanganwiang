import { ArrowRight, Check, CircleCheck, Phone, ShieldAlert } from "lucide-react"
import { useEffect, useState } from "react"

import { langs, samples, subdistricts, translate, type Key, type Lang } from "./i18n"
import { submitListing } from "./submit"

const saved = localStorage.getItem("hw.lang") as Lang | null

export default function App() {
  const [lang, setLang] = useState<Lang>(saved && langs.some((l) => l.id === saved) ? saved : "th")
  const t = translate(lang)

  useEffect(() => {
    document.documentElement.lang = lang
    localStorage.setItem("hw.lang", lang)
  }, [lang])

  return (
    <>
      <Header lang={lang} setLang={setLang} t={t} />
      <main>
        <Hero t={t} />
        <How t={t} />
        <Seekers t={t} />
        <PostForm t={t} lang={lang} />
      </main>
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-6xl gap-2 px-4 py-8 text-sm text-muted sm:px-6">
          <p>
            © 2026 หางานเวียง · {t("place")}
          </p>
          <p>
            {t("privacy")}{" "}
            {/* Full PDPA notice lives in the app (Thai). */}
            <a href="../privacy" className="underline underline-offset-4 hover:text-ink">
              นโยบายความเป็นส่วนตัว
            </a>
          </p>
          {lang !== "th" && <p>{t("aiNote")}</p>}
        </div>
      </footer>
    </>
  )
}

type T = (k: Key) => string

function Mark() {
  return (
    <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" aria-hidden className="size-9 shrink-0 rounded-[22.5%]" />
  )
}

function Header({ lang, setLang, t }: { lang: Lang; setLang: (l: Lang) => void; t: T }) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:px-6">
        <a href="../" className="flex min-w-0 items-center gap-2.5">
          <Mark />
          <span className="grid min-w-0 leading-tight">
            <span className="font-semibold">หางานเวียง</span>
            <span className="truncate text-xs text-muted">{t("place")}</span>
          </span>
        </a>
        <div className="ml-auto flex items-center gap-2">
          <div role="group" aria-label="Language" className="flex rounded-lg border border-line bg-white p-0.5 text-sm">
            {langs.map((l) => (
              <button
                key={l.id}
                type="button"
                lang={l.id}
                aria-pressed={lang === l.id}
                onClick={() => setLang(l.id)}
                className="h-8 rounded-md px-2.5 text-muted transition-colors hover:text-ink aria-pressed:bg-brand-soft aria-pressed:font-medium aria-pressed:text-brand-strong"
              >
                {l.label}
              </button>
            ))}
          </div>
          <a
            href="#post"
            className="hidden h-9 items-center rounded-lg bg-brand px-4 text-sm font-medium text-white transition-colors hover:bg-brand-strong active:translate-y-px md:inline-flex"
          >
            {t("ctaPost")}
          </a>
        </div>
      </div>
    </header>
  )
}

function Hero({ t }: { t: T }) {
  return (
    <section id="top" className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 md:grid-cols-[1.15fr_1fr] md:py-24">
      <div>
        <p className="text-sm font-medium text-brand-strong">{t("eyebrow")}</p>
        <h1 className="mt-3 text-4xl leading-[1.2] font-semibold tracking-tight text-balance md:text-5xl">{t("heroTitle")}</h1>
        <p className="mt-5 max-w-[52ch] text-lg leading-relaxed text-muted text-pretty">{t("heroBody")}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#post"
            className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand px-6 font-medium text-white transition-colors hover:bg-brand-strong active:translate-y-px"
          >
            {t("ctaPostLong")}
            <ArrowRight className="size-4" />
          </a>
          <a
            href="#seekers"
            className="inline-flex h-12 items-center rounded-lg border border-line bg-white px-6 font-medium transition-colors hover:border-ink/30"
          >
            {t("ctaSeek")}
          </a>
        </div>
      </div>

      {/* One sample post shown in all four languages: the product in a glance. */}
      <figure aria-label={t("sample")} className="relative mx-auto w-full max-w-sm">
        {(["th", "lo", "my", "en"] as const).map((l, i) => (
          <div
            key={l}
            lang={l}
            className="rounded-xl border border-line bg-white p-4 shadow-[0_8px_24px_-12px_rgb(15_23_42/0.18)]"
            style={{ marginLeft: `${i * 1.25}rem`, marginTop: i ? "-0.75rem" : 0, position: "relative", zIndex: 4 - i }}
          >
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{samples[l].title}</span>
              <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-xs font-medium text-brand-strong">
                {langs.find((x) => x.id === l)!.label}
              </span>
            </div>
            <p className="mt-1 text-sm text-muted">{samples[l].shop}</p>
            <p className="mt-2 font-semibold tabular-nums">{samples[l].wage}</p>
          </div>
        ))}
        <figcaption className="mt-4 text-center text-sm text-muted">
          {t("sample")} · {t("sampleNote")}
        </figcaption>
      </figure>
    </section>
  )
}

function How({ t }: { t: T }) {
  const steps: Key[] = ["how1", "how2", "how3"]
  const promises: Key[] = ["promise1", "promise2", "promise3", "promise4"]
  return (
    <section className="border-t border-line bg-white">
      <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{t("howTitle")}</h2>
          <ol className="mt-6 grid gap-5">
            {steps.map((k, i) => (
              <li key={k} className="grid grid-cols-[2rem_1fr] gap-3">
                <span className="grid size-8 place-items-center rounded-full border border-brand/30 text-sm font-semibold text-brand-strong tabular-nums">
                  {i + 1}
                </span>
                <span className="pt-1 leading-relaxed">{t(k)}</span>
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{t("promiseTitle")}</h2>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {promises.map((k) => (
              <li key={k} className="flex items-start gap-3 py-3.5">
                <Check className="mt-1 size-4 shrink-0 text-brand" />
                <span className="leading-relaxed">{t(k)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}

function Seekers({ t }: { t: T }) {
  return (
    <section id="seekers" className="border-t border-line">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">{t("seekTitle")}</h2>
        <p className="mt-3 max-w-[60ch] leading-relaxed text-muted">{t("seekBody")}</p>
        <p className="mt-6 flex max-w-[60ch] items-start gap-3 rounded-lg border border-line bg-white p-4 leading-relaxed">
          <ShieldAlert className="mt-0.5 size-5 shrink-0 text-brand-strong" />
          {t("seekWarn")}
        </p>
      </div>
    </section>
  )
}

type Errors = Partial<Record<string, Key>>
const PHONE = /^\+?[0-9][0-9\s-]{7,14}$/

function PostForm({ t, lang }: { t: T; lang: Lang }) {
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle")
  const [errors, setErrors] = useState<Errors>({})

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const next: Errors = {}
    for (const name of ["employer", "subdistrict", "jobTitle", "wage", "phone", "detail"]) {
      if (!String(data.get(name) ?? "").trim()) next[name] = "errorRequired"
    }
    if (!next.phone && !PHONE.test(String(data.get("phone")))) next.phone = "errorPhone"
    if (!data.get("consent")) next.consent = "errorConsent"
    setErrors(next)
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus()
      return
    }
    data.set("lang", lang)
    setState("sending")
    try {
      await submitListing(data)
      form.reset()
      setState("sent")
    } catch {
      setState("error")
    }
  }

  return (
    <section id="post" className="border-t border-line bg-white">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">{t("formTitle")}</h2>
        <p className="mt-2 text-muted">{t("formBody")}</p>

        {state === "sent" ? (
          <div role="status" className="mt-8 rounded-xl border border-brand/30 bg-brand-soft p-6 text-brand-strong">
            <CircleCheck className="size-7" />
            <p className="mt-3 text-lg font-semibold">{t("sentTitle")}</p>
            <p className="mt-1 leading-relaxed">{t("sentBody")}</p>
            <button
              type="button"
              onClick={() => setState("idle")}
              className="mt-5 h-11 rounded-lg border border-brand/40 bg-white px-5 font-medium transition-colors hover:bg-brand-soft"
            >
              {t("sendAnother")}
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="mt-8 grid gap-5 sm:grid-cols-2">
            {/* Honeypot: hidden from people, bots fill it. */}
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

            <Field name="employer" label={t("employer")} required error={errors.employer} t={t} className="sm:col-span-2">
              <input id="employer" name="employer" className="field" autoComplete="organization" maxLength={120} />
            </Field>
            <Field name="subdistrict" label={t("subdistrict")} required error={errors.subdistrict} t={t}>
              <select id="subdistrict" name="subdistrict" className="field" defaultValue="">
                <option value="" disabled>
                  {t("choose")}
                </option>
                {subdistricts.map((s) => (
                  <option key={s} value={s}>
                    ต.{s}
                  </option>
                ))}
              </select>
            </Field>
            <Field name="headcount" label={t("headcount")} t={t}>
              <input id="headcount" name="headcount" type="number" inputMode="numeric" min={1} max={999} defaultValue={1} className="field" />
            </Field>
            <Field name="jobTitle" label={t("jobTitle")} required error={errors.jobTitle} t={t} className="sm:col-span-2">
              <input id="jobTitle" name="jobTitle" className="field" placeholder={t("jobTitleHint")} maxLength={120} />
            </Field>

            <fieldset className="grid gap-2 sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">{t("jobType")}</legend>
              <div className="flex flex-wrap gap-2">
                {(["daily", "parttime", "fulltime"] as const).map((v, i) => (
                  <Choice key={v} type="radio" name="jobType" value={v} defaultChecked={i === 0} label={t(v)} />
                ))}
              </div>
            </fieldset>

            <Field name="wage" label={t("wage")} required error={errors.wage} t={t}>
              <input id="wage" name="wage" className="field" inputMode="numeric" placeholder="400" maxLength={40} />
            </Field>
            <Field name="wageUnit" label="" t={t}>
              <select id="wageUnit" name="wageUnit" aria-label={t("wage")} className="field" defaultValue="day">
                <option value="day">{t("perDay")}</option>
                <option value="month">{t("perMonth")}</option>
                <option value="hour">{t("perHour")}</option>
              </select>
            </Field>

            <Field name="hours" label={t("hours")} t={t} className="sm:col-span-2">
              <input id="hours" name="hours" className="field" placeholder={t("hoursHint")} maxLength={120} />
            </Field>

            <fieldset className="grid gap-2 sm:col-span-2">
              <legend className="mb-2 text-sm font-medium">{t("docs")}</legend>
              <div className="flex flex-wrap gap-2">
                {(["thaiId", "mou", "pinkCard"] as const).map((v) => (
                  <Choice key={v} type="checkbox" name="docs" value={v} label={t(v)} />
                ))}
              </div>
            </fieldset>

            <Field name="detail" label={t("detail")} required error={errors.detail} t={t} className="sm:col-span-2">
              <textarea id="detail" name="detail" rows={5} className="field h-auto py-2.5" placeholder={t("detailHint")} maxLength={2000} />
            </Field>

            <Field name="contactName" label={t("contactName")} t={t}>
              <input id="contactName" name="contactName" className="field" autoComplete="name" maxLength={80} />
            </Field>
            <Field name="phone" label={t("phone")} required error={errors.phone} t={t}>
              <div className="relative">
                <Phone className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
                <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" className="field pl-9" placeholder="08x-xxx-xxxx" maxLength={20} />
              </div>
            </Field>

            <div className="sm:col-span-2">
              <label className="flex items-start gap-3 rounded-lg border border-line p-4 has-checked:border-brand has-checked:bg-brand-soft/50">
                <input
                  type="checkbox"
                  name="consent"
                  value="yes"
                  aria-invalid={!!errors.consent}
                  aria-describedby={errors.consent ? "consent-error" : undefined}
                  className="mt-1 size-4 shrink-0 accent-brand"
                />
                <span className="text-sm leading-relaxed">{t("consent")} *</span>
              </label>
              {errors.consent && (
                <p id="consent-error" className="mt-1.5 text-sm text-red-600">
                  {t(errors.consent)}
                </p>
              )}
            </div>

            {state === "error" && (
              <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 sm:col-span-2">
                {t("errorSend")}
              </p>
            )}

            <button
              type="submit"
              disabled={state === "sending"}
              className="h-12 rounded-lg bg-brand px-8 font-medium text-white transition-colors hover:bg-brand-strong active:translate-y-px disabled:opacity-60 sm:col-span-2 sm:justify-self-start"
            >
              {state === "sending" ? t("sending") : t("submit")}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}

function Field({
  name,
  label,
  required,
  error,
  t,
  className,
  children,
}: {
  name: string
  label: string
  required?: boolean
  error?: Key
  t: T
  className?: string
  children: React.ReactElement<{ "aria-invalid"?: boolean }>
}) {
  return (
    <div className={`grid content-start gap-2 ${className ?? ""}`}>
      {label ? (
        <label htmlFor={name} className="text-sm font-medium">
          {label}
          {required && " *"}
        </label>
      ) : (
        <span aria-hidden className="hidden text-sm sm:block">&nbsp;</span>
      )}
      <div aria-invalid={!!error} className="[&[aria-invalid=true]_.field]:border-red-500">
        {children}
      </div>
      {error && <p className="text-sm text-red-600">{t(error)}</p>}
    </div>
  )
}

function Choice({ label, ...input }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-lg border border-line bg-white px-4 has-checked:border-brand has-checked:bg-brand-soft has-checked:text-brand-strong">
      <input {...input} className="accent-brand" />
      {label}
    </label>
  )
}
