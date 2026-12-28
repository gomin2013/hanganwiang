// LINE / Messenger input with hints for the writer, and the reader's buttons (lib/contact.ts has the rules).
import encodeQR from "qr"
import { ExternalLink, QrCode } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import { LineLogo, MessengerLogo } from "@/components/brand-logos"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { lineOf, messengerOf, parseLine, parseMessenger } from "@/lib/contact"
import type { Key } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"

export function Qr({ text, className }: { text: string; className?: string }) {
  const m = encodeQR(text, "raw", { border: 2 })
  const d = m.flatMap((row, y) => row.map((on, x) => (on ? `M${x} ${y}h1v1h-1z` : ""))).join("")
  return (
    <svg viewBox={`0 0 ${m.length} ${m.length}`} role="img" aria-label="QR" className={cn("size-28 rounded-md bg-white", className)} shapeRendering="crispEdges">
      <path d={d} fill="#000" />
    </svg>
  )
}

const lineHint: Record<string, Key> = { oa: "ctLineOa", id: "ctLineId", phone: "ctLinePhone", url: "ctLineUrl" }

// Controlled. `name` = the normalised value goes into the form under that name. `saved` = the value already
// stored, which the owner confirmed before (no need to tick again). mine = false: the team types it for someone else.
export function ContactField({ kind, value, onChange, name, saved, wide, mine = true }: { kind: "line" | "messenger"; value: string; onChange: (v: string) => void; name?: string; saved?: string | null; wide?: boolean; mine?: boolean }) {
  const { t } = usePrefs()
  const p = kind === "line" ? parseLine(value) : parseMessenger(value)
  const ok = p && p !== "bad" ? p : null
  const ref = useRef<HTMLInputElement>(null)
  const bad = p === "bad" ? t(kind === "line" ? "ctLineBad" : "ctMessengerBad") : ""
  useEffect(() => ref.current?.setCustomValidity(bad), [bad])
  const hint = ok && t(kind === "line" ? lineHint[ok.kind] : "ctMessengerOk")
  const id = name ?? kind
  return (
    <div className={cn("grid gap-2", wide && "sm:col-span-2")}>
      <Label htmlFor={id} className="flex items-center gap-1.5">
        {kind === "line" ? <LineLogo className="size-4" /> : <MessengerLogo className="size-4" />}
        {t(kind === "line" ? "ctLine" : "ctMessenger")}
      </Label>
      <Input ref={ref} id={id} maxLength={200} autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={t(kind === "line" ? "ctLineEg" : "ctMessengerEg")} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={!!bad || undefined} className="h-10" />
      {name && <input type="hidden" name={name} value={ok ? ok.value : value.trim()} />}
      {bad && <p className="text-xs text-destructive">{bad}</p>}
      {ok && (
        <div className="flex gap-3 rounded-lg border p-3">
          {ok.url && <Qr text={ok.url} className="size-20 shrink-0 border" />}
          <div className="grid min-w-0 content-start gap-2 text-xs">
            <p className={cn(ok.kind === "phone" ? "text-amber-700 dark:text-amber-300" : "text-muted-foreground")}>{hint}</p>
            {ok.url && (
              <Button asChild size="sm" variant="outline" className="justify-self-start">
                <a href={ok.url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-3.5" />{t("ctTest")}</a>
              </Button>
            )}
            {mine && ok.value !== saved && (
              <label className="flex items-center gap-2">
                <input type="checkbox" required className="size-4 accent-primary" />
                {t("ctMine")}
              </label>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

// Both fields for an uncontrolled form: the normalised values go in as "line" and "messenger".
export function ContactPair({ line, messenger, mine }: { line?: string | null; messenger?: string | null; mine?: boolean }) {
  const [l, setL] = useState(line ?? "")
  const [m, setM] = useState(messenger ?? "")
  return (
    <>
      <ContactField kind="line" name="line" value={l} onChange={setL} saved={line} mine={mine} />
      <ContactField kind="messenger" name="messenger" value={m} onChange={setM} saved={messenger} mine={mine} />
    </>
  )
}

// The reader's side: open the chat, a QR for a computer screen, and how to search by hand.
// end = right-aligned on wide screens (next to the phone button in a card).
export function ContactLinks({ line, messenger, end }: { line?: string | null; messenger?: string | null; end?: boolean }) {
  const { t } = usePrefs()
  const [qr, setQr] = useState(false)
  const l = lineOf(line)
  const m = messengerOf(messenger)
  if (!l && !m) return null
  const read: Record<string, Key | undefined> = { oa: "ctReadOa", id: "ctReadId", phone: "ctReadPhone" }
  return (
    <div className="grid gap-2">
      <div className={cn("flex flex-wrap items-center gap-2", end && "sm:justify-end")}>
        {l?.url && (
          <Button asChild size="sm" variant="outline">
            <a href={l.url} target="_blank" rel="noopener noreferrer"><LineLogo className="size-4" />{t("ctAddLine")}</a>
          </Button>
        )}
        {l && l.kind !== "url" && (
          <span className="inline-flex items-center gap-1.5 text-sm">
            {!l.url && <LineLogo className="size-4" />}
            <span className="font-medium select-all">{l.value}</span>
          </span>
        )}
        {l?.url && (
          <Button size="sm" variant="ghost" className="px-2" aria-expanded={qr} aria-label="QR" onClick={() => setQr(!qr)}>
            <QrCode className="size-4" />
          </Button>
        )}
        {m && (
          <Button asChild size="sm" variant="outline">
            <a href={m.url!} target="_blank" rel="noopener noreferrer"><MessengerLogo className="size-4" />{t("ctOpenMessenger")}</a>
          </Button>
        )}
      </div>
      {l && read[l.kind] && <p className="text-xs text-muted-foreground">{t(read[l.kind]!)}</p>}
      {qr && l?.url && (
        <figure className="flex items-center gap-3 text-xs text-muted-foreground">
          <Qr text={l.url} className="border" />
          <figcaption>{t("ctQr")}</figcaption>
        </figure>
      )}
    </div>
  )
}
