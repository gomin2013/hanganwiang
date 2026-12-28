import { Building2, Search } from "lucide-react"
import type { ReactNode } from "react"
import { NavLink, Outlet, useLocation } from "react-router"

import { BrandLockup, PrefsMenu } from "@/components/brand"
import { NotificationBell } from "@/components/notification-bell"
import { AccountMenu } from "@/components/account"
import { SiteFooter } from "@/components/site-footer"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { usePrefs } from "@/lib/prefs"

// Public shell for everyone (home = job search). No menu: search = the logo, saved / account = the user menu,
// news / help / contact / privacy / terms = the footer. children: /employer's intro reuses it outside the route tree.
export function CandidateShell({ children, employer = false }: { children?: ReactNode; employer?: boolean }) {
  const { t } = usePrefs()
  const { session } = useAuth()
  // Every public page ends with the footer, except the full-height map search (its list view adds its own).
  const search = useLocation().pathname === "/"
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-4 lg:px-6">
          <NavLink to="/" className="shrink-0">
            <BrandLockup sub={t("place")} />
          </NavLink>
          {/* Signed in = one role per account (ADR-011), so no side switch. */}
          {!session && <Button asChild size="sm" variant="outline" className="gap-1.5">
            {/* Switch side: the employer intro points back to the job seekers' site. */}
            {employer ? (
              <NavLink to="/">
                <Search className="size-3.5" />
                <span className="sr-only sm:not-sr-only">{t("forSeekers")}</span>
              </NavLink>
            ) : (
              <NavLink to="/employer">
                <Building2 className="size-3.5" />
                <span className="sr-only sm:not-sr-only">{t("forEmployers")}</span>
              </NavLink>
            )}
          </Button>}
          <div className="ml-auto flex items-center gap-1.5">
            <PrefsMenu />
            <NotificationBell />
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="flex-1">{children ?? <Outlet />}</main>
      {!search && <SiteFooter employer={employer} />}
    </div>
  )
}
