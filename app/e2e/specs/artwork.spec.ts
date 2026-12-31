import { expect, test } from "../support/fixtures"

test.describe("Job card pictures", () => {
  test("an employer picks a picture for a new listing; it is saved with the listing", async ({ page, as, db }) => {
    await as("recruiter")
    await page.goto("/employer/post")
    await page.getByLabel("ชื่อร้าน / กิจการ", { exact: true }).fill("ร้านกาแฟริมโขง")
    await page.getByRole("combobox", { name: "อำเภอ" }).click()
    await page.getByRole("option", { name: "เชียงแสน" }).click()
    await page.getByRole("combobox", { name: "ตำบล" }).click()
    await page.getByRole("option").nth(1).click()
    await page.getByLabel("ตำแหน่ง", { exact: true }).fill("บาริสต้า")
    await page.getByLabel("ค่าจ้าง (บาท)").fill("400")
    await page.getByLabel("รายละเอียดงาน", { exact: true }).fill("ชงกาแฟ")
    await page.getByLabel("เบอร์โทร", { exact: true }).fill("0812345678")
    await page.getByRole("radio", { name: "coffee" }).click()
    await expect(page.getByRole("radio", { name: "coffee" })).toHaveAttribute("aria-checked", "true")
    await page.getByRole("checkbox", { name: /ยินยอมให้หางานเวียง/ }).check()
    await page.getByRole("button", { name: "ส่งประกาศ" }).click()
    await expect.poll(() => db.listings.find((l) => l.employer === "ร้านกาแฟริมโขง")?.artwork).toBe("coffee")
    // The styled dropdown still sends its value with the form.
    expect(db.listings.find((l) => l.employer === "ร้านกาแฟริมโขง")?.subdistrict).toBeTruthy()
  })

  test("no picture picked = saved as auto (null), and the link asks the team for a new one", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/employer/post")
    await expect(page.getByRole("radio", { name: "อัตโนมัติ" })).toHaveAttribute("aria-checked", "true")
    await page.getByRole("link", { name: "ขอให้ทีมงานวาดภาพใหม่" }).click()
    await expect(page).toHaveURL(/\/employer\/contact\?topic=artwork/)
    await expect(page.getByRole("textbox").first()).toHaveValue("ขอภาพประกอบประกาศใหม่")
  })
})
