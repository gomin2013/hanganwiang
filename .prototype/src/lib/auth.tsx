// Session + the account's one role. Role = the login modal's tab at the first login (profiles insert);
// there is no update policy, so an account cannot switch between job seeker and employer (ADR-011).
import { done } from "@/lib/toast"
import type { Session } from "@supabase/supabase-js"
import { createContext, useContext, useEffect, useState, type ReactNode } from "react"
import { Navigate, useLocation } from "react-router"

import { supabase } from "@/lib/supabase"

export type Role = "candidate" | "recruiter" | "admin"

type Auth = {
  ready: boolean
  session: Session | null
  role: Role | null
  pickRole: (role: "candidate" | "recruiter") => Promise<void>
  signOut: () => Promise<void>
  // True after a "reset password" email link signed the user in: the app sends them to /reset_password.
  recovery: boolean
  endRecovery: () => void
  // Dev server only: act as a role without signing in (see devAs below).
  devSignIn: (role: Role) => void
}

// Local dev (`mise run dev`) only: a pretend session per role, kept in localStorage, so every area can be opened
// without a username / password. Supabase sees no session, so reads of the user's own rows come back empty and
// writes are refused by RLS. import.meta.env.DEV is false in the production build, which drops this path.
const DEV_KEY = "hw.devAs"
// Ids are valid UUIDs that no real account has, so queries filtered by user id return nothing instead of failing.
const devIds: Record<Role, string> = {
  candidate: "00000000-0000-0000-0000-000000000001",
  recruiter: "00000000-0000-0000-0000-000000000002",
  admin: "00000000-0000-0000-0000-000000000003",
}
const devSession = (r: Role) => ({ user: { id: devIds[r], email: `${r}@dev.local` } }) as unknown as Session

const AuthContext = createContext<Auth | null>(null)

// LINE accounts have no email: show the LINE display name instead.
export const accountName = (s: Session | null): string => s?.user.email || String(s?.user.user_metadata?.name ?? "")

export const homeOf: Record<Role, string> = { candidate: "/", recruiter: "/employer", admin: "/admin" }

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [role, setRole] = useState<Role | null>(null)
  const [ready, setReady] = useState(!supabase)
  // Id of the user a reset link signed in; any other session (or none) does not count.
  const [recoveryFor, setRecoveryFor] = useState<string | null>(null)
  const [devAs, setDevAs] = useState<Role | null>(() =>
    import.meta.env.DEV ? (localStorage.getItem(DEV_KEY) as Role | null) : null,
  )

  useEffect(() => {
    if (!supabase) return
    // Toast only on a real change: SIGNED_IN also fires again when a tab regains focus, with the session already set.
    let had = false
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "PASSWORD_RECOVERY") setRecoveryFor(s?.user.id ?? null)
      if (event === "SIGNED_OUT") setRecoveryFor(null)
      if (event === "SIGNED_IN" && !had) done("toastSignedIn")
      if (event === "SIGNED_OUT" && had) done("toastSignedOut")
      had = !!s
      setSession(s)
      if (!s) {
        setRole(null)
        setReady(true)
        return
      }
      // Not awaited inside the callback: supabase-js deadlocks if a query runs in onAuthStateChange.
      setTimeout(async () => {
        const { data: p } = await supabase!.from("profiles").select("role").eq("id", s.user.id).maybeSingle()
        setRole((p?.role as Role | undefined) ?? null)
        setReady(true)
      })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const value: Auth = {
    ready: ready || (import.meta.env.DEV && devAs !== null),
    session: import.meta.env.DEV && devAs ? devSession(devAs) : session,
    role: (import.meta.env.DEV && devAs) || role,
    pickRole: async (r) => {
      if (!supabase || !session) return
      const { error } = await supabase.from("profiles").insert({ id: session.user.id, role: r })
      // 23505: the profile exists already (the auth event can fire twice after the email link): keep its role.
      if (error?.code === "23505") {
        const { data: p } = await supabase.from("profiles").select("role").eq("id", session.user.id).maybeSingle()
        return setRole((p?.role as Role | undefined) ?? null)
      }
      if (error) throw error
      setRole(r)
    },
    recovery: !!recoveryFor && recoveryFor === session?.user.id,
    endRecovery: () => setRecoveryFor(null),
    signOut: async () => {
      if (import.meta.env.DEV && devAs) {
        localStorage.removeItem(DEV_KEY)
        setDevAs(null)
        done("toastSignedOut")
        return
      }
      await supabase?.auth.signOut()
    },
    devSignIn: (r) => {
      if (import.meta.env.DEV) {
        localStorage.setItem(DEV_KEY, r)
        setDevAs(r)
        done("toastSignedIn")
      }
    },
  }
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}

// Route guard: not signed in -> /login, which opens the login modal and comes back after. Wrong role -> own home.
export function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const { ready, session, role: mine } = useAuth()
  const location = useLocation()
  if (!ready) return null
  if (!session || !mine)
    return <Navigate to={role === "admin" ? "/admin/login" : "/login"} replace state={{ from: location.pathname, tab: role }} />
  if (mine !== role) return <Navigate to={homeOf[mine]} replace />
  return children
}
