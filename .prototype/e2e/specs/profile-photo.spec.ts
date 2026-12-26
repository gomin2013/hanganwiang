import { CANDIDATE } from "../support/db"
import { expect, test } from "../support/fixtures"

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64")

test("profile photo: add, see it in the menu button, remove; a file that is no picture is refused", async ({ page, db }) => {
  db.profiles.push({ id: CANDIDATE, role: "candidate" })
  // A signed-in supabase-js session: the photo's timestamp lives in user_metadata, which the dev pretend session lacks.
  const user = { id: CANDIDATE, aud: "authenticated", email: "a@test.local", app_metadata: {}, user_metadata: {} as Record<string, unknown>, identities: [], created_at: "2026-01-01T00:00:00Z" }
  await page.addInitScript(
    (u) => localStorage.getItem("sb-supabase-auth-token") ?? localStorage.setItem("sb-supabase-auth-token", JSON.stringify({ access_token: "a.b.c", refresh_token: "r", token_type: "bearer", expires_in: 36000, expires_at: Math.floor(Date.now() / 1000) + 36000, user: u })),
    user,
  )
  await page.route("https://supabase.test/auth/v1/user**", (r) => {
    if (r.request().method() === "PUT") Object.assign(user.user_metadata, r.request().postDataJSON().data)
    return r.fulfill({ json: user, headers: { "access-control-allow-origin": "*" } })
  })
  let stored: Buffer | null = null
  const calls: string[] = []
  const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" }
  await page.route("https://supabase.test/storage/v1/**", (r) => {
    const m = r.request().method()
    if (m === "OPTIONS") return r.fulfill({ status: 204, headers: cors })
    calls.push(`${m} ${new URL(r.request().url()).pathname}`)
    if (m === "POST" || m === "PUT") stored = PNG
    if (m === "DELETE") stored = null
    if (m === "GET") return r.fulfill(stored ? { body: stored, contentType: "image/png", headers: cors } : { status: 404, json: {}, headers: cors })
    return r.fulfill({ json: [], headers: cors })
  })

  await page.goto("/account/profile")
  const box = page.getByRole("region", { name: "รูปโปรไฟล์" })
  await expect(box.getByRole("button", { name: "เพิ่มรูป" })).toBeVisible()
  expect(calls).toEqual([]) // no photo = no request

  await box.locator("input[type=file]").setInputFiles({ name: "x.png", mimeType: "image/png", buffer: Buffer.from("not a picture") })
  await expect(page.getByText("ใช้รูปนี้ไม่ได้ ลองรูป JPG หรือ PNG")).toBeVisible()
  expect(calls).toEqual([])

  await box.locator("input[type=file]").setInputFiles({ name: "me.png", mimeType: "image/png", buffer: PNG })
  await expect(box.locator("img")).toBeVisible()
  await expect(page.locator("header [data-slot=avatar] img")).toBeVisible()
  expect(calls[0]).toBe(`POST /storage/v1/object/avatars/${CANDIDATE}/avatar`)

  await box.getByRole("button", { name: "ลบรูป" }).click()
  await expect(box.getByRole("button", { name: "เพิ่มรูป" })).toBeVisible()
  await expect(box.locator("img")).toHaveCount(0)
  expect(stored).toBeNull()
})
