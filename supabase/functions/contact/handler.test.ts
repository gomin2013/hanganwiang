// node --test supabase/functions/contact/handler.test.ts   (mise run check:functions)
import assert from "node:assert/strict"
import { test } from "node:test"

import { handle } from "./handler.ts"

const env = (n: string) => ({ TURNSTILE_SECRET_KEY: "s", SUPABASE_URL: "https://db.test", SUPABASE_SERVICE_ROLE_KEY: "k" })[n]
const good = { token: "t", from_role: "candidate", topic: "a", detail: "b", contact: "" }

async function run(body: unknown, { success = true, db = new Response(null, { status: 201 }), vars = env }: { success?: boolean; db?: Response; vars?: typeof env } = {}) {
  const inserted: unknown[] = []
  const fetcher = (async (url: string, init: RequestInit) => {
    if (url.includes("siteverify")) return Response.json({ success })
    inserted.push(JSON.parse(init.body as string))
    return db
  }) as unknown as typeof fetch
  const res = await handle(new Request("https://fn.test", { method: "POST", body: JSON.stringify(body) }), vars, fetcher)
  return { status: res.status, code: (await res.json()).code, inserted }
}

test("a passed check inserts only the form fields", async () => {
  const r = await run({ ...good, status: "done", user_id: "x" })
  assert.equal(r.status, 201)
  assert.deepEqual(r.inserted, [{ from_role: "candidate", topic: "a", detail: "b", contact: null }])
})

test("no token, a failed check, or a missing secret never inserts", async () => {
  for (const r of [
    await run({ ...good, token: undefined }),
    await run(good, { success: false }),
    await run(good, { vars: (n) => (n === "TURNSTILE_SECRET_KEY" ? undefined : env(n)) }),
    await run(null),
    await run({ ...good, topic: { a: 1 } }),
  ]) {
    assert.ok(r.status >= 400)
    assert.equal(r.inserted.length, 0)
  }
})

test("the database rate limit reaches the page", async () => {
  const r = await run(good, { db: Response.json({ code: "P0429" }, { status: 400 }) })
  assert.deepEqual([r.status, r.code], [429, "P0429"])
})
