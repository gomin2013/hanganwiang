import { expect, test } from "../support/fixtures"

// Map view: the footer opens as a drawer from a bar pinned to the bottom of the job list.
test.describe("Map footer", () => {
  test("bar under the list opens the footer, Esc closes it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/?d=chiang-saen&view=map")
    const tab = page.getByRole("button", { name: /เกี่ยวกับเรา · ช่วยเหลือ/ })
    const footer = page.locator("#map-footer")
    await expect(tab).toBeInViewport()
    const list = await page.getByRole("region", { name: "รายการ" }).boundingBox()
    const bar = await tab.boundingBox()
    expect(bar!.x + bar!.width).toBeLessThanOrEqual(list!.x + list!.width + 1)
    expect(bar!.y + bar!.height).toBeGreaterThan(780)
    await expect(footer.getByRole("link", { name: "Facebook" })).not.toBeInViewport()

    await tab.click()
    await expect(footer.getByRole("link", { name: "Facebook" })).toBeInViewport()

    await page.keyboard.press("Escape")
    await expect(footer.getByRole("link", { name: "Facebook" })).not.toBeInViewport()
    await expect(tab).toBeFocused()
  })
})
