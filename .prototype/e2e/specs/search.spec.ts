import { expect, test } from "../support/fixtures"

test.describe("Search: filters live in the URL", () => {
  const cards = (page: import("@playwright/test").Page) => page.locator("[data-job-card]")

  test("the district in the link picks the jobs, a type button narrows them and updates the link", async ({ page }) => {
    await page.goto("/?d=chiang-saen&view=list")
    await expect(cards(page)).toHaveCount(4) // seed: 4 live in เชียงแสน, 1 in แม่สาย

    await page.getByRole("radio", { name: "ประจำ", exact: true }).click()
    await expect(page).toHaveURL(/type=fulltime/)
    await expect(cards(page)).toHaveCount(1)
    await expect(cards(page).first()).toContainText("พนักงานทดสอบ 1")
  })

  test("a shared link opens the same filtered list", async ({ page }) => {
    await page.goto("/?d=mae-sai&view=list")
    await expect(cards(page)).toHaveCount(1)
    await expect(cards(page).first()).toContainText("พนักงานทดสอบ 5")
  })

  test("only live listings are shown", async ({ page, db }) => {
    db.listings.push({ ...db.listings[2], id: 9, status: "new", job_title: "ยังไม่ตรวจ" })
    await page.goto("/?d=chiang-saen&view=list")
    await expect(cards(page)).toHaveCount(4)
    await expect(page.getByText("ยังไม่ตรวจ")).toHaveCount(0)
  })
})
