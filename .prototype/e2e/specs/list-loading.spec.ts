import { expect, test } from "../support/fixtures"

// While the jobs load, the list must not say "0 jobs".
for (const [name, width, view] of [["desktop map", 1280, "map"], ["phone", 390, "list"]] as const)
  test(`the list shows placeholders, not 0 jobs, until the jobs arrive (${name})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.emulateMedia({ colorScheme: "dark" })
    let release = () => {}
    const gate = new Promise<void>((r) => (release = r))
    await page.route("https://supabase.test/rest/v1/listings**", async (r) => {
      await gate
      await r.fallback()
    })
    await page.goto(`/?d=chiang-saen&view=${view}`)
    const heading = page.getByRole("heading", { level: 1 })
    await expect(heading).toHaveText("กำลังโหลดงาน…")
    await expect(page.locator("[data-job-skeleton]")).toHaveCount(4)
    await page.screenshot({ path: `test-results/list-loading-${width}.png` })
    release()
    await expect(heading).toHaveText(/^[1-9]\d* งานในอำเภอนี้$/)
    await expect(page.locator("[data-job-skeleton]")).toHaveCount(0)
    await expect(page.locator("[data-job-card]").first()).toBeVisible()
    await page.waitForTimeout(800)
    await page.screenshot({ path: `test-results/list-loaded-${width}.png` })
  })
