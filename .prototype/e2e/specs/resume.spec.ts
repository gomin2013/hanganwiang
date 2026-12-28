import { resume } from "../support/db"
import { expect, test } from "../support/fixtures"

test.describe("Résumé: let the team write it", () => {
  test("a new seeker sends name, phone and a story to the team in one step", async ({ page, as, lang, db }) => {
    await lang("en")
    await as("candidate")
    await page.goto("/account/resume")
    await page.getByRole("tab", { name: "Let the team write it" }).click()
    await page.getByLabel("Name (real name or nickname)").fill("Aung")
    await page.getByLabel("Phone").fill("0812345678")
    await page.getByLabel("Tell us about you").fill("ทำงานร้านอาหาร 2 ปี")
    await page.getByRole("button", { name: "Send to the team" }).click()
    await expect(page.getByText("Sent to the team. Ready within 1 working day.").first()).toBeVisible()
    expect(db.resumes).toMatchObject([{ full_name: "Aung", about: "", ai_request: "ทำงานร้านอาหาร 2 ปี", ai_status: "waiting" }])
  })

  test("the button waits for a story, and name + phone are still required", async ({ page, as, lang, db }) => {
    await lang("en")
    await as("candidate")
    await page.goto("/account/resume")
    await page.getByRole("tab", { name: "Let the team write it" }).click()
    const send = page.getByRole("button", { name: "Send to the team" })
    await expect(send).toBeDisabled()
    await page.getByLabel("Tell us about you").fill("story")
    await send.click()
    expect(db.resumes).toHaveLength(0) // name / phone empty: the browser stops it
  })

  test("while the team works on it, that tab opens first and shows it is waiting", async ({ page, as, lang, db }) => {
    db.resumes.push(resume({ ai_status: "waiting", ai_request: "story", published: false, languages: [] }))
    await lang("en")
    await as("candidate")
    await page.goto("/account/resume")
    await expect(page.getByRole("tab", { name: "Let the team write it" })).toHaveAttribute("aria-selected", "true")
    await expect(page.getByText("Sent to the team. Ready within 1 working day.")).toBeVisible()
  })
})
