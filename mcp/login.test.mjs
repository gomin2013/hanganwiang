// node --test mcp/login.test.mjs   (mise run check:functions)
import assert from "node:assert/strict"
import { test } from "node:test"

import { login } from "./login.mjs"

test("only the login page itself can hand over a token", async () => {
  const seen = []
  let url
  const done = login(async (t) => void seen.push(t), (u) => (url = u))
  while (!url) await new Promise((r) => setTimeout(r, 5))
  assert.match(await (await fetch(url)).text(), /cf-turnstile/)
  const post = (origin) => fetch(`${url}token`, { method: "POST", body: "tok", headers: { origin } })
  assert.equal((await post("https://evil.test")).status, 404)
  assert.deepEqual(seen, [])
  assert.equal((await post(url.slice(0, -1))).status, 200)
  await done
  assert.deepEqual(seen, ["tok"])
})

test("a refused sign-in is reported", async () => {
  let url
  const done = login(async () => { throw new Error("nope") }, (u) => (url = u))
  while (!url) await new Promise((r) => setTimeout(r, 5))
  const [res] = await Promise.all([fetch(`${url}token`, { method: "POST", body: "t", headers: { origin: url.slice(0, -1) } }), assert.rejects(done, /nope/)])
  assert.equal(res.status, 500)
})
