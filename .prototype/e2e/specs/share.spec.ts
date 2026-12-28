import decodeQR from "qr/decode.js"

import { expect, test } from "../support/fixtures"

test.describe("Job links and sharing", () => {
  test("a job opens by its code only; the running number leads nowhere", async ({ page }) => {
    await page.goto("/jobs/testCode01")
    await expect(page.getByRole("heading", { name: "พนักงานทดสอบ 1" })).toBeVisible()
    await page.goto("/jobs/1")
    await expect(page.getByRole("button", { name: "กลับ" })).toBeVisible()
    await expect(page.getByRole("heading", { name: "พนักงานทดสอบ 1" })).toHaveCount(0)
  })

  test("the menu copies the clean link and offers the usual apps", async ({ page, context, lang }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    await lang("en")
    await page.goto("/jobs/testCode01?d=chiang-saen&q=x")
    await page.getByRole("button", { name: "Share" }).click()
    const link = new URL("/en/jobs/testCode01", page.url()).href
    for (const app of ["LINE", "Facebook", "WhatsApp", "Email"])
      await expect(page.getByRole("menuitem", { name: app })).toHaveAttribute("href", new RegExp(encodeURIComponent(link).replace(/\./g, "\\.")))
    await page.getByRole("menuitem", { name: "Copy link" }).click()
    await expect(page.getByText("Link copied")).toBeVisible()
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link)
  })

  test("the QR card scans to the job link in every colour, and saves as a picture", async ({ page }) => {
    await page.goto("/?d=chiang-saen")
    await page.locator("[data-job-card]").first().click()
    const panel = page.getByRole("complementary", { name: "รายละเอียดงาน" })
    await panel.getByRole("button", { name: "แชร์" }).click()
    await page.getByRole("menuitem", { name: "QR code" }).click()
    const card = page.getByRole("img", { name: /^QR code: พนักงานทดสอบ 1/ })
    await expect(card).toHaveAttribute("data-ready", "true")
    const dialog = (await page.getByRole("dialog").boundingBox())!
    const box = (await card.boundingBox())!
    expect(box.x + box.width).toBeLessThan(dialog.x + dialog.width) // the whole card is in view
    const colours = page.getByRole("dialog").getByRole("button", { name: /^สี \d/ })
    await expect(colours).toHaveCount(5)
    for (let i = 0; i < 5; i++) {
      await colours.nth(i).click()
      await page.waitForTimeout(150) // redraw
      const { red, width, height } = await card.evaluate((c: HTMLCanvasElement) => {
        // Half size, like a phone camera's view of it.
        const s = document.createElement("canvas")
        s.width = c.width / 2
        s.height = c.height / 2
        const x = s.getContext("2d")!
        x.drawImage(c, 0, 0, s.width, s.height)
        const px = x.getImageData(0, 0, s.width, s.height).data
        let red = "" // one channel is enough to decode, and quick to hand over
        for (let i = 0; i < px.length; i += 4) red += String.fromCharCode(px[i])
        return { red, width: s.width, height: s.height }
      })
      expect(decodeQR({ data: Uint8Array.from({ length: red.length * 4 }, (_, i) => (i % 4 === 3 ? 255 : red.charCodeAt(i >> 2))), width, height })).toBe(new URL("/jobs/testCode01", page.url()).href)
    }
    const download = page.waitForEvent("download")
    await page.getByRole("button", { name: "บันทึกรูป" }).click()
    expect((await download).suggestedFilename()).toBe("hanganwiang-testCode01.png")
    // Esc closes the card, not the job panel behind it.
    await page.keyboard.press("Escape")
    await expect(card).toBeHidden()
    await expect(panel).toBeVisible()
  })

  test("an employer can share a listing that is online, not one in review", async ({ page, as, db }) => {
    db.listings[1].status = "new"
    await as("recruiter")
    await page.goto("/employer")
    await expect(page.getByRole("row", { name: /พนักงานทดสอบ 1/ }).getByRole("button", { name: "แชร์" })).toBeVisible()
    await expect(page.getByRole("row", { name: /พนักงานทดสอบ 2/ }).getByRole("button", { name: "แชร์" })).toHaveCount(0)
  })
})
