import { resume } from "../support/db"
import { expect, test } from "../support/fixtures"

// The seeker lists employers who must not see the résumé; the database does the filtering (is_hidden_employer).
test("hide from my current employer: one per line, blanks dropped, still there after a reload", async ({ page, as, db }) => {
  db.resumes.push(resume())
  await as("candidate")
  await page.goto("/account/resume")
  const box = page.getByLabel("ซ่อนจากนายจ้างปัจจุบัน")
  await expect(page.getByLabel("ชื่อ", { exact: false }).first()).toHaveValue("ทดสอบ คนหางาน")
  await box.fill(" กาแฟริมโขง \n\n081 234 5678\n")
  await page.getByRole("button", { name: "บันทึก", exact: true }).click()
  await expect.poll(() => db.resumes[0]!.hidden_employers).toEqual(["กาแฟริมโขง", "081 234 5678"])
  await page.reload()
  await expect(box).toHaveValue("กาแฟริมโขง\n081 234 5678")
})
