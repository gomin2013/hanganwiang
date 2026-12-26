// Team sign-in at /admin/login: email + password only (accounts from `mise run admin`), kept apart from the
// public /login (Google / email link). Same look as the rest of the site (theme tokens, blue accent).
import { ArrowLeft, LockKeyhole, ShieldCheck } from "lucide-react"
import { useRef, useState } from "react"
import { Link, Navigate } from "react-router"

import { Captcha, type CaptchaApi } from "@/components/captcha"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PasswordInput } from "@/components/ui/password-input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/lib/auth"
import { supabase } from "@/lib/supabase"

export default function AdminLoginPage() {
  const { ready, session, role, signOut } = useAuth()
  const [email, setEmail] = useState("")
  const [pw, setPw] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const captcha = useRef<CaptchaApi>(null)

  if (!ready) return null
  if (session && role === "admin") return <Navigate to="/admin" replace />

  const submit = async () => {
    if (!supabase) return setError("ยังไม่ได้เชื่อม Supabase (ไม่มี env)")
    setBusy(true)
    setError("")
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw, options: { captchaToken: await captcha.current?.take() } })
    setBusy(false)
    if (error) setError(/captcha/i.test(error.message) ? "ยืนยันว่าไม่ใช่บอทไม่สำเร็จ ลองอีกครั้ง หรือโหลดหน้านี้ใหม่" : "อีเมลหรือรหัสผ่านไม่ถูกต้อง")
  }

  return (
    <div className="grid min-h-dvh place-items-center bg-background px-4 py-10">
      <div className="grid w-full max-w-sm gap-6">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-brand-soft">
            <ShieldCheck className="size-5 text-primary" />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">หางานเวียง · หลังบ้าน</p>
            <h1 className="text-lg font-semibold">เข้าสู่ระบบทีมงาน</h1>
          </div>
        </div>

        {session ? (
          // Signed in, but not as the team (a job seeker or employer opened this URL).
          <div className="grid gap-3 rounded-xl border bg-card p-5">
            <p className="text-sm text-muted-foreground">บัญชีนี้ไม่ใช่บัญชีทีมงาน ออกจากระบบก่อนแล้วเข้าด้วยบัญชีทีมงาน</p>
            <Button variant="secondary" onClick={() => signOut()}>
              ออกจากระบบ
            </Button>
          </div>
        ) : (
          <form className="grid gap-4 rounded-xl border bg-card p-5 shadow-sm" onSubmit={(e) => (e.preventDefault(), submit())}>
            <div className="grid gap-2">
              <Label htmlFor="email">อีเมล</Label>
              <Input id="email" type="email" required autoComplete="username" placeholder="name@email.com" className="h-11" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pw">รหัสผ่าน</Label>
              <PasswordInput id="pw" required autoComplete="current-password" className="h-11" value={pw} onChange={(e) => setPw(e.target.value)} />
            </div>
            <Captcha api={captcha} />
            <Button type="submit" size="lg" className="h-11" disabled={busy || !email.trim() || !pw}>
              <LockKeyhole className="size-4" />
              เข้าสู่ระบบ
            </Button>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </form>
        )}

        <Link to="/" className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-3.5" />
          กลับหน้าเว็บ
        </Link>
      </div>
    </div>
  )
}
