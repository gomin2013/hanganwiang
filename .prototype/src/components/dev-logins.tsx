// Dev-only panel (App renders it under import.meta.env.DEV): enter any area as any role in one click, no
// username / password (pretend session from lib/auth devSignIn). The real login buttons stay for testing sign-in.
import { Wrench } from "lucide-react"
import { Link, useNavigate } from "react-router"

import { roleKey } from "@/components/account"
import { usePrefs } from "@/lib/prefs"
import { Button } from "@/components/ui/button"
import { homeOf, useAuth, type Role } from "@/lib/auth"
import { useLogin } from "@/zones/login"

const roles: Role[] = ["candidate", "recruiter", "admin"]

export function DevLogins() {
  const { session, role, signOut, devSignIn } = useAuth()
  const openLogin = useLogin()
  const { t } = usePrefs()
  const navigate = useNavigate()
  return (
    <details className="fixed bottom-16 left-4 z-50 w-64 rounded-xl border bg-card text-sm shadow-lg">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 font-medium">
        <Wrench className="size-4 text-primary" />
        Dev
        <span className="ml-auto truncate text-xs font-normal text-muted-foreground">
          {session ? (role ? t(roleKey[role]) : "ยังไม่มีบทบาท") : "ยังไม่เข้า"}
        </span>
      </summary>
      <div className="grid gap-1.5 border-t p-3">
        <p className="text-xs text-muted-foreground">เข้าทันที (ไม่ต้องกรอก)</p>
        <div className="grid grid-cols-3 gap-1.5">
          {roles.map((r) => (
            <Button
              key={r}
              size="sm"
              variant={role === r ? "default" : "outline"}
              onClick={() => {
                devSignIn(r)
                navigate(homeOf[r])
              }}
            >
              {t(roleKey[r])}
            </Button>
          ))}
        </div>
        {session && (
          <Button size="sm" variant="ghost" onClick={() => signOut().then(() => navigate("/"))}>
            ออกจากระบบ
          </Button>
        )}
        <p className="mt-1 border-t pt-2 text-xs text-muted-foreground">หน้าเข้าสู่ระบบจริง</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
          <button className="text-primary hover:underline" onClick={() => openLogin("candidate")}>คนหางาน</button>
          <button className="text-primary hover:underline" onClick={() => openLogin("recruiter")}>นายจ้าง</button>
          <Link className="text-primary hover:underline" to="/admin/login">ทีมงาน</Link>
        </div>
      </div>
    </details>
  )
}
