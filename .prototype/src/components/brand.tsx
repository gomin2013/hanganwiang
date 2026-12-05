import { Check, Languages, Moon, Sun } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { langs } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { cn } from "@/lib/utils"

// Placeholder mark until a real logo exists: the Thai letter ห in a rounded square.
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-[15px] font-semibold leading-none text-primary-foreground",
        className,
      )}
    >
      ห
    </span>
  )
}

export function BrandLockup({ sub }: { sub?: string }) {
  const { t } = usePrefs()
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <BrandMark />
      <span className="grid min-w-0 leading-tight">
        <span className="truncate text-[15px] font-semibold">{t("brand")}</span>
        {sub && <span className="truncate text-xs text-muted-foreground">{sub}</span>}
      </span>
    </span>
  )
}

export function PrefsMenu({ align = "end" }: { align?: "start" | "end" }) {
  const { lang, setLang, theme, setTheme, t } = usePrefs()
  const current = langs.find((l) => l.id === lang)!
  return (
    <div className="flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t("language")}>
            <Languages className="size-4" />
            <span className="text-xs font-medium">{current.short}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-44">
          <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {langs.map((l) => (
            <DropdownMenuItem key={l.id} onSelect={() => setLang(l.id)}>
              <span className="flex-1">{l.label}</span>
              {l.id === lang && <Check className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={t("theme")}
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >
        {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
      </Button>
    </div>
  )
}
