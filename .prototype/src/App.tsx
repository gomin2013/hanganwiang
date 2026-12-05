import { Building2, Search, ShieldCheck } from "lucide-react"
import { BrowserRouter, Link, Route, Routes } from "react-router"

import { BrandLockup, PrefsMenu } from "@/components/brand"
import { TooltipProvider } from "@/components/ui/tooltip"
import { PrefsProvider, usePrefs } from "@/lib/prefs"
import { StoreProvider } from "@/lib/store"
import * as A from "@/zones/admin/admin"
import * as C from "@/zones/candidate/pages"
import { SearchPage } from "@/zones/candidate/search"
import { CandidateShell } from "@/zones/candidate/shell"
import * as R from "@/zones/recruiter/pages"
import { RecruiterShell } from "@/zones/recruiter/shell"

// Prototype entry: pick a zone. Real app routes by login role.
function ZonePicker() {
  const { t } = usePrefs()
  const zones = [
    { to: "/c", icon: Search, title: t("zoneCandidate"), body: "ค้นหางานบนแผนที่ สมัคร โปรไฟล์ 3 ภาษา" },
    { to: "/r", icon: Building2, title: t("zoneRecruiter"), body: "ลงประกาศ ดูผู้สมัคร ค้นหาคน แพ็กเกจ" },
    { to: "/a", icon: ShieldCheck, title: t("zoneAdmin"), body: "ตอบเรื่องที่ติดต่อ ตรวจประกาศ ภาพรวม" },
  ]
  return (
    <div className="mx-auto grid min-h-[100dvh] max-w-4xl content-center gap-8 px-4 py-10">
      <div className="flex items-center justify-between">
        <BrandLockup sub={t("tagline")} />
        <PrefsMenu />
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {zones.map((z) => (
          <Link key={z.to} to={z.to} className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary">
            <z.icon className="size-6 text-primary" />
            <p className="mt-4 font-semibold">{z.title}</p>
            <p className="mt-1 text-sm text-muted-foreground">{z.body}</p>
          </Link>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">Prototype · ข้อมูลทั้งหมดเป็นตัวอย่าง ไม่มีบุคคลหรือร้านจริง</p>
    </div>
  )
}

export default function App() {
  return (
    <PrefsProvider>
      <StoreProvider>
        <TooltipProvider>
        <BrowserRouter>
          <Routes>
            <Route index element={<ZonePicker />} />
            <Route path="c" element={<CandidateShell />}>
              <Route index element={<SearchPage />} />
              <Route path="jobs/:id" element={<C.JobDetailPage />} />
              <Route path="news" element={<C.NewsPage />} />
              <Route path="applications" element={<C.ApplicationsPage />} />
              <Route path="messages" element={<C.MessagesPage />} />
              <Route path="profile" element={<C.ProfilePage />} />
              <Route path="help" element={<C.HelpPage />} />
            </Route>
            <Route path="r" element={<RecruiterShell />}>
              <Route index element={<R.DashboardPage />} />
              <Route path="post" element={<R.PostJobPage />} />
              <Route path="jobs" element={<R.JobsPage />} />
              <Route path="applicants" element={<R.ApplicantsPage />} />
              <Route path="candidates" element={<R.CandidatesPage />} />
              <Route path="shortlist" element={<R.ShortlistPage />} />
              <Route path="inbox" element={<R.InboxPage />} />
              <Route path="company" element={<R.CompanyPage />} />
              <Route path="billing" element={<R.BillingPage />} />
              <Route path="help" element={<C.HelpPage from="recruiter" />} />
            </Route>
            <Route path="a" element={<A.AdminShell />}>
              <Route index element={<A.OverviewPage />} />
              <Route path="support" element={<A.SupportPage />} />
              <Route path="moderation" element={<A.ModerationPage />} />
              <Route path="translate" element={<A.TranslatePage />} />
              <Route path="users" element={<A.UsersPage />} />
              <Route path="billing" element={<A.AdminBillingPage />} />
              <Route path="settings" element={<A.SettingsPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
        </TooltipProvider>
      </StoreProvider>
    </PrefsProvider>
  )
}
