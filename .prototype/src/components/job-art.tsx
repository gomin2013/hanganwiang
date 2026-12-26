// Drawn pictures for job cards (no photos: no people, and an even look). The team adds new ones here when an
// employer asks (contact page); listings.artwork stores the key, null = picked from the job title below.
// The SVG strings are constants from this file only (never user text), so rendering them as HTML is safe.
import { cn } from "@/lib/utils"
import type { Job } from "@/mock/jobs"

const art = {
  restaurant: `<path d="M0 92c10-5 20-5 30 0s20 5 30 0 20-5 30 0 20 5 30 0v28H0z" fill="#7dd3fc"/> <path d="M0 100c10-5 20-5 30 0s20 5 30 0 20-5 30 0 20 5 30 0" fill="none" stroke="#38bdf8" stroke-width="2"/> <rect x="22" y="74" width="76" height="6" rx="3" fill="#92400e"/><rect x="30" y="80" width="5" height="16" fill="#92400e"/><rect x="85" y="80" width="5" height="16" fill="#92400e"/> <ellipse cx="60" cy="72" rx="30" ry="4" fill="#e5e7eb"/><path d="M36 70a24 24 0 0 1 48 0z" fill="#cbd5e1"/> <path d="M44 62a16 16 0 0 1 10-12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/> <circle cx="60" cy="44" r="4" fill="#94a3b8"/> <path d="M70 30c3-4 3-8 0-12M78 32c3-4 3-8 0-12" fill="none" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" opacity=".6"/>`,
  coffee: `<ellipse cx="58" cy="90" rx="36" ry="7" fill="#c4b5fd"/> <path d="M30 56h56v14a24 24 0 0 1-24 24h-8a24 24 0 0 1-24-24z" fill="#fff"/> <path d="M86 62h6a9 9 0 0 1 0 18h-8" fill="none" stroke="#fff" stroke-width="5"/> <ellipse cx="58" cy="57" rx="28" ry="6" fill="#92400e"/> <path d="M58 61c-6-3-8-7-5-8 2-1 4 1 5 2 1-1 3-3 5-2 3 1 1 5-5 8z" fill="#fde68a"/> <path d="M48 46c-4-5 4-8 0-14M60 44c-4-5 4-8 0-14M72 46c-4-5 4-8 0-14" fill="none" stroke="#a78bfa" stroke-width="2.5" stroke-linecap="round"/> <g fill="#78350f"><ellipse cx="18" cy="100" rx="5" ry="3.5" transform="rotate(-30 18 100)"/><ellipse cx="100" cy="102" rx="5" ry="3.5" transform="rotate(25 100 102)"/></g>`,
  farm: `<rect x="0" y="96" width="120" height="24" fill="#86efac"/> <rect x="54" y="58" width="9" height="40" rx="3" fill="#92400e"/> <circle cx="58" cy="44" r="28" fill="#16a34a"/><circle cx="38" cy="54" r="16" fill="#22c55e"/><circle cx="80" cy="52" r="17" fill="#15803d"/> <g fill="#d6a35c" stroke="#a16207" stroke-width=".8"> <circle cx="44" cy="40" r="3"/><circle cx="48" cy="43" r="3"/><circle cx="43" cy="46" r="3"/> <circle cx="70" cy="34" r="3"/><circle cx="74" cy="37" r="3"/><circle cx="69" cy="40" r="3"/> <circle cx="80" cy="56" r="3"/><circle cx="84" cy="59" r="3"/></g> <g stroke="#b45309" stroke-width="3" stroke-linecap="round"><path d="M88 100 100 62M104 100l-4-38"/><path d="M92 90h10M95 80h7M97 71h4"/></g> <path d="M14 86h30l-4 16H18z" fill="#b45309"/><path d="M14 86h30" stroke="#78350f" stroke-width="2"/> <g fill="#d6a35c"><circle cx="21" cy="84" r="3.5"/><circle cx="28" cy="83" r="3.5"/><circle cx="35" cy="84" r="3.5"/><circle cx="25" cy="80" r="3.5"/><circle cx="32" cy="80" r="3.5"/></g>`,
  housekeeping: `<rect x="12" y="66" width="72" height="20" rx="4" fill="#fff"/><rect x="12" y="60" width="10" height="36" rx="3" fill="#60a5fa"/> <rect x="12" y="84" width="72" height="6" rx="2" fill="#3b82f6"/><rect x="24" y="58" width="22" height="10" rx="5" fill="#e0f2fe"/> <path d="M44 66h40v8H44z" fill="#93c5fd"/> <rect x="90" y="78" width="20" height="5" rx="2" fill="#f9a8d4"/><rect x="91" y="83" width="18" height="5" rx="2" fill="#fff"/><rect x="90" y="88" width="20" height="5" rx="2" fill="#a7f3d0"/> <rect x="92" y="50" width="12" height="22" rx="3" fill="#22d3ee"/><path d="M95 50v-6h8l4 3h-6v3z" fill="#0e7490"/> <g fill="#facc15"><path d="M30 34l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/><path d="M60 26l1.4 4 4 1.4-4 1.4L60 37l-1.4-4-4-1.4 4-1.4z"/><path d="M76 40l1 3 3 1-3 1-1 3-1-3-3-1 3-1z"/></g>`,
  construction: `<g fill="#ea580c"><rect x="20" y="80" width="24" height="12" rx="1"/><rect x="46" y="80" width="24" height="12" rx="1"/><rect x="72" y="80" width="24" height="12" rx="1"/> <rect x="33" y="66" width="24" height="12" rx="1"/><rect x="59" y="66" width="24" height="12" rx="1"/></g> <path d="M34 58a26 26 0 0 1 52 0z" fill="#facc15"/><rect x="28" y="56" width="64" height="7" rx="3.5" fill="#eab308"/><rect x="56" y="32" width="8" height="24" rx="3" fill="#fde047"/>`,
  mechanic: `<circle cx="50" cy="66" r="30" fill="#1f2937"/><circle cx="50" cy="66" r="20" fill="#9ca3af"/><circle cx="50" cy="66" r="7" fill="#374151"/> <g stroke="#6b7280" stroke-width="2"><path d="M50 46v40M30 66h40M36 52l28 28M64 52 36 80"/></g> <path d="M78 30a10 10 0 0 0 12 13l-16 30a5 5 0 0 1-9-4z" fill="#64748b" transform="rotate(10 80 50)"/><circle cx="88" cy="34" r="8" fill="#64748b"/><circle cx="88" cy="34" r="3.5" fill="#dbeafe"/>`,
  boat: `<path d="M0 84c10-5 20-5 30 0s20 5 30 0 20-5 30 0 20 5 30 0v36H0z" fill="#38bdf8"/> <path d="M18 70h84l-10 16H28z" fill="#b45309"/><rect x="40" y="50" width="34" height="20" rx="3" fill="#fff"/><path d="M36 50h42l-4-8H40z" fill="#ef4444"/> <g fill="#93c5fd"><rect x="45" y="55" width="8" height="7" rx="1"/><rect x="61" y="55" width="8" height="7" rx="1"/></g> <rect x="82" y="56" width="14" height="12" rx="2" fill="#f59e0b"/><rect x="84" y="46" width="10" height="10" rx="2" fill="#fbbf24"/>`,
  shop: `<rect x="22" y="44" width="76" height="52" rx="4" fill="#fff"/> <path d="M18 36h84l-4 12H22z" fill="#8b5cf6"/><g fill="#c4b5fd"><path d="M30 36h12l-2 12h-12zM54 36h12v12H54zM78 36h12l2 12H80z"/></g> <rect x="30" y="58" width="26" height="38" rx="2" fill="#ddd6fe"/><rect x="64" y="58" width="26" height="18" rx="2" fill="#e0f2fe"/> <g fill="#f472b6"><circle cx="70" cy="70" r="3"/></g><g fill="#34d399"><rect x="76" y="66" width="6" height="8" rx="1"/></g> <rect x="62" y="82" width="30" height="10" rx="2" fill="#6d28d9"/><rect x="66" y="85" width="10" height="4" rx="1" fill="#a7f3d0"/>`,
  general: `<rect x="26" y="48" width="68" height="44" rx="6" fill="#3b82f6"/><path d="M48 48v-8a4 4 0 0 1 4-4h16a4 4 0 0 1 4 4v8" fill="none" stroke="#1d4ed8" stroke-width="5"/><rect x="26" y="64" width="68" height="6" fill="#1d4ed8"/><rect x="54" y="60" width="12" height="14" rx="2" fill="#fde68a"/><rect x="0" y="96" width="120" height="24" fill="#cbd5e1" opacity=".6"/>`,
}
export type ArtKey = keyof typeof art
export const artKeys = Object.keys(art) as ArtKey[]

// Title words (Thai + English, lowercase) -> picture. First match wins; nothing matches = "general".
const words: [ArtKey, RegExp][] = [
  ["coffee", /กาแฟ|บาริสต้า|barista|coffee|cafe|คาเฟ่/],
  ["restaurant", /เสิร์ฟ|ร้านอาหาร|ครัว|พ่อครัว|แม่ครัว|ล้างจาน|waiter|cook|kitchen|chef|restaurant/],
  ["farm", /สวน|ไร่|นา|ลำไย|เกษตร|เก็บผล|farm|garden|orchard/],
  ["housekeeping", /แม่บ้าน|ทำความสะอาด|ห้องพัก|โรงแรม|เกสต์เฮาส์|clean|housekeep|hotel/],
  ["construction", /ก่อสร้าง|กรรมกร|ช่างปูน|ช่างไม้|ผู้รับเหมา|construct|builder|labou?r/],
  ["mechanic", /ช่างซ่อม|ซ่อมรถ|ช่างยนต์|อู่|mechanic|repair/],
  ["boat", /ท่าเรือ|เรือ|ขนส่ง|ขับรถ|คนขับ|ส่งของ|โกดัง|คลังสินค้า|boat|port|driver|delivery|warehouse/],
  ["shop", /ร้านค้า|แคชเชียร์|ขายของ|พนักงานขาย|มินิมาร์ท|cashier|shop|store|sales/],
]

export function artFor(job: Pick<Job, "title" | "artwork">): ArtKey {
  if (job.artwork && Object.hasOwn(art, job.artwork)) return job.artwork as ArtKey
  const text = `${job.title.th} ${job.title.en}`.toLowerCase()
  return words.find(([, re]) => re.test(text))?.[0] ?? "general"
}

// Soft background by job type, same colours as JobTypeBadge.
// Light / dark pairs through CSS variables, so the tile follows dark mode (2026-12-23).
const bg = {
  daily: "[--art-a:#fef3c7] [--art-b:#fde68a] dark:[--art-a:#2b2210] dark:[--art-b:#45351a]",
  parttime: "[--art-a:#ede9fe] [--art-b:#ddd6fe] dark:[--art-a:#221d33] dark:[--art-b:#352c52]",
  fulltime: "[--art-a:#dbeafe] [--art-b:#bfdbfe] dark:[--art-a:#16213a] dark:[--art-b:#22335a]",
}

// tile (job page, side panel, picker) = full colour on the job type's background.
// bare = shapes only, cropped to fill: the card background, where the card toning it down (saturation,
// opacity, a fade from the left) keeps it behind the text.
export function JobArt({ art: key, type = "fulltime", bare, className }: { art: ArtKey; type?: Job["type"]; bare?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      preserveAspectRatio={bare ? "xMidYMid slice" : undefined}
      aria-hidden
      className={cn("shrink-0", !bare && ["overflow-hidden rounded-2xl dark:brightness-90", bg[type]], className)}
      dangerouslySetInnerHTML={{
        __html: (bare ? "" : `<rect width="120" height="120" fill="var(--art-a)"/><circle cx="96" cy="22" r="34" fill="var(--art-b)" opacity=".7"/>`) + art[key],
      }}
    />
  )
}

// Pick a picture: "auto" (null, from the title) or one from the library. name = form field for plain forms.
export function ArtPicker({ value, onChange, name, autoLabel }: { value: string | null; onChange: (v: string | null) => void; name?: string; autoLabel: string }) {
  const tile = (on: boolean) => cn("grid place-items-center rounded-2xl ring-2 ring-offset-2 ring-offset-background", on ? "ring-primary" : "ring-transparent hover:ring-border")
  return (
    <div className="flex flex-wrap gap-3" role="radiogroup">
      {name && <input type="hidden" name={name} value={value ?? ""} />}
      <button type="button" role="radio" aria-checked={value === null} onClick={() => onChange(null)} className={cn(tile(value === null), "size-16 border border-dashed text-xs text-muted-foreground")}>
        {autoLabel}
      </button>
      {artKeys.map((k) => (
        <button key={k} type="button" role="radio" aria-checked={value === k} aria-label={k} onClick={() => onChange(k)} className={tile(value === k)}>
          <JobArt art={k} className="size-16" />
        </button>
      ))}
    </div>
  )
}
