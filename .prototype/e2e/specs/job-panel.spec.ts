import { expect, test } from "../support/fixtures"

test.describe("Quick-view side panel", () => {
  const panel = (page: import("@playwright/test").Page) => page.getByRole("complementary", { name: "รายละเอียดงาน" })

  test("a job card opens the panel; arrows move through the list; Esc closes it", async ({ page }) => {
    await page.goto("/?d=chiang-saen")
    await page.locator("[data-job-card]").first().click()
    await expect(panel(page)).toBeVisible()
    await expect(page).toHaveURL(/\/jobs\/testCode01\?d=chiang-saen$/)
    await expect(panel(page).getByRole("heading", { name: "พนักงานทดสอบ 1" })).toBeVisible()

    await panel(page).getByRole("button", { name: "ถัดไป" }).click()
    await expect(page).toHaveURL(/\/jobs\/testCode02\?d=chiang-saen$/)
    await expect(panel(page)).toContainText("2 / 4")

    await page.keyboard.press("Escape")
    await expect(panel(page)).toBeHidden()
    await expect(page).toHaveURL(/\/\?d=chiang-saen$/)
  })

  test("the panel covers the map, the job list stays visible", async ({ page }) => {
    await page.goto("/?d=chiang-saen")
    await page.locator("[data-job-card]").first().click()
    await expect(panel(page)).toBeVisible()
    await page.reload() // still the panel for the person who opened it
    await expect(panel(page)).toBeVisible()
    const box = (await panel(page).boundingBox())!
    expect(box.width).toBeGreaterThan(900) // 1440 wide: everything right of the 440px list
    await expect(page.locator("[data-job-card]").first()).toBeInViewport()
  })

  test("“job details” in a map pin's popup opens the panel too", async ({ page }) => {
    await page.goto("/?d=chiang-saen")
    await page.locator(".maplibregl-marker").last().click() // seed jobs share a sub-district: the last pin is on top
    await page.locator(".maplibregl-popup").getByRole("button", { name: "รายละเอียดงาน" }).click()
    await expect(panel(page)).toBeVisible()
    await expect(page).toHaveURL(/\/jobs\/testCode0\d/)
  })
})
