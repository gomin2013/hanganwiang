import {
  Briefcase,
  Building2,
  CreditCard,
  Inbox,
  LayoutDashboard,
  LifeBuoy,
  PlusCircle,
  Star,
  UsersRound,
  Columns3,
} from "lucide-react"
import { Link, NavLink, Outlet, useLocation } from "react-router"

import { BrandMark, PrefsMenu } from "@/components/brand"
import { ZoneSwitch } from "@/components/zone-switch"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { useStore } from "@/lib/store"

type Item = { to: string; label: string; icon: typeof Star; end?: boolean; badge?: boolean }

// Mirrors the disarto reference: grouped nav, collapsible to icons, plan card at the bottom.
const groups: { label: string; items: Item[] }[] = [
  {
    label: "ภาพรวม",
    items: [
      { to: "/r", label: "แดชบอร์ด", icon: LayoutDashboard, end: true },
      { to: "/r/post", label: "ลงประกาศ", icon: PlusCircle },
      { to: "/r/jobs", label: "ประกาศของฉัน", icon: Briefcase },
    ],
  },
  {
    label: "ผู้สมัคร",
    items: [
      { to: "/r/applicants", label: "ผู้สมัคร", icon: Columns3, badge: true },
      { to: "/r/candidates", label: "ค้นหาคน", icon: UsersRound },
      { to: "/r/shortlist", label: "รายชื่อที่สนใจ", icon: Star },
      { to: "/r/inbox", label: "ข้อความ", icon: Inbox },
    ],
  },
  {
    label: "บัญชี",
    items: [
      { to: "/r/company", label: "ข้อมูลร้าน", icon: Building2 },
      { to: "/r/billing", label: "แพ็กเกจ", icon: CreditCard },
      { to: "/r/help", label: "ติดต่อทีมงาน", icon: LifeBuoy },
    ],
  },
]

export function RecruiterShell() {
  const { pipeline, credits } = useStore()
  const { pathname } = useLocation()
  const newCount = pipeline.filter((a) => a.stage === "new").length
  const current = groups.flatMap((g) => g.items).find((i) => (i.end ? pathname === i.to : pathname.startsWith(i.to)))

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <Link to="/r" className="flex items-center gap-2 rounded-lg p-1.5">
            <BrandMark className="size-8 shrink-0" />
            <span className="grid leading-tight group-data-[collapsible=icon]:hidden">
              <span className="text-sm font-semibold">หางานเวียง</span>
              <span className="text-xs text-muted-foreground">ครัวริมโขง</span>
            </span>
          </Link>
        </SidebarHeader>
        <SidebarContent>
          {groups.map((g) => (
            <SidebarGroup key={g.label}>
              <SidebarGroupLabel>{g.label}</SidebarGroupLabel>
              <SidebarMenu>
                {g.items.map((i) => (
                  <SidebarMenuItem key={i.to}>
                    <SidebarMenuButton asChild isActive={current?.to === i.to} tooltip={i.label}>
                      <NavLink to={i.to} end={i.end}>
                        <i.icon />
                        <span>{i.label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                    {i.badge && newCount > 0 && <SidebarMenuBadge className="tabular">{newCount}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter className="group-data-[collapsible=icon]:hidden">
          <div className="rounded-xl border bg-card p-3">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-medium">แพ็กเกจฟรี</span>
              <span className="text-muted-foreground tabular">
                {credits.used}/{credits.total}
              </span>
            </div>
            <Progress value={(credits.used / credits.total) * 100} className="mt-2 h-1.5" />
            <p className="mt-2 text-xs text-muted-foreground">เครดิตปลดล็อกเบอร์ที่ใช้ไป</p>
            <Button asChild size="sm" variant="outline" className="mt-3 w-full">
              <Link to="/r/billing">อัปเกรด</Link>
            </Button>
          </div>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <h1 className="text-sm font-medium">{current?.label}</h1>
          <div className="ml-auto flex items-center gap-1">
            <PrefsMenu />
            <ZoneSwitch current="recruiter" />
          </div>
        </header>
        <div className="flex-1">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
