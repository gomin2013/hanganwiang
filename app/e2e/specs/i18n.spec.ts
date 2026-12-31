import { expect, test } from "../support/fixtures"

test.describe("Languages", () => {
  test("English shows the team's English title, Thai when there is none", async ({ page, lang, db }) => {
    db.listings[1].job_title_en = null
    await lang("en")
    await page.goto("/?d=chiang-saen&view=list")
    await expect(page.getByText("Test worker 1")).toBeVisible()
    await expect(page.getByText("พนักงานทดสอบ 2")).toBeVisible()
  })

  test("Latin text uses Plus Jakarta Sans, Thai keeps Noto Sans Thai", async ({ page }) => {
    await page.goto("/about")
    const family = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
    expect(family).toMatch(/^"?Plus Jakarta Sans Variable"?, "?Noto Sans Thai Variable/)
  })
})
