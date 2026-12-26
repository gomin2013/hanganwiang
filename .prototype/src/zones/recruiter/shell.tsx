import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router"

import { L } from "@/lib/locale"
import { DashboardShell } from "@/components/dashboard-shell"
import { employerNav } from "@/lib/nav"
import { Button } from "@/components/ui/button"
import { useNotifications } from "@/lib/notifications"
import { supabase } from "@/lib/supabase"

// New applicants waiting (RLS: applications to this employer's own listings), refreshed on every page change.
export function useNewApplicants() {
  const { pathname } = useLocation()
  const [n, setN] = useState(0)
  useEffect(() => {
    supabase!
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "new")
      .then(({ count }) => setN(count ?? 0))
  }, [pathname])
  return n
}


export function RecruiterShell() {
  const fresh = useNewApplicants()
  const { unread } = useNotifications()
  return (
    <DashboardShell
      home="/" // brand = the public job map, same as the seeker's
      groups={employerNav}
      badges={{ "/employer/applicants": fresh, "/employer/notifications": unread }}
      footer={
        <div className="rounded-xl border bg-card p-3">
          <p className="text-xs font-medium">{L("ช่วงทดลอง · ใช้ฟรีทุกอย่าง", "Trial period · everything is free")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{L("ลงประกาศและแปลลาว/พม่า/อังกฤษ ไม่มีค่าใช้จ่าย", "Posting and Lao / Burmese / English translation cost nothing")}</p>
          <Button asChild size="sm" variant="outline" className="mt-3 w-full">
            <Link to="/employer/plans">{L("ดูแพ็กเกจ", "See plans")}</Link>
          </Button>
        </div>
      }
    />
  )
}
