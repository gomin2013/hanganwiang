import { Bell, BellOff, CheckCheck } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAuth } from "@/lib/auth"
import { ago, describe, useNotifications, type Notice } from "@/lib/notifications"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"

const listPath = (role: string | null) => (role === "recruiter" ? "/employer/notifications" : "/account/notifications")

// Header bell for signed-in job seekers and employers: unread count + the 5 newest.
export function NotificationBell() {
  const { role } = useAuth()
  const { t } = usePrefs()
  const { items, unread } = useNotifications()
  if (role !== "candidate" && role !== "recruiter") return null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`${t("notifications")}${unread ? ` (${unread})` : ""}`}>
          <Bell className="size-4" />
          {unread > 0 && (
            <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-destructive px-1 text-[10px] leading-4 font-semibold text-white tabular">
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel className="flex items-center justify-between">
          {t("notifications")}
          {unread > 0 && <span className="text-xs font-normal text-muted-foreground">{t("ntUnread").replace("{n}", String(unread))}</span>}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {items.length === 0 ? (
          <p className="flex items-center gap-2 px-2 py-6 text-sm text-muted-foreground">
            <BellOff className="size-4" />
            {t("ntEmpty")}
          </p>
        ) : (
          items.slice(0, 5).map((n) => <NoticeRow key={n.id} n={n} compact />)
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={listPath(role)} className="justify-center text-primary">{t("seeAll")}</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NoticeRow({ n, compact }: { n: Notice; compact?: boolean }) {
  const { t, lang } = usePrefs()
  const { markRead } = useNotifications()
  const navigate = useNavigate()
  const d = describe(n, t, lang)
  const open = () => {
    void markRead([n.id])
    navigate(d.to)
  }
  const body = (
    <>
      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read_at ? "bg-transparent" : "bg-primary")} />
      <span className="min-w-0 grow">
        <span className={cn("block text-sm", !n.read_at && "font-medium")}>{d.text}</span>
        {d.title && <span className="block truncate text-sm text-muted-foreground">{d.title}</span>}
        {d.note && <span className="block text-sm text-muted-foreground">“{d.note}”</span>}
        <span className="block text-xs text-muted-foreground">{ago(n.created_at, lang)}</span>
      </span>
    </>
  )
  return compact ? (
    <DropdownMenuItem onSelect={open} className="items-start gap-2">{body}</DropdownMenuItem>
  ) : (
    <li>
      <button type="button" onClick={open} className="flex w-full items-start gap-3 p-4 text-left hover:bg-muted/50">
        {body}
      </button>
    </li>
  )
}

export function NotificationsPage() {
  const { t } = usePrefs()
  const { items, unread, markRead } = useNotifications()
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{t("notifications")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("ntHint")}</p>
        </div>
        {unread > 0 && (
          <Button size="sm" variant="outline" onClick={() => markRead(items.filter((x) => !x.read_at).map((x) => x.id))}>
            <CheckCheck className="size-4" />
            {t("ntReadAll")}
          </Button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed p-8 text-center text-sm text-muted-foreground">{t("ntEmpty")}</p>
      ) : (
        <ul className="mt-6 divide-y overflow-hidden rounded-xl border">
          {items.map((n) => <NoticeRow key={n.id} n={n} />)}
        </ul>
      )}
    </div>
  )
}
