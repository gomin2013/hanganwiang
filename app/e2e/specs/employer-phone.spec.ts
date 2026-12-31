import { expect, test } from "../support/fixtures"

// Posting a job on a phone: the spots where a shop could lose its text or get stuck.
test.use({ viewport: { width: 360, height: 740 } })
test.beforeEach(async ({ as }) => as("recruiter"))

test("starts on the notice photo, and says why a big file cannot go", async ({ page }) => {
  await page.goto("/employer/post")
  await expect(page.getByRole("tab", { name: "อัปโหลดใบประกาศ" })).toHaveAttribute("aria-selected", "true")
  await page.locator("input[type=file]").setInputFiles({ name: "big.jpg", mimeType: "image/jpeg", buffer: Buffer.alloc(11 * 1024 * 1024) })
  await expect(page.getByRole("alert").filter({ hasText: "ใหญ่เกิน 10 MB" })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
})

test("the form keeps its text, asks for the district and follows the job type", async ({ page }) => {
  await page.goto("/employer/post")
  await page.getByRole("tab", { name: "กรอกเอง" }).click()
  await expect(page.locator("#district")).toHaveText("เลือกอำเภอ")
  await expect(page.locator("#subdistrict")).toBeDisabled()
  await page.locator("#employer").fill("ร้านทดสอบ")
  await page.locator("#jobType").click()
  await page.getByRole("option", { name: "ประจำ" }).click()
  await expect(page.locator("#wageUnit")).toHaveText("เดือน")
  await page.getByRole("tab", { name: "วางข้อความ" }).click()
  await page.getByRole("tab", { name: "กรอกเอง" }).click()
  await expect(page.locator("#employer")).toHaveValue("ร้านทดสอบ")

  // The first missing field ends up below the sticky header.
  await page.locator("details.fixed").evaluateAll((all) => all.forEach((e) => e.remove())) // dev-only widget
  await page.getByRole("button", { name: "ส่งประกาศ" }).click()
  await expect.poll(async () => (await page.locator("#district").boundingBox())!.y).toBeGreaterThan(56)
  await expect(page.locator("#district")).toBeInViewport()
})

test("my listings show close without swiping", async ({ page }) => {
  await page.goto("/employer")
  const box = await page.getByRole("button", { name: "ปิดรับ" }).first().boundingBox()
  expect(box!.x + box!.width).toBeLessThanOrEqual(360)
})
