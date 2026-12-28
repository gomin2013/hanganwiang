import { Camera, UserRound } from "lucide-react"
import { useRef, useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth"
import { removeAvatar, saveAvatar, useAvatar } from "@/lib/avatar"
import { usePrefs } from "@/lib/prefs"
import { done, failed } from "@/lib/toast"

export function MyAvatar({ className }: { className?: string }) {
  const url = useAvatar()
  return (
    <Avatar className={className}>
      {url && <AvatarImage src={url} alt="" />}
      <AvatarFallback><UserRound className="size-1/2" /></AvatarFallback>
    </Avatar>
  )
}

// Add, change or remove your own photo (both account pages).
export function ProfilePhoto() {
  const { t } = usePrefs()
  const { session } = useAuth()
  const has = !!useAvatar()
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const run = async (job: () => Promise<void>, ok: "toastPhotoSaved" | "toastPhotoRemoved") => {
    setBusy(true)
    try {
      await job()
      done(ok)
    } catch {
      failed(t("photoError"))
    }
    setBusy(false)
  }
  const uid = session!.user.id
  return (
    <section className="mt-4 flex items-center gap-4 rounded-xl border p-4" aria-label={t("photo")}>
      <MyAvatar className="size-20" />
      <div className="min-w-0">
        <h3 className="font-semibold">{t("photo")}</h3>
        <p className="mt-0.5 text-sm text-muted-foreground">{t("photoHint")}</p>
        <input
          ref={input}
          type="file"
          accept="image/*"
          hidden
          aria-label={t("photo")}
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = "" // the same file can be picked again
            if (file) run(() => saveAvatar(uid, file), "toastPhotoSaved")
          }}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => input.current!.click()}>
            <Camera className="size-3.5" />
            {t(has ? "photoChange" : "photoAdd")}
          </Button>
          {has && (
            <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => run(() => removeAvatar(uid), "toastPhotoRemoved")}>
              {t("photoRemove")}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
