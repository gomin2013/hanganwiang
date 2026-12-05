import { Bookmark, FileCheck, Newspaper, LifeBuoy, MessageCircle, Search, UserRound } from "lucide-react"
import { NavLink, Outlet } from "react-router"

import { BrandLockup, PrefsMenu } from "@/components/brand"
import { ZoneSwitch } from "@/components/zone-switch"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"
import type { Key } from "@/lib/i18n"

const nav: { to: string; key: Key; icon: typeof Search; end?: boolean }[] = [
  { to: "/c", key: "searchJobs", icon: Search, end: true },
  { to: "/c/news", key: "news", icon: Newspaper },
  { to: "/c/applications", key: "myApplications", icon: FileCheck },
  { to: "/c/messages", key: "messages", icon: MessageCircle },
  { to: "/c/profile", key: "profile", icon: UserRound },
  { to: "/c/help", key: "help", icon: LifeBuoy },
]

export function CandidateShell() {
  const { t } = usePrefs()
  return (
    <div className="flex min-h-[100dvh] flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-4 lg:px-6">
          <NavLink to="/c" className="shrink-0">
            <BrandLockup sub="อ.เชียงแสน จ.เชียงราย" />
          </NavLink>
          <nav className="hidden items-center gap-1 md:flex" aria-label="main">
            {nav.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    isActive && "bg-muted font-medium text-foreground",
                  )
                }
              >
                {t(n.key)}
              </NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1">
            <NavLink
              to="/c/applications"
              aria-label={t("saved")}
              className="hidden size-8 place-items-center rounded-lg text-muted-foreground hover:bg-muted sm:grid"
            >
              <Bookmark className="size-4" />
            </NavLink>
            <PrefsMenu />
            <ZoneSwitch current="candidate" />
          </div>
        </div>
      </header>

      <main className="flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>

      {/* Mobile bottom tabs. 6 items, 44px+ targets. */}
      <nav
        aria-label="main"
        className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        {nav.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn(
                "flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] text-muted-foreground",
                isActive && "font-medium text-primary",
              )
            }
          >
            <n.icon className="size-5" />
            <span className="max-w-full truncate px-1">{t(n.key)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
