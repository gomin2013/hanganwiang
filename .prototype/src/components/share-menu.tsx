// "Share" on a job: QR code, copy link, and the apps people here use (LINE, Facebook, WhatsApp), email, or the
// phone's own share sheet. Always the clean job link, without the reader's search filters.
import { Copy, Mail, MessageCircle, QrCode, Share2, Smartphone } from "lucide-react"
import { lazy, Suspense, useState } from "react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { routerBase } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"
import { done, failed } from "@/lib/toast"
import type { Job } from "@/mock/jobs"

const QrDialog = lazy(() => import("@/components/qr-dialog"))

export const jobUrl = (code: string) => `${location.origin}${routerBase}/jobs/${code}`

export const copyLink = (url: string) =>
  navigator.clipboard.writeText(url).then(
    () => done("toastCopied"),
    () => failed(url), // no clipboard permission: show the link so it can be copied by hand
  )

export function ShareMenu({ job, className }: { job: Job; className?: string }) {
  const { t, lang } = usePrefs()
  const [qr, setQr] = useState(false)
  const url = jobUrl(job.code)
  const text = `${job.title[lang]} · ${job.employer}`
  const u = encodeURIComponent(url)
  const both = encodeURIComponent(`${text}\n${url}`)
  const links = [
    { label: "LINE", icon: MessageCircle, href: `https://social-plugins.line.me/lineit/share?url=${u}` },
    { label: "Facebook", icon: Share2, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { label: "WhatsApp", icon: MessageCircle, href: `https://wa.me/?text=${both}` },
    { label: t("email"), icon: Mail, href: `mailto:?subject=${encodeURIComponent(text)}&body=${both}` },
  ]
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="sm" variant="outline" className={className}>
            <Share2 className="size-3.5" />
            {t("share")}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem onSelect={() => setQr(true)}>
            <QrCode className="size-4" />
            {t("shareQr")}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => copyLink(url)}>
            <Copy className="size-4" />
            {t("shareCopy")}
          </DropdownMenuItem>
          {links.map((l) => (
            <DropdownMenuItem key={l.label} asChild>
              <a href={l.href} target="_blank" rel="noopener noreferrer">
                <l.icon className="size-4" />
                {l.label}
              </a>
            </DropdownMenuItem>
          ))}
          {"share" in navigator && (
            <DropdownMenuItem onSelect={() => navigator.share({ title: text, text, url }).catch(() => {})}>
              <Smartphone className="size-4" />
              {t("shareMore")}
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      {qr && (
        <Suspense fallback={null}>
          <QrDialog job={job} url={url} onClose={() => setQr(false)} />
        </Suspense>
      )}
    </>
  )
}
