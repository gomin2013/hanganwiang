// Login is a modal over the current page (like daywork): tabs "หางาน | สำหรับนายจ้าง" on top pick the role a
// NEW account gets, replacing the old pick-a-role screen. An existing account keeps its role (no update policy,
// ADR-011) and lands on its own area. The team signs in at /admin/login instead.
import { routerBase } from "@/lib/locale"
import { Loader2, TriangleAlert } from "lucide-react"
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react"
import { Link, Navigate, useLocation, useNavigate } from "react-router"

import { Captcha, type CaptchaApi } from "@/components/captcha"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { homeOf, useAuth } from "@/lib/auth"
import type { Key } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { supabase } from "@/lib/supabase"
import { done } from "@/lib/toast"

type Tab = "candidate" | "recruiter"
type Pending = { tab: Tab; from?: string }

// Survives the Google / LINE / email-confirm round trip (the page reloads at /login), so the role and the way back are known.
const KEY = "hw.login"
const readPending = (): Pending | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null")
  } catch {
    return null
  }
}

const tabs = {
  candidate: { label: "findJob", body: "loginBodyCandidate", account: "zoneCandidate" },
  recruiter: { label: "forEmployers", body: "loginBodyRecruiter", account: "zoneRecruiter" },
} as const satisfies Record<Tab, Record<string, Key>>

const LoginContext = createContext<(tab?: Tab, from?: string, error?: string) => void>(() => {})
export const useLogin = () => useContext(LoginContext)

// Pages that are only a way in: once signed in, leave them for the account's own area.
const AUTH_PAGES = /^\/(login|sign_in|sign_up)$/

export function LoginProvider({ children }: { children: ReactNode }) {
  const { ready, session, role, pickRole, recovery } = useAuth()
  const { t: tx } = usePrefs()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<Tab>("candidate")
  const [from, setFrom] = useState<string>()
  const [error, setError] = useState("")
  const [mode, setMode] = useState<Mode>("signin")

  const openLogin = useCallback((t: Tab = "candidate", f?: string, e = "") => {
    setMode("signin")
    setTab(t)
    setFrom(f)
    setError(e)
    setOpen(true)
  }, [])

  useEffect(() => {
    if (!ready || !session) return
    if (recovery) return void (setOpen(false), navigate("/reset_password", { replace: true }))
    const pending = readPending()
    // New account: give it the role of the tab picked before signing in.
    if (!role) {
      if (pending) pickRole(pending.tab).catch((e: Error) => (setError(e.message), setOpen(true)))
      else setOpen(true) // signed in some other way: ask in the modal
      return
    }
    if (!pending && !open && !AUTH_PAGES.test(pathname)) return
    localStorage.removeItem(KEY)
    setOpen(false)
    const dest = pending?.from ?? from ?? (role === "candidate" ? (AUTH_PAGES.test(pathname) ? "/" : null) : homeOf[role])
    if (dest) navigate(dest, { replace: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run when the auth state settles, not on every modal change
  }, [ready, session, role, recovery])

  const t = tabs[tab]
  const needsRole = !!session && !role && !readPending()

  return (
    <LoginContext.Provider value={openLogin}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] gap-5 overflow-y-auto sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{tx(needsRole ? "useAccountAs" : titleKey[mode])}</DialogTitle>
            <DialogDescription>{tx(t.body)}</DialogDescription>
          </DialogHeader>
          <LoginPanel tab={tab} setTab={setTab} from={from} mode={mode} setMode={setMode} onLeave={() => setOpen(false)}>
            {needsRole && (
              <Button size="lg" className="h-11" onClick={() => pickRole(tab).catch((e: Error) => setError(e.message))}>
                {tx("confirmAs").replace("{role}", tx(t.account))}
              </Button>
            )}
          </LoginPanel>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </DialogContent>
      </Dialog>
    </LoginContext.Provider>
  )
}

// /login: where Google, LINE and the email-confirm link come back to, and where guarded pages send guests.
// Waits for the session from the URL, then shows the job search (with the modal if still signed out).
export function LoginRoute() {
  const { ready, session } = useAuth()
  const openLogin = useLogin()
  const { t } = usePrefs()
  const { state: s, hash, search } = useLocation()
  const state = s as { tab?: Tab; from?: string } | null
  // A failed round trip (expired link, provider error) comes back as #error=...&error_description=...
  // Pressing "Cancel" at Google / LINE is access_denied too: no message, the modal is enough.
  const back = new URLSearchParams(hash.slice(1) || search)
  // Anyone can write that text into a link, so it is never shown: only our own two messages are.
  const expired = /expired/i.test(back.get("error_description") ?? "")
  const error = expired ? t("resetLinkExpired") : back.has("error") && back.get("error") !== "access_denied" ? t("errSignIn") : ""
  useEffect(() => {
    if (ready && !session) openLogin(state?.tab ?? readPending()?.tab, state?.from, error)
  }, [ready, session, openLogin, state, error])
  if (!ready || session) return null // signed in: LoginProvider redirects
  return <Navigate to="/" replace />
}

type Mode = "signin" | "signup" | "forgot"

const titleKey = { signin: "signIn", signup: "signUp", forgot: "forgotTitle" } as const satisfies Record<Mode, Key>

// Role tabs + the sign-in form + the one-role warning: the same in the modal and on /sign_in, /sign_up.
// children replaces the form (the modal's "use this account as" step).
function LoginPanel({ tab, setTab, from, mode, setMode, onLeave, children }: Pending & {
  setTab: (t: Tab) => void
  mode: Mode
  setMode: (m: Mode) => void
  onLeave?: () => void
  children?: ReactNode
}) {
  const { t: tx } = usePrefs()
  return (
    <>
      <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
        <TabsList className="grid h-10 w-full grid-cols-2">
          <TabsTrigger value="candidate">{tx(tabs.candidate.label)}</TabsTrigger>
          <TabsTrigger value="recruiter">{tx(tabs.recruiter.label)}</TabsTrigger>
        </TabsList>
      </Tabs>
      {children || <SignIn tab={tab} from={from} mode={mode} setMode={setMode} />}
      <p className="flex gap-2 text-xs text-muted-foreground">
        <TriangleAlert className="size-3.5 shrink-0 translate-y-0.5" />
        <span>
          {tx("roleWarning").replace("{role}", tx(tabs[tab].account))} ·{" "}
          <Link to="/privacy" onClick={onLeave} className="underline underline-offset-4 hover:text-foreground">
            {tx("privacy")}
          </Link>
        </span>
      </p>
    </>
  )
}

// /sign_in and /sign_up: the login as its own page, for sharing a link. ?as=employer opens the employer tab.
export function AuthPage({ initial }: { initial: "signin" | "signup" }) {
  const { ready, session, role } = useAuth()
  const { t } = usePrefs()
  const params = new URLSearchParams(useLocation().search)
  const [tab, setTab] = useState<Tab>(params.get("as") === "employer" ? "recruiter" : "candidate")
  const [mode, setMode] = useState<Mode>(initial)
  useEffect(() => setMode(initial), [initial])
  if (ready && session && role) return <Navigate to={homeOf[role]} replace />
  return (
    <div className="mx-auto grid w-full max-w-sm gap-5 px-4 py-10">
      <div>
        <h1 className="text-xl font-semibold">{t(titleKey[mode])}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{t(tabs[tab].body)}</p>
      </div>
      <LoginPanel tab={tab} setTab={setTab} mode={mode} setMode={setMode} />
    </div>
  )
}

// Where the "reset password" email link ends up (via /login, see LoginProvider): set a new password.
export function ResetPasswordPage() {
  const { ready, session, role, recovery, endRecovery } = useAuth()
  const { t } = usePrefs()
  const navigate = useNavigate()
  if (!ready) return null
  // Only right after a reset link: an ordinary session changes its password on the account page (needs the old one).
  if (session && !recovery) return <Navigate to={role ? (role === "candidate" ? "/account/profile" : role === "recruiter" ? "/employer/profile" : homeOf[role]) : "/"} replace />
  if (!session)
    return (
      <div className="mx-auto grid w-full max-w-sm gap-4 px-4 py-10">
        <h1 className="text-xl font-semibold">{t("forgotTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("resetLinkExpired")}</p>
        <Button asChild variant="outline"><Link to="/sign_in">{t("backToSignIn")}</Link></Button>
      </div>
    )
  return (
    <div className="mx-auto grid w-full max-w-sm gap-5 px-4 py-10">
      <h1 className="text-xl font-semibold">{t("forgotTitle")}</h1>
      <NewPasswordForm onDone={() => (localStorage.removeItem(KEY), endRecovery(), navigate(role ? homeOf[role] : "/", { replace: true }))} />
    </div>
  )
}

// New password + confirm -> updateUser. Used by the reset page and the account pages.
// askCurrent (account pages): the old password goes with the change, so a signed-in browser left open is not enough.
// Supabase checks it when "Require current password" is on in Auth settings.
export function NewPasswordForm({ onDone, askCurrent }: { onDone?: () => void; askCurrent?: boolean }) {
  const { t } = usePrefs()
  const [current, setCurrent] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const save = async () => {
    if (password.length < 8) return setError(t("errPwShort"))
    if (password !== confirm) return setError(t("errPwMatch"))
    setBusy(true)
    setError("")
    const { error } = await supabase!.auth.updateUser(askCurrent ? { password, current_password: current } : { password })
    setBusy(false)
    if (error) return setError(t(errorKey(error.message)) ?? error.message)
    setCurrent("")
    setPassword("")
    setConfirm("")
    done("toastPasswordSaved")
    onDone?.()
  }
  return (
    <form className="grid gap-3" onSubmit={(e) => (e.preventDefault(), save())}>
      {askCurrent && (
        <Field id="current-password" label={t("currentPassword")}>
          <PasswordInput id="current-password" showLabel={t("showPassword")} hideLabel={t("hidePassword")} required autoComplete="current-password" className="h-11" value={current} onChange={(e) => setCurrent(e.target.value)} />
        </Field>
      )}
      <Field id="new-password" label={t("newPassword")}>
        <PasswordInput id="new-password" showLabel={t("showPassword")} hideLabel={t("hidePassword")} required minLength={8} autoComplete="new-password" className="h-11" value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Field id="confirm-password" label={t("confirmPassword")}>
        <PasswordInput id="confirm-password" showLabel={t("showPassword")} hideLabel={t("hidePassword")} required autoComplete="new-password" className="h-11" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" className="h-11 sm:justify-self-start" disabled={busy}>
        {busy && <Loader2 className="animate-spin" aria-hidden />}
        {t("savePassword")}
      </Button>
    </form>
  )
}

// Google, LINE, or email + password. Sign-up is its own form (username, email, password, confirm) behind a clear switch.
function SignIn({ tab, from, mode, setMode }: Pending & { mode: Mode; setMode: (m: Mode) => void }) {
  const [username, setUsername] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirm, setConfirm] = useState("")
  const [checkMail, setCheckMail] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const captcha = useRef<CaptchaApi>(null)
  const { t } = usePrefs()

  if (!supabase) return <p className="text-sm text-muted-foreground">ยังไม่ได้เชื่อมระบบสมาชิก (ไม่มี Supabase env)</p>
  const sb = supabase

  const run = async <R extends { error: { message: string } | null }>(fn: () => Promise<R>) => {
    localStorage.setItem(KEY, JSON.stringify({ tab, from } satisfies Pending))
    setBusy(true)
    setError("")
    const res = await fn()
    setBusy(false)
    if (res.error) setError(t(errorKey(res.error.message)) ?? res.error.message)
    return res
  }

  const back = `${location.origin}${routerBase}/login`
  const oauth = (provider: "google" | "custom:line") => run(() => sb.auth.signInWithOAuth({ provider, options: { redirectTo: back } }))
  const signIn = () => run(async () => sb.auth.signInWithPassword({ email: email.trim(), password, options: { captchaToken: await captcha.current?.take() } }))
  const signUp = async () => {
    if (!/^[a-z0-9_]{3,20}$/.test(username)) return setError(t("errUsername"))
    if (password.length < 8) return setError(t("errPwShort"))
    if (password !== confirm) return setError(t("errPwMatch"))
    const res = await run(async () =>
      sb.auth.signUp({ email: email.trim(), password, options: { data: { username }, emailRedirectTo: back, captchaToken: await captcha.current?.take() } }),
    )
    // Email confirmation on (Supabase default): no session yet, the link in the email signs in and comes back.
    // An email that already has an account gets a fake success with no identities and no email sent (Supabase hides who signed up).
    if (!res.error && res.data.user?.identities?.length === 0) setError(t("errEmailTaken"))
    else if (!res.error && !res.data.session) setCheckMail(true)
  }
  const switchTo = (m: Mode) => (setMode(m), setError(""), setPassword(""), setConfirm(""), setCheckMail(false))
  // Always "sent", whether or not the email has an account (Supabase does the same, so no one can probe emails).
  const forgot = async () => {
    const res = await run(async () => sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: back, captchaToken: await captcha.current?.take() }))
    if (!res.error) setCheckMail(true)
  }

  if (mode === "forgot")
    return checkMail ? (
      <div className="grid gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
        <p className="font-medium">{t("resetMailTitle")}</p>
        <p className="text-muted-foreground">{t("resetMailBody").replace("{email}", email)}</p>
        <Button variant="outline" onClick={() => switchTo("signin")}>{t("backToSignIn")}</Button>
      </div>
    ) : (
      <form className="grid gap-3" onSubmit={(e) => (e.preventDefault(), forgot())}>
        <p className="text-sm text-muted-foreground">{t("forgotHint")}</p>
        <Field id="email" label={t("email")}>
          <Input id="email" type="email" required autoComplete="email" placeholder="name@email.com" className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Captcha api={captcha} />
        {error && <p className="text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" className="h-11" disabled={busy}>
          {busy && <Loader2 className="animate-spin" aria-hidden />}
          {t("sendResetLink")}
        </Button>
        <button type="button" className="text-sm font-medium text-primary underline-offset-4 hover:underline" onClick={() => switchTo("signin")}>
          {t("backToSignIn")}
        </button>
      </form>
    )

  if (checkMail)
    return (
      <div className="grid gap-3 rounded-lg border bg-muted/40 p-4 text-sm">
        <p className="font-medium">{t("checkMailTitle")}</p>
        <p className="text-muted-foreground">
          {t("checkMailBody").replace("{email}", email)}
        </p>
        <Button variant="outline" onClick={() => (setCheckMail(false), switchTo("signin"))}>
          {t("backToSignIn")}
        </Button>
      </div>
    )

  return (
    <div className="grid gap-4">
      <div className="grid gap-2">
        <Button size="lg" variant="outline" className="h-11" disabled={busy} onClick={() => oauth("google")}>
          <GoogleIcon />
          {t(mode === "signup" ? "signUpGoogle" : "signInGoogle")}
        </Button>
        {/* Colours and wording follow LINE's button rules: #06C755, white, 10% / 30% black on hover / press, "log in" in both modes. */}
        <Button
          size="lg"
          className="h-11 bg-[#06C755] text-white hover:bg-[#05b34c] active:bg-[#048b3b]"
          disabled={busy}
          onClick={() => oauth("custom:line")}
        >
          <LineLogo className="size-5" />
          {t("signInLine")}
        </Button>
      </div>
      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        {t(mode === "signup" ? "orSignUpEmail" : "orEmail")}
        <span className="h-px flex-1 bg-border" />
      </div>
      <form className="grid gap-3" onSubmit={(e) => (e.preventDefault(), mode === "signup" ? signUp() : signIn())}>
        {mode === "signup" && (
          <Field id="username" label={t("username")}>
            <Input
              id="username"
              required
              autoComplete="username"
              placeholder={t("usernameEg")}
              className="h-11"
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
            />
          </Field>
        )}
        <Field id="email" label={t("email")}>
          <Input id="email" type="email" required autoComplete="email" placeholder="name@email.com" className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field id="password" label={t("password")}>
          <PasswordInput
            id="password"
            showLabel={t("showPassword")}
            hideLabel={t("hidePassword")}
            required
            minLength={mode === "signup" ? 8 : undefined}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className="h-11"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {mode === "signin" && (
          <button type="button" className="-mt-1 justify-self-end text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline" onClick={() => switchTo("forgot")}>
            {t("forgotPassword")}
          </button>
        )}
        {mode === "signup" && (
          <Field id="confirm" label={t("confirmPassword")}>
            <PasswordInput
              id="confirm"
              showLabel={t("showPassword")}
            hideLabel={t("hidePassword")}
              required
              autoComplete="new-password"
              className="h-11"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </Field>
        )}
        <Captcha api={captcha} />
        <Button type="submit" size="lg" className="mt-1 h-11" disabled={busy} aria-busy={busy}>
          {busy && <Loader2 className="animate-spin" aria-hidden />}
          {t(mode === "signup" ? "signUp" : "signIn")}
        </Button>
      </form>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-center text-sm text-muted-foreground">
        {t(mode === "signup" ? "haveAccount" : "noAccount")}{" "}
        <button type="button" className="font-medium text-primary underline-offset-4 hover:underline" onClick={() => switchTo(mode === "signup" ? "signin" : "signup")}>
          {t(mode === "signup" ? "signIn" : "signUp")}
        </button>
      </p>
    </div>
  )
}

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  )
}

// Supabase's common auth errors as i18n keys; anything else (no key) is shown as Supabase wrote it.
export function errorKey(m: string) {
  if (/invalid login credentials/i.test(m)) return "errBadLogin"
  if (/email not confirmed/i.test(m)) return "errNotConfirmed"
  if (/already registered/i.test(m)) return "errRegistered"
  if (/captcha/i.test(m)) return "errCaptcha"
  if (/rate limit/i.test(m)) return "errRate"
  if (/different from the old password/i.test(m)) return "errSamePassword"
  if (/current password/i.test(m)) return "errCurrentPassword"
  if (/manual linking is disabled/i.test(m)) return "errLinkDisabled"
  return m as Key
}

// LINE logo from Simple Icons 16.41.0 (CC0, icons/line.svg); lucide-react has no brand icons.
export function LineLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
    </svg>
  )
}

// Google's "G" mark: brand asset, required by Google's sign-in branding rules (not a lucide glyph).
export function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.98.66-2.24 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.18a11 11 0 0 0 0 9.9l3.66-2.84Z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.5 10.5 0 0 0 12 1 11 11 0 0 0 2.18 7.05l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38Z" />
    </svg>
  )
}
