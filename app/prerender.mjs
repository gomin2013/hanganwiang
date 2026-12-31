// Run by .github/workflows/pages.yml after share-pages.mjs: node prerender.mjs <site folder>
// Opens each public page (and each real job) of the built site in Chrome and saves what it shows into #root, so
// crawlers that do not run JavaScript get the headings, text and links. The app replaces it when it starts (main.tsx).
import { createReadStream, existsSync, statSync } from "node:fs"
import { readdir, readFile, writeFile } from "node:fs/promises"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"
import { pathToFileURL } from "node:url"

import { filesOf, langPaths, pages } from "./share-pages.mjs"

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".woff2": "font/woff2" }
const EMPTY = '<div id="root"></div>'

// Same lookup as GitHub Pages: /help -> help.html, /en/ -> en/index.html.
export const fileOf = (dir, path) => {
  const p = normalize(decodeURIComponent(path)).replace(/^\/+/, "")
  return [p, `${p}.html`, join(p, "index.html")].map((f) => join(dir, f)).find((f) => existsSync(f) && statSync(f).isFile())
}

export const fill = (html, body) => {
  if (!html.includes(EMPTY)) throw new Error("#root is missing or already filled")
  return html.replace(EMPTY, () => `<div id="root">${body}</div>`)
}

async function jobPaths(dir) {
  const out = []
  for (const at of ["jobs", "lo/jobs", "my/jobs", "en/jobs"]) {
    for (const f of await readdir(join(dir, at)).catch(() => []))
      // Sample jobs are noindex: nothing to gain.
      if (!(await readFile(join(dir, at, f), "utf8")).includes('name="robots" content="noindex"')) out.push(`${at}/${f.replace(/\.html$/, "")}`)
  }
  return out
}

async function main([dir]) {
  const { chromium } = await import("@playwright/test")
  const server = createServer((req, res) => {
    const file = fileOf(dir, new URL(req.url, "http://x").pathname) ?? join(dir, "404.html")
    res.setHeader("content-type", types[extname(file)] ?? "application/octet-stream")
    createReadStream(file).pipe(res)
  })
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok))
  const origin = `http://127.0.0.1:${server.address().port}`
  const browser = await chromium.launch({ channel: "chrome" })
  const done = []
  try {
    // Phone size: most visitors, and the home page shows its job list there. No animation: it starts from hidden text.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce", colorScheme: "light" })
    // Only our files and the database: no visit counted, no map images.
    await context.route((u) => u.origin !== origin && !u.hostname.endsWith(".supabase.co"), (r) => r.abort())
    // ponytail: 4 at a time, about 1 s each; with thousands of jobs, render only the ones that changed.
    const queue = [...Object.keys(pages), ...langPaths, ...(await jobPaths(dir))]
    await Promise.all(
      Array.from({ length: 4 }, async () => {
        for (let path; (path = queue.shift()) !== undefined; ) {
          const page = await context.newPage()
          try {
            await page.goto(`${origin}/${path}`, { timeout: 30_000 })
            // Not "networkidle": the map keeps asking for its images. aria-busy = the job list is still loading.
            await page.waitForFunction(() => document.querySelector("#root h1") && !document.querySelector('#root [aria-busy="true"]'), null, { timeout: 15_000 })
            const body = await page.evaluate(() => {
              const root = document.getElementById("root").cloneNode(true)
              root.querySelectorAll("script, style, iframe, canvas, .maplibregl-map > *").forEach((e) => e.remove())
              return root.innerHTML
            })
            done.push([path, body])
          } catch (e) {
            console.log(`::warning::Not prerendered: /${path}: ${e.message.split("\n")[0]}`)
          } finally {
            await page.close()
          }
        }
      }),
    )
  } finally {
    await browser.close()
    server.close()
  }
  // Written last: until then every page is served as built.
  for (const [path, body] of done)
    for (const f of filesOf(path)) await writeFile(join(dir, f), fill(await readFile(join(dir, f), "utf8"), body))
  console.log(`${done.length} pages prerendered`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  // An extra, like the link previews: the site still works without it, so it must not stop a deploy.
  main(process.argv.slice(2)).catch((e) => console.log(`::warning::Pages not prerendered: ${e.message}`))
