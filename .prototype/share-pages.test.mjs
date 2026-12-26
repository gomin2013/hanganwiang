import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { jobPage } from "./share-pages.mjs"

const html = readFileSync(new URL("index.html", import.meta.url), "utf8")
const job = { code: "b5dKgkLCVQ", sample: false, employer: `"><script>x</script>$&`, job_title: "พนักงาน", job_title_en: "Waiter", detail: "ก\nข", detail_en: null }

test("a job page carries its own title, link and text", () => {
  const p = jobPage(html, job, "en", "https://x.test/h")
  assert.match(p, /<title>Waiter · /)
  assert.match(p, /og:title" content="Waiter · /)
  assert.match(p, /og:description" content="ก ข"/)
  assert.match(p, /canonical" href="https:\/\/x\.test\/h\/en\/jobs\/b5dKgkLCVQ"/)
  assert.doesNotMatch(p, /noindex/)
  assert.match(jobPage(html, { ...job, sample: true }, "th", ""), /noindex/)
})

test("employer text cannot add markup to the page", () => {
  const p = jobPage(html, job, "th", "")
  assert.ok(!p.includes("<script>x"))
  assert.equal(p.match(/<script/g).length, html.match(/<script/g).length)
  assert.ok(p.includes("$&#38;"))
})
