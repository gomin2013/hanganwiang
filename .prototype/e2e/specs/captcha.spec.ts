import { expect, test, type Page } from "../support/fixtures"

// Stand-in for Cloudflare's script: every render / reset hands out the next token.
const turnstile = (page: Page) =>
  page.route("https://challenges.cloudflare.com/turnstile/**", (r) =>
    r.fulfill({
      contentType: "text/javascript",
      body: `let n = 0, cb; const next = () => setTimeout(() => cb("tok-" + ++n), 50)
        window.turnstile = { render: (_el, o) => (cb = o.callback, next(), "w"), reset: next, remove() {} }`,
    }),
  )
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*" }

async function fillContact(page: Page) {
  await page.goto("/en/contact")
  await page.locator("#topic").fill("Question")
  await page.locator("#detail").fill("Hello")
  await page.waitForTimeout(3100) // the page treats anything faster as a bot
  await page.getByRole("button", { name: "Send", exact: true }).click()
}

test.describe("Captcha (Turnstile)", () => {
  test("each sign-in try sends its own token, and a refusal is explained", async ({ page }) => {
    await turnstile(page)
    const tokens: string[] = []
    await page.route("https://supabase.test/auth/v1/token**", (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors })
      tokens.push(r.request().postDataJSON().gotrue_meta_security?.captcha_token)
      return r.fulfill({ status: 400, headers: cors, json: { code: 400, error_code: "captcha_failed", msg: "captcha protection: request disallowed (timeout-or-duplicate)" } })
    })
    await page.goto("/en/sign_in")
    await page.locator("#email").fill("a@example.com")
    await page.locator("#password").fill("password1")
    const submit = page.locator("form button[type=submit]")
    await submit.click()
    await expect(page.getByText("We couldn't confirm you're not a bot")).toBeVisible()
    await submit.click()
    await expect.poll(() => tokens).toEqual(["tok-1", "tok-2"])
  })

  test("a guest's contact message goes through the function with a token", async ({ page, db }) => {
    await turnstile(page)
    let body: Record<string, unknown> = {}
    await page.route("https://supabase.test/functions/v1/contact", (r) => {
      if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors })
      body = r.request().postDataJSON()
      return r.fulfill({ status: 201, headers: cors, json: { code: "ok" } })
    })
    await fillContact(page)
    await expect(page.getByRole("button", { name: "Send another" })).toBeVisible()
    expect(body).toMatchObject({ token: "tok-1", from_role: "candidate", topic: "Question", detail: "Hello" })
    expect(db.tickets).toHaveLength(0)
  })

  test("with Cloudflare blocked, a guest is told why it did not send", async ({ page }) => {
    await page.route("https://supabase.test/functions/v1/contact", (r) =>
      r.request().method() === "OPTIONS" ? r.fulfill({ status: 204, headers: cors }) : r.fulfill({ status: 403, headers: cors, json: { code: "captcha" } }),
    )
    await fillContact(page)
    await expect(page.getByText("We couldn't confirm you're not a bot")).toBeVisible()
  })

  test("a signed-in message is inserted directly", async ({ page, as, db }) => {
    await as("candidate")
    await fillContact(page)
    await expect.poll(() => db.tickets.length).toBe(1)
  })
})
