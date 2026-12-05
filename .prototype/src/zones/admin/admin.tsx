import { Activity, Check, CreditCard, Inbox, Settings, ShieldAlert, Trash2, UsersRound } from "lucide-react"
import { useState } from "react"
import { NavLink, Outlet, useLocation } from "react-router"

import { BrandMark, PrefsMenu } from "@/components/brand"
import { ZoneSwitch } from "@/components/zone-switch"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { useStore } from "@/lib/store"
import { cn } from "@/lib/utils"
import { liveJobs } from "@/mock/jobs"
import { candidates, flagged, type Ticket } from "@/mock/people"
import { Empty } from "@/zones/candidate/pages"

const nav = [
  { to: "/a", label: "ภาพรวม", icon: Activity, end: true },
  { to: "/a/support", label: "เรื่องที่ติดต่อมา", icon: Inbox },
  { to: "/a/moderation", label: "ตรวจประกาศ", icon: ShieldAlert },
  { to: "/a/users", label: "ผู้ใช้", icon: UsersRound },
  { to: "/a/billing", label: "รายรับ", icon: CreditCard },
  { to: "/a/settings", label: "ตั้งค่า", icon: Settings },
]

// Icon rail like the disarto dark variant: one person runs this, so it stays compact.
export function AdminShell() {
  const { pathname } = useLocation()
  const { tickets } = useStore()
  const open = tickets.filter((t) => t.status === "new").length
  const current = nav.find((n) => (n.end ? pathname === n.to : pathname.startsWith(n.to)))
  return (
      <div className="flex min-h-[100dvh]">
        <nav aria-label="admin" className="sticky top-0 flex h-[100dvh] w-16 shrink-0 flex-col items-center gap-1 border-r bg-sidebar py-3">
          <BrandMark className="mb-3 size-9" />
          {nav.map((n) => (
            <Tooltip key={n.to}>
              <TooltipTrigger asChild>
                <NavLink
                  to={n.to}
                  end={n.end}
                  aria-label={n.label}
                  // Radix asChild drops NavLink's function className, so pass a string.
                  className={cn(
                    "relative grid size-10 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground",
                    current?.to === n.to && "bg-sidebar-accent text-primary",
                  )}
                >
                  <n.icon className="size-5" />
                  {n.to === "/a/support" && open > 0 && (
                    <span className="absolute top-1 right-1 grid size-4 place-items-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground tabular">{open}</span>
                  )}
                </NavLink>
              </TooltipTrigger>
              <TooltipContent side="right">{n.label}</TooltipContent>
            </Tooltip>
          ))}
        </nav>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b bg-background/90 px-4 backdrop-blur lg:px-6">
            <h1 className="text-sm font-medium">{current?.label}</h1>
            <div className="ml-auto flex items-center gap-1">
              <PrefsMenu />
              <ZoneSwitch current="admin" />
            </div>
          </header>
          <main className="mx-auto w-full max-w-6xl flex-1 p-4 lg:p-6">
            <Outlet />
          </main>
        </div>
      </div>
  )
}

export function OverviewPage() {
  const { tickets } = useStore()
  const kpis = [
    { label: "ประกาศเปิดอยู่", value: liveJobs.length, sub: "อ.เชียงแสน" },
    { label: "คนหางาน", value: candidates.length, sub: "เปิดโปรไฟล์" },
    { label: "เรื่องรอตอบ", value: tickets.filter((t) => t.status !== "closed").length, sub: "เป้า: ตอบใน 1 วัน" },
    { label: "ประกาศรอตรวจ", value: flagged.length, sub: "AI ติดธง" },
  ]
  const langMix = [
    { l: "ไทย", v: 64 },
    { l: "ลาว", v: 21 },
    { l: "พม่า", v: 15 },
  ]
  return (
    <div className="grid gap-6">
      <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border lg:grid-cols-4">
        {kpis.map((k) => (
          <div key={k.label} className="bg-card p-4">
            <dt className="text-xs text-muted-foreground">{k.label}</dt>
            <dd className="mt-1 text-2xl font-semibold tabular">{k.value}</dd>
            <dd className="text-xs text-muted-foreground">{k.sub}</dd>
          </div>
        ))}
      </dl>
      <section className="rounded-xl border p-4">
        <h2 className="text-sm font-semibold">ภาษาที่ผู้ใช้เลือก</h2>
        <div className="mt-3 flex h-3 overflow-hidden rounded-full">
          {langMix.map((x, i) => (
            <div key={x.l} style={{ width: `${x.v}%` }} className={["bg-primary", "bg-primary/60", "bg-primary/30"][i]} />
          ))}
        </div>
        <ul className="mt-3 flex gap-4 text-sm">
          {langMix.map((x, i) => (
            <li key={x.l} className="flex items-center gap-1.5">
              <span className={cn("size-2.5 rounded-full", ["bg-primary", "bg-primary/60", "bg-primary/30"][i])} />
              {x.l} <span className="text-muted-foreground tabular">{x.v}%</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted-foreground">ข้อมูลตัวอย่าง</p>
      </section>
    </div>
  )
}

const ticketTone: Record<Ticket["status"], string> = {
  new: "bg-brand-soft text-brand-strong",
  open: "bg-amber-100 text-amber-900 dark:bg-amber-400/15 dark:text-amber-200",
  closed: "bg-muted text-muted-foreground",
}
const ticketLabel = { new: "ใหม่", open: "กำลังดู", closed: "ปิดแล้ว" }
const langLabel = { th: "ไทย", lo: "ลาว", my: "พม่า" }

export function SupportPage() {
  const { tickets, setTicketStatus } = useStore()
  const [filter, setFilter] = useState<"all" | "candidate" | "recruiter">("all")
  const list = tickets.filter((t) => filter === "all" || t.from === filter)
  return (
    <div>
      <div className="flex gap-1">
        {(["all", "candidate", "recruiter"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "secondary" : "ghost"} onClick={() => setFilter(f)}>
            {{ all: "ทั้งหมด", candidate: "คนหางาน", recruiter: "นายจ้าง" }[f]}
          </Button>
        ))}
      </div>
      <ul className="mt-3 divide-y rounded-xl border">
        {list.map((t) => (
          <li key={t.id} className="grid gap-2 p-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-medium", ticketTone[t.status])}>{ticketLabel[t.status]}</span>
                <p className="font-medium">{t.topic}</p>
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">{t.preview}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t.who} · {t.from === "candidate" ? "คนหางาน" : "นายจ้าง"} · {langLabel[t.lang]}
                {t.lang !== "th" && " (แปลแล้ว)"} · {t.hoursAgo === 0 ? "เมื่อกี้" : `${t.hoursAgo} ชม.ก่อน`}
              </p>
            </div>
            <div className="flex gap-2">
              {t.status !== "closed" && (
                <Button size="sm" variant="outline" onClick={() => setTicketStatus(t.id, "closed")}>
                  <Check className="size-3.5" />ปิดเรื่อง
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function ModerationPage() {
  const [items, setItems] = useState(flagged)
  if (items.length === 0) return <Empty icon={ShieldAlert} title="ไม่มีประกาศรอตรวจ" hint="AI จะติดธงประกาศที่น่าสงสัยมาให้ที่นี่" />
  return (
    <ul className="grid gap-3">
      {items.map((f) => (
        <li key={f.id} className="rounded-xl border p-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="destructive">AI {Math.round(f.ai * 100)}%</Badge>
            <p className="font-medium">{f.jobTitle}</p>
            <span className="text-sm text-muted-foreground">· {f.employer}</span>
          </div>
          <p className="mt-2 text-sm">{f.reason}</p>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="destructive" onClick={() => setItems((x) => x.filter((y) => y.id !== f.id))}>
              <Trash2 className="size-3.5" />ลบประกาศ
            </Button>
            <Button size="sm" variant="outline" onClick={() => setItems((x) => x.filter((y) => y.id !== f.id))}>
              ปล่อยผ่าน
            </Button>
          </div>
        </li>
      ))}
    </ul>
  )
}

export function UsersPage() {
  return (
    <div className="overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
          <tr>
            <th className="p-3 font-medium">ชื่อ</th>
            <th className="p-3 font-medium">ตำบล</th>
            <th className="p-3 font-medium">ภาษา</th>
            <th className="p-3 font-medium">เอกสาร</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {candidates.map((c) => (
            <tr key={c.id}>
              <td className="p-3 font-medium">{c.name}</td>
              <td className="p-3">{c.subdistrict}</td>
              <td className="p-3">{c.langs.join(", ")}</td>
              <td className="p-3">{c.docs}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function AdminBillingPage() {
  return <Empty icon={CreditCard} title="ยังไม่มีรายรับ" hint="เมื่อเปิดรับชำระผ่าน PromptPay ยอดและสลิปจะแสดงที่นี่" />
}

export function SettingsPage() {
  return <Empty icon={Settings} title="ตั้งค่าระบบ" hint="อำเภอที่เปิด, ราคาแพ็กเกจ, ข้อความตอบกลับอัตโนมัติ จะอยู่ที่นี่" />
}
