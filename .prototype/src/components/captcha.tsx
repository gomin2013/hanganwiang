// Cloudflare Turnstile. Supabase Auth checks the token on sign-in / sign-up / reset (Auth > Attack Protection), the
// `contact` Edge Function checks it for guests. The server decides: when the script is blocked we send no token and
// show its refusal, so nothing here can be skipped to get past the check.
// The box stays empty unless Cloudflare wants a click.
import { useEffect, useImperativeHandle, useRef, type Ref } from "react"

const SITE_KEY = "0x4AAAAAAHB_SZCYNpyBRRoW" // public; hostnames are limited in the Cloudflare dashboard
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
const WAIT_MS = 10_000

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string
  reset: (id: string) => void
  remove: (id: string) => void
}
declare global {
  interface Window {
    turnstile?: Turnstile
  }
}

let loading: Promise<Turnstile> | undefined
const load = () =>
  (loading ??= new Promise<Turnstile>((resolve, reject) => {
    const s = document.createElement("script")
    s.src = SRC
    s.async = true
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile missing")))
    s.onerror = () => {
      s.remove()
      loading = undefined // let the next form try again
      reject(new Error("turnstile blocked"))
    }
    document.head.append(s)
  }))

/** take(): one token for one request (tokens are single-use). Waits for a pending check; undefined = none came. */
export type CaptchaApi = { take: () => Promise<string | undefined> }

export function Captcha({ api }: { api: Ref<CaptchaApi> }) {
  const box = useRef<HTMLDivElement>(null)
  const st = useRef<{ token?: string; failed?: boolean; wake?: () => void; reset?: () => void }>({})

  useEffect(() => {
    const s = st.current
    let id: string | undefined
    let gone = false
    const settle = (token?: string) => {
      s.token = token
      s.failed = !token
      s.wake?.()
    }
    load().then(
      (ts) => {
        if (gone || !box.current) return
        id = ts.render(box.current, {
          sitekey: SITE_KEY,
          appearance: "interaction-only",
          size: "flexible",
          theme: document.documentElement.classList.contains("dark") ? "dark" : "light",
          callback: (token: string) => settle(token),
          "expired-callback": () => (s.token = undefined),
          "error-callback": () => settle(),
        })
        s.reset = () => id && ts.reset(id)
      },
      () => !gone && settle(),
    )
    return () => {
      gone = true
      if (id) window.turnstile?.remove(id)
      st.current = {}
    }
  }, [])

  useImperativeHandle(api, () => ({
    take: async () => {
      const s = st.current
      if (!s.token && !s.failed)
        await new Promise<void>((done) => {
          s.wake = done
          setTimeout(done, WAIT_MS)
        })
      const { token } = s
      s.token = undefined
      s.failed = !s.reset // script blocked: do not wait again
      s.reset?.() // a fresh token for the next try; the one taken stays valid
      return token
    },
  }))

  return <div ref={box} />
}
