import { expect, test } from "../support/fixtures"

const OWNER = "00000000-0000-0000-0000-000000000002"
const mine = `${OWNER}/2026122604-0`
const cases = [
  { name: "deletes its photo", path: mine, removed: true, asked: true },
  { name: "says so when the photo could not be deleted", path: mine, removed: false, asked: true },
  { name: "never deletes another employer's photo", path: "00000000-0000-0000-0000-000000000009/2026122604-0", removed: false, asked: false },
  { name: "never follows .. out of the employer's folder", path: `${OWNER}/../00000000-0000-0000-0000-000000000009/2026122604-0`, removed: false, asked: false },
]

// PDPA: the notice photo goes away when the team closes the request.
for (const { name, path, removed, asked } of cases)
  test(`turning a request down: ${name}`, async ({ page, as, db }) => {
    db.listing_requests = [
      { id: 1, created_at: new Date().toISOString(), owner: OWNER, kind: "photo", text: null, photo_path: path, langs: [], status: "waiting" },
    ]
    const deleted: unknown[] = []
    await page.route("https://supabase.test/storage/v1/**", (r) => {
      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" }
      if (r.request().method() === "DELETE") {
        deleted.push(r.request().postDataJSON())
        return r.fulfill({ json: removed ? [{ name: path }] : [], headers })
      }
      return r.fulfill({ json: { signedURL: "/object/sign/x" }, headers })
    })
    await as("admin")
    await page.goto("/admin/requests")
    await page.getByRole("button", { name: "ไม่ผ่าน" }).click()
    await expect(page.getByText("ส่งคำขอกลับให้นายจ้างแล้ว")).toBeVisible()
    await expect(page.getByText("ลบรูปใบประกาศไม่สำเร็จ")).toHaveCount(removed ? 0 : 1)
    expect(deleted).toEqual(asked ? [{ prefixes: [path] }] : [])
    expect(db.listing_requests[0]).toMatchObject({ status: "rejected" })
  })
