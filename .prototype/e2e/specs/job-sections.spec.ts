import { expect, test } from "../support/fixtures"

test.describe("Job page sections", () => {
  test("qualifications and benefits show when the employer wrote them, translated or in Thai", async ({ page, lang, db }) => {
    Object.assign(db.listings[0], { qualifications: "อายุ 18 ปีขึ้นไป", benefits: "มีอาหารกลางวัน", benefits_en: "Free lunch" })
    await lang("en")
    await page.goto("/jobs/testCode01")
    await expect(page.getByRole("heading", { name: "Qualifications" })).toBeVisible()
    await expect(page.getByText("อายุ 18 ปีขึ้นไป")).toBeVisible() // no English yet: Thai
    await expect(page.getByText("Free lunch")).toBeVisible()
    await expect(page.getByText("Approximate location.", { exact: false })).toBeVisible()
    await page.screenshot({ path: test.info().outputPath("wide.png"), fullPage: true })
  })

  test("sections are left out when empty", async ({ page }) => {
    await page.goto("/jobs/testCode02")
    await expect(page.getByRole("heading", { name: "รายละเอียดงาน" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "คุณสมบัติ" })).toHaveCount(0)
    await expect(page.getByRole("heading", { name: "สวัสดิการ" })).toHaveCount(0)
  })
})
