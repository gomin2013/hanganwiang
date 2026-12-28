import { expect, test } from "../support/fixtures"

// The label on the map: which area it shows, and how many of the listed jobs are in view.
test("map label follows the map; panning does not filter the list", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/?d=chiang-saen&view=map")
  const label = page.getByRole("status").filter({ hasText: "จาก" })
  await expect(label).toContainText(/ใกล้ ต\..+, เชียงแสน/)
  await expect(label).toContainText(/เห็น [1-9]\d* จาก/)
  const cards = await page.locator("[data-job-card]").count()

  // Drag the map well away from the pins.
  for (let i = 0; i < 3; i++) {
    await page.mouse.move(600, 650)
    await page.mouse.down()
    await page.mouse.move(1150, 250, { steps: 5 })
    await page.mouse.up()
  }
  await expect(label).toContainText("เห็น 0 จาก")
  await expect(page.locator("[data-job-card]")).toHaveCount(cards)
})
