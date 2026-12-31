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
  "lo/": ["HaNganWiang · ວຽກໃກ້ບ້ານໃນຊຽງຣາຍ ແລະ ຊຽງໃໝ່", "ຊອກວຽກໃກ້ບ້ານໃນຊຽງຣາຍ ແລະ ຊຽງໃໝ່ ອ່ານໄດ້ທັງໄທ ລາວ ມຽນມາ ແລະ ອັງກິດ ຟຣີສຳລັບຄົນຊອກວຽກ", "lo"],
  "my/": ["HaNganWiang · ချင်းရိုင်နှင့် ချင်းမိုင်ရှိ အိမ်နီးအလုပ်များ", "ထိုင်း လာအို မြန်မာ အင်္ဂလိပ် ဘာသာဖြင့် ဖတ်နိုင်၊ အလုပ်ရှာသူများအတွက် အခမဲ့", "my"],
  "en/": ["HaNganWiang · Jobs near home in Chiang Rai and Chiang Mai", "Find local jobs near home in Chiang Rai and Chiang Mai, in Thai, Lao, Burmese and English. Free for job seekers.", "en"],
  about: ["เกี่ยวกับหางานเวียง", "หางานเวียงคือกระดานประกาศงานท้องถิ่นในเชียงรายและเชียงใหม่ ช่วยคนหางานเจองานใกล้บ้าน และร้านเจอคนใกล้ร้าน", "th"],
  help: ["วิธีหางานและสมัครงาน · หางานเวียง", "วิธีค้นหางานใกล้บ้าน ทำเรซูเม่ครั้งเดียว กดสมัครงาน และสังเกตประกาศหลอกลวง บนหางานเวียง ใช้ฟรีสำหรับคนหางาน", "th"],
  employer: ["หาคนใกล้ร้าน ลงประกาศฟรี · หางานเวียง", hire, "employer"],
  "employer/about": ["หางานเวียง สำหรับนายจ้าง", "หางานเวียงช่วยร้านและธุรกิจในเชียงรายและเชียงใหม่หาคนทำงานใกล้ร้านอย่างไร", "employer"],
  "employer/help": ["วิธีลงประกาศและดูผู้สมัคร · หางานเวียง", "วิธีสมัครสมาชิก ลงประกาศงาน และดูผู้สมัคร สำหรับร้านและธุรกิจในเชียงรายและเชียงใหม่ที่ใช้หางานเวียง", "employer"],
  contact: ["ติดต่อทีมงาน · หางานเวียง", "ติดต่อทีมงานหางานเวียง ส่งคำถาม แจ้งปัญหาการใช้งาน หรือแจ้งประกาศงานน่าสงสัยในเชียงรายและเชียงใหม่", "th"],
  privacy: ["นโยบายความเป็นส่วนตัว · หางานเวียง", "หางานเวียงเก็บข้อมูลส่วนบุคคลอะไรบ้าง ใช้ทำอะไร ใครเห็นได้บ้าง และวิธีขอดู แก้ไข หรือลบข้อมูลของคุณ", "th"],
  terms: ["ข้อกำหนดการใช้งาน · หางานเวียง", "ข้อกำหนดสำหรับนายจ้างและคนหางานที่ใช้หางานเวียง กติกาการลงประกาศงาน และสิ่งที่ทีมงานทำได้เมื่อมีการทำผิด", "th"],
}

// The same pages under /lo/ /my/ /en/: the menu there links to them, so they must answer 200.
// Employer pages are Thai or English only: /lo/ and /my/ get the Thai page (see filesOf), as in the app.
// ponytail: Thai title, and the Thai page is the canonical one; give them their own titles and sitemap lines to rank in English.
export const langPaths = ["lo", "my", "en"].flatMap((l) => Object.keys(pages).filter((p) => p && !p.endsWith("/") && (l === "en" || !p.startsWith("employer"))).map((p) => `${l}/${p}`))

// "/" is served at /th/ too. /employer also has a folder of the same name, so it needs both files.
export const filesOf = (path) => {
  if (path === "") return ["index.html", "th/index.html"]
  if (path.endsWith("/")) return [`${path}index.html`]
  const files = /(^|\/)employer$/.test(path) ? [`${path}.html`, `${path}/index.html`] : [`${path}.html`]
  return path.startsWith("employer") ? ["", "lo/", "my/"].flatMap((l) => files.map((f) => l + f)) : files
}

// Title and text must be escaped already. Function replacers: "$&" in an employer's text must stay text.
const preview = (html, { title, tab = title, text, url, image, head = "" }) =>
  html
    .replace(/<meta property="og:type"[^>]*>/, (tag) => `${tag}\n    <meta property="og:url" content="${url}" />`)
    .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + title)
    .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + text)
    .replace(/(<meta property="og:image" content=")[^"]*/, (_, a) => a + image)
    .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + text)
    .replace(/<title>[^<]*<\/title>/, () => `<title>${tab}</title>\n    <link rel="canonical" href="${url}" />${head}`)

export function sitePage(html, path, site) {
  const [title, text, image] = pages[path]
  return preview(html, { title: esc(title), text: esc(text), url: `${site}/${path}`, image: `${site}/og/${image}.jpg` })
}

export function jobPage(html, job, lang, site) {
  const own = (k) => (lang === "th" ? job[k] : job[`${k}_${lang}`] || job[k])
  const title = esc(`${own("job_title")} · ${job.employer}`)
  const text = esc(own("detail").replace(/\s+/g, " ").slice(0, 160))
  const url = `${site}${lang === "th" ? "" : `/${lang}`}/jobs/${job.code}`
  const head = job.sample ? '\n    <meta name="robots" content="noindex" />' : ""
  return preview(html, { title, tab: `${title} · หางานเวียง`, text, url, image: `${site}/og/${lang}.jpg`, head })
}

async function main([dir, base]) {
  const site = base.replace(/\/$/, "")
  const html = await readFile(`${dir}/index.html`, "utf8")
  for (const l of ["lo", "my", "en"]) await mkdir(`${dir}/${l}/employer`, { recursive: true })
  for (const path of [...Object.keys(pages), ...langPaths])
    for (const f of filesOf(path)) await writeFile(`${dir}/${f}`, sitePage(html, path.replace(/^(lo|my|en)\/(?=.)/, ""), site))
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
