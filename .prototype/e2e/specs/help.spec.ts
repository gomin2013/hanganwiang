import { expect, test } from "../support/fixtures"

test.describe("Help walk-through demos", () => {
  test("job seekers: step 3 is sending a résumé, not calling", async ({ page }) => {
    await page.goto("/help")
    const step = page.getByRole("button", { name: /ส่งเรซูเม่สมัคร/ })
    await step.click()
    await expect(page.getByText("โทรหานายจ้าง")).toHaveCount(0)
  })

  test("employers: the team translates into Lao, Burmese and English", async ({ page }) => {
    await page.goto("/employer/help")
    await page.getByRole("button", { name: /ทีมงานตรวจและแปล/ }).click()
    for (const code of ["TH", "LO", "MY", "EN"]) await expect(page.locator("[data-mark=langs]").getByText(code, { exact: true })).toBeVisible()
  })
})

test.describe("Help covers sharing", () => {
  for (const [who, path, step, q] of [
    ["job seekers", "/help", "แชร์ให้เพื่อน", "แชร์งานให้เพื่อนยังไง"],
    ["employers", "/employer/help", "แชร์ประกาศ หรือติด QR หน้าร้าน", "แชร์ประกาศ หรือพิมพ์ QR ติดหน้าร้าน"],
  ])
    test(who, async ({ page }) => {
      await page.goto(path)
      await page.getByRole("button", { name: new RegExp(step) }).click()
      await expect(page.locator("[data-mark=share]")).toBeVisible()
      await expect(page.getByText("สแกนเพื่อดูงานนี้")).toBeVisible()
      await page.getByText(q, { exact: true }).click()
      await expect(page.getByText(/เลือก "QR code"/)).toBeVisible()
    })
})

test.describe("Help demo player", () => {
  test("the seek line jumps to a step and pauses; the search step types", async ({ page }) => {
    await page.goto("/help")
    const seek = page.getByRole("slider", { name: "เลื่อนเวลา" })
    await seek.fill("13")
    await expect(page.getByRole("button", { name: "เล่น" })).toBeVisible()
    await expect(page.getByText("0:13 / 0:22")).toBeVisible()
    await page.getByRole("button", { name: /ค้นหางาน/ }).first().click()
    await expect(page.locator("[data-mark=search]")).toContainText("เสิร์ฟ", { timeout: 5000 })
  })

  test("no sound until the user turns it on", async ({ page }) => {
    await page.addInitScript(() => {
      const Real = window.AudioContext
      ;(window as unknown as { made: number }).made = 0
      window.AudioContext = class extends Real {
        constructor() {
          super()
          ;(window as unknown as { made: number }).made++
        }
      }
    })
    await page.goto("/help")
    await page.waitForTimeout(2500)
    expect(await page.evaluate(() => (window as unknown as { made: number }).made)).toBe(0)
    const sfx = page.waitForRequest(/sfx\/click\.mp3/)
    await page.getByRole("button", { name: "เปิดเสียง" }).click()
    await sfx
    await expect(page.getByRole("button", { name: "ปิดเสียง" })).toHaveAttribute("aria-pressed", "true")
  })
})

test.describe("About pages", () => {
  test("job seekers and employers each get their own page", async ({ page }) => {
    await page.goto("/about")
    await expect(page.getByText("ส่งเรซูเม่สมัครได้เลย")).toBeVisible()
    await page.goto("/employer/about")
    await expect(page.getByText("ผู้สมัครส่งเรซูเม่มาให้")).toBeVisible()
  })
})

test.describe("Help questions", () => {
  test("the search box filters questions and never takes focus by itself", async ({ page }) => {
    await page.goto("/help")
    const box = page.getByRole("searchbox", { name: /พิมพ์คำถาม/ })
    await expect(box).not.toBeFocused()
    await expect(page.getByRole("navigation", { name: "หัวข้อช่วยเหลือ" }).getByRole("link")).toHaveCount(4)

    await box.fill("ลืมรหัส")
    await expect(page.getByRole("heading", { name: "พบ 1 คำถาม" })).toBeVisible()
    await expect(page.getByText(/ลิงก์ใช้ได้ 1 ชั่วโมง/)).toBeVisible()
    await expect(page.getByRole("navigation", { name: "หัวข้อช่วยเหลือ" })).toHaveCount(0)

    await box.fill("ไม่มีคำนี้แน่นอน")
    await expect(page.getByText(/ไม่พบคำถามนี้/)).toBeVisible()
    await page.getByRole("button", { name: "ล้างคำค้น" }).click()
    await expect(page.getByRole("heading", { name: "คำถามที่พบบ่อย" })).toBeVisible()
  })

  test("job seekers get grouped questions in their language", async ({ page }) => {
    await page.goto("/lo/help")
    await expect(page.getByRole("heading", { name: "ຊີວະປະຫວັດ ແລະ ການສະໝັກວຽກ" })).toBeVisible()
    await page.getByText("ອາຍຸເທົ່າໃດຈຶ່ງສະໝັກໄດ້").click()
    await expect(page.getByText("15 ປີຂຶ້ນໄປ ຕາມກົດໝາຍແຮງງານໄທ")).toBeVisible()
  })

  test("employers get their own questions", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/employer/help")
    await expect(page.getByRole("heading", { name: "ผู้สมัครและหาคน" })).toBeVisible()
    await page.getByText("มีหลายสาขา").click()
    await expect(page.getByText(/สาขาบ้านแซว/)).toBeVisible()
    await page.screenshot({ path: "test-results/employer-help.png", fullPage: true })
  })
})

test.describe("Footer", () => {
  test("guests see the link to the other side, signed-in accounts do not", async ({ page, as }) => {
    await page.goto("/help")
    await expect(page.locator("footer").getByRole("link", { name: /สำหรับนายจ้าง/ })).toBeVisible()
    await as("candidate")
    await page.goto("/help")
    await expect(page.locator("footer").getByRole("link", { name: "TikTok" })).toBeVisible()
    await expect(page.locator("footer").getByRole("link", { name: "YouTube" })).toHaveAttribute("href", "https://www.youtube.com/@hanganwiang")
    await expect(page.locator("footer").getByRole("link", { name: "Instagram" })).toHaveAttribute("href", "https://www.instagram.com/hanganwiang/")
    await expect(page.locator("footer").getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", "https://www.linkedin.com/in/hanganwiang/")
    await expect(page.locator("footer").getByRole("link", { name: /สำหรับนายจ้าง/ })).toHaveCount(0)
  })
})
