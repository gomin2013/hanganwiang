import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

import { filesOf, jobPage, langPaths, pages, sitePage } from "./share-pages.mjs"

const html = readFileSync(new URL("index.html", import.meta.url), "utf8")
const job = { code: "b5dKgkLCVQ", sample: false, employer: `"><script>x</script>$&`, job_title: "พนักงาน", job_title_en: "Waiter", detail: "ก\nข", detail_en: null }

test("a job page carries its own title, link and text", () => {
  const p = jobPage(html, job, "en", "https://x.test/h")
  assert.match(p, /<title>Waiter · /)
  assert.match(p, /og:title" content="Waiter · /)
  assert.match(p, /og:description" content="ก ข"/)
  assert.match(p, /og:url" content="https:\/\/x\.test\/h\/en\/jobs\/b5dKgkLCVQ"/)
  assert.match(p, /og:image" content="https:\/\/x\.test\/h\/og\/en\.jpg"/)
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

test("every public page has its own address, title and an image that exists", () => {
  const sitemap = readFileSync(new URL("public/sitemap.xml", import.meta.url), "utf8")
  const listed = [...sitemap.matchAll(/<loc>https:\/\/hanganwiang\.com\/([^<]*)/g)].map((m) => m[1])
  assert.deepEqual(Object.keys(pages).sort(), listed.sort())
  assert.equal(new Set(Object.values(pages).map((p) => p[0])).size, listed.length)
  for (const path of listed) {
    const p = sitePage(html, path, "https://x.test/h")
    assert.equal(p.match(/og:url" content="([^"]*)/)[1], `https://x.test/h/${path}`)
    assert.equal(p.match(/og:title" content="([^"]*)/)[1], pages[path][0])
    assert.equal(p.match(/<title>([^<]*)/)[1], pages[path][0])
    assert.deepEqual([...p.matchAll(/rel="canonical" href="([^"]*)/g)].map((m) => m[1]), [`https://x.test/h/${path}`])
    assert.equal(p.match(/name="description" content="([^"]*)/)[1], pages[path][1])
    assert.ok(pages[path][1].length >= 70 && pages[path][1].length <= 160, `${path}: description is ${pages[path][1].length} characters, want 70 to 160`)
    const image = p.match(/og:image" content="https:\/\/x\.test\/h\/([^"]*)/)[1]
    assert.ok(existsSync(new URL(`public/${image}`, import.meta.url)), image)
  }
})

test("the menu pages exist in every language", () => {
  assert.ok(langPaths.includes("en/help") && langPaths.includes("en/employer/about"))
  assert.ok(!langPaths.includes("my/employer/about") && filesOf("employer/about").includes("my/employer/about.html"))
  assert.ok(!langPaths.some((p) => p.endsWith("/")))
  assert.deepEqual(filesOf("en/employer"), ["en/employer.html", "en/employer/index.html"])
  assert.deepEqual(filesOf("en/employer/help"), ["en/employer/help.html"])
  assert.deepEqual(filesOf("en/"), ["en/index.html"])
})
