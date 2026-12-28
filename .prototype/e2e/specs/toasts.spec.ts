import { expect, test } from "../support/fixtures"

// Short confirmations after an action (sonner, lib/toast.tsx).
test.describe("Toast messages", () => {
  test("logging out says so", async ({ page, as }) => {
    await as("candidate")
    await page.goto("/")
    await page.getByRole("button", { name: "บัญชี", exact: true }).click()
    await page.getByRole("menuitem", { name: "ออกจากระบบ" }).click()
    await expect(page.getByText("ออกจากระบบแล้ว")).toBeVisible()
  })

  test("saving a job says so, in the page language", async ({ page, as }) => {
    await as("candidate")
    await page.goto("/en")
    const ding = page.waitForRequest((r) => r.url().endsWith("sfx/done.mp3"))
    await page.locator("[data-job-card]").first().getByRole("button", { name: "Save", exact: true }).click()
    await expect(page.getByText("Job saved")).toBeVisible()
    await ding // a soft ding comes with it
    await page.waitForTimeout(800) // enter animation
    // Desktop: bottom right, green.
    const box = (await page.locator("[data-sonner-toast]").boundingBox())!
    expect(box.x + box.width).toBeGreaterThan(1440 - 120)
    expect(box.y + box.height).toBeGreaterThan(900 - 60)
    await expect(page.locator("[data-sonner-toast]")).toHaveClass(/bg-emerald-50/)
    await page.screenshot({ path: "test-results/toast.png", clip: { x: 940, y: 740, width: 500, height: 160 } })
  })

  test("an employer posting a listing is told it went to review", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/employer/post")
    await page.getByLabel("ชื่อร้าน / กิจการ", { exact: true }).fill("ร้านทดสอบ")
    await page.getByRole("combobox", { name: "อำเภอ" }).click()
    await page.getByRole("option", { name: "เชียงแสน" }).click()
    await page.getByRole("combobox", { name: "ตำบล" }).click()
    await page.getByRole("option").first().click()
    await page.getByLabel("ตำแหน่ง", { exact: true }).fill("พนักงานเสิร์ฟ")
    await page.getByLabel("ค่าจ้าง (บาท)").fill("400")
    await page.getByLabel("รายละเอียดงาน", { exact: true }).fill("เสิร์ฟอาหาร")
    await page.getByLabel("เบอร์โทร", { exact: true }).fill("0812345678")
    await page.getByRole("checkbox", { name: /ยินยอม/ }).check()
    await page.getByRole("button", { name: "ส่งประกาศ" }).click()
    await expect(page.getByText("ส่งประกาศแล้ว รอทีมงานตรวจ")).toBeVisible()
  })
})
