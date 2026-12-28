// Mock screens for the help demos (components/help-demo.tsx). Plain HTML copies of our UI with made-up jobs:
// cheap to keep in step with the real pages, no screenshots per language. data-mark = what the step frames.
import { Bookmark, Check, Clock, Map as MapIcon, MapPin, QrCode, Search, Send, Share2 } from "lucide-react"
import type { ReactNode } from "react"

import { L } from "@/lib/locale"
import type { DemoStep, SceneProps } from "@/components/help-demo"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"

type Scene = (s: SceneProps) => ReactNode

const Chip = ({ on, children, mark }: { on?: boolean; children: ReactNode; mark?: string }) => (
  <span data-mark={mark} className={cn("rounded-full border px-2.5 py-1 text-xs", on && "border-primary bg-primary text-primary-foreground")}>
    {children}
  </span>
)

const Card = ({ title, shop, wage, mark, active }: { title: string; shop: string; wage: string; mark?: string; active?: boolean }) => (
  <div data-mark={mark} className={cn("rounded-lg border p-2.5 transition-colors", active && "border-primary bg-brand-soft/40")}>
    <div className="flex justify-between gap-2">
      <p className="font-medium">{title}</p>
      <p className="font-semibold text-brand-strong">{wage}</p>
    </div>
    <p className="text-xs text-muted-foreground">{shop}</p>
    <p className="mt-1 flex items-center gap-1 text-[11px] text-muted-foreground">
      <MapPin className="size-3" /> ต.เวียง · <Clock className="size-3" /> 2 วัน
    </p>
  </div>
)

const Btn = ({ children, mark, pressed, outline }: { children: ReactNode; mark?: string; pressed?: boolean; outline?: boolean }) => (
  <span
    data-mark={mark}
    className={cn(
      "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-transform",
      outline ? "border" : "bg-primary text-primary-foreground",
      pressed && "scale-95",
    )}
  >
    {children}
  </span>
)

// The QR card the share menu opens (components/qr-dialog.tsx), small.
const QrCard = ({ title, hint }: { title: string; hint: string }) => (
  <div className="grid w-32 justify-items-center gap-1.5 rounded-xl bg-linear-to-br from-[#0b72ff] to-[#0a3f9c] p-3 text-center text-white">
    <span className="grid justify-items-center rounded-lg bg-white p-2 text-[#0a3f9c]">
      <QrCode className="size-16" />
      <span className="mt-1 text-[10px] font-semibold">{title}</span>
    </span>
    <span className="text-[10px]">{hint}</span>
  </div>
)

export function useCandidateDemo(): { steps: DemoStep[]; scenes: Record<string, Scene> } {
  const { t } = usePrefs()
  const job = (
    <div>
      <p className="text-base font-semibold">พนักงานเสิร์ฟ</p>
      <p className="text-xs text-muted-foreground">ร้านอาหารริมโขง · ต.เวียง</p>
      <p className="mt-2 text-lg font-semibold text-brand-strong">400 ฿ {t("perDay")}</p>
      <div className="mt-2 grid gap-1 text-xs text-muted-foreground">
        <p>{t("hours")}: 10:00-20:00</p>
        <p>{t("docsAccepted")}: {t("thaiId")}, {t("pinkCard")}</p>
      </div>
    </div>
  )
  return {
    steps: [
      { scene: "search", mark: "search", title: t("guide1"), body: t("guide1b"), type: "เสิร์ฟ" },
      { scene: "list", mark: "card", title: t("guide2"), body: t("guide2b") },
      { scene: "job", mark: "call", title: t("guide3"), body: t("guide3b"), done: true },
      { scene: "job", mark: "save", title: t("guide4"), body: t("guide4b") },
      { scene: "share", mark: "share", title: t("guide5"), body: t("guide5b"), done: true },
    ],
    scenes: {
      search: ({ clicked, typed }) => (
        <div className="grid gap-3">
          <div data-mark="search" className="flex items-center gap-2 rounded-lg border px-3 py-2">
            <Search className="size-4 text-muted-foreground" />
            <span className={clicked ? "" : "text-muted-foreground"}>{clicked ? typed : t("searchPlaceholder")}</span>
            {clicked && <span className="h-4 w-px animate-pulse bg-foreground" />}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Chip on>{t("all")}</Chip>
            <Chip>{t("daily")}</Chip>
            <Chip>{t("parttime")}</Chip>
            <Chip>{t("fulltime")}</Chip>
            <span className="ml-auto flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs">
              <MapIcon className="size-3" /> {t("map")}
            </span>
          </div>
          <div className={cn("grid gap-2 transition-opacity", typed === "เสิร์ฟ" ? "opacity-100" : "opacity-40")}>
            <Card title="พนักงานเสิร์ฟ" shop="ร้านอาหารริมโขง" wage="400 ฿" />
            <Card title="พนักงานเสิร์ฟ" shop="ร้านอาหารไนท์บาซาร์" wage="55 ฿" />
          </div>
        </div>
      ),
      list: ({ clicked }) => (
        <div className="grid gap-2">
          <p className="text-xs text-muted-foreground">{t("jobsFound")} · 3</p>
          <Card mark="card" title="พนักงานเสิร์ฟ" shop="ร้านอาหารริมโขง" wage="400 ฿" active={clicked} />
          <Card title="บาริสต้า" shop="ร้านกาแฟ" wage="60 ฿" />
          <Card title="คนงานสวน" shop="สวนลำไย" wage="350 ฿" />
        </div>
      ),
      share: ({ clicked }) => (
        <div className="flex items-start justify-between gap-3">
          {job}
          <div className="grid justify-items-end gap-3">
            <Btn mark="share" outline pressed={clicked}><Share2 className="size-3.5" /> {t("share")}</Btn>
            {clicked && <QrCard title="พนักงานเสิร์ฟ" hint={t("qrHint")} />}
          </div>
        </div>
      ),
      job: ({ clicked, mark }) => (
        <div className="grid h-full content-between">
          <div className="flex items-start justify-between gap-3">
            {job}
            <span data-mark="save" className="grid size-8 place-items-center rounded-lg border">
              <Bookmark className={cn("size-4", clicked && mark === "save" && "fill-primary text-primary")} />
            </span>
          </div>
          <div className="flex gap-2">
            <Btn mark="call" pressed={clicked && mark === "call"}>
              <Send className="size-3.5" /> {clicked && mark === "call" ? t("applied") : t("applySend")}
            </Btn>
          </div>
        </div>
      ),
    },
  }
}

// Employer side: Thai or English (L), same as the rest of /employer.
export function useEmployerDemo(): { steps: DemoStep[]; scenes: Record<string, Scene> } {
  return {
    steps: [
      { scene: "login", mark: "tab", title: L("เข้าสู่ระบบ", "Log in"), body: L("กดเข้าสู่ระบบ เลือกแท็บ \"สำหรับนายจ้าง\" แล้วเข้าด้วย Google, LINE หรืออีเมล", "Press Log in, choose the \"For employers\" tab, then use Google, LINE or email") },
      { scene: "post", mark: "submit", done: true, title: L("กรอกประกาศแล้วส่ง", "Fill in and submit"), body: L("กรอกตำแหน่ง ค่าจ้าง เวลาทำงาน และเบอร์โทร (ชื่อร้านและที่ตั้งดึงจาก \"บัญชีของฉัน\") หรือวางข้อความเดิม / อัปโหลดรูปใบประกาศ ให้ทีมงานทำให้", "Enter the position, wage, hours and phone (business name and location come from \"My account\"), or paste your old post / upload a photo of the notice and let the team do it") },
      { scene: "review", mark: "langs", title: L("ทีมงานตรวจและแปล", "The team checks and translates"), body: L("เราตรวจว่าประกาศครบและไม่ผิดกฎหมาย แล้วแปลเป็นภาษาลาว พม่า หรืออังกฤษตามที่คุณเลือกให้ฟรี ประกาศขึ้นเว็บ คนหางานส่งเรซูเม่มาสมัคร แจ้งเตือนที่เมนู \"ผู้สมัคร\"", "We check the listing is complete and legal, translate it into the Lao, Burmese or English you picked for free, and put it online. Job seekers apply with a résumé and you are notified under \"Applicants\""), click: false },
      { scene: "share", mark: "share", done: true, title: L("แชร์ประกาศ หรือติด QR หน้าร้าน", "Share it, or put up a QR code"), body: L("กด \"แชร์\" ใน \"ประกาศของฉัน\" ส่งลิงก์ทาง LINE หรือ Facebook หรือบันทึก QR code ไปพิมพ์ติดหน้าร้าน", "Press \"Share\" under \"My listings\" to send the link by LINE or Facebook, or save the QR code and print it for the shop front") },
      { scene: "mine", mark: "close", done: true, title: L("ปิดรับเมื่อได้คนแล้ว", "Close it once hired"), body: L("ดูเรซูเม่และโทรกลับผู้สมัครในเมนู \"ผู้สมัคร\" ได้คนแล้วปิดประกาศในเมนู \"ประกาศของฉัน\"", "Read résumés and call applicants back under \"Applicants\". Once hired, close the listing under \"My listings\"") },
    ],
    scenes: {
      login: ({ clicked }) => (
        <div className="mx-auto grid max-w-72 gap-3 rounded-xl border p-4 shadow-sm">
          <p className="text-center font-semibold">{L("เข้าสู่ระบบ", "Log in")}</p>
          <div className="grid grid-cols-2 rounded-lg bg-muted p-1 text-center text-xs">
            <span className={cn("rounded-md py-1", !clicked && "bg-background shadow-sm")}>{L("หางาน", "Find a job")}</span>
            <span data-mark="tab" className={cn("rounded-md py-1", clicked && "bg-background font-medium shadow-sm")}>
              {L("สำหรับนายจ้าง", "For employers")}
            </span>
          </div>
          <span className="rounded-lg border py-1.5 text-center text-xs">{L("เข้าด้วย Google", "Continue with Google")}</span>
          <span className="rounded-lg border py-1.5 text-center text-xs text-muted-foreground">{L("อีเมล · รหัสผ่าน", "Email · password")}</span>
        </div>
      ),
      post: ({ clicked }) => (
        <div className="grid gap-2">
          {[
            [L("ตำแหน่ง", "Position"), L("พนักงานเสิร์ฟ", "Waiter")],
            [L("ค่าจ้าง", "Wage"), L("400 บาท / วัน", "400 baht / day")],
            [L("เวลาทำงาน", "Hours"), "10:00-20:00"],
            [L("เบอร์โทร", "Phone"), "08x-xxx-xxxx"],
          ].map(([l, v]) => (
            <div key={l} className="grid grid-cols-[5.5rem_1fr] items-center gap-2">
              <span className="text-xs text-muted-foreground">{l}</span>
              <span className="rounded-md border px-2 py-1">{v}</span>
            </div>
          ))}
          <div className="mt-1 flex items-center gap-2">
            <Btn mark="submit" pressed={clicked}>{L("ส่งประกาศ", "Submit listing")}</Btn>
            {clicked && (
              <span className="flex items-center gap-1 text-xs text-emerald-700 dark:text-emerald-400">
                <Check className="size-3.5" /> {L("ส่งแล้ว รอทีมงานตรวจ", "Sent, waiting for the team")}
              </span>
            )}
          </div>
        </div>
      ),
      review: () => (
        <div className="grid gap-2 rounded-lg border p-3">
          <div className="flex items-center gap-2">
            <span className="rounded-md bg-emerald-100 px-1.5 py-0.5 text-[11px] text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">{L("ขึ้นเว็บแล้ว", "Online")}</span>
            <p className="font-medium">{L("พนักงานเสิร์ฟ", "Waiter")}</p>
          </div>
          <div data-mark="langs" className="grid gap-1 text-xs">
            <p><b className="inline-block w-7">TH</b> พนักงานเสิร์ฟ</p>
            <p><b className="inline-block w-7">LO</b> ພະນັກງານເສີບ</p>
            <p><b className="inline-block w-7">MY</b> စားပွဲထိုး</p>
            <p><b className="inline-block w-7">EN</b> Waiter / Waitress</p>
          </div>
        </div>
      ),
      share: ({ clicked }) => (
        <div className="grid gap-3">
          <p className="font-medium">{L("ประกาศของฉัน", "My listings")}</p>
          <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
            <div>
              <p className="font-medium">{L("พนักงานเสิร์ฟ", "Waiter")}</p>
              <p className="text-xs text-muted-foreground">{L("เปิดรับ", "Open")}</p>
            </div>
            <Btn mark="share" outline pressed={clicked}><Share2 className="size-3.5" /> {L("แชร์", "Share")}</Btn>
          </div>
          {clicked && <div className="justify-self-end"><QrCard title={L("พนักงานเสิร์ฟ", "Waiter")} hint={L("สแกนเพื่อดูงานนี้", "Scan to see this job")} /></div>}
        </div>
      ),
      mine: ({ clicked }) => (
        <div className="grid gap-2">
          <p className="font-medium">{L("ประกาศของฉัน", "My listings")}</p>
          <div className="flex items-center justify-between gap-2 rounded-lg border p-3">
            <div>
              <p className="font-medium">{L("พนักงานเสิร์ฟ", "Waiter")}</p>
              <p className="text-xs text-muted-foreground">{clicked ? L("ปิดรับแล้ว", "Closed") : L("เปิดรับ", "Open")}</p>
            </div>
            <Btn mark="close" outline pressed={clicked}>{clicked ? L("ปิดแล้ว", "Closed") : L("ปิดรับ", "Close")}</Btn>
          </div>
        </div>
      ),
    },
  }
}
