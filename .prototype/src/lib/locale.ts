import type { Lang } from "@/lib/i18n"

// Language lives in the URL, like Rails `scope '(:locale)'` (inhouse-ats): /th/… /lo/… /my/… /en/…,
// no prefix = Thai. The router runs under that prefix, so every in-app link keeps the language.
const BASE = import.meta.env.BASE_URL.replace(/\/$/, "")
const LANGS: Lang[] = ["th", "lo", "my", "en"]
const seg = location.pathname.slice(BASE.length).split("/")[1] as Lang

export const urlLang: Lang = LANGS.includes(seg) ? seg : "th"
export const routerBase = BASE + (LANGS.includes(seg) ? `/${seg}` : "")

// ponytail: full page load on switch (the router's basename is fixed at start); cheap, and language changes are rare.
export function goLang(l: Lang) {
  const rest = location.pathname.slice(routerBase.length)
  location.assign(BASE + (l === "th" ? "" : `/${l}`) + rest + location.search + location.hash)
}

// Employer and team pages are written in Thai with an English version only (employers are Thai or English
// speakers; Lao / Burmese readers there see Thai). Usable anywhere, since the language is fixed per page load.
export const L = (th: string, en: string) => (urlLang === "en" ? en : th)
