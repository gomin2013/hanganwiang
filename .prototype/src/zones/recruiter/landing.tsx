// /employer: one address for employers. Signed-in employer -> their dashboard (RecruiterShell). Anyone else ->
// a short intro with "ลงประกาศฟรี", which opens the login modal on the employer tab (like daywork's /services).
import { Camera, ClipboardPaste, Languages, PhoneCall, ShieldCheck, Sparkles } from "lucide-react"
import { Navigate, useLocation } from "react-router"

import { L } from "@/lib/locale"
import { Button } from "@/components/ui/button"
import { homeOf, useAuth } from "@/lib/auth"
import { EmployerAboutPage } from "@/zones/about"
import { HelpPage } from "@/zones/help"
import { CandidateShell } from "@/zones/candidate/shell"
import { useLogin } from "@/zones/login"
import { RecruiterShell } from "@/zones/recruiter/shell"

export function EmployerGate() {
  const { ready, role } = useAuth()
  const { pathname } = useLocation()
  if (!ready) return null
  if (role === "recruiter") return <RecruiterShell />
  if (role) return <Navigate to={homeOf[role]} replace />
  // Guests: the intro and the employer how-to; other employer pages need the employer login first.
  const page = pathname.replace(/\/$/, "")
  if (page !== "/employer" && page !== "/employer/help" && page !== "/employer/about")
    return <Navigate to="/login" replace state={{ tab: "recruiter", from: pathname }} />
  return (
    <CandidateShell employer>
      {page === "/employer" ? <EmployerLanding /> : page === "/employer/about" ? <EmployerAboutPage /> : <HelpPage from="recruiter" guest />}
    </CandidateShell>
  )
}

const steps = [
  { icon: ShieldCheck, title: L("สมัครสมาชิก", "Sign up"), body: L("ด้วย Google, LINE หรืออีเมลกับรหัสผ่าน ใช้เวลาไม่ถึงนาที", "With Google, LINE, or email and password. Takes under a minute") },
  { icon: ClipboardPaste, title: L("ลงประกาศ", "Post a job"), body: L("กรอกเอง วางข้อความเดิมจากเพจ หรืออัปโหลดรูปใบประกาศรับสมัคร ทีมงานช่วยแยกข้อมูลให้", "Fill in the form, paste your old post, or upload a photo of your job notice. The team sorts it into fields for you") },
  { icon: Languages, title: L("ขึ้นเว็บ 4 ภาษา", "Live in 4 languages"), body: L("ทีมงานตรวจ แปลลาว / พม่า / อังกฤษ แล้วขึ้นเว็บ คนหางานส่งเรซูเม่มาสมัคร", "The team checks it, translates it into Lao / Burmese / English and puts it online. Job seekers apply with a résumé") },
]

const points = [
  { icon: Sparkles, title: L("ฟรีช่วงทดลอง", "Free during the trial"), body: L("ลงประกาศและแปลภาษา ไม่มีค่าใช้จ่าย", "Posting and translation cost nothing") },
  { icon: PhoneCall, title: L("ไม่มีคนกลาง", "No middleman"), body: L("ผู้สมัครส่งเรซูเม่ที่ทีมงานตรวจแล้ว คุณโทรกลับเอง ไม่มีค่าหัว ไม่เก็บค่าสมัครงาน", "Applicants send a team-checked résumé and you call them back yourself. No placement fee, no application fee") },
  { icon: Camera, title: L("ไม่ต้องพิมพ์เยอะ", "Little typing"), body: L("มีใบประกาศรับสมัครอยู่แล้ว ถ่ายรูปหรืออัปโหลดส่งมาได้เลย", "Already have a job notice? Take a photo or upload it") },
]

function EmployerLanding() {
  const openLogin = useLogin()
  const post = () => openLogin("recruiter", "/employer/post")
  return (
    <div className="mx-auto grid max-w-5xl gap-14 px-4 py-10 lg:px-6 lg:py-16">
      <section className="grid gap-5">
        <p className="text-sm font-medium text-primary">{L("สำหรับนายจ้าง · ภาคเหนือตอนบน", "For employers · Northern Thailand")}</p>
        <h1 className="max-w-[20ch] text-3xl font-semibold leading-tight tracking-tight md:text-5xl">{L("หาคนทำงานใกล้ร้าน ลงประกาศฟรี", "Find staff near your business. Post for free")}</h1>
        <p className="max-w-[56ch] text-muted-foreground">
          {L(
            "ร้านอาหาร โรงแรม ไร่ สวน ร้านค้า ในเชียงรายและเชียงใหม่ ลงประกาศครั้งเดียว คนหางานเห็นทั้งภาษาไทย ลาว พม่า และอังกฤษ แล้วส่งเรซูเม่มาสมัคร",
            "Restaurants, hotels, farms and shops in Chiang Rai and Chiang Mai: post once, and job seekers read it in Thai, Lao, Burmese or English, then apply with a résumé",
          )}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" className="h-11" onClick={post}>
            {L("ลงประกาศฟรี", "Post a job for free")}
          </Button>
          <Button size="lg" variant="outline" className="h-11" onClick={() => openLogin("recruiter")}>
            {L("เข้าสู่ระบบนายจ้าง", "Employer log in")}
          </Button>
        </div>
      </section>

      <section className="grid gap-4">
        <h2 className="text-lg font-semibold">{L("3 ขั้นตอน", "3 steps")}</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="grid gap-2 rounded-xl border p-5">
              <span className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="grid size-7 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-strong">{i + 1}</span>
                <s.icon className="size-4" />
              </span>
              <span className="font-medium">{s.title}</span>
              <span className="text-sm text-muted-foreground">{s.body}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="grid gap-6 border-t pt-10 md:grid-cols-3">
        {points.map((p) => (
          <div key={p.title} className="grid gap-1.5">
            <p.icon className="size-5 text-primary" />
            <span className="font-medium">{p.title}</span>
            <span className="text-sm text-muted-foreground">{p.body}</span>
          </div>
        ))}
      </section>
    </div>
  )
}
