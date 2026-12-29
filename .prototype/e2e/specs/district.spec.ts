import { expect, test } from "../support/fixtures"

// A district opens from its link and is named on the map label, in Chiang Rai and in Chiang Mai.
for (const [id, name] of [["wiang-chai", "เวียงชัย"], ["fang", "ฝาง"]]) {
  test(`${name} opens from its link`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(`/?d=${id}&view=map`)
    await expect(page.getByRole("status").filter({ hasText: "ใกล้ ต." })).toContainText(new RegExp(`ใกล้ ต\\..+, ${name}`))
  })
}

// The picker finds a district by a subdistrict name too, and switching keeps the choice in the URL.
test("the district picker searches subdistricts and shows job counts", async ({ page }) => {
  await page.goto("/?view=list")
  const trigger = page.getByRole("button", { name: "อำเภอ: เชียงแสน" })
  await trigger.click()
  const list = page.getByRole("listbox")
  await expect(list.getByRole("option")).toHaveCount(11)
  await expect(list.getByText("เชียงใหม่", { exact: true })).toBeVisible()
  await expect(list.getByRole("option", { name: /เชียงแสน/ })).toContainText(/\d+ งาน/)

  await page.getByPlaceholder(/ค้นหาอำเภอหรือตำบล/).fill("บ้านแซว")
  await expect(list.getByRole("option")).toHaveCount(1)
  await expect(list.getByRole("option")).toContainText("เชียงแสน")

  await page.getByPlaceholder(/ค้นหาอำเภอหรือตำบล/).fill("เชียงใหม่")
  await expect(list.getByRole("option")).toHaveCount(4)

  await page.getByPlaceholder(/ค้นหาอำเภอหรือตำบล/).fill("เชียงของ")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL(/d=chiang-khong/)
  await expect(page.getByRole("button", { name: "อำเภอ: เชียงของ" })).toBeVisible()
})

// Phones: opening the picker must not pop up the keyboard; it shows only when the search box is tapped.
test.describe("on a touch phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })

  test("the district picker does not focus its search box until tapped", async ({ page }) => {
    await page.goto("/?view=list")
    await page.getByRole("button", { name: "อำเภอ: เชียงแสน" }).tap()
    await expect(page.getByRole("listbox")).toBeVisible()
    const search = page.getByPlaceholder(/ค้นหาอำเภอหรือตำบล/)
    await expect(search).not.toBeFocused()
    await search.tap()
    await expect(search).toBeFocused()
  })

  // iOS Safari zooms in on a text field under 16px when it gets focus.
  test("text fields are at least 16px so iOS does not zoom in on focus", async ({ page }) => {
    const small = () =>
      page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("input, textarea, select")]
          .filter((el) => !["checkbox", "radio", "range", "file", "color", "hidden"].includes((el as HTMLInputElement).type))
          .map((el) => parseFloat(getComputedStyle(el).fontSize))
          .filter((px) => px < 16),
      )
    await page.goto("/?view=list")
    await page.getByRole("button", { name: "อำเภอ: เชียงแสน" }).tap()
    await expect(page.getByRole("listbox")).toBeVisible()
    expect(await small()).toEqual([])
    for (const path of ["/help", "/sign_in"]) {
      await page.goto(path)
      await expect(page.locator("input").first()).toBeAttached()
      expect(await small()).toEqual([])
    }
  })
})

test("on desktop the district picker focuses its search box", async ({ page }) => {
  await page.goto("/?view=list")
  await page.getByRole("button", { name: "อำเภอ: เชียงแสน" }).click()
  await expect(page.getByPlaceholder(/ค้นหาอำเภอหรือตำบล/)).toBeFocused()
})
