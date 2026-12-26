// Short "done" / "failed" messages after an action (sonner). Job-seeker texts are i18n keys (4 languages);
// employer and team pages pass L(th, en) text straight to toast.success / toast.error.
import { CircleAlert, CircleCheck } from "lucide-react"
import { toast as sonner, Toaster as Sonner } from "sonner"

import { dict, type Key } from "@/lib/i18n"
import { urlLang } from "@/lib/locale"
import { usePrefs } from "@/lib/prefs"

// A soft sound with each message (same bank as the help demo: done = ding, error = low pluck). Toasts follow a
// click, so the browser allows it; if it refuses (autoplay rules, no audio device) the toast still shows.
const sfx = (name: "done" | "error") => {
  const a = new Audio(`${import.meta.env.BASE_URL}sfx/${name}.mp3`)
  a.volume = 0.5
  a.play().catch(() => {})
}

type Opts = Parameters<typeof sonner.success>[1]
export const toast = {
  success: (msg: string, opts?: Opts) => (sfx("done"), sonner.success(msg, opts)),
  error: (msg: string, opts?: Opts) => (sfx("error"), sonner.error(msg, opts)),
}

const text = (k: Key) => dict[urlLang][k] ?? dict.th[k]
export const done = (k: Key) => toast.success(text(k))
export const failed = (msg?: string) => toast.error(text("toastFailed"), msg ? { description: msg } : undefined)

// Styled like the app's cards (sonner's own CSS sets a system font and pastel colours): app font, green for
// success, red for errors. Bottom right on desktop, clear of the header, search filters and the map controls;
// sonner spans the bottom edge on phones.
export function Toaster() {
  const { theme } = usePrefs()
  return (
    <Sonner
      theme={theme}
      position="bottom-right"
      offset={{ bottom: 24, right: 72 }}
      mobileOffset={{ bottom: 20 }}
      duration={4000}
      icons={{ success: <CircleCheck className="size-5" />, error: <CircleAlert className="size-5" /> }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "font-sans! flex w-full items-center gap-3 rounded-xl border px-4 py-3.5 text-sm shadow-lg shadow-black/10",
          title: "font-semibold leading-snug",
          description: "mt-0.5 text-xs opacity-80",
          icon: "shrink-0 [&_svg]:size-5",
          success:
            "border-emerald-200 bg-emerald-50 text-emerald-950 [&_[data-icon]]:text-emerald-600 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-50 dark:[&_[data-icon]]:text-emerald-400",
          error:
            "border-red-200 bg-red-50 text-red-950 [&_[data-icon]]:text-red-600 dark:border-red-800 dark:bg-red-950 dark:text-red-50 dark:[&_[data-icon]]:text-red-400",
        },
      }}
    />
  )
}
