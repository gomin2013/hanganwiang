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
import { useEffect } from "react"
import { useLocation } from "react-router"

import { useAuth } from "@/lib/auth"
import { langs, type Lang } from "@/lib/i18n"
import { usePrefs } from "@/lib/prefs"
import { useSpokenLangs } from "@/lib/resumes"
import { cn } from "@/lib/utils"

// App icon (pin + briefcase over the Mekong), same art as the Facebook profile picture.
export function BrandMark({ className }: { className?: string }) {
  return <img src={`${import.meta.env.BASE_URL}icon-192.png`} alt="" aria-hidden className={cn("size-8 shrink-0 rounded-[22.5%]", className)} />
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
  // A job seeker sees only the languages on their résumé; with one, the page stays in it and the menu goes.
  // Employer and team pages (and employer / admin accounts anywhere) are Thai or English only (L in lib/locale).
  const { role } = useAuth()
  const staff = /^\/(employer|admin)(\/|$)/.test(useLocation().pathname) || role === "recruiter" || role === "admin"
  const spoken: Lang[] | null = useSpokenLangs() ?? (staff ? ["th", "en"] : null)
  const shown = spoken?.length ? langs.filter((l) => spoken.includes(l.id)) : langs
  const only = shown.length === 1 ? shown[0].id : null
  useEffect(() => {
    if (spoken?.length && !spoken.includes(lang)) setLang(spoken[0])
  }, [spoken, lang, setLang])
  return (
    <div className="flex items-center gap-1">
      {!only && <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="sm" className="gap-1.5" aria-label={t("language")}>
            <Languages className="size-4" />
            <span className="text-xs font-medium">{current.short}</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={align} className="w-44">
          <DropdownMenuLabel>{t("language")}</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {shown.map((l) => (
            <DropdownMenuItem key={l.id} onSelect={() => setLang(l.id)}>
              <span className="flex-1">{l.label}</span>
              {l.id === lang && <Check className="size-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>}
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
