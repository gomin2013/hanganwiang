import { cn } from "@/lib/utils"

// Work documents, drawn so people can tell them apart at a glance (many readers skim, some read little Thai):
// Thai ID card = blue card, MOU = green passport book, pink card = pink card.
export type DocId = "thaiId" | "mou" | "pinkCard"

const tone: Record<DocId, string> = {
  thaiId: "bg-sky-50 text-sky-900 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-100 dark:ring-sky-800",
  mou: "bg-emerald-50 text-emerald-900 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-100 dark:ring-emerald-800",
  pinkCard: "bg-pink-50 text-pink-900 ring-pink-200 dark:bg-pink-950/50 dark:text-pink-100 dark:ring-pink-800",
}

export function DocIcon({ id, className }: { id: DocId; className?: string }) {
  if (id === "mou")
    return (
      <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6 shrink-0", className)}>
        <rect x="5" y="2" width="14" height="20" rx="2" className="fill-emerald-700" />
        <rect x="5" y="2" width="2.5" height="20" rx="1" className="fill-emerald-900/40" />
        <circle cx="13" cy="10" r="3.6" fill="none" strokeWidth="1.2" className="stroke-amber-300" />
        <path d="M9.4 10h7.2M13 6.4c-1.4 1.6-1.4 5.6 0 7.2M13 6.4c1.4 1.6 1.4 5.6 0 7.2" fill="none" strokeWidth="1" className="stroke-amber-300" />
        <rect x="10" y="16.5" width="6" height="1.4" rx=".7" className="fill-amber-300" />
      </svg>
    )
  const card = id === "thaiId" ? "fill-sky-500" : "fill-pink-400"
  const band = id === "thaiId" ? "fill-sky-700" : "fill-pink-600"
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={cn("size-6 shrink-0", className)}>
      <rect x="1.5" y="5" width="21" height="14" rx="2.5" className={card} />
      <rect x="1.5" y="5" width="21" height="3.2" rx="1.5" className={band} />
      <rect x="4" y="10" width="5" height="6.5" rx="1" className="fill-white/90" />
      <circle cx="6.5" cy="12.3" r="1.2" className={band} />
      <path d="M4.6 16.5a1.9 1.9 0 0 1 3.8 0z" className={band} />
      <rect x="11" y="10.5" width="9" height="1.4" rx=".7" className="fill-white/90" />
      <rect x="11" y="13" width="7" height="1.4" rx=".7" className="fill-white/70" />
      <rect x="11" y="15.5" width="5" height="1.4" rx=".7" className="fill-white/70" />
    </svg>
  )
}

export function DocBadge({ id, label, className }: { id: string; label: string; className?: string }) {
  const d = id as DocId
  if (!(d in tone)) return <span className={className}>{label}</span>
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-lg py-1 pr-2.5 pl-1.5 text-sm font-medium ring-1 ring-inset", tone[d], className)}>
      <DocIcon id={d} className="size-5" />
      {label}
    </span>
  )
}
