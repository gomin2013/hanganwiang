// /account/resume: the job seeker writes a résumé in any language, asks the team for a Thai rewrite (AI, done by
// the team through the admin MCP), chooses whether to use it, and publishes it to signed-in employers (consent).
import { done as toastDone, toast } from "@/lib/toast"
import { ContactField } from "@/components/contact-field"
import { DocIcon, type DocId } from "@/components/doc-badge"
import { SelectField } from "@/components/select-field"
import { Check, Eye, EyeOff, Hourglass, PenLine, Send, Sparkles, Trash2 } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/lib/auth"
import { contactValue } from "@/lib/contact"
import type { Key } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { langNames, RESUME_COLS, RESUME_SAVED, textFields, type Resume } from "@/lib/resumes"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { districts } from "@/mock/jobs"

const blank = {
  full_name: "",
  phone: "",
  line: "",
  messenger: "",
  district: "chiang-saen",
  languages: [] as string[],
  docs: [] as string[],
  job_types: [] as string[],
  wants: "",
  experience: "",
  skills: "",
  about: "",
  ai_request: "",
  gender: "",
  birth_date: "",
  nationality: "",
  show_personal: false,
  hidden_employers: [] as string[], // one per line in the form
}
type Form = typeof blank

const labels: Record<(typeof textFields)[number], Key> = { wants: "wantsJob", experience: "experience", skills: "skills", about: "aboutMe" }
const egs: Record<(typeof textFields)[number], Key> = { wants: "wantsEg", experience: "experienceEg", skills: "skillsEg", about: "aboutEg" }

export function ResumePage() {
  const { t, lang } = usePrefs()
  const { session } = useAuth()
  const [row, setRow] = useState<Resume | null>(null)
  const [form, setForm] = useState<Form>(blank)
  const [consent, setConsent] = useState(false)
  const [msg, setMsg] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  // Which tab is open: the team's tab while they are working on it, else "write it yourself".
  const [tab, setTab] = useState<"self" | "team">("self")

  const uid = session?.user.id
  useEffect(() => {
    if (!uid) return
    supabase!
      .from("resumes")
      .select(RESUME_COLS)
      .eq("id", uid)
      .maybeSingle()
      .then(({ data }) => {
        if (!data) return
        setRow(data as Resume)
        if ((data as Resume).ai_status === "waiting") setTab("team")
        setForm(Object.fromEntries(Object.keys(blank).map((k) => [k, (data as Record<string, unknown>)[k] ?? ""])) as Form)
      })
  }, [uid])

  const write = async (patch: Partial<Form> & Pick<Partial<Resume>, "ai" | "ai_status" | "published">, done?: string) => {
    setBusy(true)
    setError("")
    setMsg("")
    // Optional fields: "" in the form = null in the table.
    const body = { ...patch, ...("gender" in patch && { gender: patch.gender || null }), ...("line" in patch && { line: contactValue("line", patch.line) }), ...("messenger" in patch && { messenger: contactValue("messenger", patch.messenger) }), ...("birth_date" in patch && { birth_date: patch.birth_date || null }), ...("nationality" in patch && { nationality: patch.nationality || null }), ...(patch.hidden_employers && { hidden_employers: patch.hidden_employers.map((x) => x.trim()).filter(Boolean) }) }
    const q = row
      ? supabase!.from("resumes").update(body).eq("id", row.id)
      : supabase!.from("resumes").insert(body)
    const { data, error } = await q.select(RESUME_COLS).single()
    setBusy(false)
    if (error) return setError(error.message.includes("phone") ? t("errPhone") : error.message.includes("birth_date") ? t("errAge") : error.message.includes("hidden_employers") ? t("errHideFrom") : /line|messenger/.test(error.message) ? t("errContact") : error.message)
    setRow(data as Resume)
    window.dispatchEvent(new Event(RESUME_SAVED)) // the language menu follows "languages spoken"
    if (done) (setMsg(done), toast.success(done))
  }

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }))
  const toggle = (k: "languages" | "docs" | "job_types", v: string) =>
    set(k, form[k].includes(v) ? form[k].filter((x) => x !== v) : [...form[k], v])

  const useAi = () => {
    // The story was only for the team: once the rewrite is in the résumé, it is not kept.
    const next = { ...form, ...Object.fromEntries(Object.entries(row?.ai ?? {}).filter(([, v]) => v)), ai_request: "" }
    setForm(next)
    write({ ...next, ai: null, ai_status: "none" }, t("resumeSaved"))
  }
  const remove = async () => {
    if (!row || !confirm(t("deleteResumeConfirm"))) return
    const { error } = await supabase!.from("resumes").delete().eq("id", row.id)
    if (error) return setError(error.message)
    setRow(null)
    setForm(blank)
    toastDone("toastResumeDeleted")
    window.dispatchEvent(new Event(RESUME_SAVED))
  }

  const chips = (k: "languages" | "docs" | "job_types", options: [string, string][]) => (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          onClick={() => toggle(k, v)}
          aria-pressed={form[k].includes(v)}
          className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm", form[k].includes(v) && "border-primary bg-primary text-primary-foreground")}
        >
          {k === "docs" && <DocIcon id={v as DocId} className="-ml-1 size-5" />}
          {label}
        </button>
      ))}
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-6">
      <h1 className="text-xl font-semibold">{t("resume")}</h1>
      <p className="mt-1 text-sm text-muted-foreground">{t("resumeHint")}</p>

      {/* Publish state first: what employers can see right now. */}
      {row && (
        <div className={cn("mt-5 flex flex-wrap items-center gap-3 rounded-xl border p-4", row.published && "border-primary bg-brand-soft/40")}>
          {row.published ? <Eye className="size-5 text-primary" /> : <EyeOff className="size-5 text-muted-foreground" />}
          <div className="grow">
            <p className="text-sm font-medium">{row.published ? t("isPublished") : t("notPublished")}</p>
            {row.published && (
              <p className={cn("text-xs", row.review === "approved" ? "text-emerald-700 dark:text-emerald-400" : row.review === "rejected" ? "text-destructive" : "text-muted-foreground")}>
                {row.review === "approved" ? t("reviewApproved") : row.review === "rejected" ? t("reviewRejected") : t("reviewPending")}
                {row.review === "rejected" && row.review_note && ` · ${row.review_note}`}
              </p>
            )}
          </div>
          {row.published && (
            <Button size="sm" variant="outline" disabled={busy} onClick={() => write({ published: false })}>
              {t("unpublish")}
            </Button>
          )}
        </div>
      )}

      {row?.ai_status === "ready" && row.ai && (
        <div className="mt-5 rounded-xl border border-primary/40 p-4">
          <p className="flex items-center gap-2 font-medium">
            <Sparkles className="size-4 text-primary" />
            {t("aiReady")}
          </p>
          <dl className="mt-3 grid gap-3 text-sm">
            {textFields.map((k) =>
              row.ai?.[k] ? (
                <div key={k}>
                  <dt className="text-muted-foreground">{t(labels[k])}</dt>
                  <dd className="mt-0.5 whitespace-pre-line">{row.ai[k]}</dd>
                </div>
              ) : null,
            )}
          </dl>
          <div className="mt-4 flex gap-2">
            <Button size="sm" disabled={busy} onClick={useAi}>
              <Check className="size-3.5" />
              {t("aiUse")}
            </Button>
            <Button size="sm" variant="ghost" disabled={busy} onClick={() => write({ ai: null, ai_status: "none" })}>
              {t("aiDiscard")}
            </Button>
          </div>
        </div>
      )}

      <form
        className="mt-6 grid gap-5"
        onSubmit={(e) => {
          e.preventDefault()
          write(form, t("resumeSaved"))
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="full_name">{t("fullName")}</Label>
            <Input id="full_name" required maxLength={80} autoComplete="name" placeholder={t("fullNameEg")} value={form.full_name} onChange={(e) => set("full_name", e.target.value)} className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="phone">{t("phoneNumber")}</Label>
            <Input id="phone" required type="tel" inputMode="tel" pattern="\+?[0-9][0-9 \-]{7,14}" autoComplete="tel" placeholder={t("phoneEg")} value={form.phone} onChange={(e) => set("phone", e.target.value)} className="h-10" />
          </div>
          <ContactField kind="line" value={form.line} onChange={(v) => set("line", v)} saved={row?.line} />
          <ContactField kind="messenger" value={form.messenger} onChange={(v) => set("messenger", v)} saved={row?.messenger} />
          <div className="grid gap-2">
            <Label htmlFor="district">{t("district")}</Label>
            <SelectField id="district" value={form.district} onValueChange={(v) => set("district", v)} options={districts.map((d) => ({ value: d.id, label: d.name[lang] }))} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="gender">{t("gender")}</Label>
            {/* Radix items cannot use "": "none" = not said. */}
            <SelectField
              id="gender"
              value={form.gender || "none"}
              onValueChange={(v) => set("gender", v === "none" ? "" : v)}
              options={[
                { value: "none", label: t("genderNone") },
                { value: "male", label: t("genderMale") },
                { value: "female", label: t("genderFemale") },
                { value: "other", label: t("genderOther") },
              ]}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="birth_date">{t("birthDate")}</Label>
            {/* 15 = youngest legal working age; same range as the table's check. */}
            <Input id="birth_date" type="date" min="1925-01-01" max="2011-12-31" value={form.birth_date} onChange={(e) => set("birth_date", e.target.value)} className="h-10" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="nationality">{t("nationality")}</Label>
            <SelectField
              id="nationality"
              value={form.nationality || "none"}
              onValueChange={(v) => set("nationality", v === "none" ? "" : v)}
              options={[
                { value: "none", label: t("genderNone") },
                { value: "thai", label: t("natThai") },
                { value: "lao", label: t("natLao") },
                { value: "myanmar", label: t("natMyanmar") },
                { value: "other", label: t("natOther") },
              ]}
            />
          </div>
          <label className="flex items-start gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              className="mt-1"
              checked={form.show_personal}
              disabled={!form.gender && !form.birth_date && !form.nationality}
              onChange={(e) => set("show_personal", e.target.checked)}
            />
            <span>
              {t("showPersonal")}
              <span className="block text-xs text-muted-foreground">{t("showPersonalHint")}</span>
            </span>
          </label>
          <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor="hidden_employers">{t("hideFrom")}</Label>
            <Textarea
              id="hidden_employers"
              rows={2}
              maxLength={500}
              aria-describedby="hidden_employers_hint"
              placeholder={t("hideFromEg")}
              value={form.hidden_employers.join("\n")}
              onChange={(e) => set("hidden_employers", e.target.value.split("\n"))}
            />
            <p id="hidden_employers_hint" className="text-xs text-muted-foreground">{t("hideFromHint")}</p>
          </div>
        </div>

        {/* Two ways in (like the employer's post page): write it all, or tell the team in your own words. */}
        <Tabs value={tab} onValueChange={(v) => (setTab(v as "self" | "team"), setError(""), setMsg(""))}>
          <TabsList>
            <TabsTrigger value="self"><PenLine className="size-4" />{t("tabSelf")}</TabsTrigger>
            <TabsTrigger value="team"><Sparkles className="size-4" />{t("tabTeam")}</TabsTrigger>
          </TabsList>
          <TabsContent value="self" className="mt-4 grid gap-5">
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">{t("jobTypesWanted")}</legend>
          {chips("job_types", [["daily", t("daily")], ["parttime", t("parttime")], ["fulltime", t("fulltime")]])}
        </fieldset>
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">{t("languagesSpoken")}</legend>
          {chips("languages", Object.entries(langNames))}
        </fieldset>
        <fieldset className="grid gap-2">
          <legend className="mb-2 text-sm font-medium">{t("workDocs")}</legend>
          {chips("docs", [["thaiId", t("thaiId")], ["mou", t("mou")], ["pinkCard", t("pinkCard")]])}
        </fieldset>
        {textFields.map((k) => (
          <div key={k} className="grid gap-2">
            <Label htmlFor={k}>{t(labels[k])}</Label>
            {k === "wants" ? (
              <Input id={k} maxLength={200} placeholder={t(egs[k])} value={form[k]} onChange={(e) => set(k, e.target.value)} className="h-10" />
            ) : (
              <Textarea id={k} maxLength={k === "experience" ? 2000 : 1000} rows={4} placeholder={t(egs[k])} value={form[k]} onChange={(e) => set(k, e.target.value)} />
            )}
          </div>
        ))}
        {error && <p className="text-sm text-destructive">{error}</p>}
        {msg && <p className="text-sm text-emerald-700 dark:text-emerald-400">{msg}</p>}
        <Button type="submit" disabled={busy} className="h-11 sm:justify-self-start">
          {t("save")}
        </Button>
          </TabsContent>

          <TabsContent value="team" className="mt-4 grid gap-4">
            <p className="text-sm text-muted-foreground">{t("tabTeamHint")}</p>
            <div className="grid gap-2">
              <Label htmlFor="story">{t("tellUs")}</Label>
              <Textarea
                id="story"
                maxLength={1000}
                rows={8}
                className="min-h-40"
                placeholder={t("tellUsHint")}
                value={form.ai_request}
                onChange={(e) => set("ai_request", e.target.value)}
                disabled={row?.ai_status === "waiting"}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            {msg && <p className="text-sm text-emerald-700 dark:text-emerald-400">{msg}</p>}
            {row?.ai_status === "waiting" ? (
              <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Hourglass className="size-4" />
                {t("aiWaiting")}
              </p>
            ) : (
              <Button
                type="button"
                className="h-11 sm:justify-self-start"
                disabled={busy || row?.ai_status === "ready" || !form.ai_request.trim()}
                onClick={(e) => {
                  // Name + phone still required: the form's own checks, then save and ask in one go.
                  if (!e.currentTarget.form?.reportValidity()) return
                  write({ ...form, ai_status: "waiting" }, t("aiWaiting"))
                }}
              >
                <Send className="size-4" />
                {t("aiSendTeam")}
              </Button>
            )}
          </TabsContent>
        </Tabs>
      </form>

      {/* Publishing needs a saved résumé. */}
      <div className="mt-8 grid gap-4 border-t pt-6">
        {row && !row.published && (
          <div className="rounded-xl border p-4">
            <p className="font-medium">{t("publishTitle")}</p>
            <label className="mt-2 flex gap-2 text-sm">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1" />
              {t("publishConsent")}
            </label>
            <Button className="mt-3" size="sm" disabled={!consent || busy} onClick={() => write({ published: true })}>
              <Eye className="size-3.5" />
              {t("publishTitle")}
            </Button>
          </div>
        )}

        {row && (
          <Button variant="ghost" className="justify-self-start text-destructive" onClick={remove}>
            <Trash2 className="size-4" />
            {t("deleteResume")}
          </Button>
        )}
      </div>
    </div>
  )
}
