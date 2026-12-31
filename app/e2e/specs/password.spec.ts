import { expect, test } from "../support/fixtures"

// The eye button shows and hides what was typed in the password fields.
test("the eye button shows and hides the password", async ({ page }) => {
  await page.goto("/?d=chiang-saen&view=list")
  await page.locator("[data-job-card]").first().getByRole("button", { name: "บันทึก", exact: true }).click()
  const pw = page.getByRole("dialog").locator("#password")
  await pw.fill("secret123")
  await expect(pw).toHaveAttribute("type", "password")
  await page.getByRole("button", { name: "แสดงรหัสผ่าน" }).first().click()
  await expect(pw).toHaveAttribute("type", "text")
  if (process.env.SHOT) await page.getByRole("dialog").screenshot({ path: process.env.SHOT })
  await page.getByRole("button", { name: "ซ่อนรหัสผ่าน" }).click()
  await expect(pw).toHaveAttribute("type", "password")
})
