import { createContext, useContext, useEffect, useState, type ReactNode } from "react"

import { dict, type Lang, type Key } from "@/lib/i18n"
import { goLang, urlLang } from "@/lib/locale"

type Theme = "light" | "dark"

type Prefs = {
  lang: Lang
  setLang: (l: Lang) => void
  theme: Theme
  setTheme: (t: Theme) => void
  t: (k: Key) => string
  // An i18n key, or plain text for areas not translated yet (shown as is).
  tr: (s: string) => string
}

const PrefsContext = createContext<Prefs | null>(null)

const read = <T extends string>(key: string, fallback: T): T =>
  (localStorage.getItem(key) as T | null) ?? fallback

export function PrefsProvider({ children }: { children: ReactNode }) {
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches
  const lang = urlLang
  const setLang = (l: Lang) => l !== lang && goLang(l)
  const [theme, setTheme] = useState<Theme>(() => read("hw.theme", systemDark ? "dark" : "light"))

  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  useEffect(() => {
    localStorage.setItem("hw.theme", theme)
    document.documentElement.classList.toggle("dark", theme === "dark")
  }, [theme])

  const t = (k: Key) => dict[lang][k] ?? dict.th[k]
  const tr = (s: string) => (s in dict.th ? t(s as Key) : s)

  return (
    <PrefsContext.Provider value={{ lang, setLang, theme, setTheme, t, tr }}>
      {children}
    </PrefsContext.Provider>
  )
}

export function usePrefs() {
  const ctx = useContext(PrefsContext)
  if (!ctx) throw new Error("usePrefs must be used inside PrefsProvider")
  return ctx
}
