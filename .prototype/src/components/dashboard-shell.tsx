import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import { Link, NavLink, Outlet, useLocation } from "react-router"

import { NotificationBell } from "@/components/notification-bell"
import { BrandMark, PrefsMenu } from "@/components/brand"
import { AccountMenu } from "@/components/account"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { accountName, useAuth } from "@/lib/auth"
import { usePrefs } from "@/lib/prefs"

// label: an i18n key (translated), or plain Thai text for areas not translated yet (employer, team).
export type DashItem = { to: string; label: string; icon: LucideIcon; end?: boolean }
export type DashGroup = { label: string; items: DashItem[] }

// Signed-in area for one role (employer /employer, job seeker /account): grouped sidebar that collapses to
// icons, a card at the bottom, page title in the top bar. Mirrors the disarto reference.
// badges: unread counts by item path (e.g. new applicants), shown as a pill.
export function DashboardShell({ home, groups, footer, badges = {} }: { home: string; groups: DashGroup[]; footer?: ReactNode; badges?: Record<string, number> }) {
  const { session } = useAuth()
  const { t, tr } = usePrefs()
  const { pathname } = useLocation()
  const current = groups.flatMap((g) => g.items).find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <Link to={home} className="flex items-center gap-2 rounded-lg p-1.5">
            <BrandMark className="size-8 shrink-0" />
            <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold">{t("brand")}</span>
              <span className="truncate text-xs text-muted-foreground">{accountName(session)}</span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          {groups.map((g) => (
            <SidebarGroup key={g.label}>
              <SidebarGroupLabel>{tr(g.label)}</SidebarGroupLabel>
              <SidebarMenu>
                {g.items.map((i) => (
                  <SidebarMenuItem key={i.to}>
                    <SidebarMenuButton asChild isActive={current?.to === i.to} tooltip={tr(i.label)}>
                      <NavLink to={i.to} end={i.end}>
                        <i.icon />
                        <span>{tr(i.label)}</span>
                        {badges[i.to] > 0 && (
                          <span className="ml-auto rounded-full bg-primary px-1.5 text-[11px] leading-5 font-semibold text-primary-foreground tabular-nums">
                            {badges[i.to]}
                          </span>
                        )}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        {footer && <SidebarFooter className="group-data-[collapsible=icon]:hidden">{footer}</SidebarFooter>}
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <h1 className="text-sm font-medium">{current && tr(current.label)}</h1>
          <div className="ml-auto flex items-center gap-1">
            <PrefsMenu />
            <NotificationBell />
            <AccountMenu />
          </div>
        </header>
        <div className="flex-1">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
