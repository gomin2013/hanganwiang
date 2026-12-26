// Supabase client for the admin MCP server, signed in as the admin account with the publishable key (RLS applies,
// no service key on this machine). The session is kept in a private file, because with the captcha on, a password
// sign-in needs a browser once: `mise run mcp:login`.
import { createClient } from "@supabase/supabase-js"
import { chmodSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { dirname, join } from "node:path"

export const env = (k) => {
  const v = process.env[k]
  if (!v) throw new Error(`${k} missing: start with \`fnox exec -- node mcp/server.mjs\``)
  return v
}

const file = join(homedir(), ".config", "hanganwiang", "admin-session.json")
const storage = {
  getItem: () => {
    try {
      return readFileSync(file, "utf8")
    } catch {
      return null
    }
  },
  setItem: (_key, value) => {
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    const tmp = `${file}.${process.pid}` // rename: another Claude session never reads half a file
    writeFileSync(tmp, value, { mode: 0o600 })
    chmodSync(tmp, 0o600)
    renameSync(tmp, file)
  },
  removeItem: () => rmSync(file, { force: true }),
}
// One file, one key: supabase-js also stores "<key>-user" / "<key>-code-verifier" entries, which are not needed here.
const KEY = "hanganwiang-admin"
const only = (fn) => (key, ...rest) => (key === KEY ? fn(key, ...rest) : null)

export const db = createClient(env("VITE_SUPABASE_URL"), env("VITE_SUPABASE_PUBLISHABLE_KEY"), {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: KEY,
    storage: { getItem: only(storage.getItem), setItem: only(storage.setItem), removeItem: only(storage.removeItem) },
  },
})

export async function signIn(captchaToken) {
  const { error } = await db.auth.signInWithPassword({
    email: env("ADMIN_USERNAME"),
    password: env("ADMIN_PASSWORD"),
    options: { captchaToken },
  })
  if (error) throw new Error(/captcha/i.test(error.message) ? "admin session missing or expired: run `mise run mcp:login`" : `admin sign-in failed: ${error.message}`)
}

/** Saved session if it is still the ADMIN_USERNAME account, else a password sign-in (works while the captcha is off). */
export async function ensureAdmin() {
  const { data } = await db.auth.getSession() // refreshes an expired one
  if (data.session?.user.email?.toLowerCase() !== env("ADMIN_USERNAME").toLowerCase()) await signIn()
}
