// Every spec imports test / expect from here (like inhouse-ats spec/playwright/support/fixtures.js).
// - Hermetic: requests to any host but the dev server are aborted (map tiles, fonts CDNs ...), except
//   https://supabase.test, which a small in-memory PostgREST stand-in answers from `db`.
// - `db` is fresh per test; a spec changes rows before `page.goto` (or reads them after an action).
// - `as(role)` uses the dev-only pretend session (lib/auth.tsx, localStorage hw.devAs); `lang` prefixes later page.goto paths with /<lang>.
import { test as base, expect, type Page, type Route } from "@playwright/test"

import { seed, type Db } from "./db"

type Role = "candidate" | "recruiter" | "admin"
type Fixtures = { db: Db; as: (role: Role) => Promise<void>; lang: (l: "th" | "lo" | "my" | "en") => Promise<void> }

const match = (row: Record<string, unknown>, key: string, cond: string) => {
  const [op, ...rest] = cond.split(".")
  const v = rest.join(".")
  const cell = String(row[key])
  if (op === "eq") return cell === v
  if (op === "neq") return cell !== v
  if (op === "is") return v === "null" ? row[key] == null : cell === v
  if (op === "in") return v.replace(/^\(|\)$/g, "").split(",").includes(cell)
  return true // other operators: not used by the app yet
}

async function postgrest(route: Route, db: Db) {
  const req = route.request()
  const url = new URL(req.url())
  const name = url.pathname.replace(/^\/rest\/v1\//, "")
  const table = (db[name] ??= [])
  const filters = [...url.searchParams].filter(([k]) => !["select", "order", "limit", "offset", "columns", "on_conflict"].includes(k))
  const hit = () => table.filter((r) => filters.every(([k, c]) => match(r, k, c)))
  const single = (req.headers()["accept"] ?? "").includes("vnd.pgrst.object")
  // Cross-origin: the browser only lets the app read Content-Range (row counts) when it is exposed.
  const cors = { "access-control-allow-origin": "*", "access-control-expose-headers": "content-range" }
  const reply = (rows: unknown[], status = 200) =>
    single
      ? rows.length === 1
        ? route.fulfill({ status, json: rows[0], headers: cors })
        : route.fulfill({ status: 406, json: { code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" }, headers: cors })
      : route.fulfill({ status, json: rows, headers: { ...cors, "content-range": `0-${Math.max(rows.length - 1, 0)}/${rows.length}` } })

  switch (req.method()) {
    case "HEAD":
      return route.fulfill({ status: 200, headers: { ...cors, "content-range": `*/${hit().length}` } })
    case "GET":
      if (name.startsWith("rpc/")) return reply(table) // a spec may seed db["rpc/<fn>"] with the result rows
      return reply(hit())
    case "POST": {
      if (name.startsWith("rpc/")) return reply(table) // a spec may seed db["rpc/<fn>"] with the result rows
      const body = req.postDataJSON()
      const rows = (Array.isArray(body) ? body : [body]).map((r, i) => ({ id: table.length + i + 1, created_at: new Date().toISOString(), status: "new", ...r }))
      table.push(...rows)
      return reply(rows, 201)
    }
    case "PATCH": {
      const rows = hit()
      rows.forEach((r) => Object.assign(r, req.postDataJSON()))
      return reply(rows)
    }
    case "DELETE": {
      const rows = hit()
      db[name] = table.filter((r) => !rows.includes(r))
      return reply(rows)
    }
  }
  return route.fulfill({ status: 405 })
}

export const test = base.extend<Fixtures>({
  db: async ({}, provide) => provide(seed()),
  page: async ({ page, db }, provide) => {
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost|supabase\.test|basemaps\.cartocdn\.com\/.*style\.json)/, (r) => r.abort())
    await page.route("https://supabase.test/rest/v1/**", (r) => postgrest(r, db))
    // An empty map style instead of CARTO's: the map loads (pins, popups) with no tiles from the internet.
    await page.route("https://basemaps.cartocdn.com/**/style.json", (r) =>
      r.fulfill({ json: { version: 8, sources: {}, layers: [{ id: "bg", type: "background", paint: { "background-color": "#eef1f4" } }] } }),
    )
    // No real sign-in: the auth endpoints only ever see "no session".
    await page.route("https://supabase.test/auth/v1/**", (r) => r.fulfill({ status: 200, json: {} }))
    await provide(page)
  },
  as: async ({ page }, provide) =>
    provide(async (role) => void (await page.addInitScript((r) => localStorage.setItem("hw.devAs", r), role))),
  lang: async ({ page }, provide) =>
    // Language is in the URL (/en/…): later page.goto("/x") calls go to "/<l>/x".
    provide(async (l) => {
      const goto = page.goto.bind(page)
      page.goto = (url, opts) => goto(url.startsWith("/") ? `/${l}${url}` : url, opts)
    }),
})

export { expect }
export type { Page }
