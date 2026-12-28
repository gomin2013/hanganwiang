// Intro film for /about and /employer/about: a HyperFrames composition (HTML + GSAP) played live in a dialog, not an mp4.
// Everything is served from public/film (built by build-films.mjs): no YouTube, no CDN, so no cookies (/privacy).
// Nothing but the poster loads until the visitor opens the dialog.
// Our own player: the runtime draws the film in an iframe (no sound), the voice + music track plays here and is the
// clock the pictures follow, so sound starts from the visitor's tap (iOS) and the controls are ours.
import { Captions, Maximize, Minimize, Pause, Play, RotateCcw, Volume2, VolumeX, X } from "lucide-react"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

// The HyperFrames runtime inside the film's iframe (public/film/vendor) exposes this as window.__player.
type Runtime = {
  play(): void
  pause(): void
  seek(t: number, o?: { keepPlaying?: boolean }): void
  getTime(): number
  getDuration(): number
  isPlaying(): boolean
}
type FilmWindow = Window & { __player?: Runtime; __playerReady?: boolean; __hfStartupError?: string }

export type Chapter = { at: number; label: string }
type Cue = { from: number; to: number; text: string }

const base = `${import.meta.env.BASE_URL}film/`

const W = 1920
const H = 1080
// Pictures further than this from the sound (seconds) jump to it.
const DRIFT = 0.25

// Writes to the shared <audio> live out here: it is a prop of Film, owned by FilmDialog.
const muteTrack = (a: HTMLAudioElement) => {
  a.muted = !a.muted
}
const seekTrack = (a: HTMLAudioElement, t: number) => {
  a.currentTime = t
}

const clock = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`

const seconds = (t: string) => t.split(":").reduce((n, p) => n * 60 + Number(p), 0)

function parseVtt(vtt: string): Cue[] {
  return vtt
    .split(/\r?\n\r?\n/)
    .map((block) => block.trim().split(/\r?\n/))
    .flatMap((lines) => {
      const i = lines.findIndex((l) => l.includes("-->"))
      if (i < 0) return []
      const [from, to] = lines[i].split("-->").map((p) => seconds(p.trim().split(/\s/)[0]))
      return [{ from, to, text: lines.slice(i + 1).join("\n") }]
    })
}

export type FilmUi = {
  play: string
  pause: string
  replay: string
  mute: string
  unmute: string
  fullscreen: string
  seek: string
  close: string
  chapters: string
  captions: string
  failed: string
}

type Sound = { audio: HTMLAudioElement; unlocked: Promise<void> }

export function FilmDialog({
  side,
  title,
  lang,
  chapters,
  ui,
}: {
  side: "seeker" | "employer"
  title: string
  // Caption file public/film/<side>/<lang>.vtt; falls back to th.vtt (the voice is Thai).
  lang: string
  chapters: Chapter[]
  ui: FilmUi
}) {
  const [sound, setSound] = useState<Sound | null>(null)
  const caption = useId()
  const poster = `${base}${side}/poster.jpg`

  const open = () => {
    const audio = new Audio(`${base}${side}/assets/mix.m4a`)
    audio.preload = "auto"
    // iOS only lets a page start sound inside a tap: start it now, hold it until the pictures are ready.
    const unlocked = audio.play().then(
      () => audio.pause(),
      () => {},
    )
    setSound({ audio, unlocked })
  }
  const close = () => {
    if (!sound) return
    sound.audio.pause()
    sound.audio.removeAttribute("src")
    sound.audio.load()
    setSound(null)
  }

  return (
    <figure data-rise className="mt-10">
      <Dialog open={!!sound} onOpenChange={(o) => (o ? open() : close())}>
        <button
          type="button"
          onClick={open}
          aria-label={ui.play}
          aria-describedby={caption}
          className="group relative block aspect-video w-full overflow-hidden rounded-xl border bg-muted"
        >
          <img src={poster} alt="" className="size-full object-cover" />
          <span className="absolute inset-0 grid place-items-center bg-black/10 transition-colors group-hover:bg-black/20">
            <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform group-hover:scale-105">
              <Play className="size-7 translate-x-0.5 fill-current" />
            </span>
          </span>
        </button>
        <DialogContent showCloseButton={false} className="gap-3 p-3 sm:max-w-5xl sm:p-4" aria-describedby={undefined}>
          <div className="flex items-center justify-between gap-2">
            <DialogTitle className="text-base">{title}</DialogTitle>
            <DialogClose asChild>
              <Button variant="ghost" size="icon-sm" aria-label={ui.close}>
                <X />
              </Button>
            </DialogClose>
          </div>
          <DialogDescription className="sr-only">{title}</DialogDescription>
          {sound && <Film side={side} lang={lang} poster={poster} title={title} chapters={chapters} ui={ui} sound={sound} />}
        </DialogContent>
      </Dialog>
      <figcaption id={caption} className="mt-2 text-sm text-muted-foreground">
        {title}
      </figcaption>
    </figure>
  )
}

const control = "grid size-8 shrink-0 place-items-center rounded-md hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"

function Film({
  side,
  lang,
  poster,
  title,
  chapters,
  ui,
  sound: { audio, unlocked },
}: {
  side: string
  lang: string
  poster: string
  title: string
  chapters: Chapter[]
  ui: FilmUi
  sound: Sound
}) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading")
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [muted, setMuted] = useState(false)
  const [idle, setIdle] = useState(false)
  const [full, setFull] = useState(false)
  const [fit, setFit] = useState({ k: 0, x: 0, y: 0 })
  const [cues, setCues] = useState<Cue[]>([])
  const [cc, setCc] = useState(true)
  const shell = useRef<HTMLDivElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const film = useRef<Runtime | null>(null)
  // No playable sound (codec, network): the pictures run on their own clock.
  const silent = useRef(false)
  const idleTimer = useRef(0)

  useEffect(() => {
    let live = true
    const vtt = (l: string) => fetch(`${base}${side}/${l}.vtt`).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.statusText))))
    vtt(lang)
      .catch(() => (lang === "th" ? "" : vtt("th")))
      .then((t) => live && setCues(parseVtt(t)))
      .catch(() => {})
    return () => {
      live = false
    }
  }, [side, lang])

  // Scale the 1920x1080 film to the box (letterboxed in full screen).
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      // Layout size, not getBoundingClientRect: that one shrinks while the dialog zooms in.
      const width = el.clientWidth
      const height = el.clientHeight
      const k = Math.min(width / W, height / H)
      setFit({ k, x: (width - W * k) / 2, y: (height - H * k) / 2 })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // The runtime sets window.__playerReady once every scene is mounted.
  useEffect(() => {
    let tries = 0
    const id = window.setInterval(() => {
      const w = frame.current?.contentWindow as FilmWindow | null | undefined
      if (w?.__playerReady && w.__player) {
        window.clearInterval(id)
        film.current = w.__player
        setDuration(w.__player.getDuration())
        setState("ready")
      } else if (w?.__hfStartupError || ++tries > 400) {
        window.clearInterval(id)
        setState("failed")
      }
    }, 50)
    return () => window.clearInterval(id)
  }, [])

  // Keep the pictures on the sound, and start once both are ready.
  useEffect(() => {
    const f = film.current
    if (state !== "ready" || !f) return
    let live = true
    let raf = 0
    const goSilent = () => {
      silent.current = true
      f.seek(audio.currentTime || 0)
      f.play()
      setPlaying(true)
    }
    const on: Record<string, () => void> = {
      playing: () => {
        f.seek(audio.currentTime)
        f.play()
        setPlaying(true)
        setEnded(false)
      },
      waiting: () => f.pause(),
      pause: () => {
        f.pause()
        f.seek(audio.currentTime)
        setPlaying(false)
      },
      seeked: () => f.seek(audio.currentTime, { keepPlaying: !audio.paused }),
      ended: () => {
        f.pause()
        setPlaying(false)
        setEnded(true)
      },
      volumechange: () => setMuted(audio.muted),
      error: () => live && !silent.current && goSilent(),
    }
    for (const [e, h] of Object.entries(on)) audio.addEventListener(e, h)
    const tick = () => {
      const t = silent.current ? f.getTime() : audio.currentTime
      setTime(Math.round(t * 10) / 10)
      if (silent.current) {
        if (!f.isPlaying()) setPlaying(false)
        if (t >= f.getDuration() - 0.05) setEnded(true)
      } else if (!audio.paused && f.isPlaying() && Math.abs(f.getTime() - t) > DRIFT) {
        f.seek(t, { keepPlaying: true })
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    unlocked.then(() => {
      if (!live) return
      if (audio.error) return goSilent()
      seekTrack(audio, 0)
      // Blocked (no tap counted, e.g. some in-app browsers): the visitor presses play.
      audio.play().catch(() => {})
    })
    return () => {
      live = false
      cancelAnimationFrame(raf)
      for (const [e, h] of Object.entries(on)) audio.removeEventListener(e, h)
      f.pause()
    }
  }, [state, audio, unlocked])

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === shell.current)
    document.addEventListener("fullscreenchange", change)
    return () => document.removeEventListener("fullscreenchange", change)
  }, [])

  useEffect(() => () => window.clearTimeout(idleTimer.current), [])

  const ready = state === "ready"
  const play = () => {
    const f = film.current
    if (!f) return
    setEnded(false)
    if (silent.current) {
      if (ended) f.seek(0)
      f.play()
      setPlaying(true)
    } else {
      if (audio.ended) seekTrack(audio, 0)
      audio.play().catch(() => {})
    }
  }
  const pause = () => {
    if (silent.current) {
      film.current?.pause()
      setPlaying(false)
    } else audio.pause()
  }
  const toggle = () => (playing ? pause() : play())
  const seek = (t: number) => {
    const to = Math.min(Math.max(t, 0), duration || 0)
    setEnded(false)
    setTime(to)
    if (silent.current) film.current?.seek(to, { keepPlaying: playing })
    else seekTrack(audio, to)
  }
  const fullscreen = () => (document.fullscreenElement ? document.exitFullscreen() : shell.current?.requestFullscreen())?.catch(() => {})
  const wake = () => {
    setIdle(false)
    window.clearTimeout(idleTimer.current)
    idleTimer.current = window.setTimeout(() => setIdle(true), 2500)
  }
  const keys = (e: React.KeyboardEvent) => {
    if (!ready || e.altKey || e.ctrlKey || e.metaKey) return
    const onControl = (e.target as HTMLElement).closest("button, input")
    const act: Record<string, () => void> = {
      k: toggle,
      m: () => muteTrack(audio),
      f: fullscreen,
      j: () => seek(time - 5),
      l: () => seek(time + 5),
      ...(onControl ? {} : { " ": toggle, ArrowLeft: () => seek(time - 5), ArrowRight: () => seek(time + 5) }),
    }
    const run = act[e.key]
    if (!run) return
    e.preventDefault()
    run()
    wake()
  }

  const current = chapters.findLastIndex((c) => c.at <= time + 0.05)
  const line = cues.find((c) => time >= c.from && time < c.to)?.text
  const hide = ready && playing && idle
  const canFull = typeof document !== "undefined" && document.fullscreenEnabled

  return (
    <>
      {/* The film's keyboard shortcuts (space, k, j, l, m, f, arrows) work anywhere in it. */}
      <div
        ref={shell}
        data-full={full || undefined}
        onKeyDown={keys}
        onPointerMove={wake}
        className={cn("group/film relative flex flex-col data-full:justify-center data-full:bg-black", hide && "data-full:cursor-none")}
      >
        <div
          ref={box}
          className="relative aspect-video w-full overflow-hidden rounded-lg bg-black group-data-full/film:aspect-auto group-data-full/film:h-full group-data-full/film:rounded-none"
        >
          <iframe
            ref={frame}
            src={`${base}${side}/index.html`}
            title={title}
            tabIndex={-1}
            data-film={side}
            data-state={state}
            className="pointer-events-none absolute top-0 left-0 origin-top-left border-0"
            style={{ width: W, height: H, transform: `translate(${fit.x}px, ${fit.y}px) scale(${fit.k})`, visibility: ready ? "visible" : "hidden" }}
          />
          {state === "loading" && <img src={poster} alt="" className="absolute inset-0 size-full object-cover opacity-60" />}
          {state === "failed" && <p className="absolute inset-0 grid place-items-center p-6 text-center text-white">{ui.failed}</p>}
          {ready && (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden
              onClick={() => (toggle(), wake())}
              className="absolute inset-0 grid cursor-pointer place-items-center"
            >
              {!playing && (
                <span className="grid size-16 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg">
                  {ended ? <RotateCcw className="size-7" /> : <Play className="size-7 translate-x-0.5 fill-current" />}
                </span>
              )}
            </button>
          )}
          <div
            data-controls
            className={cn(
              "absolute inset-x-0 bottom-0 flex items-center gap-1 bg-linear-to-t from-black/70 to-transparent px-1.5 pt-8 pb-1 text-white transition-opacity duration-300 focus-within:opacity-100 sm:gap-2 sm:px-3 sm:pb-2",
              (hide || !ready) && "opacity-0",
              !ready && "pointer-events-none",
            )}
          >
            <button type="button" className={control} onClick={toggle} disabled={!ready} aria-label={playing ? ui.pause : ended ? ui.replay : ui.play}>
              {playing ? <Pause className="size-5 fill-current" /> : ended ? <RotateCcw className="size-5" /> : <Play className="size-5 fill-current" />}
            </button>
            <span className="shrink-0 text-xs tabular-nums sm:text-sm">
              {clock(time)} / {clock(duration)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || 0}
              step={0.1}
              value={time}
              disabled={!ready}
              onChange={(e) => seek(Number(e.target.value))}
              aria-label={ui.seek}
              aria-valuetext={`${clock(time)} / ${clock(duration)}`}
              className="mx-1 h-1 min-w-0 flex-1 cursor-pointer accent-primary"
            />
            <button type="button" className={control} onClick={() => muteTrack(audio)} aria-label={muted ? ui.unmute : ui.mute}>
              {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
            </button>
            {canFull && (
              <button type="button" className={control} onClick={fullscreen} aria-label={ui.fullscreen} aria-pressed={full}>
                {full ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
              </button>
            )}
          </div>
        </div>
        {/* Under the frame on phones, over it on wider screens and in full screen. */}
        {cc && (
          <p
            data-caption
            className={cn(
              "mt-2 min-h-10 text-center text-sm whitespace-pre-line sm:pointer-events-none sm:absolute sm:inset-x-0 sm:bottom-[16%] sm:mx-auto sm:mt-0 sm:min-h-0 sm:w-fit sm:max-w-[90%] sm:rounded sm:bg-black/75 sm:px-2 sm:py-0.5 sm:text-lg sm:text-white sm:empty:hidden",
              "group-data-full/film:pointer-events-none group-data-full/film:absolute group-data-full/film:inset-x-0 group-data-full/film:bottom-[12%] group-data-full/film:mx-auto group-data-full/film:min-h-0 group-data-full/film:w-fit group-data-full/film:max-w-[90%] group-data-full/film:rounded group-data-full/film:bg-black/75 group-data-full/film:px-2 group-data-full/film:text-white group-data-full/film:empty:hidden sm:group-data-full/film:text-2xl",
            )}
          >
            {line}
          </p>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={ui.chapters}>
        {chapters.map((c, i) => (
          <Button
            key={c.at}
            size="sm"
            variant={i === current ? "default" : "outline"}
            aria-current={i === current ? "step" : undefined}
            onClick={() => seek(c.at)}
            disabled={!ready}
          >
            {c.label}
          </Button>
        ))}
        <Button size="sm" variant="ghost" aria-pressed={cc} onClick={() => setCc(!cc)} className={cn("ml-auto", !cc && "text-muted-foreground")}>
          <Captions />
          {ui.captions}
        </Button>
      </div>
    </>
  )
}
