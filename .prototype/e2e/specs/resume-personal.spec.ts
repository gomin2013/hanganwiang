import { expect, test } from "../support/fixtures"

// Gender and date of birth: optional; the seeker decides whether employers see them (as gender + age only).
test.describe("Résumé: gender and date of birth", () => {
  test("both are optional, and sharing them is the seeker's own choice", async ({ page, as, lang, db }) => {
    await lang("en")
    await as("candidate")
    await page.goto("/account/resume")
    await page.getByLabel("Name (real name or nickname)").fill("Aung")
    await page.getByLabel("Phone").fill("0812345678")
    const share = page.getByRole("checkbox", { name: /Show my gender, age and nationality to employers/ })
    await expect(share).toBeDisabled() // nothing to share yet

    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect(page.getByText("Résumé saved").first()).toBeVisible()
    expect(db.resumes).toMatchObject([{ full_name: "Aung", gender: null, birth_date: null, show_personal: false }])

    await page.getByRole("combobox", { name: "Gender (optional)" }).click()
    await page.getByRole("option", { name: "Female" }).click()
    await page.getByLabel("Date of birth (optional)").fill("1995-04-20")
    await page.getByRole("combobox", { name: "Nationality (optional)" }).click()
    await page.getByRole("option", { name: "Myanmar" }).click()
    await share.check()
    await page.getByRole("button", { name: "Save", exact: true }).click()
    await expect.poll(() => db.resumes[0]).toMatchObject({ gender: "female", birth_date: "1995-04-20", nationality: "myanmar", show_personal: true })
  })
})
