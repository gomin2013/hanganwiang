// Run by .github/workflows/pages.yml after the build: node share-pages.mjs <site folder> <site url>
// LINE and Facebook read link previews from the HTML and do not run the app, and GitHub Pages answers 404 for
// /jobs/<code>. So each live job gets a small copy of the app page with its own title, in each language.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"

const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

export function jobPage(html, job, lang, site) {
  const own = (k) => (lang === "th" ? job[k] : job[`${k}_${lang}`] || job[k])
  const title = esc(`${own("job_title")} · ${job.employer}`)
  const text = esc(own("detail").replace(/\s+/g, " ").slice(0, 160))
  const url = `${site}${lang === "th" ? "" : `/${lang}`}/jobs/${job.code}`
  // Function replacers: "$&" in an employer's text must stay text.
  return html
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title} · หางานเวียง</title>\n    <link rel="canonical" href="${url}" />${job.sample ? '\n    <meta name="robots" content="noindex" />' : ""}`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + text)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + title)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + text)
}

async function main([dir, site]) {
  const { VITE_SUPABASE_URL: api, VITE_SUPABASE_PUBLISHABLE_KEY: apikey } = process.env
  const cols = ["job_title", "detail"].flatMap((k) => [k, `${k}_lo`, `${k}_my`, `${k}_en`])
  const res = await fetch(`${api}/rest/v1/listings?status=eq.live&select=code,sample,employer,${cols}`, { headers: { apikey }, signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`listings: ${res.status}`)
  const jobs = await res.json()
  const html = await readFile(`${dir}/index.html`, "utf8")
  for (const lang of ["th", "lo", "my", "en"]) {
    const out = lang === "th" ? `${dir}/jobs` : `${dir}/${lang}/jobs`
    await mkdir(out, { recursive: true })
    for (const job of jobs) if (/^\w+$/.test(job.code)) await writeFile(`${out}/${job.code}.html`, jobPage(html, job, lang, site.replace(/\/$/, "")))
  }
  console.log(`${jobs.length} jobs`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  // Previews are an extra: a database hiccup must not stop the site from deploying.
  main(process.argv.slice(2)).catch((e) => console.log(`::warning::No link previews this time: ${e.message}`))
