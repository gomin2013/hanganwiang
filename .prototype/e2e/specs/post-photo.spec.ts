import { expect, test, type Page } from "../support/fixtures"

// The database names the sign photo (that is the hourly cap), and the app uploads to exactly that name.
const send = async (page: Page) => {
  await page.goto("/employer/post")
  await page.getByRole("tab").last().click()
  await page.locator("input[type=file]").setInputFiles({ name: "notice.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") })
  await page.getByRole("checkbox", { name: /ยินยอม|ยอมรับ/ }).last().check()
  await page.getByRole("button", { name: "อ่านใบประกาศด้วย AI" }).click()
}

test("uploads to the name the database gives", async ({ page, as, db }) => {
  await as("recruiter")
  await page.route("**/rest/v1/rpc/new_sign_photo_path", (r) => {
    expect(r.request().postDataJSON()).toEqual({ pdf: true })
    return r.fulfill({ json: "me/2026122604-0.pdf", headers: { "access-control-allow-origin": "*" } })
  })
  let uploaded = ""
  await page.route("https://supabase.test/storage/v1/object/**", (r) => {
    uploaded = new URL(r.request().url()).pathname
    return r.fulfill({ json: { Key: "k", Id: "i" }, headers: { "access-control-allow-origin": "*" } })
  })
  await send(page)
  await expect(page.getByText("ส่งให้ทีมงานแล้ว")).toBeVisible()
  expect(uploaded).toBe("/storage/v1/object/listing-photos/me/2026122604-0.pdf")
  expect(db.listing_requests?.at(-1)).toMatchObject({ kind: "photo", photo_path: "me/2026122604-0.pdf" })
})

test("says so when the hour's files are used up", async ({ page, as }) => {
  await as("recruiter")
  await page.route("**/rest/v1/rpc/new_sign_photo_path", (r) =>
    r.fulfill({ status: 400, json: { code: "P0429", message: "rate limit" }, headers: { "access-control-allow-origin": "*" } }),
  )
  await send(page)
  await expect(page.getByText(/ไม่เกิน 10 รายการต่อชั่วโมง/)).toBeVisible()
})
