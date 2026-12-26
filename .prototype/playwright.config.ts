import { defineConfig, devices } from "@playwright/test"

// E2E for the app (.prototype/). Same shape as inhouse-ats' playwright.config.js: one worker, list + html
// report, trace / screenshot / video kept only when something fails, retries and longer waits on CI.
// The dev server runs against a fake Supabase (e2e/support/fixtures.ts): no spec reads or writes the live DB.
const port = Number(process.env.PLAYWRIGHT_PORT ?? 5180)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: "./e2e/specs",
  outputDir: "./node_modules/.cache/playwright-results",
  timeout: process.env.CI ? 60_000 : 30_000,
  expect: { timeout: process.env.CI ? 20_000 : 10_000 },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "playwright-report", open: "never" }]],
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    viewport: { width: 1440, height: 900 },
  },
  webServer: {
    // Dev mode, so the pretend sessions (localStorage hw.devAs, lib/auth.tsx) work. APP_HOST empty = plain http,
    // not the mkcert :443 server. The Supabase URL is a host that does not exist; the fixture answers for it.
    command: `APP_HOST= VITE_SUPABASE_URL=https://supabase.test VITE_SUPABASE_PUBLISHABLE_KEY=e2e npx vite --host 127.0.0.1 --port ${port} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 60_000,
    stdout: "pipe",
    stderr: "pipe",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
})
