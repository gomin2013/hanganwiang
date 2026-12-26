import { resume } from "../support/db"
import { expect, test } from "../support/fixtures"

// ADR-014: apply with a résumé the team approved, instead of calling the employer.
test.describe("Apply with a résumé", () => {
  test("a guest is asked to sign in", async ({ page }) => {
    await page.goto("/jobs/testCode01")
    await expect(page.getByRole("button", { name: "เข้าสู่ระบบเพื่อสมัคร" })).toBeVisible()
    await expect(page.locator('a[href^="tel:"]')).toHaveCount(0) // no call button any more
  })

  test("a sample job cannot be applied to", async ({ page, as }) => {
    await as("candidate")
    await page.goto("/jobs/testCode04")
    await expect(page.getByRole("button", { name: "งานตัวอย่าง" })).toBeDisabled()
  })

  test("without a résumé the seeker is sent to write one", async ({ page, as }) => {
    await as("candidate")
    await page.goto("/jobs/testCode01")
    await expect(page.getByText("สมัครงานต้องมีเรซูเม่ที่ทีมงานตรวจแล้ว")).toBeVisible()
    await expect(page.getByRole("link", { name: "ไปที่เรซูเม่" })).toHaveAttribute("href", /\/account\/resume$/)
  })

  test("a résumé waiting for the team's check cannot apply yet", async ({ page, as, db }) => {
    db.resumes.push(resume({ review: "pending" }))
    await as("candidate")
    await page.goto("/jobs/testCode01")
    await expect(page.getByText("เรซูเม่ของคุณรอทีมงานตรวจ")).toBeVisible()
    await expect(page.getByRole("button", { name: "ส่งเรซูเม่สมัคร" })).toHaveCount(0)
  })

  test("an approved résumé applies once, then the button says applied", async ({ page, as, db }) => {
    db.resumes.push(resume())
    await as("candidate")
    await page.goto("/jobs/testCode01")
    await page.getByRole("button", { name: "ส่งเรซูเม่สมัคร" }).click()
    await expect(page.getByRole("link", { name: "สมัครแล้ว" })).toBeVisible()
    expect(db.applications).toMatchObject([{ listing_id: 1 }])
  })

  test("an employer does not see an apply button", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/jobs/testCode01")
    await expect(page.getByRole("heading", { name: "พนักงานทดสอบ 1" })).toBeVisible()
    await expect(page.getByRole("button", { name: /สมัคร/ })).toHaveCount(0)
  })
})

test.describe("Employer is told about new applicants", () => {
  test("the menu shows how many are new, and the home page links to them", async ({ page, as, db }) => {
    db.applications.push({ id: 1, listing_id: 1, status: "new" }, { id: 2, listing_id: 2, status: "new" }, { id: 3, listing_id: 3, status: "seen" })
    await as("recruiter")
    await page.goto("/employer")
    await expect(page.getByRole("link", { name: /ผู้สมัคร\s*2/ })).toBeVisible()
    await expect(page.getByText("มีผู้สมัครใหม่ 2 คน")).toBeVisible()
  })
})
