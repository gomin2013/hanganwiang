// Profile photo: private bucket `avatars`, one file per account. user_metadata.photo (a timestamp) says there is one,
// so accounts without a photo make no request, and a new photo changes the cache key.
import { useEffect, useState } from "react"

import { useAuth } from "@/lib/auth"
import { supabase } from "@/lib/supabase"

let cache: { key: string; url: Promise<string | null> } | null = null

export function useAvatar() {
  const { session } = useAuth()
  const uid = session?.user.id
  const stamp = session?.user.user_metadata?.photo as number | undefined
  const [url, setUrl] = useState<string | null>(null)
  useEffect(() => {
    if (!uid || !stamp || !supabase) return setUrl(null)
    const key = `${uid}:${stamp}`
    if (cache?.key !== key) {
      const file = supabase.storage.from("avatars").download(`${uid}/avatar`, {}, { cache: "no-store" })
      cache = { key, url: file.then(({ data }) => (data ? URL.createObjectURL(data) : null)) }
    }
    let current = true
    cache.url.then((u) => current && setUrl(u))
    return () => {
      current = false
    }
  }, [uid, stamp])
  return url
}

// Square, 320px, re-encoded: small, and without the camera's location data. Throws if the browser can't read the file.
async function crop(file: File) {
  const img = await createImageBitmap(file)
  const side = Math.min(img.width, img.height)
  const c = document.createElement("canvas")
  c.width = c.height = 320
  const ctx = c.getContext("2d")!
  ctx.fillStyle = "#fff" // see-through logos
  ctx.fillRect(0, 0, 320, 320)
  ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 320, 320)
  return new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", 0.88))
}

export async function saveAvatar(uid: string, file: File) {
  const up = await supabase!.storage.from("avatars").upload(`${uid}/avatar`, await crop(file), { upsert: true, contentType: "image/jpeg" })
  if (up.error) throw up.error
  const { error } = await supabase!.auth.updateUser({ data: { photo: Date.now() } })
  if (error) throw error
}

export async function removeAvatar(uid: string) {
  const { error } = await supabase!.storage.from("avatars").remove([`${uid}/avatar`])
  if (error) throw error
  const up = await supabase!.auth.updateUser({ data: { photo: null } })
  if (up.error) throw up.error
}
