import { expect, test } from "../support/fixtures"
import { listing } from "../support/db"

// ADR-018: employers edit their own listings; a live one stays live and the team re-checks it.
test("an employer edits a live listing from the saved values", async ({ page, db, as }) => {
  await as("recruiter")
  ;(db as Record<string, unknown>)["rpc/edit_listing"] = "live"
  await page.goto("/employer/jobs/3/edit")
  await expect(page.locator("#jobTitle")).toHaveValue("พนักงานทดสอบ 3")
  await expect(page.locator("#hours")).toHaveValue("08:00-17:00")
  await expect(page.locator("input[name=docs][value=thaiId]")).toBeChecked()
  await expect(page.getByText("ประกาศยังเปิดรับระหว่างที่ทีมงานตรวจการแก้ไข")).toBeVisible()
  await page.locator("#wage").fill("450")
  const sent = page.waitForRequest(/rpc\/edit_listing/)
  await page.getByRole("button", { name: "บันทึก", exact: true }).click()
  const body = (await sent).postDataJSON()
  expect(body.listing_id).toBe(3)
  expect(body.f).toMatchObject({ wage: "450", job_title: "พนักงานทดสอบ 3", district: "chiang-saen", subdistrict: "เวียง", docs: ["thaiId"], phone: "0812345678" })
  await expect(page.getByText("ประกาศยังเปิดรับอยู่")).toBeVisible()
  await expect(page).toHaveURL(/\/employer$/)
})

test("the team's note shows on a listing that needs changes", async ({ page, db, as }) => {
  await as("recruiter")
  db.listings = [listing(3, { status: "rejected", review_note: "ใส่เวลาทำงาน" })]
  await page.goto("/employer")
  await expect(page.getByText("ทีมงาน: ใส่เวลาทำงาน")).toBeVisible()
  await page.getByRole("link", { name: "แก้ไข" }).click()
  await expect(page.getByText("บันทึกแล้วประกาศจะกลับไปรอทีมงานตรวจ")).toBeVisible()
  await expect(page.getByText("ทีมงาน: ใส่เวลาทำงาน")).toBeVisible()
})

test("the team re-checks an edited listing, or takes it down with a note", async ({ page, db, as }) => {
  await as("admin")
  db.listings = [listing(3, { edited_at: new Date().toISOString() }), listing(2, { edited_at: new Date().toISOString() })]
  await page.goto("/admin")
  await page.getByRole("button", { name: /แก้หลังอนุมัติ/ }).click()
  const card = page.locator("article").filter({ hasText: "พนักงานทดสอบ 3" })
  await card.getByRole("button", { name: "ตรวจการแก้ไขแล้ว" }).click()
  await expect.poll(() => db.listings.find((r) => r.id === 3)!.edited_at).toBeNull()
  expect(db.listings.find((r) => r.id === 3)!.status).toBe("live")

  const other = page.locator("article").filter({ hasText: "พนักงานทดสอบ 2" })
  const takeDown = other.getByRole("button", { name: /ระงับ/ })
  await expect(takeDown).toBeDisabled()
  await other.getByPlaceholder(/ใส่เวลาทำงาน/).fill("ห้ามเก็บค่าสมัคร")
  await takeDown.click()
  await expect.poll(() => db.listings.find((r) => r.id === 2)!.status).toBe("rejected")
  expect(db.listings.find((r) => r.id === 2)!.review_note).toBe("ห้ามเก็บค่าสมัคร")
})
