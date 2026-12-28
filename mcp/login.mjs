// `mise run mcp:login`: signs the admin MCP server in when Supabase asks for a captcha. Opens a page on localhost that
// only solves Turnstile; the password comes from fnox and never reaches the page.
import { execFile } from "node:child_process"
import { createServer } from "node:http"
import { fileURLToPath } from "node:url"

const SITE_KEY = "0x4AAAAAAHB_SZCYNpyBRRoW" // same widget as .prototype/src/components/captcha.tsx

const page = `<!doctype html><meta charset="utf-8"><title>หางานเวียง · MCP login</title>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>
<body style="font:16px system-ui;display:grid;place-content:center;min-height:90vh;gap:16px">
<p id="m">กำลังยืนยันว่าไม่ใช่บอท…</p>
<div class="cf-turnstile" data-sitekey="${SITE_KEY}" data-callback="ok"></div>
<script>async function ok(t){const r=await fetch("/token",{method:"POST",body:t});document.getElementById("m").textContent=await r.text()}</script>`

/** Resolves when signIn accepted a token. `open` shows the URL to the user. */
export function login(signIn, open) {
  return new Promise((resolve, reject) => {
    const server = createServer(async (req, res) => {
      // Only this page may post: a site open in the same browser sends its own Origin (or a rebound Host).
      const { port } = server.address()
      const here = `localhost:${port}`
      if (req.headers.host !== here) return res.writeHead(403).end()
      if (req.method === "GET" && req.url === "/") return res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page)
      if (req.method !== "POST" || req.url !== "/token" || req.headers.origin !== `http://${here}`) return res.writeHead(404).end()
      let token = ""
      for await (const c of req) if ((token += c).length > 4096) return res.writeHead(413).end()
      const error = await signIn(token).then(() => null, (e) => e)
      res.writeHead(error ? 500 : 200, { "content-type": "text/plain; charset=utf-8", connection: "close" })
      res.end(error ? "เข้าไม่สำเร็จ ดูข้อความใน terminal" : "เข้าสู่ระบบแล้ว ปิดหน้านี้ได้")
      clearTimeout(timer)
      server.close()
      error ? reject(error) : resolve()
    })
    const timer = setTimeout(() => (server.close(), server.closeAllConnections(), reject(new Error("no answer from the browser in 3 minutes"))), 180_000)
    server.listen(0, "localhost", () => open(`http://localhost:${server.address().port}/`))
  })
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { signIn } = await import("./db.mjs")
  await login(signIn, (url) => (console.log(`Opening ${url}`), execFile("open", [url], () => {})))
  console.log("Admin MCP signed in.")
  process.exit(0)
}
