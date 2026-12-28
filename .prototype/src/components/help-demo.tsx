// Animated how-to (same idea as inhouse-ats help "demo frame"): a mock browser window plays the steps one by one.
// Each step shows a scene (plain HTML replica of our UI, no real data), frames one element with a numbered box,
// moves a cursor there and "clicks" it. Everything is drawn from one clock t (seconds), like a video: it can be
// paused and scrubbed, and sound cues fire when playback crosses them (never when seeking).
// Plays only on screen; reduced motion = no autoplay, each step shown at its end state.
import { Pause, Play, Volume2, VolumeX } from "lucide-react"
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react"

import { L } from "@/lib/locale"
import { cn } from "@/lib/utils"

export type DemoStep = {
  scene: string
  mark: string // data-mark of the element to frame in that scene
  title: string
  body: string
  click?: boolean // false = frame only, no cursor click
  type?: string // typed into the marked field after the click
  done?: boolean // the click finishes something: play the "done" chime
}

export type SceneProps = { clicked: boolean; mark: string; typed: string }

const STEP = 4.5 // seconds per step
const MOVE = [0.25, 0.95] // cursor flies in
const CLICK = 1.1
const CPS = 8 // typing speed, graphemes per second
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`
const clamp = (x: number) => Math.max(0, Math.min(1, x))
const easeOut = (x: number) => 1 - (1 - clamp(x)) ** 3
const graphemes = (s: string) => [...new Intl.Segmenter("th", { granularity: "grapheme" }).segment(s)].map((g) => g.segment)

// ---- sound: four short takes rendered from earshot's bank (public/sfx). Off until the user turns it on. ----
type Sfx = "click" | "key" | "whoosh" | "done"
let audio: { ctx: AudioContext; buf: Partial<Record<Sfx, AudioBuffer>> } | null = null
function unlock() {
  if (audio) return void audio.ctx.resume()
  const ctx = new AudioContext()
  audio = { ctx, buf: {} }
  for (const n of ["click", "key", "whoosh", "done"] as Sfx[])
    fetch(`${import.meta.env.BASE_URL}sfx/${n}.mp3`)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((b) => (audio!.buf[n] = b))
      .catch(() => {}) // ponytail: a missing take just stays silent
}
function play(n: Sfx) {
  const b = audio?.buf[n]
  if (!audio || !b) return
  const src = audio.ctx.createBufferSource()
  src.buffer = b
  src.connect(audio.ctx.destination)
  src.start()
}

// Sound cues of one step, in seconds from the step start.
function cues(s: DemoStep): [number, Sfx][] {
  const c: [number, Sfx][] = [[0.05, "whoosh"]]
  if (s.click === false) return c
  c.push([CLICK, "click"])
  const n = s.type ? graphemes(s.type).length : 0
  for (let k = 0; k < n; k++) c.push([CLICK + 0.15 + k / CPS, "key"])
  if (s.done) c.push([CLICK + 0.25 + n / CPS, "done"])
  return c
}

type Box = { left: number; top: number; width: number; height: number }

export function HelpDemo({
  url,
  steps,
  scenes,
}: {
  url: string
  steps: DemoStep[]
  // clicked = the cursor has pressed the mark, so the scene can show the result (tab picked, job saved…)
  scenes: Record<string, (s: SceneProps) => ReactNode>
}) {
  const still = useRef(window.matchMedia("(prefers-reduced-motion: reduce)").matches).current
  const total = steps.length * STEP
  const [t, setT] = useState(still ? STEP - 0.01 : 0)
  const [playing, setPlaying] = useState(!still)
  const [visible, setVisible] = useState(false)
  const [sound, setSound] = useState(() => !!audio && audio.ctx.state === "running") // browsers need a click first
  const [box, setBox] = useState<Box | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const stage = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const soundRef = useRef(sound)
  soundRef.current = sound
  const tRef = useRef(t)
  tRef.current = t

  const index = Math.min(steps.length - 1, Math.floor(t / STEP))
  const step = steps[index]
  const u = t - index * STEP
  const clicked = step.click !== false && (still || u >= CLICK)
  const typed = step.type && clicked ? graphemes(step.type).slice(0, still ? undefined : Math.max(0, Math.floor((u - CLICK - 0.15) * CPS) + 1)).join("") : ""

  // Frame the marked element, relative to the stage.
  useLayoutEffect(() => {
    const el = stage.current?.querySelector<HTMLElement>(`[data-mark="${step.mark}"]`)
    const place = () => {
      if (!stage.current) return
      const s = stage.current.getBoundingClientRect()
      setSize({ w: s.width, h: s.height })
      if (!el) return setBox(null)
      const r = el.getBoundingClientRect()
      setBox({ left: r.left - s.left - 4, top: r.top - s.top - 4, width: r.width + 8, height: r.height + 8 })
    }
    place()
    const ro = new ResizeObserver(place)
    if (stage.current) ro.observe(stage.current)
    return () => ro.disconnect()
  }, [step, clicked])

  // Only play while on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 })
    if (root.current) io.observe(root.current)
    return () => io.disconnect()
  }, [])

  // The clock: advance t each frame, fire the sound cues it crosses, loop at the end.
  useEffect(() => {
    if (!playing || !visible || still) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)) // the first frame stamp can be older than last
      last = now
      const prev = tRef.current
      const next = prev + dt
      if (soundRef.current) steps.forEach((s, i) => cues(s).forEach(([c, n]) => prev < i * STEP + c && i * STEP + c <= next && play(n)))
      tRef.current = next >= total ? 0 : next
      setT(tRef.current)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, visible, still, steps, total])

  const pick = (i: number) => {
    setT(i * STEP + (still ? STEP - 0.01 : 0))
    if (!still) setPlaying(true)
  }
  const toggleSound = () => {
    const on = !sound
    if (on) unlock()
    else void audio?.ctx.suspend()
    setSound(on)
  }

  // Cursor: from the bottom middle to the centre of the box, then a ripple on the click.
  const fly = easeOut((u - MOVE[0]) / (MOVE[1] - MOVE[0]))
  const from = { x: size.w / 2, y: size.h * 0.85 }
  const to = box ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : from
  const ripple = clamp((u - CLICK) / 0.45)

  return (
    <div ref={root} className="grid gap-4 md:grid-cols-[minmax(0,1fr)_15rem]">
      <div className="self-start overflow-hidden rounded-xl border bg-card shadow-sm">
        <div aria-hidden>
          <div className="flex items-center gap-3 border-b bg-muted/60 px-3 py-2">
            <span className="flex gap-1.5">
              <span className="size-2.5 rounded-full bg-red-400/80" />
              <span className="size-2.5 rounded-full bg-amber-400/80" />
              <span className="size-2.5 rounded-full bg-emerald-400/80" />
            </span>
            <span className="truncate rounded-md bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground">{url}</span>
          </div>
          <div ref={stage} className="relative h-72 overflow-hidden bg-background p-4 text-[13px] select-none">
            <div key={index} style={{ opacity: still ? 1 : Math.min(easeOut(u / 0.3), 1 - clamp((u - STEP + 0.3) / 0.3)) }} className="h-full">
              {scenes[step.scene]({ clicked, mark: step.mark, typed })}
            </div>
            {box && (
              <div
                className="pointer-events-none absolute rounded-xl border-2 border-primary shadow-[0_0_0_4px_var(--brand-soft)]"
                style={{ ...box, opacity: still ? 1 : clamp((u - MOVE[0]) / 0.3) }}
              >
                <span className="absolute -top-3 -left-3 grid size-6 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground ring-2 ring-background">
                  {index + 1}
                </span>
              </div>
            )}
            {!still && box && (
              <svg
                viewBox="0 0 24 24"
                className="pointer-events-none absolute size-6 overflow-visible drop-shadow"
                style={{
                  left: from.x + (to.x - from.x) * fly,
                  top: from.y + (to.y - from.y) * fly,
                  opacity: clamp((u - MOVE[0]) / 0.2) * (1 - clamp((u - STEP + 0.4) / 0.3)),
                }}
              >
                {step.click !== false && u >= CLICK && (
                  <circle cx="4" cy="2" r="9" className="fill-primary" style={{ opacity: 0.45 * (1 - ripple), transform: `scale(${0.3 + ripple * 1.4})`, transformOrigin: "4px 2px" }} />
                )}
                <path d="M4 2l15 11.2-6.6 1.1 3.9 7.2-2.9 1.5-3.9-7.3L4 20.4z" fill="currentColor" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
            )}
          </div>
        </div>
        {/* Player bar: play/pause, the step title, sound, and a seek line under it. */}
        <div className="border-t px-3 pt-2 pb-2.5">
          <div className="flex items-center gap-2">
            {!still && (
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? L("หยุด", "Pause") : L("เล่น", "Play")}
                className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground"
              >
                {playing ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}
              </button>
            )}
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-xs font-semibold text-brand-strong">{index + 1}</span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium" aria-live="polite">
              {step.title}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {fmt(t)} / {fmt(total)}
            </span>
            {!still && (
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={sound}
                aria-label={sound ? L("ปิดเสียง", "Sound off") : L("เปิดเสียง", "Sound on")}
                className="grid size-7 shrink-0 place-items-center rounded-full border text-muted-foreground hover:text-foreground"
              >
                {sound ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
              </button>
            )}
          </div>
          <input
            type="range"
            min={0}
            max={total}
            step={0.05}
            value={t}
            onChange={(e) => {
              setPlaying(false)
              setT(+e.target.value)
            }}
            aria-label={L("เลื่อนเวลา", "Seek")}
            aria-valuetext={`${fmt(t)} · ${step.title}`}
            className="mt-2 h-1 w-full cursor-pointer accent-primary"
          />
        </div>
      </div>

      <ol className="grid content-start gap-2">
        {steps.map((s, i) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => pick(i)}
              className={cn(
                "flex w-full gap-3 rounded-xl border p-3 text-left transition-colors",
                i === index ? "border-primary bg-brand-soft/50" : "hover:border-foreground/20",
              )}
            >
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold",
                  i === index ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-medium">{s.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">{s.body}</span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
