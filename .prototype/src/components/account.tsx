import { LogIn, LogOut, ShieldCheck } from "lucide-react"
import { Link, useLocation, useNavigate } from "react-router"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MyAvatar } from "@/components/profile-photo"
import type { DashGroup } from "@/components/dashboard-shell"
import { accountName, useAuth, type Role } from "@/lib/auth"
import { candidateNav, employerNav } from "@/lib/nav"
import type { Key } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { useLogin } from "@/zones/login"

export const roleKey = { candidate: "zoneCandidate", recruiter: "zoneRecruiter", admin: "zoneAdmin" } as const satisfies Record<string, Key>

// Each role's own pages, same groups as its dashboard sidebar (lib/nav).
const menus: Record<Role, DashGroup[]> = {
  candidate: candidateNav,
  recruiter: employerNav,
  admin: [{ label: "", items: [{ to: "/admin", label: "backOffice", icon: ShieldCheck }] }],
}

// One account = one role: the menu shows who you are and that role's pages.
export function AccountMenu() {
  const { ready, session, role, signOut } = useAuth()
  const { t, tr } = usePrefs()
  const navigate = useNavigate()
  const openLogin = useLogin()
  // On the employer pages, the login modal opens on the employer tab.
  const tab = useLocation().pathname.startsWith("/employer") ? "recruiter" : "candidate"
  if (!ready) return null
  if (!session)
    return (
      <Button size="sm" className="gap-1.5" onClick={() => openLogin(tab)}>
        <LogIn className="size-3.5" />
        <span className="sr-only sm:not-sr-only">{t("signIn")}</span>
      </Button>
    )
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5" aria-label={t("profile")}>
          <MyAvatar className="-ml-1 size-5" />
          <span className="sr-only sm:not-sr-only">{role ? t(roleKey[role]) : t("profile")}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="truncate text-xs font-normal text-muted-foreground">
          {accountName(session)}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {(role ? menus[role] : []).map((g) => (
          <DropdownMenuGroup key={g.label}>
            {g.items.map((l) => (
              <DropdownMenuItem key={l.to} asChild>
                <Link to={l.to}>
                  <l.icon className="size-4" />
                  {tr(l.label)}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </DropdownMenuGroup>
        ))}
        <DropdownMenuItem onSelect={() => signOut().then(() => navigate(role === "admin" ? "/admin/login" : "/"))}>
          <LogOut className="size-4" />
          {t("signOut")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
