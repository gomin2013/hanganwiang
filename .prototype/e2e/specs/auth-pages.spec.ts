import { expect, test } from "../support/fixtures"

// Sign-in / sign-up as their own pages (shareable links), forgot / reset password, and the account's sign-in methods.
test.describe("Auth pages", () => {
  test("/sign_in is a page, not only the modal", async ({ page }) => {
    await page.goto("/sign_in")
    await expect(page.getByRole("heading", { level: 1, name: "เข้าสู่ระบบ" })).toBeVisible()
    await expect(page.getByLabel("อีเมล", { exact: true })).toBeVisible()
    await expect(page.getByRole("dialog")).toHaveCount(0)
    await expect(page.getByRole("tab", { name: "หางาน" })).toHaveAttribute("aria-selected", "true")
  })

  test("/sign_up opens the sign-up form, ?as=employer the employer tab", async ({ page }) => {
    await page.goto("/sign_up?as=employer")
    await expect(page.getByRole("heading", { level: 1, name: "สมัครสมาชิก" })).toBeVisible()
    await expect(page.getByLabel("ยืนยันรหัสผ่าน")).toBeVisible()
    await expect(page.getByRole("tab", { name: "สำหรับนายจ้าง" })).toHaveAttribute("aria-selected", "true")
  })

  test("forgot password sends a reset link", async ({ page }) => {
    let sent = ""
    await page.route("https://supabase.test/auth/v1/recover**", (r) => ((sent = r.request().postData() ?? ""), r.fulfill({ status: 200, json: {} })))
    await page.goto("/sign_in")
    await page.getByRole("button", { name: "ลืมรหัสผ่าน?" }).click()
    await page.getByLabel("อีเมล", { exact: true }).fill("shop@example.com")
    await page.getByRole("button", { name: "ส่งลิงก์ตั้งรหัสผ่านใหม่" }).click()
    await expect(page.getByText(/เราส่งลิงก์ตั้งรหัสผ่านใหม่ไปแล้ว/)).toBeVisible()
    expect(sent).toContain("shop@example.com")
  })

  test("an expired reset link says so", async ({ page }) => {
    await page.goto("/reset_password")
    await expect(page.getByText(/ลิงก์หมดอายุ/)).toBeVisible()
  })

  test("a normal session can't use the reset page: it goes to the account page", async ({ page, as }) => {
    await as("candidate")
    await page.goto("/reset_password")
    await expect(page).toHaveURL(/\/account\/profile$/)
  })

  test("account pages show sign-in methods and the password form", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/employer/profile")
    await expect(page.getByRole("heading", { name: "วิธีเข้าสู่ระบบ" })).toBeVisible()
    await expect(page.getByRole("button", { name: "เชื่อม Google" })).toBeVisible()
    await expect(page.getByLabel("รหัสผ่านใหม่")).toBeVisible()
    await expect(page.getByLabel("รหัสผ่านปัจจุบัน")).toBeVisible()
  })
})
