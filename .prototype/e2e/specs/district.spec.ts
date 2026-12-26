import { expect, test } from "../support/fixtures"

// The newest district opens from its link and is named on the map label.
test("Wiang Chai opens from its link", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/?d=wiang-chai&view=map")
  await expect(page.getByRole("status").filter({ hasText: "ใกล้ ต." })).toContainText(/ใกล้ ต\..+, เวียงชัย/)
})
