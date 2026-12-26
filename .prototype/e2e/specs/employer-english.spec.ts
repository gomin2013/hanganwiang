import { expect, test } from "../support/fixtures"

test.describe("Employer pages in English (/en/employer)", () => {
  test("a guest sees the employer intro in English", async ({ page }) => {
    await page.goto("/en/employer")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Find staff near your business. Post for free")
    await expect(page.getByText("3 steps")).toBeVisible()
    await page.screenshot({ path: "test-results/en-employer-landing.png", fullPage: true })
  })

  test("a signed-in employer gets the menu and post form in English, and Thai stays the default", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/en/employer/post")
    await expect(page.getByRole("heading", { name: "New job listing" })).toBeVisible()
    await expect(page.getByLabel("Business name", { exact: true })).toBeVisible()
    await expect(page.getByRole("link", { name: "My listings" })).toBeVisible()
    await page.screenshot({ path: "test-results/en-employer-post.png", fullPage: true })
    await page.goto("/employer/post")
    await expect(page.getByRole("heading", { name: "ลงประกาศงาน" })).toBeVisible()
  })
})
