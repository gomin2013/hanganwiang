import { expect, test } from "../support/fixtures"

// Map view: the footer hides under the map and slides up from a tab near the bottom edge.
test.describe("Map footer", () => {
  test("pointer near the bottom shows the tab, click opens the footer, Esc closes it", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto("/?d=chiang-saen&view=map")
    const tab = page.getByRole("button", { name: /ช่วยเหลือ · เกี่ยวกับเรา/ })
    const footer = page.locator("#map-footer")
    await expect(tab).toHaveCSS("opacity", "0")
    await expect(footer.getByRole("link", { name: "Facebook" })).not.toBeInViewport()

    await page.mouse.move(900, 300)
    await page.mouse.move(900, 780)
    await expect(tab).toHaveCSS("opacity", "1")
    await tab.click()
    await expect(footer.getByRole("link", { name: "Facebook" })).toBeInViewport()

    await page.keyboard.press("Escape")
    await expect(footer.getByRole("link", { name: "Facebook" })).not.toBeInViewport()
  })
})
