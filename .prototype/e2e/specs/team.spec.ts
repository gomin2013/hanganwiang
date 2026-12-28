import { expect, test } from "../support/fixtures"
import { listing } from "../support/db"

// ADR-019: up to 5 accounts share one business. The signed-in recruiter is ...0002.
const ME = "00000000-0000-0000-0000-000000000002"
const BOSS = "00000000-0000-0000-0000-0000000000b0"
const biz = (id: string) => ({ id, name: "ร้านหมูกระทะ", district: "chiang-saen", subdistrict: "เวียง", lat: null, lng: null, branches: [], contacts: [] })

test.describe("Business team", () => {
  test("an admin sees the team, invites a member and manages others but not the founder", async ({ page, as, db }) => {
    db.businesses = [biz(ME)]
    db.business_members = [
      { user_id: ME, business_id: ME, role: "admin" },
      { user_id: BOSS, business_id: ME, role: "member" },
    ]
    db["rpc/team_members"] = [
      { user_id: ME, role: "admin", label: "recruiter@dev.local", joined_at: "2026-12-01T00:00:00Z", founder: true },
      { user_id: BOSS, role: "member", label: "nok@shop.test", joined_at: "2026-12-02T00:00:00Z", founder: false },
    ]
    db.business_invites = [{ code: "abc123", role: "member", expires_at: "2099-01-01T00:00:00Z", created_at: "2026-12-02T00:00:00Z" }]
    db["rpc/create_invite"] = "def456" as never
    await as("recruiter")
    await page.goto("/employer/team")
    await expect(page.getByText("2/5")).toBeVisible()
    await expect(page.getByText("ผู้สร้างร้าน")).toBeVisible()
    await expect(page.getByText(/\/employer\/join\/abc123$/)).toBeVisible()
    // Founder row: no actions. The member: make admin / remove.
    await expect(page.getByRole("button", { name: "ตั้งเป็นแอดมิน" })).toHaveCount(1)
    await expect(page.getByRole("button", { name: "เอาออก" })).toHaveCount(1)
    await expect(page.getByRole("button", { name: "ออกจากร้าน" })).toHaveCount(0)
    const sent = page.waitForRequest(/rpc\/create_invite/)
    await page.getByRole("button", { name: "เชิญสมาชิก" }).click()
    expect((await sent).postDataJSON()).toEqual({ invite_role: "member" })
    await expect(page.getByText("สร้างลิงก์เชิญแล้ว")).toBeVisible()
  })

  test("a member uses the business but can't edit it, sees team listings, and can leave", async ({ page, as, db }) => {
    db.businesses = [biz(BOSS)]
    db.business_members = [
      { user_id: BOSS, business_id: BOSS, role: "admin" },
      { user_id: ME, business_id: BOSS, role: "member" },
    ]
    db["rpc/team_members"] = [
      { user_id: BOSS, role: "admin", label: "boss@shop.test", joined_at: "2026-12-01T00:00:00Z", founder: true },
      { user_id: ME, role: "member", label: "recruiter@dev.local", joined_at: "2026-12-02T00:00:00Z", founder: false },
    ]
    db.listings = [listing(7, { owner: BOSS, job_title: "งานของเจ้าของร้าน" }), listing(8, { owner: "00000000-0000-0000-0000-0000000000ff", job_title: "งานร้านอื่น" })]
    await as("recruiter")
    await page.goto("/employer")
    await expect(page.getByText("งานของเจ้าของร้าน")).toBeVisible()
    await expect(page.getByText("งานร้านอื่น")).toHaveCount(0)

    await page.goto("/employer/profile")
    await expect(page.getByText("คุณเป็นสมาชิกของร้านนี้")).toBeVisible()
    await expect(page.getByLabel("ชื่อร้าน / กิจการ", { exact: true })).toBeDisabled()
    await expect(page.getByRole("button", { name: "บันทึก", exact: true })).toHaveCount(0)
    await expect(page.getByRole("button", { name: "เพิ่มสาขา" })).toHaveCount(0)

    await page.goto("/employer/post")
    await expect(page.getByLabel("ชื่อร้าน / กิจการ", { exact: true })).toHaveValue("ร้านหมูกระทะ")

    await page.goto("/employer/team")
    await expect(page.getByRole("button", { name: "เชิญสมาชิก" })).toHaveCount(0)
    await expect(page.getByRole("button", { name: "ตั้งเป็นแอดมิน" })).toHaveCount(0)
    page.once("dialog", (d) => d.accept())
    const sent = page.waitForRequest(/rpc\/remove_member/)
    await page.getByRole("button", { name: "ออกจากร้าน" }).click()
    expect((await sent).postDataJSON()).toEqual({ member: ME })
  })

  test("a new employer joins from the invite link", async ({ page, as, db }) => {
    db["rpc/invite_info"] = [{ business: "ร้านหมูกระทะ", role: "member" }]
    db["rpc/accept_invite"] = BOSS as never
    await as("recruiter")
    await page.goto("/employer/join/abc123")
    await expect(page.getByText("คุณได้รับเชิญเข้าร่วม ร้านหมูกระทะ ในฐานะ สมาชิก")).toBeVisible()
    const sent = page.waitForRequest(/rpc\/accept_invite/)
    await page.getByRole("button", { name: "เข้าร่วมร้าน" }).click()
    expect((await sent).postDataJSON()).toEqual({ invite_code: "abc123", drop_own: false })
    await expect(page).toHaveURL(/\/employer\/team$/)
  })

  test("joining with a solo business asks to drop it; an account with listings is told what to do", async ({ page, as, db }) => {
    db.businesses = [biz(ME)]
    db["rpc/invite_info"] = [{ business: "ร้านเพื่อน", role: "admin" }]
    await page.route("**/rest/v1/rpc/accept_invite", (r) =>
      r.fulfill({ status: 400, json: { code: "P0001", message: "has_listings" }, headers: { "access-control-allow-origin": "*" } }),
    )
    await as("recruiter")
    await page.goto("/employer/join/abc123")
    const join = page.getByRole("button", { name: "เข้าร่วมร้าน" })
    await expect(join).toBeDisabled()
    await page.getByRole("checkbox", { name: /ลบข้อมูลร้านของฉัน/ }).check()
    const sent = page.waitForRequest(/rpc\/accept_invite/)
    await join.click()
    expect((await sent).postDataJSON()).toEqual({ invite_code: "abc123", drop_own: true })
    await expect(page.getByRole("alert")).toContainText("ใช้บัญชีนายจ้างอีกบัญชี")
  })

  test("an old invite link says so", async ({ page, as }) => {
    await as("recruiter")
    await page.goto("/employer/join/old")
    await expect(page.getByText("ลิงก์เชิญนี้ใช้ไม่ได้")).toBeVisible()
  })
})
