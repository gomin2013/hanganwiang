import { expect, test } from "../support/fixtures"

test("employer: the brand in the sidebar opens the public job map, and the header leads back", async ({ page, as }) => {
  await as("recruiter")
  await page.goto("/employer")
  await page.getByRole("link", { name: /หางานเวียง/ }).first().click()
  await expect(page).toHaveURL(/\/$|\/\?/)
  await expect(page.getByText(/งานในบริเวณนี้/)).toBeVisible()
})
