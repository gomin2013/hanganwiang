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

  test("saved branches and contacts are picked on the post form", async ({ page, as, db }) => {
    db.businesses = [{
      id: "00000000-0000-0000-0000-000000000002", name: "ร้านหมูกระทะ", district: "chiang-saen", subdistrict: "เวียง", lat: null, lng: null,
      branches: [{ name: "ร้านหมูกระทะ สาขาบ้านแซว", district: "chiang-saen", subdistrict: "บ้านแซว", lat: null, lng: null }],
      contacts: [{ name: "พี่นก", phone: "0811111111" }, { name: "พี่ต้น", phone: "0822222222", line: "@moo.cs" }],
    }]
    await as("recruiter")
    await page.goto("/employer/post")
    await expect(page.getByLabel("ชื่อร้าน / กิจการ", { exact: true })).toHaveValue("ร้านหมูกระทะ")
    await expect(page.getByLabel("เบอร์โทร", { exact: true })).toHaveValue("0811111111") // the first contact
    await page.getByRole("combobox", { name: "สาขา" }).click()
    await page.getByRole("option", { name: /บ้านแซว/ }).click()
    await expect(page.getByLabel("ชื่อร้าน / กิจการ", { exact: true })).toHaveValue("ร้านหมูกระทะ สาขาบ้านแซว")
    await expect(page.getByRole("combobox", { name: "ตำบล" })).toHaveText("บ้านแซว")
    await page.getByRole("combobox", { name: "ผู้ติดต่อ" }).click()
    await page.getByRole("option", { name: /พี่ต้น/ }).click()
    await expect(page.locator("#contactName")).toHaveValue("พี่ต้น")
    await expect(page.getByLabel("เบอร์โทร", { exact: true })).toHaveValue("0822222222")
    await expect(page.locator("#line")).toHaveValue("@moo.cs")
    await expect(page.getByText("ฉันเปิดทดสอบแล้ว นี่คือบัญชีของฉัน")).toHaveCount(0) // saved in the account already
  })

  test("an employer adds a branch and a second contact (5 at most)", async ({ page, as, db }) => {
    db.businesses = [{ id: "00000000-0000-0000-0000-000000000002", name: "ร้านหมูกระทะ", district: "chiang-saen", subdistrict: "เวียง", lat: null, lng: null, branches: [], contacts: [] }]
    await as("recruiter")
    await page.goto("/employer/profile")
    await page.getByRole("button", { name: "เพิ่มสาขา" }).click()
    await page.getByLabel("ชื่อที่แสดงในประกาศ").fill("ร้านหมูกระทะ สาขาท่าเรือ")
    await page.locator("#branch-district").click()
    await page.getByRole("option", { name: "เชียงแสน" }).click()
    await page.locator("#branch-subdistrict").click()
    await page.getByRole("option", { name: "เวียง", exact: true }).click()
    await page.getByRole("button", { name: "บันทึกสาขา" }).click()
    await expect.poll(() => (db.businesses[0] as { branches: unknown[] }).branches).toEqual([{ name: "ร้านหมูกระทะ สาขาท่าเรือ", district: "chiang-saen", subdistrict: "เวียง", lat: null, lng: null }])
    await expect(page.getByText("2/5")).toBeVisible()

    await page.locator("#c0-phone").fill("0811111111")
    await page.getByRole("button", { name: "เพิ่มผู้ติดต่อ" }).click()
    await page.locator("#c1-name").fill("พี่ต้น")
    await page.locator("#c1-phone").fill("082 222 2222")
    await page.locator("#c1-line").fill("https://line.me/ti/p/~ton.k")
    await page.getByRole("button", { name: "บันทึกผู้ติดต่อ" }).click()
    await expect.poll(() => (db.businesses[0] as { contacts: unknown[] }).contacts).toEqual([
      { phone: "0811111111" },
      { phone: "082 222 2222", name: "พี่ต้น", line: "https://line.me/ti/p/~ton.k" },
    ])
    for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "เพิ่มผู้ติดต่อ" }).click()
    await expect(page.getByRole("button", { name: "เพิ่มผู้ติดต่อ" })).toHaveCount(0)
  })

  test("contact page asks for email only", async ({ page }) => {
    await page.goto("/contact")
    await expect(page.getByText("ตอบภายใน 1 วันทำการ ทางอีเมล")).toBeVisible()
    await expect(page.getByLabel("อีเมลสำหรับติดต่อกลับ (ไม่บังคับ)")).toHaveAttribute("type", "email")
    await expect(page).toHaveTitle("หางานเวียง")
  })
})
