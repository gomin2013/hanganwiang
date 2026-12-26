import { expect, test } from "../support/fixtures"

test.describe("Translation languages", () => {
  test("an employer picks Burmese + English only; the listing is saved with those langs", async ({ page, as, db }) => {
    await as("recruiter")
    await page.goto("/employer/post")
    await page.getByLabel("ชื่อร้าน / กิจการ", { exact: true }).fill("ร้านพม่าพูดอังกฤษ")
    await page.getByRole("combobox", { name: "อำเภอ" }).click()
    await page.getByRole("option", { name: "เชียงแสน" }).click()
    await page.getByRole("combobox", { name: "ตำบล" }).click()
    await page.getByRole("option").nth(1).click()
    await page.getByLabel("ตำแหน่ง", { exact: true }).fill("พนักงานต้อนรับ")
    await page.getByLabel("ค่าจ้าง (บาท)").fill("400")
    await page.getByLabel("รายละเอียดงาน", { exact: true }).fill("ต้อนรับแขก")
    await page.getByLabel("เบอร์โทร", { exact: true }).fill("0812345678")
    // All three are ticked by default (same as before the choice existed).
    for (const l of ["ลาว", "พม่า", "อังกฤษ"]) await expect(page.getByRole("checkbox", { name: l, exact: true })).toBeChecked()
    await page.getByRole("checkbox", { name: "ลาว", exact: true }).uncheck()
    await page.getByRole("checkbox", { name: /ยินยอมให้หางานเวียง/ }).check()
    await page.getByRole("button", { name: "ส่งประกาศ" }).click()
    await expect.poll(() => db.listings.find((l) => l.employer === "ร้านพม่าพูดอังกฤษ")?.langs).toEqual(["my", "en"])
  })
})
