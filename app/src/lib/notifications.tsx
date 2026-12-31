// In-app notifications (N1, .claude/specs/notifications-plan.md). Rows come from database triggers; the app only
// reads them and marks them read. One provider per app, so the bell, the sidebar badge and the page share one
// list and one Realtime channel. Refreshed on every page change too, in case the live connection drops.
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import { useLocation } from "react-router"

import { useAuth } from "@/lib/auth"
import type { Key, Lang } from "@/lib/i18n"
import { supabase } from "@/lib/supabase"

export type Notice = {
  id: number
  kind: string
  payload: { listing_id?: number; code?: string; status?: string; review?: string; note?: string | null; title?: Partial<Record<Lang, string | null>> }
  created_at: string
  read_at: string | null
}

type Ctx = { items: Notice[]; unread: number; markRead: (ids: number[]) => Promise<void> }
const NoticeContext = createContext<Ctx>({ items: [], unread: 0, markRead: async () => {} })

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { session, role } = useAuth()
  const { pathname } = useLocation()
  const uid = role === "candidate" || role === "recruiter" ? session?.user.id : undefined
  const [items, setItems] = useState<Notice[]>([])

  const load = useCallback(() => {
    if (!uid || !supabase) return setItems([])
    supabase
      .from("notifications")
      .select("id,kind,payload,created_at,read_at")
      .eq("user_id", uid)
      .order("created_at", { ascending: false })
      .limit(50)
      .then(({ data }) => setItems((data as Notice[] | null) ?? []))
  }, [uid])

  useEffect(load, [load, pathname])

  useEffect(() => {
    if (!uid || !supabase) return
    const ch = supabase
      .channel(`notifications:${uid}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications", filter: `user_id=eq.${uid}` }, load)
      .subscribe()
    return () => void supabase!.removeChannel(ch)
  }, [uid, load])

  const markRead = useCallback(async (ids: number[]) => {
    if (!ids.length || !supabase) return
    const now = new Date().toISOString()
    setItems((xs) => xs.map((x) => (ids.includes(x.id) && !x.read_at ? { ...x, read_at: now } : x)))
    await supabase.from("notifications").update({ read_at: now }).in("id", ids).is("read_at", null)
  }, [])

  return (
    <NoticeContext.Provider value={{ items, unread: items.filter((x) => !x.read_at).length, markRead }}>
      {children}
    </NoticeContext.Provider>
  )
}

export const useNotifications = () => useContext(NoticeContext)

// kind (+ status) -> words and the page it opens. Employer texts are Thai only, like the rest of /employer.
export function describe(n: Notice, t: (k: Key) => string, lang: Lang): { text: string; note?: string; to: string; title?: string } {
  const title = (n.payload.title?.[lang] || n.payload.title?.th) ?? undefined
  const job = n.payload.code ? `/jobs/${n.payload.code}` : "/"
  switch (n.kind) {
    case "new_applicant":
      return { text: t("ntNewApplicant"), title, to: "/employer/applicants" }
    case "application_status":
      return {
        text: t(n.payload.status === "shortlist" ? "ntShortlist" : n.payload.status === "rejected" ? "ntNotSelected" : "ntSeen"),
        title,
        to: "/account/applications",
      }
    case "resume_review":
      return n.payload.review === "approved"
        ? { text: t("ntResumeApproved"), to: "/account/resume" }
        : { text: t("ntResumeChange"), note: n.payload.note ?? undefined, to: "/account/resume" }
    case "resume_ai_ready":
      return { text: t("ntAiReady"), to: "/account/resume" }
    case "job_closed":
      return { text: t("ntJobClosed"), title, to: "/account/applications" }
    case "listing_live":
      return { text: t("ntListingLive"), title, to: job }
    case "listing_rejected":
      return { text: t("ntListingChange"), title, note: n.payload.note ?? undefined, to: n.payload.listing_id ? `/employer/jobs/${n.payload.listing_id}/edit` : "/employer" }
    case "request_done":
      return { text: t("ntRequestDone"), to: "/employer" }
    case "request_rejected":
      return { text: t("ntRequestChange"), note: n.payload.note ?? undefined, to: "/employer/post" }
    default:
      return { text: n.kind, to: "/" }
  }
}

const rtf = new Map<Lang, Intl.RelativeTimeFormat>()
export function ago(iso: string, lang: Lang) {
  const f = rtf.get(lang) ?? new Intl.RelativeTimeFormat(lang, { numeric: "auto" })
  rtf.set(lang, f)
  const min = Math.round((Date.parse(iso) - Date.now()) / 60000)
  if (min > -60) return f.format(min, "minute")
  if (min > -1440) return f.format(Math.round(min / 60), "hour")
  return f.format(Math.round(min / 1440), "day")
}
