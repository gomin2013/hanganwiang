import { resume } from "../support/db"
import { expect, test } from "../support/fixtures"

// A job seeker's language menu follows "languages spoken" on their résumé.
test.describe("Language menu follows the résumé", () => {
  const menu = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "ภาษา" })

  test("no languages ticked: all four", async ({ page, as, db }) => {
    db.resumes.push(resume({ languages: [] }))
    await as("candidate")
    await page.goto("/account")
    await menu(page).click()
    await expect(page.getByRole("menuitem")).toHaveCount(4)
  })

  test("two languages: only those two", async ({ page, as, db }) => {
    db.resumes.push(resume({ languages: ["th", "my"] }))
    await as("candidate")
    await page.goto("/account")
    await menu(page).click()
    await expect(page.getByRole("menuitem")).toHaveText(["ไทย", "မြန်မာ"])
  })

  test("one language: the page switches to it and the menu is gone", async ({ page, as, db }) => {
    db.resumes.push(resume({ languages: ["en"] }))
    await as("candidate")
    await page.goto("/account")
    await expect(page.getByRole("heading", { name: "Hello" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Language" })).toHaveCount(0)
    await expect(menu(page)).toHaveCount(0)
  })

  // Employers: Thai or English only, see admin-users.spec.ts.
  test("guests keep all four", async ({ page }) => {
    await page.goto("/")
    await menu(page).click()
    await expect(page.getByRole("menuitem")).toHaveCount(4)
  })
})
