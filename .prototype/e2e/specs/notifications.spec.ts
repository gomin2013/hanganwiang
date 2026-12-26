import { notice } from "../support/db"
import { expect, test } from "../support/fixtures"

// Dev pretend sessions (lib/auth.tsx devIds).
const SEEKER = "00000000-0000-0000-0000-000000000001"
const EMPLOYER = "00000000-0000-0000-0000-000000000002"
const title = { th: "พนักงานเสิร์ฟ", en: "Waiter" }

test.describe("Notifications (N1, in-app)", () => {
  test("a seeker sees the unread count, opens the newest and lands on the right page", async ({ page, as, lang, db }) => {
    db.notifications.push(
      notice(1, SEEKER, "application_status", { listing_id: 1, status: "shortlist", title }),
      notice(2, SEEKER, "resume_review", { review: "approved" }, { read_at: new Date().toISOString() }),
      notice(3, EMPLOYER, "new_applicant", { listing_id: 1, title }), // someone else's: never shown
    )
    await lang("en")
    await as("candidate")
    await page.goto("/account")
    const bell = page.getByRole("button", { name: "Notifications (1)" })
    await expect(bell).toBeVisible()
    await bell.click()
    await expect(page.getByRole("menuitem", { name: /The employer is interested in you/ })).toContainText("Waiter")
    await page.getByRole("menuitem", { name: /The employer is interested in you/ }).click()
    await expect(page).toHaveURL(/\/account\/applications$/)
    await expect.poll(() => db.notifications[0].read_at).not.toBeNull()
    await expect(page.getByRole("button", { name: "Notifications", exact: true })).toBeVisible()
  })

  test("an employer reads the list in Thai and marks everything read", async ({ page, as, db }) => {
    db.notifications.push(
      notice(1, EMPLOYER, "new_applicant", { listing_id: 1, title }),
      notice(2, EMPLOYER, "request_rejected", { request_id: 7, note: "รูปไม่ชัด" }),
    )
    await as("recruiter")
    await page.goto("/employer/notifications")
    await expect(page.getByText("มีผู้สมัครใหม่")).toBeVisible()
    await expect(page.getByText("“รูปไม่ชัด”")).toBeVisible()
    await page.getByRole("button", { name: "อ่านทั้งหมดแล้ว" }).click()
    await expect.poll(() => db.notifications.every((n) => n.read_at)).toBe(true)
    await expect(page.getByRole("button", { name: "อ่านทั้งหมดแล้ว" })).toBeHidden()
  })

  test("guests get no bell", async ({ page }) => {
    await page.goto("/")
    await expect(page.getByRole("button", { name: /^Notifications|^การแจ้งเตือน/ })).toHaveCount(0)
  })
})
