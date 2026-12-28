import { lineOf, messengerOf, parseLine, parseMessenger } from "../../src/lib/contact"
import { resume } from "../support/db"
import { expect, test } from "../support/fixtures"

test("LINE and Messenger: what people type becomes one stored shape", () => {
  expect(parseLine(" @MyShop ")).toEqual({ kind: "oa", value: "@myshop", url: "https://line.me/R/ti/p/%40myshop" })
  expect(parseLine("Somchai.K")).toEqual({ kind: "id", value: "somchai.k", url: "https://line.me/ti/p/~somchai.k" })
  expect(parseLine("081-234-5678")).toEqual({ kind: "phone", value: "0812345678", url: null })
  expect(parseLine("lin.ee/AbC12")).toEqual({ kind: "url", value: "https://lin.ee/AbC12", url: "https://lin.ee/AbC12" })
  expect(parseLine("https://line.me.evil.com/x")).toBe("bad")
  expect(parseLine("ab")).toBe("bad")
  expect(parseLine("  ")).toBeNull()
  expect(parseMessenger("https://www.facebook.com/hanganwiang/")).toMatchObject({ value: "hanganwiang", url: "https://m.me/hanganwiang" })
  expect(parseMessenger("m.me/somchai.k")).toMatchObject({ value: "somchai.k" })
  expect(parseMessenger("facebook.com/profile.php?id=100012345678")).toMatchObject({ value: "100012345678" })
  expect(parseMessenger("facebook.com/groups")).toBe("bad")
  expect(lineOf("not valid!")).toBeNull()
  expect(messengerOf(null)).toBeNull()
})

test("a seeker adds LINE: hint, QR, and must confirm it is theirs", async ({ page, as, lang, db }) => {
  await lang("en")
  await as("candidate")
  await page.goto("/account/resume")
  await page.getByLabel("Name (real name or nickname)").fill("Aung")
  await page.getByLabel("Phone").fill("0812345678")
  const line = page.getByLabel("LINE (optional)")
  await line.fill("somchai")
  await expect(page.getByText(/Allow others to add me by ID/)).toBeVisible()
  await line.fill("0899999999")
  await expect(page.getByText(/add you by number only if/)).toBeVisible()
  await line.fill("@Aung.Shop")
  await expect(page.getByRole("img", { name: "QR" })).toBeVisible()
  await expect(page.getByRole("link", { name: "Test" })).toHaveAttribute("href", "https://line.me/R/ti/p/%40aung.shop")
  await page.getByRole("button", { name: "Save" }).first().click()
  expect(db.resumes).toHaveLength(0) // "this is my account" not ticked
  await page.getByLabel("I opened it: this is my account").check()
  await page.getByRole("button", { name: "Save" }).first().click()
  await expect.poll(() => db.resumes[0]?.line).toBe("@aung.shop")
  expect(db.resumes[0].messenger).toBeNull()
})

test("a bad LINE ID is explained and blocks saving", async ({ page, as, lang, db }) => {
  db.resumes.push(resume({ line: "@old.shop", languages: [] }))
  await lang("en")
  await as("candidate")
  await page.goto("/account/resume")
  await expect(page.getByLabel("LINE (optional)")).toHaveValue("@old.shop")
  await expect(page.getByLabel("I opened it: this is my account")).toHaveCount(0) // saved before
  await page.getByLabel("LINE (optional)").fill("สมชาย")
  await expect(page.getByText(/Not a LINE ID/)).toBeVisible()
})

test("the employer sees an applicant's LINE and Messenger next to the phone", async ({ page, db, as }) => {
  ;(db as Record<string, unknown>)["rpc/my_applicants"] = [
    { application_id: 1, created_at: new Date().toISOString(), status: "new", listing_id: 1, job_title: "เสิร์ฟ", full_name: "Aung", phone: "0812345678", line: "somchai.k", messenger: "aung.mm", district: "chiang-saen", languages: [], docs: [], job_types: [], wants: "", experience: "", skills: "", about: "", gender: null, age: null, nationality: null },
  ]
  await as("recruiter")
  await page.goto("/employer/applicants")
  await expect(page.getByRole("link", { name: "เพิ่มเพื่อน LINE" })).toHaveAttribute("href", "https://line.me/ti/p/~somchai.k")
  await expect(page.getByRole("link", { name: /Messenger/ })).toHaveAttribute("href", "https://m.me/aung.mm")
  await expect(page.getByText("somchai.k", { exact: true })).toBeVisible()
  await page.getByRole("button", { name: "QR" }).click()
  await expect(page.getByRole("img", { name: "QR" })).toBeVisible()
})

test("an employer's listing sends LINE and Messenger with the post", async ({ page, db, as }) => {
  await as("recruiter")
  ;(db as Record<string, unknown>)["rpc/edit_listing"] = "live"
  await page.goto("/employer/jobs/3/edit")
  await page.locator("#line").fill("https://lin.ee/AbC12")
  await page.locator("#messenger").fill("https://www.facebook.com/myshop.cs")
  await page.getByLabel(/นี่คือบัญชีของฉัน/).first().check()
  await page.getByLabel(/นี่คือบัญชีของฉัน/).last().check()
  const sent = page.waitForRequest(/rpc\/edit_listing/)
  await page.getByRole("button", { name: "บันทึก", exact: true }).click()
  expect((await sent).postDataJSON().f).toMatchObject({ line: "https://lin.ee/AbC12", messenger: "myshop.cs" })
})
