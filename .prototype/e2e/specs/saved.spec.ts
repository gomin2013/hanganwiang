import { expect, test } from "../support/fixtures"

// Saving a job is for signed-in job seekers; a guest gets the login instead.
test.describe("Saved jobs", () => {
  const save = (page: import("@playwright/test").Page) =>
    page.locator("[data-job-card]").first().getByRole("button", { name: "บันทึก", exact: true })

  test("a guest who taps save is asked to sign in, nothing is saved", async ({ page }) => {
    await page.goto("/?d=chiang-saen&view=list")
    await save(page).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    expect(await page.evaluate(() => localStorage.getItem("hw.saved"))).toBe("[]")
  })

  test("a signed-in job seeker saves straight away", async ({ page, as }) => {
    await as("candidate")
    await page.goto("/?d=chiang-saen&view=list")
    await save(page).click()
    await expect(page.locator("[data-job-card]").first().getByRole("button", { name: "บันทึกแล้ว" })).toHaveAttribute("aria-pressed", "true")
    await expect(page.getByRole("dialog")).toBeHidden()
  })
})
