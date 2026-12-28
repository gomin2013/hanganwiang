import { expect, test } from "../support/fixtures"

// Each About page has its own intro film (HyperFrames, played live from public/film). Only the poster loads
// before the visitor opens it (mobile data), and the film loads nothing from another site (no cookies, /privacy).
test.describe("About film", () => {
  for (const [path, side, chapter] of [["/about", "seeker", "หน้างาน"], ["/employer/about", "employer", "ลงประกาศ"]])
    test(`${path} opens the ${side} film only on click`, async ({ page, baseURL }) => {
      const film: string[] = []
      const elsewhere: string[] = []
      page.on("request", (r) => {
        const url = r.url()
        if (url.includes("/film/")) film.push(url.split("/film/")[1])
        if (/jsdelivr|unpkg|youtube|googlevideo/.test(url) || (url.includes("/film/") && !url.startsWith(new URL(baseURL!).origin))) elsewhere.push(url)
      })
      await page.goto(path)
      const open = page.getByRole("button", { name: /เล่นวิดีโอ/ })
      await expect(open).toBeVisible()
      await expect.poll(() => film).toContain(`${side}/poster.jpg`)
      expect(film.filter((f) => !f.endsWith("poster.jpg"))).toEqual([])

      await open.click()
      const dialog = page.getByRole("dialog")
      const player = dialog.locator(`iframe[data-film="${side}"]`)
      await expect(player).toHaveAttribute("data-state", "ready", { timeout: 20_000 })
      expect(film).toContain(`${side}/index.html`)
      expect(film).toContain(`${side}/th.vtt`)
      expect(film).toContain(`${side}/assets/mix.m4a`)
      expect(film).not.toContain("vendor/hyperframes-player.js")

      // Our player: the sound is the clock and the pictures follow it.
      const pictures = () => player.evaluate((f: HTMLIFrameElement) => (f.contentWindow as Window & { __player: { getTime(): number } }).__player.getTime())
      const button = dialog.getByRole("button", { name: chapter })
      await button.click()
      await expect(button).toHaveAttribute("aria-current", "step")
      await expect.poll(pictures).toBeGreaterThan(20)
      await expect(dialog.getByRole("slider", { name: "ตำแหน่งในวิดีโอ" })).not.toHaveValue("0")
      await expect(dialog.locator("[data-caption]")).toHaveText(/\S/, { timeout: 10_000 })

      // On pause the pictures snap to where the sound stopped, then hold still.
      await dialog.getByRole("button", { name: "หยุดชั่วคราว" }).click()
      await expect(dialog.getByRole("button", { name: "เล่นวิดีโอ" }).first()).toBeVisible()
      await page.waitForTimeout(200)
      const stopped = await pictures()
      await page.waitForTimeout(400)
      expect(Math.abs((await pictures()) - stopped)).toBeLessThan(0.05)
      await dialog.getByRole("button", { name: "คำบรรยาย" }).click()
      await expect(dialog.locator("[data-caption]")).toHaveCount(0)

      await dialog.getByRole("button", { name: "ปิด", exact: true }).click()
      await expect(player).toHaveCount(0)
      expect(elsewhere).toEqual([])
    })

  test("captions follow the page language, AI-translated", async ({ page }) => {
    await page.goto("/lo/about")
    await page.getByRole("button", { name: "ຫຼິ້ນວິດີໂອ" }).click()
    const dialog = page.getByRole("dialog")
    await expect(dialog.locator("iframe[data-film]")).toHaveAttribute("data-state", "ready", { timeout: 20_000 })
    await dialog.getByRole("button", { name: "ແຜນທີ່" }).click()
    await expect(dialog.locator("[data-caption]")).toHaveText(/[\u0E80-\u0EFF]/)
    await expect(dialog.getByRole("button", { name: "ຄຳບັນຍາຍ (ແປໂດຍ AI)" })).toBeVisible()
  })

  test("footer lists About before Help", async ({ page }) => {
    await page.goto("/about")
    const links = page.getByRole("navigation", { name: "footer" }).getByRole("link")
    await expect(links.nth(0)).toHaveText("เกี่ยวกับเรา")
    await expect(links.nth(1)).toHaveText("ช่วยเหลือ")
  })
})
