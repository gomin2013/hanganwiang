import { expect, test } from "../support/fixtures"

// Employer "My account": business details saved once pre-fill each new listing, which can still differ.
test.describe("Employer account", () => {
  test("saved business pre-fills the listing form, and a listing can change it", async ({ page, as, db }) => {
    await as("recruiter")
    await page.goto("/employer/profile")
    await page.getByLabel("ชื่อร้าน / กิจการ", { exact: true }).fill("ร้านหมูกระทะ")
    await page.getByRole("combobox", { name: "อำเภอ" }).click()
    await page.getByRole("option", { name: "เชียงแสน" }).click()
    await page.getByRole("combobox", { name: "ตำบล" }).click()
    await page.getByRole("option", { name: "เวียง", exact: true }).click()
    await page.locator(".maplibregl-canvas").click({ position: { x: 200, y: 120 } }) // drop the pin
    await expect(page.getByText(/ปักหมุดแล้ว/)).toBeVisible()
    await page.getByRole("button", { name: "บันทึก", exact: true }).click()
    await expect(page.getByText("บันทึกข้อมูลร้านแล้ว")).toBeVisible()
    const saved = db.businesses[0] as Record<string, unknown>
    expect(saved).toMatchObject({ name: "ร้านหมูกระทะ", district: "chiang-saen", subdistrict: "เวียง" })
    expect(typeof saved.lat).toBe("number")

    await page.goto("/employer/post")
    await expect(page.getByLabel("ชื่อร้าน / กิจการ", { exact: true })).toHaveValue("ร้านหมูกระทะ")
    await expect(page.getByRole("combobox", { name: "ตำบล" })).toHaveText("เวียง")
    await expect(page.getByText(/ปักหมุดแล้ว/)).toBeVisible()

    // Another branch: change the name and sub-district on this listing only.
    await page.getByLabel("ชื่อร้าน / กิจการ", { exact: true }).fill("ร้านหมูกระทะ สาขาบ้านแซว")
    await page.getByRole("combobox", { name: "ตำบล" }).click()
    await page.getByRole("option", { name: "บ้านแซว", exact: true }).click()
    await page.getByLabel("ตำแหน่ง", { exact: true }).fill("พนักงานเสิร์ฟ")
    await page.getByLabel("ค่าจ้าง (บาท)").fill("400")
    await page.getByLabel("รายละเอียดงาน", { exact: true }).fill("เสิร์ฟอาหาร")
    await page.getByLabel("เบอร์โทร", { exact: true }).fill("0812345678")
    await page.getByRole("checkbox", { name: /ยินยอม/ }).check()
    await page.getByRole("button", { name: "ส่งประกาศ" }).click()
    await expect(page.getByText("ส่งประกาศแล้ว รอทีมงานตรวจ")).toBeVisible()
    const row = db.listings.at(-1) as Record<string, unknown>
    expect(row).toMatchObject({ employer: "ร้านหมูกระทะ สาขาบ้านแซว", subdistrict: "บ้านแซว", district: "chiang-saen" })
    expect(row.lat).toBeNull() // new sub-district: the saved pin is dropped
    expect(db.businesses[0]).toMatchObject({ name: "ร้านหมูกระทะ", subdistrict: "เวียง" }) // account unchanged
  })

  test("contact page asks for email only", async ({ page }) => {
    await page.goto("/contact")
    await expect(page.getByText("ตอบภายใน 1 วันทำการ ทางอีเมล")).toBeVisible()
    await expect(page.getByLabel("อีเมลสำหรับติดต่อกลับ (ไม่บังคับ)")).toHaveAttribute("type", "email")
    await expect(page).toHaveTitle("หางานเวียง")
  })
})
