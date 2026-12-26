// Quick view: the job page in a side panel over the map, so the list stays put (same idea as inhouse-ats
// side_panel_controller). Desktop only; phones and cmd/ctrl-click open the full page. URL /jobs/<code> (shareable; the
// link opens the full page for others),
// previous / next through the shown list, Esc or a click outside closes. Motion: GSAP, off for reduced motion.
import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ChevronDown, ChevronUp, ExternalLink, X } from "lucide-react"
import { useEffect, useRef } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { usePrefs } from "@/lib/prefs"
import { JobDetail } from "@/zones/candidate/pages"

gsap.registerPlugin(useGSAP)

export const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Open in the panel only for a plain click on a wide screen.
export const opensInPanel = (e: React.MouseEvent) =>
  !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) && window.matchMedia("(min-width: 768px)").matches

export function JobPanel({
  code,
  codes,
  onOpen,
  onClose,
}: {
  code: string
  codes: string[] // the list as shown, for previous / next
  onOpen: (code: string) => void
  onClose: () => void
}) {
  const { t } = usePrefs()
  const panel = useRef<HTMLElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const at = codes.indexOf(code)

  // Slide in once; the close animation runs before onClose removes the panel.
  const { contextSafe } = useGSAP(() => {
    gsap.from(panel.current, { xPercent: 100, duration: still() ? 0 : 0.45, ease: "power3.out" })
    closeBtn.current?.focus({ preventScroll: true })
  })
  const close = contextSafe(() => {
    gsap.to(panel.current, { xPercent: 100, duration: still() ? 0 : 0.3, ease: "power2.in", onComplete: onClose })
  })

  // Each job: content rises in, scroll back to the top.
  useGSAP(
    () => {
      body.current?.scrollTo({ top: 0 })
      gsap.from(body.current, { autoAlpha: 0, y: 12, duration: still() ? 0 : 0.35, ease: "power2.out" })
    },
    { dependencies: [code] },
  )

  useEffect(() => {
    // The share menu and QR dialog sit outside the panel's element: a click or Esc there is theirs.
    const overlay = () => document.querySelector("[data-slot=dropdown-menu-content], [data-slot=dialog-content]")
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !overlay()) close()
    }
    // Outside = not the panel and not a job card (a card click switches the job instead).
    const onDown = (e: PointerEvent) => {
      const el = e.target as Element
      if (!overlay() && !panel.current?.contains(el) && !el.closest("[data-job-card]")) close()
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
    }
  }, [close])

  return (
    <aside
      ref={panel}
      aria-label={t("aboutJob")}
      className="fixed top-14 right-0 bottom-0 z-30 flex flex-col border-l bg-background shadow-[-12px_0_32px_-16px_rgb(0_40_100/0.25)]"
      // Wide: covers everything right of the job list (list column 440px inside the 1600px-wide layout), at least 36rem.
      style={{ width: "max(min(36rem, 100vw), calc(100vw - 440px - max(0px, (100vw - 1600px) / 2)))" }}
    >
      <div className="flex items-center gap-1 border-b px-3 py-2">
        <Button size="icon" variant="ghost" disabled={at <= 0} onClick={() => onOpen(codes[at - 1])} aria-label={t("prev")}>
          <ChevronUp className="size-4" />
        </Button>
        <Button size="icon" variant="ghost" disabled={at < 0 || at >= codes.length - 1} onClick={() => onOpen(codes[at + 1])} aria-label={t("next")}>
          <ChevronDown className="size-4" />
        </Button>
        {at >= 0 && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {at + 1} / {codes.length}
          </span>
        )}
        <Button asChild size="sm" variant="ghost" className="ml-auto gap-1.5">
          <Link to={`/jobs/${code}`}>
            <ExternalLink className="size-3.5" />
            {t("view")}
          </Link>
        </Button>
        <Button ref={closeBtn} size="icon" variant="ghost" onClick={close} aria-label={t("cancel")}>
          <X className="size-4" />
        </Button>
      </div>
      <div ref={body} className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
        <JobDetail key={code} code={code} panel />
      </div>
    </aside>
  )
}
