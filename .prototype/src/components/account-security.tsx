// "Ways to sign in" on both account pages: email + password and Google, connected or not, and the password form.
// Email sign-ups can change their password and connect Google; Google sign-ups manage their password at Google.
import type { UserIdentity } from "@supabase/supabase-js"
import { Mail } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { routerBase } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { supabase } from "@/lib/supabase"
import { done, failed } from "@/lib/toast"
import { errorKey, GoogleIcon, NewPasswordForm } from "@/zones/login"

export function AccountSecurity() {
  const { session } = useAuth()
  const { t } = usePrefs()
  const [ids, setIds] = useState<UserIdentity[] | null>(null)
  const [reload, setReload] = useState(0)
  useEffect(() => {
    // Dev pretend session: no real user, show it as an email account.
    if (!supabase || !session?.access_token) return setIds([{ provider: "email" } as UserIdentity])
    supabase.auth.getUserIdentities().then(({ data }) => setIds(data?.identities ?? []))
  }, [session?.access_token, reload])
  if (!ids) return null

  const google = ids.find((i) => i.provider === "google")
  const hasEmail = ids.some((i) => i.provider === "email")
  const err = (m: string) => failed(t(errorKey(m)) ?? m)
  // Back to /login, then LoginProvider returns here (pending.from).
  const connect = async () => {
    localStorage.setItem("hw.login", JSON.stringify({ tab: "candidate", from: location.pathname.slice(routerBase.length) || "/" }))
    const { error } = await supabase!.auth.linkIdentity({ provider: "google", options: { redirectTo: `${location.origin}${routerBase}/login` } })
    if (error) (localStorage.removeItem("hw.login"), err(error.message))
  }
  const disconnect = async () => {
    if (!google || !confirm(t("confirmDisconnect"))) return
    const { error } = await supabase!.auth.unlinkIdentity(google)
    if (error) return err(error.message)
    done("toastDisconnected")
    setReload((n) => n + 1)
  }

  return (
    <section className="mt-8">
      <h3 className="font-semibold">{t("signInMethods")}</h3>
      <ul className="mt-3 divide-y rounded-xl border">
        <li className="flex items-center gap-3 p-4 text-sm">
          <Mail className="size-4 text-muted-foreground" />
          <span className="flex-1">{t("methodEmail")}</span>
          <span className="text-muted-foreground">{t(hasEmail ? "connected" : "notConnected")}</span>
        </li>
        <li className="flex items-center gap-3 p-4 text-sm">
          <GoogleIcon />
          <span className="flex-1">
            Google
            {google?.identity_data?.email && <span className="block text-xs text-muted-foreground">{String(google.identity_data.email)}</span>}
          </span>
          {!google ? (
            <Button size="sm" variant="outline" onClick={connect}>{t("connectGoogle")}</Button>
          ) : hasEmail ? (
            <Button size="sm" variant="ghost" onClick={disconnect}>{t("disconnect")}</Button>
          ) : (
            <span className="text-muted-foreground">{t("connected")}</span>
          )}
        </li>
      </ul>
      <h3 className="mt-8 font-semibold">{t("passwordSection")}</h3>
      {hasEmail ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground">{t("changePasswordHint")}</p>
          <div className="mt-4 max-w-sm"><NewPasswordForm askCurrent /></div>
        </>
      ) : (
        // ponytail: Google-only accounts manage their password at Google; add "set a password" if people ask.
        <p className="mt-1 text-sm text-muted-foreground">{t("setPasswordHint")}</p>
      )}
    </section>
  )
}
