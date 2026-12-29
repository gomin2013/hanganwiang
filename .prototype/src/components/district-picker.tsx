// District picker for the job search: districts grouped by province, a drawn landmark per district (same style as
// job-art.tsx), search by province, district or subdistrict name in any language, and how many jobs each district has.
// The SVG strings are constants from this file only (never user text), so rendering them as HTML is safe.
import { Command } from "cmdk"
import { Check, ChevronDown, Search } from "lucide-react"
import { Popover } from "radix-ui"
import { useState } from "react"

import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"
import { districts, provinces, type DistrictId } from "@/mock/jobs"

const river = `<path d="M0 92c10-5 20-5 30 0s20 5 30 0 20-5 30 0 20 5 30 0v28H0z" fill="#38bdf8"/><path d="M0 100c10-5 20-5 30 0s20 5 30 0 20-5 30 0 20 5 30 0" fill="none" stroke="#7dd3fc" stroke-width="2"/>`

// Light / dark tile colours through CSS variables, like JobArt.
const art: Record<DistrictId, { bg: string; svg: string }> = {
  // Old chedi by the Mekong (Golden Triangle).
  "chiang-saen": {
    bg: "[--art-a:#fef3c7] [--art-b:#fde68a] dark:[--art-a:#2b2210] dark:[--art-b:#45351a]",
    svg: `<path d="M0 84c14-14 30-16 44-6 14-12 34-14 50-2 10-6 18-6 26-2v26H0z" fill="#86efac" opacity=".7"/><rect x="36" y="80" width="48" height="10" rx="1" fill="#a16207"/><rect x="42" y="72" width="36" height="9" rx="1" fill="#b45309"/><path d="M46 72c0-12 6-20 14-20s14 8 14 20z" fill="#d97706"/><rect x="55" y="46" width="10" height="7" rx="1" fill="#b45309"/><path d="M57 46 60 18l3 28z" fill="#f59e0b"/>${river}`,
  },
  // Border gate and market.
  "mae-sai": {
    bg: "[--art-a:#ffe4e6] [--art-b:#fecdd3] dark:[--art-a:#2d1519] dark:[--art-b:#4a1f26]",
    svg: `<rect x="0" y="96" width="120" height="24" fill="#cbd5e1"/><rect x="24" y="50" width="12" height="46" fill="#fff" stroke="#94a3b8"/><rect x="84" y="50" width="12" height="46" fill="#fff" stroke="#94a3b8"/><rect x="20" y="44" width="80" height="10" rx="2" fill="#ef4444"/><path d="M18 44 60 22l42 22z" fill="#f59e0b"/><rect x="44" y="58" width="32" height="10" rx="2" fill="#fde68a"/><g fill="#8b5cf6"><path d="M6 84h18l-2 6H8z"/><path d="M96 84h18l-2 6H98z"/></g><g fill="#c4b5fd"><rect x="9" y="90" width="12" height="6"/><rect x="99" y="90" width="12" height="6"/></g>`,
  },
  // Hills and tea rows.
  "mae-chan": {
    bg: "[--art-a:#dcfce7] [--art-b:#bbf7d0] dark:[--art-a:#13261a] dark:[--art-b:#1c3a26]",
    svg: `<circle cx="92" cy="26" r="10" fill="#fde047"/><path d="M0 82 30 46l22 26 20-34 48 44v38H0z" fill="#4ade80"/><path d="M0 90c30-8 90-8 120 0v30H0z" fill="#86efac"/><path d="M0 104c30-8 90-8 120 0v16H0z" fill="#22c55e"/><g fill="#15803d"><ellipse cx="16" cy="92" rx="7" ry="3"/><ellipse cx="38" cy="89" rx="7" ry="3"/><ellipse cx="60" cy="88" rx="7" ry="3"/><ellipse cx="82" cy="89" rx="7" ry="3"/><ellipse cx="104" cy="92" rx="7" ry="3"/></g>`,
  },
  // White temple by a pond.
  "mueang-chiang-rai": {
    bg: "[--art-a:#dbeafe] [--art-b:#bfdbfe] dark:[--art-a:#16213a] dark:[--art-b:#22335a]",
    svg: `<rect x="0" y="94" width="120" height="26" fill="#bae6fd"/><rect x="30" y="80" width="60" height="14" fill="#fff" stroke="#94a3b8"/><path d="M26 80 60 52l34 28z" fill="#e2e8f0" stroke="#94a3b8"/><path d="M36 62 60 40l24 22z" fill="#f8fafc" stroke="#94a3b8"/><path d="M46 46 60 26l14 20z" fill="#fff" stroke="#94a3b8"/><path d="M58 26 60 10l2 16z" fill="#cbd5e1"/><g fill="#93c5fd"><circle cx="60" cy="70" r="3"/><circle cx="48" cy="74" r="2"/><circle cx="72" cy="74" r="2"/></g><rect x="54" y="84" width="12" height="10" rx="5" fill="#cbd5e1"/><path d="M34 100h52" stroke="#fff" stroke-width="2" opacity=".7"/>`,
  },
  // Rice paddies and a hut on stilts.
  "wiang-chai": {
    bg: "[--art-a:#ecfccb] [--art-b:#d9f99d] dark:[--art-a:#1c2410] dark:[--art-b:#2c3a18]",
    svg: `<circle cx="28" cy="28" r="10" fill="#fde047"/><rect x="0" y="74" width="120" height="46" fill="#bbf7d0"/><rect x="70" y="56" width="30" height="14" fill="#d97706"/><path d="M64 56 85 40l21 16z" fill="#a16207"/><path d="M73 70v12M97 70v12" stroke="#78350f" stroke-width="3"/><g fill="none" stroke="#16a34a" stroke-width="2.5" stroke-linecap="round"><path d="M10 92l3-6 3 6M28 92l3-6 3 6M46 92l3-6 3 6M64 92l3-6 3 6M82 92l3-6 3 6M100 92l3-6 3 6"/><path d="M18 106l3-6 3 6M36 106l3-6 3 6M54 106l3-6 3 6M72 106l3-6 3 6M90 106l3-6 3 6M108 106l3-6 3 6"/></g>`,
  },
  // Pineapple field.
  "wiang-chiang-rung": {
    bg: "[--art-a:#fef9c3] [--art-b:#fef08a] dark:[--art-a:#29260f] dark:[--art-b:#403a17]",
    svg: `<path d="M0 76c20-10 40-10 60 0s40 10 60 0v44H0z" fill="#86efac"/><g fill="#16a34a"><path d="M60 54 52 28l8 14 8-14z"/><path d="M60 54 44 36l12 8zM60 54l16-18-12 8z"/></g><ellipse cx="60" cy="74" rx="16" ry="21" fill="#facc15"/><g stroke="#ca8a04" stroke-width="1.5" fill="none"><path d="M46 64l26 22M46 78l18 14M52 56l22 20M74 64 48 86M74 78 56 92M68 56 46 76"/></g><g fill="#22c55e"><path d="M18 100l-6-12 6 6 6-6z"/><path d="M102 100l-6-12 6 6 6-6z"/></g><g fill="#fbbf24"><ellipse cx="18" cy="106" rx="6" ry="8"/><ellipse cx="102" cy="106" rx="6" ry="8"/></g>`,
  },
  // Mekong bridge to Laos.
  "chiang-khong": {
    bg: "[--art-a:#e0f2fe] [--art-b:#bae6fd] dark:[--art-a:#10232f] dark:[--art-b:#173547]",
    svg: `<path d="M0 66 20 46l20 14 24-24 26 22 30-16v24H0z" fill="#86efac"/><rect x="0" y="66" width="120" height="6" fill="#64748b"/><g fill="#94a3b8"><rect x="22" y="72" width="5" height="22"/><rect x="58" y="72" width="5" height="22"/><rect x="94" y="72" width="5" height="22"/></g><path d="M0 64h120" stroke="#f59e0b" stroke-width="1.5"/>${river}<path d="M68 100h30l-4 6H72z" fill="#b45309"/><rect x="78" y="94" width="10" height="6" rx="1" fill="#fff"/>`,
  },
  // Tangerine orchard (Fang).
  fang: {
    bg: "[--art-a:#ffedd5] [--art-b:#fed7aa] dark:[--art-a:#2d1a0c] dark:[--art-b:#452812]",
    svg: `<path d="M0 74c20-14 44-16 64-6 18-10 40-10 56 0v52H0z" fill="#86efac"/><rect x="0" y="98" width="120" height="22" fill="#4ade80"/><g fill="#92400e"><rect x="22" y="84" width="4" height="16"/><rect x="58" y="80" width="5" height="20"/><rect x="94" y="84" width="4" height="16"/></g><g fill="#16a34a"><circle cx="24" cy="76" r="14"/><circle cx="60" cy="68" r="18"/><circle cx="96" cy="76" r="14"/></g><g fill="#f97316"><circle cx="18" cy="72" r="3"/><circle cx="29" cy="80" r="3"/><circle cx="26" cy="68" r="2.5"/><circle cx="52" cy="62" r="3"/><circle cx="66" cy="60" r="3"/><circle cx="58" cy="74" r="3"/><circle cx="70" cy="72" r="2.5"/><circle cx="90" cy="72" r="3"/><circle cx="101" cy="80" r="3"/><circle cx="99" cy="68" r="2.5"/></g>`,
  },
  // Chedi on the hill above the Kok river and a long-tail boat (Tha Ton).
  "mae-ai": {
    bg: "[--art-a:#ccfbf1] [--art-b:#99f6e4] dark:[--art-a:#0f2724] dark:[--art-b:#163b36]",
    svg: `<path d="M0 84 34 40l20 20 20-14 46 38v36H0z" fill="#4ade80"/><path d="M0 90 34 58l24 20 62 12v30H0z" fill="#22c55e" opacity=".6"/><rect x="29" y="34" width="10" height="7" rx="1" fill="#fff" stroke="#94a3b8"/><path d="M30 34 34 14l4 20z" fill="#f59e0b"/>${river}<path d="M46 96h40l-6 7H52z" fill="#b45309"/><path d="M84 96l12-7" stroke="#78350f" stroke-width="2"/><circle cx="58" cy="92" r="3" fill="#0ea5e9"/>`,
  },
  // Longan tree and a full basket.
  "chai-prakan": {
    bg: "[--art-a:#fae8ff] [--art-b:#f5d0fe] dark:[--art-a:#2a1330] dark:[--art-b:#3f1d47]",
    svg: `<path d="M0 66 24 42l22 18 26-26 48 38v48H0z" fill="#94a3b8" opacity=".45"/><rect x="0" y="94" width="120" height="26" fill="#86efac"/><rect x="48" y="76" width="8" height="22" fill="#78350f"/><ellipse cx="52" cy="60" rx="34" ry="24" fill="#15803d"/><g fill="#d6a85c"><circle cx="34" cy="64" r="3"/><circle cx="38" cy="68" r="3"/><circle cx="31" cy="69" r="3"/><circle cx="60" cy="52" r="3"/><circle cx="64" cy="56" r="3"/><circle cx="57" cy="57" r="3"/><circle cx="72" cy="68" r="3"/><circle cx="76" cy="72" r="3"/><circle cx="69" cy="73" r="3"/></g><path d="M84 98h28l-4 14H88z" fill="#a16207"/><g fill="#e5c07b"><circle cx="90" cy="97" r="3.5"/><circle cx="97" cy="95" r="3.5"/><circle cx="104" cy="97" r="3.5"/></g>`,
  },
  // Doi Suthep behind the old city wall and Tha Phae Gate.
  "mueang-chiang-mai": {
    bg: "[--art-a:#e0e7ff] [--art-b:#c7d2fe] dark:[--art-a:#191c3a] dark:[--art-b:#262b57]",
    svg: `<path d="M0 74 38 30l26 22 18-12 38 32v48H0z" fill="#4ade80" opacity=".75"/><path d="M35 30h6l-3-12z" fill="#f59e0b"/><rect x="0" y="78" width="120" height="28" fill="#b45309"/><g fill="#b45309"><rect x="2" y="72" width="10" height="6"/><rect x="20" y="72" width="10" height="6"/><rect x="38" y="72" width="10" height="6"/><rect x="72" y="72" width="10" height="6"/><rect x="90" y="72" width="10" height="6"/><rect x="108" y="72" width="10" height="6"/></g><g stroke="#92400e"><path d="M0 88h48M72 88h48M0 97h48M72 97h48"/></g><path d="M48 106V90a12 12 0 0 1 24 0v16z" fill="#451a03"/><rect x="0" y="106" width="120" height="14" fill="#38bdf8"/>`,
  },
}

// tile = full colour on its background (trigger, list rows); bare = shapes only, for a faded row background.
export function DistrictArt({ id, bare, className }: { id: DistrictId; bare?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      preserveAspectRatio={bare ? "xMidYMid slice" : undefined}
      aria-hidden
      className={cn("shrink-0", !bare && ["overflow-hidden dark:brightness-90", art[id].bg], className)}
      dangerouslySetInnerHTML={{
        __html:
          (bare ? "" : `<rect width="120" height="120" fill="var(--art-a)"/><circle cx="96" cy="22" r="34" fill="var(--art-b)" opacity=".7"/>`) + art[id].svg,
      }}
    />
  )
}

export function DistrictPicker({
  value,
  onChange,
  counts,
}: {
  value: DistrictId
  onChange: (d: DistrictId) => void
  counts?: Partial<Record<DistrictId, number>>
}) {
  const { t, lang } = usePrefs()
  const [open, setOpen] = useState(false)
  const current = districts.find((d) => d.id === value) ?? districts[0]
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={`${t("district")}: ${current.name[lang]}`}
        className="flex h-10 w-44 shrink-0 items-center gap-2 rounded-lg border border-input bg-transparent pr-2 pl-1.5 text-sm transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 dark:hover:bg-input/50"
      >
        <DistrictArt id={current.id} className="size-7 rounded-md" />
        <span className="min-w-0 flex-1 truncate text-left">{current.name[lang]}</span>
        <ChevronDown className="size-4 shrink-0 opacity-50" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          // Phones: opening the list must not focus the search box (it pops up the keyboard over the list).
          // The keyboard shows only when the visitor taps the box. Desktop keeps focus there for type-to-filter.
          onOpenAutoFocus={(e) => {
            if (matchMedia("(pointer: coarse)").matches) e.preventDefault()
          }}
          className="z-50 w-[min(22rem,calc(100vw-2rem))] origin-(--radix-popover-content-transform-origin) overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-lg ring-1 ring-foreground/10 duration-100 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
        >
          <Command loop defaultValue={value} label={t("district")}>
            <div className="flex items-center gap-2 border-b px-3">
              <Search className="size-4 shrink-0 opacity-50" />
              <Command.Input
                placeholder={t("districtFind")}
                className="h-11 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <Command.List className="max-h-[min(30rem,65dvh)] overflow-y-auto overscroll-contain p-1.5">
              <Command.Empty className="py-6 text-center text-sm text-muted-foreground">{t("districtNone")}</Command.Empty>
              {provinces.map((p) => (
                <Command.Group
                  key={p.id}
                  heading={p.name[lang]}
                  className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground"
                >
                  {districts.filter((d) => d.province === p.id).map((d) => {
                    const n = counts?.[d.id]
                    return (
                      <Command.Item
                        key={d.id}
                        value={d.id}
                        keywords={[...Object.values(d.name), ...Object.values(p.name), ...Object.keys(d.subdistricts)]}
                        onSelect={() => {
                          onChange(d.id)
                          setOpen(false)
                        }}
                        className="relative isolate flex cursor-pointer items-center gap-3 overflow-hidden rounded-lg p-2 outline-none data-[selected=true]:bg-muted"
                      >
                        {/* Same faded picture as the job cards, behind the text. */}
                        <DistrictArt
                          id={d.id}
                          bare
                          className="pointer-events-none absolute inset-y-0 right-0 -z-10 h-full w-1/2 opacity-40 saturate-50 [mask-image:linear-gradient(to_right,transparent,black_80%)] dark:opacity-20"
                        />
                        <DistrictArt id={d.id} className="size-12 rounded-lg" />
                        <div className="min-w-0 flex-1">
                          <p className={cn("text-sm font-medium", d.id === value && "text-primary")}>{d.name[lang]}</p>
                          {/* Subdistrict names are Thai place names in every language. */}
                          <p className="truncate text-xs text-muted-foreground">{Object.keys(d.subdistricts).join(" · ")}</p>
                        </div>
                        {n !== undefined && (
                          <span className="shrink-0 rounded-full bg-background/85 px-2 py-0.5 text-xs text-muted-foreground tabular-nums">
                            {n} {t("jobsShort")}
                          </span>
                        )}
                        <Check className={cn("size-4 shrink-0 text-primary", d.id !== value && "invisible")} />
                      </Command.Item>
                    )
                  })}
                </Command.Group>
              ))}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
