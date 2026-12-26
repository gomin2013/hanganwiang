import { expect, test } from "../support/fixtures"

// Language is in the URL like Rails scope '(:locale)': no prefix = Thai, /lo/ /my/ /en/ /th/ pick one.
test.describe("Language from the URL", () => {
  test("no prefix is Thai, /en/ is English and links keep the prefix", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("html")).toHaveAttribute("lang", "th")
    await page.goto("/en/about")
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    await page.getByRole("link", { name: "Privacy" }).first().click()
    await expect(page).toHaveURL(/\/en\/privacy$/)
  })

  test("the menu moves the same page to the other language's URL", async ({ page }) => {
    await page.goto("/en/about")
    await page.getByRole("button", { name: "Language" }).click()
    await page.getByRole("menuitem", { name: "ລາວ" }).click()
    await expect(page).toHaveURL(/\/lo\/about$/)
    await expect(page.locator("html")).toHaveAttribute("lang", "lo")
    await page.getByRole("button", { name: "ພາສາ" }).click()
    await page.getByRole("menuitem", { name: "ไทย" }).click()
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/about$/)
  })
})
