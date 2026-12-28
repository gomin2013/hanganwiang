import { expect, test } from "../support/fixtures"

const user = (o: Record<string, unknown>) => ({
  id: crypto.randomUUID(), provider: "email", created_at: "2026-12-20T10:00:00Z", last_sign_in_at: null,
  banned: false, listings: 0, has_resume: false, applications: 0, ...o,
})

test.describe("Employer and team pages: Thai or English only", () => {
  const menu = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "ภาษา" })

  test("an employer's language menu has Thai and English; a guest on the map still gets all four", async ({ page, as }) => {
    await page.goto("/")
    await menu(page).click()
    await expect(page.getByRole("menuitem")).toHaveCount(4)
    await as("recruiter")
    await page.goto("/employer")
    await menu(page).click()
    await expect(page.getByRole("menuitem")).toHaveText(["ไทย", "English"])
  })

  test("a Lao URL under /employer falls back to Thai", async ({ page }) => {
    await page.goto("/lo/employer")
    await expect(page).toHaveURL(/\/employer$/)
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("หาคนทำงานใกล้ร้าน ลงประกาศฟรี")
  })
})

test.describe("Admin users page", () => {
  test("lists accounts, filters by role and suspends one", async ({ page, as, db }) => {
    db["rpc/admin_users"] = [
      user({ email: "shop@example.com", role: "recruiter", provider: "google", listings: 2 }),
      user({ email: "seeker@example.com", role: "candidate", has_resume: true, applications: 1 }),
      user({ email: "team@example.com", role: "admin" }),
    ]
    await as("admin")
    await page.goto("/admin/users")
    await expect(page.getByRole("row")).toHaveCount(4)
    await page.screenshot({ path: "test-results/admin-users.png" })
    await page.getByRole("button", { name: /^นายจ้าง/ }).click()
    await expect(page.getByRole("row")).toHaveCount(2)
    await expect(page.getByText("2 ประกาศ")).toBeVisible()
    const call = page.waitForRequest((r) => r.url().endsWith("/rpc/admin_set_banned"))
    page.once("dialog", (d) => d.accept())
    await page.getByRole("button", { name: "ระงับ" }).click()
    expect((await call).postDataJSON()).toMatchObject({ ban: true })
    // The team's own accounts have no suspend button.
    await page.getByRole("button", { name: /^ทีมงาน/ }).click()
    await expect(page.getByRole("button", { name: "ระงับ" })).toHaveCount(0)
  })
})
