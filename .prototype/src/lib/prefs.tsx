import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

import { dict, type Lang, type Key } from "@/lib/i18n"

type Theme = "light" | "dark"

type Prefs = {
  lang: Lang
  setLang: (l: Lang) => void
  theme: Theme
  setTheme: (t: Theme) => void
  t: (k: Key) => string
}

const PrefsContext = createContext<Prefs | null>(null)

const read = <T extends string>(key: string, fallback: T): T =>
  (localStorage.getItem(key) as T | null) ?? fallback

export function PrefsProvider({ children }: { children: ReactNode }) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const [lang, setLang] = useState<Lang>(() => read("hw.lang", "th"))
  const [theme, setTheme] = useState<Theme>(() => read("hw.theme", systemDark ? "dark" : "light"))

  useEffect(() => {
    localStorage.setItem("hw.lang", lang)
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    localStorage.setItem("hw.theme", theme)
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  const t = (k: Key) => dict[lang][k] ?? dict.th[k]

  return (
    <PrefsContext.Provider value={{ lang, setLang, theme, setTheme, t }}>
      {children}
    </PrefsContext.Provider>
  )
}

export function usePrefs() {
  const ctx = useContext(PrefsContext)
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider")
  return ctx
}
