// LINE / Messenger as a second and third way to reach someone, after the phone.
// What people type -> what we store (the database checks the same shapes) + the link that opens the chat.
// No real verification: LINE and Facebook offer no API to check someone else's ID. The writer gets a QR and a test
// button to open it themselves, and ticks "this is my account".

export type LineKind = "oa" | "id" | "phone" | "url"
export type Contact<K extends string = string> = { kind: K; value: string; url: string | null }
export type Parsed<K extends string> = Contact<K> | "bad" | null // null = empty

const LINE_HOSTS = /^(?:https?:\/\/)?((?:line\.me|lin\.ee|page\.line\.me)\/\S{1,180})$/i

export function parseLine(raw: string | null | undefined): Parsed<LineKind> {
  const s = (raw ?? "").trim()
  if (!s) return null
  const link = s.match(LINE_HOSTS)
  if (link) return { kind: "url", value: `https://${link[1]}`, url: `https://${link[1]}` }
  const digits = s.replace(/[\s-]/g, "")
  // A phone number: LINE finds it only if the owner allows "add by phone number"; there is no link for it.
  if (/^(?:0\d{8,9}|\+\d{9,12})$/.test(digits)) return { kind: "phone", value: digits, url: null }
  const id = s.toLowerCase()
  // Official Account (shops): @ + 3-20 characters. Search needs the @; the link encodes it.
  if (/^@[a-z0-9._-]{3,20}$/.test(id)) return { kind: "oa", value: id, url: `https://line.me/R/ti/p/${encodeURIComponent(id)}` }
  // Personal LINE ID: 4-20 of a-z 0-9 . - _ ; found only if "allow others to add me by ID" is on.
  if (/^[a-z0-9._-]{4,20}$/.test(id)) return { kind: "id", value: id, url: `https://line.me/ti/p/~${id}` }
  return "bad"
}

// Facebook username (5+ letters, digits, dots) or numeric profile id, from a bare name or any of the usual links.
const FB_LINK = /^(?:https?:\/\/)?(?:(?:www|m|web)\.)?(?:facebook\.com|fb\.com|m\.me|messenger\.com\/t)\/(?:profile\.php\?id=(\d{5,20})|([a-z0-9.]{5,50}))\/?(?:[?#]\S*)?$/i
const FB_RESERVED = new Set(["profile.php", "groups", "pages", "share", "watch", "events", "login", "marketplace"])

export function parseMessenger(raw: string | null | undefined): Parsed<"user"> {
  const s = (raw ?? "").trim()
  if (!s) return null
  const m = s.match(FB_LINK) ?? s.match(/^@?()([a-z0-9.]{5,50})$/i)
  const user = m && (m[1] || m[2])
  if (!user || FB_RESERVED.has(user.toLowerCase())) return "bad"
  return { kind: "user", value: user, url: `https://m.me/${user}` }
}

// A stored value (already in the shapes above) back to its link, for the reader.
const ok = <T,>(p: T | "bad") => (p === "bad" ? null : p)
export const lineOf = (v: string | null | undefined) => ok(parseLine(v))
export const messengerOf = (v: string | null | undefined) => ok(parseMessenger(v))

// What to save: the normalised value, "" -> null, a bad value as typed (the database rejects it -> errContact).
export function contactValue(kind: "line" | "messenger", raw: string | null | undefined) {
  const p = kind === "line" ? parseLine(raw) : parseMessenger(raw)
  return p === "bad" ? (raw ?? "").trim() : (p?.value ?? null)
}
