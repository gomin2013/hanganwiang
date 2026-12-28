// "Ways to sign in" on both account pages: email + password, Google and LINE, connected or not, and the password form.
// Email sign-ups can change their password and connect Google / LINE; accounts made with those have no password here.
import type { UserIdentity } from "@supabase/supabase-js"
import { Mail } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { routerBase } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { supabase } from "@/lib/supabase"
import { done, failed } from "@/lib/toast"
import { errorKey, GoogleIcon, LineLogo, NewPasswordForm } from "@/zones/login"

const providers = [
  { id: "google", name: "Google", icon: <GoogleIcon /> },
  { id: "custom:line", name: "LINE", icon: <LineLogo className="size-4 text-[#06C755]" /> },
] as const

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

  const linked = (id: string) => ids.find((i) => i.provider === id)
  const hasEmail = ids.some((i) => i.provider === "email")
  const err = (m: string) => failed(t(errorKey(m)) ?? m)
  // Back to /login, then LoginProvider returns here (pending.from).
  const connect = async (provider: (typeof providers)[number]["id"]) => {
    localStorage.setItem("hw.login", JSON.stringify({ tab: "candidate", from: location.pathname.slice(routerBase.length) || "/" }))
    const { error } = await supabase!.auth.linkIdentity({ provider, options: { redirectTo: `${location.origin}${routerBase}/login` } })
    if (error) (localStorage.removeItem("hw.login"), err(error.message))
  }
  const disconnect = async (identity: UserIdentity, name: string) => {
    if (!confirm(t("confirmDisconnect").replace("{name}", name))) return
    const { error } = await supabase!.auth.unlinkIdentity(identity)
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
        {providers.map(({ id, name, icon }) => {
          const identity = linked(id)
          return (
            <li key={id} className="flex items-center gap-3 p-4 text-sm">
              {icon}
              <span className="flex-1">
                {name}
                {identity?.identity_data?.email && <span className="block text-xs text-muted-foreground">{String(identity.identity_data.email)}</span>}
              </span>
              {!identity ? (
                <Button size="sm" variant="outline" onClick={() => connect(id)}>{t("connectWith").replace("{name}", name)}</Button>
              ) : ids.length > 1 ? ( // never the last way in
                <Button size="sm" variant="ghost" onClick={() => disconnect(identity, name)}>{t("disconnect")}</Button>
              ) : (
                <span className="text-muted-foreground">{t("connected")}</span>
              )}
            </li>
          )
        })}
      </ul>
      <h3 className="mt-8 font-semibold">{t("passwordSection")}</h3>
      {hasEmail ? (
        <>
          <p className="mt-1 text-sm text-muted-foreground">{t("changePasswordHint")}</p>
          <div className="mt-4 max-w-sm"><NewPasswordForm askCurrent /></div>
        </>
      ) : (
        // ponytail: Google / LINE-only accounts manage their password there; add "set a password" if people ask.
        <p className="mt-1 text-sm text-muted-foreground">{t("setPasswordHint").replaceAll("{name}", providers.filter((p) => linked(p.id)).map((p) => p.name).join(" / "))}</p>
      )}
    </section>
  )
}
