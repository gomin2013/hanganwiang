// Guest contact form: check the Turnstile token, then insert the ticket with the service role. Guests have no direct
// insert (migrations/20261226010000_tickets_guest_captcha.sql); signed-in users insert under RLS as before.
// Length checks and the rate limit stay in the database.
type Env = (name: string) => string | undefined

const cors = {
  "access-control-allow-origin": "*", // public form, no cookies; the captcha token is the gate
  "access-control-allow-headers": "authorization, x-client-info, apikey, content-type",
  "access-control-allow-methods": "POST, OPTIONS",
}
const reply = (status: number, code: string) => Response.json({ code }, { status, headers: cors })

export async function handle(req: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors })
  if (req.method !== "POST") return reply(405, "method")

  const [secret, url, key] = ["TURNSTILE_SECRET_KEY", "SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"].map(env)
  if (!secret || !url || !key) return reply(500, "config") // never let a missing secret skip the check

  const body = await req.json().catch(() => null)
  const { token, from_role, topic, detail, contact } = body ?? {}
  if (typeof token !== "string" || !token || token.length > 2048) return reply(403, "captcha")
  if (![from_role, topic, detail].every((v) => typeof v === "string")) return reply(400, "invalid")
  if (contact != null && typeof contact !== "string") return reply(400, "invalid")

  const check = await fetcher("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: new URLSearchParams({ secret, response: token }),
  })
    .then((r) => r.json())
    .catch(() => null)
  if (check?.success !== true) return reply(403, "captcha")

  const res = await fetcher(`${url}/rest/v1/tickets`, {
    method: "POST",
    headers: { apikey: key, authorization: `Bearer ${key}`, "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({ from_role, topic, detail, contact: contact || null }),
  })
  if (res.ok) return reply(201, "ok")
  const { code } = await res.json().catch(() => ({}))
  if (code === "P0429") return reply(429, "P0429")
  if (code === "23514") return reply(400, "invalid") // a length / role check in the table
  console.error("ticket insert failed", res.status, code)
  return reply(500, "insert")
}
