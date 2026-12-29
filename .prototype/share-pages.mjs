// Run by .github/workflows/pages.yml after the build: node share-pages.mjs <site folder> <site url>
// LINE and Facebook read link previews from the HTML and do not run the app, and GitHub Pages answers 404 for
// /jobs/<code>. So each public page and each live job gets a small copy of the app page with its own preview.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { pathToFileURL } from "node:url"

const esc = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

const seek = "หางานใกล้บ้าน ในเชียงรายและเชียงใหม่ อ่านได้ทั้งไทย ลาว พม่า และอังกฤษ ใช้ฟรี"
const hire = "หาคนทำงานใกล้ร้าน ในเชียงรายและเชียงใหม่ ช่วงทดลองลงประกาศฟรี ทีมงานตรวจและแปลให้"
// path: [title, text, image in public/og]. Files: pages.yml "Assemble" makes the 200 answers, this rewrites them.
export const pages = {
  "": ["หางานเวียง · หางานใกล้บ้านในเชียงรายและเชียงใหม่", seek, "th"],
  "lo/": ["HaNganWiang · ວຽກໃກ້ບ້ານໃນຊຽງຣາຍ ແລະ ຊຽງໃໝ່", "ອ່ານໄດ້ທັງໄທ ລາວ ມຽນມາ ອັງກິດ ຟຣີສຳລັບຄົນຊອກວຽກ", "lo"],
  "my/": ["HaNganWiang · ချင်းရိုင်နှင့် ချင်းမိုင်ရှိ အိမ်နီးအလုပ်များ", "ထိုင်း လာအို မြန်မာ အင်္ဂလိပ် ဘာသာဖြင့် ဖတ်နိုင်၊ အလုပ်ရှာသူများအတွက် အခမဲ့", "my"],
  "en/": ["HaNganWiang · Jobs near home in Chiang Rai and Chiang Mai", "Local jobs in Thai, Lao, Burmese and English. Free for job seekers.", "en"],
  about: ["เกี่ยวกับหางานเวียง", seek, "th"],
  help: ["วิธีหางานและสมัครงาน · หางานเวียง", seek, "th"],
  employer: ["หาคนใกล้ร้าน ลงประกาศฟรี · หางานเวียง", hire, "employer"],
  "employer/about": ["หางานเวียง สำหรับนายจ้าง", hire, "employer"],
  "employer/help": ["วิธีลงประกาศและดูผู้สมัคร · หางานเวียง", hire, "employer"],
  contact: ["ติดต่อทีมงาน · หางานเวียง", seek, "th"],
  privacy: ["นโยบายความเป็นส่วนตัว · หางานเวียง", seek, "th"],
  terms: ["ข้อกำหนดการใช้งาน · หางานเวียง", seek, "th"],
}

// Title and text must be escaped already. Function replacers: "$&" in an employer's text must stay text.
const preview = (html, { title, text, url, image }) =>
  html
    .replace(/<meta property="og:type"[^>]*>/, (tag) => `${tag}\n    <meta property="og:url" content="${url}" />`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + title)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + text)
    .replace(/(<meta property="og:image" content=")[^"]*/, (_, a) => a + image)

export function sitePage(html, path, site) {
  const [title, text, image] = pages[path]
  return preview(html, { title: esc(title), text: esc(text), url: `${site}/${path}`, image: `${site}/og/${image}.jpg` })
}

export function jobPage(html, job, lang, site) {
  const own = (k) => (lang === "th" ? job[k] : job[`${k}_${lang}`] || job[k])
  const title = esc(`${own("job_title")} · ${job.employer}`)
  const text = esc(own("detail").replace(/\s+/g, " ").slice(0, 160))
  const url = `${site}${lang === "th" ? "" : `/${lang}`}/jobs/${job.code}`
  return preview(html, { title, text, url, image: `${site}/og/${lang}.jpg` })
    .replace(/<title>[^<]*<\/title>/, () => `<title>${title} · หางานเวียง</title>\n    <link rel="canonical" href="${url}" />${job.sample ? '\n    <meta name="robots" content="noindex" />' : ""}`)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + text)
}

async function main([dir, base]) {
  const site = base.replace(/\/$/, "")
  const html = await readFile(`${dir}/index.html`, "utf8")
  for (const path of Object.keys(pages)) {
    const files = path === "" || path.endsWith("/") ? [`${path}index.html`] : path === "employer" ? ["employer.html", "employer/index.html"] : [`${path}.html`]
    for (const f of files) await writeFile(`${dir}/${f}`, sitePage(html, path, site))
  }
  const { VITE_SUPABASE_URL: api, VITE_SUPABASE_PUBLISHABLE_KEY: apikey } = process.env
  const cols = ["job_title", "detail"].flatMap((k) => [k, `${k}_lo`, `${k}_my`, `${k}_en`])
  const res = await fetch(`${api}/rest/v1/listings?status=eq.live&select=code,sample,employer,${cols}`, { headers: { apikey }, signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`listings: ${res.status}`)
  const jobs = await res.json()
  for (const lang of ["th", "lo", "my", "en"]) {
    const out = lang === "th" ? `${dir}/jobs` : `${dir}/${lang}/jobs`
    await mkdir(out, { recursive: true })
    for (const job of jobs) if (/^\w+$/.test(job.code)) await writeFile(`${out}/${job.code}.html`, jobPage(html, job, lang, site))
  }
  console.log(`${jobs.length} jobs`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href)
  // Previews are an extra: a database hiccup must not stop the site from deploying.
  main(process.argv.slice(2)).catch((e) => console.log(`::warning::No link previews this time: ${e.message}`))
