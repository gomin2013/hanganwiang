import { expect, test } from "../support/fixtures"

// Language is in the URL like Rails scope '(:locale)': no prefix = Thai, /lo/ /my/ /en/ /th/ pick one.
test.describe("Language from the URL", () => {
  test("no prefix is Thai, /en/ is English and links keep the prefix", async ({ page }) => {
    await page.goto("/")
    await expect(page.locator("html")).toHaveAttribute("lang", "th")
    await page.goto("/en/about")
    await expect(page.locator("html")).toHaveAttribute("lang", "en")
    await page.getByRole("link", { name: "Privacy" }).first().click()
    await expect(page).toHaveURL(/\/en\/privacy$/)
  })

  test("the menu moves the same page to the other language's URL", async ({ page }) => {
    await page.goto("/en/about")
    await page.getByRole("button", { name: "Language" }).click()
    await page.getByRole("menuitem", { name: "ລາວ" }).click()
    await expect(page).toHaveURL(/\/lo\/about$/)
    await expect(page.locator("html")).toHaveAttribute("lang", "lo")
    await page.getByRole("button", { name: "ພາສາ" }).click()
    await page.getByRole("menuitem", { name: "ไทย" }).click()
    await expect(page).toHaveURL(/127\.0\.0\.1:\d+\/about$/)
  })

  test("only the English home page list ends with the intro text", async ({ page }) => {
    const intro = page.getByRole("heading", { name: "Find local jobs in Chiang Rai and Chiang Mai" })
    await page.goto("/en/?view=list")
    await expect(intro).toBeVisible()
    await page.getByRole("link", { name: "Read the help guide" }).click()
    await expect(page).toHaveURL(/\/en\/help$/)
    await page.goto("/?view=list")
    await expect(page.locator("[data-job-card]").first()).toBeVisible()
    await expect(intro).toHaveCount(0)
  })

  test("the contact page explains what the team helps with, in each language", async ({ page }) => {
    for (const [path, title, topic] of [
      ["/contact", "เรื่องที่ทีมงานช่วยได้", "เรื่อง"],
      ["/lo/contact", "ເລື່ອງທີ່ທີມງານຊ່ວຍໄດ້", "ເລື່ອງ"],
      ["/my/contact", "အဖွဲ့က ကူညီနိုင်သည့် အကြောင်းအရာများ", "အကြောင်းအရာ"],
      ["/en/contact", "What we can help with", "Topic"],
    ]) {
      await page.goto(path)
      await expect(page.getByRole("heading", { name: title })).toBeVisible()
      await expect(page.getByLabel(topic, { exact: true })).toBeVisible()
    }
  })
})
