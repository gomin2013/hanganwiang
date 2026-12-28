// QR card for a job, like the profile QR in Instagram / Telegram: pick a colour, save it as a picture, print it for
// the shop front. One canvas is both the preview and the saved file, so they always match.
import encodeQR from "qr"
import { Copy, Download } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { copyLink } from "@/components/share-menu"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"
import { wageLabel, type Job } from "@/mock/jobs"
import { unitKey } from "@/components/job-card"

// [gradient from, gradient to, QR colour]. The QR colour stays dark on white: phones need the contrast.
const themes = [
  ["#0b72ff", "#0a3f9c", "#0a3f9c"],
  ["#0f9d74", "#065f46", "#065f46"],
  ["#f97316", "#b4320b", "#9a2f0c"],
  ["#d946ef", "#6d28d9", "#5b21b6"],
  ["#334155", "#0f172a", "#0f172a"],
] as const

const W = 1080
const H = 1440
const FONT = '"Plus Jakarta Sans Variable", "Noto Sans Thai Variable", "Noto Sans Lao Variable", "Noto Sans Myanmar Variable", sans-serif'

// Thai, Lao and Burmese have no spaces between words: break lines at the browser's word boundaries.
function wrap(ctx: CanvasRenderingContext2D, text: string, max: number, lang: string, lines = 2) {
  const out = [""]
  for (const { segment } of new Intl.Segmenter(lang, { granularity: "word" }).segment(text)) {
    const last = out[out.length - 1]
    if (!last || ctx.measureText(last + segment).width <= max) out[out.length - 1] = last + segment
    else out.push(segment.trimStart())
  }
  if (out.length > lines) out.splice(lines - 1, out.length, out.slice(lines - 1).join(""))
  return out.map((l) => {
    if (ctx.measureText(l).width <= max) return l
    let s = l
    while (s && ctx.measureText(`${s}…`).width > max) s = s.slice(0, -1)
    return `${s}…`
  })
}

function draw(ctx: CanvasRenderingContext2D, o: { url: string; theme: (typeof themes)[number]; title: string; sub: string; wage: string; brand: string; hint: string; lang: string; logo: HTMLImageElement | null }) {
  const [from, to, ink] = o.theme
  const box = (x: number, y: number, w: number, h: number, r: number, fill: string | CanvasGradient) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, r)
    ctx.fillStyle = fill
    ctx.fill()
  }
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, from)
  bg.addColorStop(1, to)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)
  box(110, 110, 860, 1090, 64, "#fff")

  // Highest error correction: the logo in the middle hides a few modules.
  // border 1 is the smallest the library takes; the white card is the quiet zone, so cut it off.
  const m = encodeQR(o.url, "raw", { ecc: "high", border: 1 }).slice(1, -1).map((row) => row.slice(1, -1))
  const n = m.length
  const size = 700
  const c = size / n
  const x0 = (W - size) / 2
  const y0 = 190
  const eye = (r: number, col: number) => (r < 7 && col < 7) || (r < 7 && col >= n - 7) || (r >= n - 7 && col < 7)
  const hole = Math.floor(n * 0.11) // half width of the logo's gap, in modules
  const mid = (n - 1) / 2
  ctx.fillStyle = ink
  ctx.beginPath()
  m.forEach((row, r) =>
    row.forEach((on, col) => {
      if (!on || eye(r, col) || (Math.abs(r - mid) <= hole && Math.abs(col - mid) <= hole)) return
      const x = x0 + (col + 0.5) * c
      const y = y0 + (r + 0.5) * c
      ctx.moveTo(x + c * 0.46, y)
      ctx.arc(x, y, c * 0.46, 0, Math.PI * 2)
    }),
  )
  ctx.fill()
  for (const [r, col] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
    const x = x0 + col * c
    const y = y0 + r * c
    box(x, y, 7 * c, 7 * c, 2 * c, ink)
    box(x + c, y + c, 5 * c, 5 * c, 1.3 * c, "#fff")
    box(x + 2 * c, y + 2 * c, 3 * c, 3 * c, 0.9 * c, ink)
  }
  if (o.logo) {
    const s = (hole * 2 + 1) * c * 0.88
    ctx.save()
    ctx.beginPath()
    ctx.roundRect(W / 2 - s / 2, y0 + size / 2 - s / 2, s, s, s * 0.24)
    ctx.clip()
    ctx.drawImage(o.logo, W / 2 - s / 2, y0 + size / 2 - s / 2, s, s)
    ctx.restore()
  }

  const text = (s: string, y: number, px: number, weight: number, fill: string) => {
    ctx.font = `${weight} ${px}px ${FONT}`
    ctx.fillStyle = fill
    ctx.fillText(wrap(ctx, s, 760, o.lang, 1)[0], W / 2, y)
  }
  ctx.textAlign = "center"
  ctx.textBaseline = "alphabetic"
  ctx.font = `700 50px ${FONT}`
  const title = wrap(ctx, o.title, 760, o.lang)
  ctx.fillStyle = ink
  title.forEach((l, i) => ctx.fillText(l, W / 2, 975 + i * 66))
  const y = 975 + (title.length - 1) * 66
  text(o.sub, y + 56, 34, 400, "#475569")
  text(o.wage, y + 110, 38, 700, "#0f172a")
  text(o.brand, 1290, 52, 700, "#fff")
  text(o.hint, 1350, 34, 400, "rgb(255 255 255 / 0.85)")
}

export default function QrDialog({ job, url, onClose }: { job: Job; url: string; onClose: () => void }) {
  const { t, lang } = usePrefs()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [theme, setTheme] = useState(0)
  const title = job.title[lang]
  const wage = `${wageLabel(job)}${t(unitKey[job.unit])}`

  useEffect(() => {
    let current = true
    const logo = new Image()
    logo.src = `${import.meta.env.BASE_URL}icon-192.png`
    const words = `${title}${job.employer}${wage}${t("brand")}${t("qrHint")}`
    // Canvas does not wait for web fonts: load the subsets these words need first.
    Promise.allSettled([logo.decode(), ...[400, 700].map((w) => document.fonts.load(`${w} 40px ${FONT}`, words))]).then(([img]) => {
      const ctx = canvas.current?.getContext("2d")
      if (!current || !ctx) return
      draw(ctx, { url, theme: themes[theme], title, sub: job.employer, wage, brand: t("brand"), hint: t("qrHint"), lang, logo: img.status === "fulfilled" ? logo : null })
      canvas.current!.dataset.ready = "true"
    })
    return () => {
      current = false
    }
  }, [url, theme, title, wage, job.employer, lang, t])

  const save = () =>
    canvas.current!.toBlob((b) => {
      if (!b) return
      const a = document.createElement("a")
      a.href = URL.createObjectURL(b)
      a.download = `hanganwiang-${job.code}.png`
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 10_000)
    }, "image/png")

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[calc(100dvh-1rem)] grid-cols-1 justify-items-center overflow-y-auto">
        <DialogTitle className="justify-self-start">{t("shareQr")}</DialogTitle>
        <DialogDescription className="sr-only">{t("qrHint")}</DialogDescription>
        <canvas ref={canvas} width={W} height={H} role="img" aria-label={`${t("shareQr")}: ${title}`} className="aspect-[3/4] max-h-[62dvh] max-w-full rounded-2xl bg-muted" />
        <div className="flex gap-2" role="group" aria-label={t("qrColour")}>
          {themes.map(([from, to], i) => (
            <button
              key={from}
              type="button"
              aria-label={`${t("qrColour")} ${i + 1}`}
              aria-pressed={i === theme}
              onClick={() => setTheme(i)}
              className={cn("size-9 rounded-full ring-offset-2 ring-offset-popover", i === theme && "ring-2 ring-primary")}
              style={{ background: `linear-gradient(135deg, ${from}, ${to})` }}
            />
          ))}
        </div>
        <div className="grid w-full grid-cols-2 gap-2">
          <Button variant="outline" className="h-10" onClick={() => copyLink(url)}>
            <Copy className="size-4" />
            {t("shareCopy")}
          </Button>
          <Button className="h-10" onClick={save}>
            <Download className="size-4" />
            {t("qrSave")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
