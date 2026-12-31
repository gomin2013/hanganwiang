import { expect, test } from "../support/fixtures"

// share-pages.mjs writes the title and canonical link at deploy; here they are added to the served page.
test("title and canonical link of the first page are dropped after moving to another page", async ({ page }) => {
  await page.route("**/privacy", async (route) => {
    const res = await route.fetch()
    const body = (await res.text()).replace(/<title>[^<]*<\/title>/, '<title>Privacy</title><link rel="canonical" href="https://x.test/privacy">')
    await route.fulfill({ response: res, body })
  })
  await page.goto("/privacy")
  await expect(page.getByText("sidebar_state")).toBeVisible()
  await expect(page).toHaveTitle("Privacy")
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1)
  await page.locator('a[href="/terms"]').first().click()
  await expect(page).toHaveURL(/\/terms$/)
  await expect(page).toHaveTitle("หางานเวียง")
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(0)
})
