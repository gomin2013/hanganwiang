// Copies the HyperFrames intro films into public/film/<side>/ so /about plays them in the browser (no mp4).
// Run again after editing a film:  node build-films.mjs "<media>/2026-12 HaNganWiang"
// Needs ffmpeg + cwebp, and network once for the pinned runtime (npm pack).
//
// What changes on the way:
// - gsap and the HyperFrames runtime load from public/film/vendor, not a CDN (no third-party requests, /privacy).
// - The 50-100 voice/music/sfx clips become one mixed track cut from the rendered mp4 (assets/mix.m4a). The film itself
//   is silent: our player (src/components/film-dialog.tsx) plays the track and the pictures follow it.
// - PNGs become WebP.
// - The burned-in caption layer is dropped; the dialog draws th.vtt (kept in git next to index.html).
// poster.jpg and th.vtt in public/film/<side>/ are not touched.
import { execFileSync } from "node:child_process"
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const PLAYER = "0.10.79"
const media = process.argv[2]
if (!media || !existsSync(join(media, "03 VIDEOS/HYPERFRAMES"))) {
  console.error('usage: node build-films.mjs "<media>/2026-12 HaNganWiang"')
  process.exit(1)
}
const out = new URL("./public/film/", import.meta.url).pathname
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"], ...opts })

// Images: [file, max width]. town.png covers a 1920 frame at most 1080 tall, so 1024 wide is its own size.
const images = [
  ["town", 1024],
  ["logo", 512],
]

function vendor() {
  const dir = join(out, "vendor")
  mkdirSync(dir, { recursive: true })
  copyFileSync(new URL("./node_modules/gsap/dist/gsap.min.js", import.meta.url).pathname, join(dir, "gsap.min.js"))
  const tmp = mkdtempSync(join(tmpdir(), "hf-player-"))
  const tgz = run("npm", ["pack", `@hyperframes/player@${PLAYER}`, "--silent"], { cwd: tmp }).toString().trim()
  run("tar", ["xzf", tgz], { cwd: tmp })
  copyFileSync(join(tmp, "package/dist/hyperframe.runtime.iife.js"), join(dir, "hyperframe.runtime.iife.js"))
  copyFileSync(join(tmp, "package/LICENSE"), join(dir, "LICENSE-hyperframes"))
  rmSync(join(dir, "hyperframes-player.js"), { force: true })
  writeFileSync(join(dir, "VERSION"), `@hyperframes/player ${PLAYER} (runtime only)\ngsap ${JSON.parse(readFileSync(new URL("./node_modules/gsap/package.json", import.meta.url), "utf8")).version}\n`)
  rmSync(tmp, { recursive: true })
}

function rewrite(html) {
  let s = html.replace(/\s*<script src="https:\/\/cdn\.jsdelivr\.net\/npm\/gsap@[^"]+"><\/script>/g, "")
  for (const [name] of images) s = s.replaceAll(`assets/img/${name}.png`, `assets/img/${name}.webp`)
  if (/https?:\/\//.test(s.replace(/xmlns="http[^"]+"/g, ""))) throw new Error("a film still loads something from another site")
  return s
}

function film(side) {
  const src = join(media, "03 VIDEOS/HYPERFRAMES", `${side}-full`)
  const dst = join(out, side)
  rmSync(join(dst, "compositions"), { recursive: true, force: true })
  rmSync(join(dst, "assets"), { recursive: true, force: true })
  for (const d of ["compositions", "assets/fonts", "assets/img"]) mkdirSync(join(dst, d), { recursive: true })

  let index = rewrite(readFileSync(join(src, "index.html"), "utf8"))
  const duration = index.match(/id="root"[^>]*data-duration="([\d.]+)"/)?.[1]
  if (!duration) throw new Error(`${side}: no root duration`)
  index = index
    .replace(/\s*<audio\b[^>]*><\/audio>/g, "")
    // Captions come from th.vtt in the dialog instead, so viewers can turn them off.
    .replace(/\s*<div id="captions"[^>]*><\/div>/, "")
    .replace("</head>", '  <script src="../vendor/gsap.min.js"></script>\n    <script src="../vendor/hyperframe.runtime.iife.js"></script>\n  </head>')
  writeFileSync(join(dst, "index.html"), index)

  for (const f of readdirSync(join(src, "compositions")).filter((f) => f.endsWith(".html") && f !== "captions.html")) {
    writeFileSync(join(dst, "compositions", f), rewrite(readFileSync(join(src, "compositions", f), "utf8")))
  }
  for (const f of readdirSync(join(src, "assets/fonts"))) copyFileSync(join(src, "assets/fonts", f), join(dst, "assets/fonts", f))
  for (const [name, width] of images) {
    run("cwebp", ["-quiet", "-q", "80", "-resize", String(width), "0", join(src, `assets/img/${name}.png`), "-o", join(dst, `assets/img/${name}.webp`)])
  }
  // The rendered film already has voice, music and sound effects mixed and levelled.
  const mp4 = join(media, "04 OUTPUTS", `${side}-full`, `hanganwiang-${side}-full.mp4`)
  run("ffmpeg", ["-v", "error", "-y", "-i", mp4, "-vn", "-c:a", "aac", "-b:a", "96k", "-t", duration, "-movflags", "+faststart", join(dst, "assets/mix.m4a")])
  console.log(`${side}: ${duration}s`)
}

vendor()
for (const side of ["seeker", "employer"]) film(side)
