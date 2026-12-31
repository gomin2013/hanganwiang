import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { fill } from "./prerender.mjs"

const html = readFileSync(new URL("index.html", import.meta.url), "utf8")

test("the page's HTML goes into #root once, as is", () => {
  const p = fill(html, "<h1>$& ฿360</h1>")
  assert.ok(p.includes('<div id="root"><h1>$& ฿360</h1></div>'))
  assert.throws(() => fill(p, "x"))
})
