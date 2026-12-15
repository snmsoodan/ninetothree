import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      testIgnore: /storybook\.spec\.ts|nojs\.spec\.ts|visual\.spec\.ts/,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // A real iPhone viewport in WebKit: the engine and the touch/scroll
      // behaviour a parent on iOS actually gets, not a narrowed Chrome.
      name: "mobile-iphone",
      testMatch: /(journey|a11y)\.spec\.ts/,
      use: { ...devices["iPhone 14"] },
    },
    {
      // The same walk on an Android-sized Chromium with touch enabled.
      name: "mobile-pixel",
      testMatch: /(journey|a11y)\.spec\.ts/,
      use: { ...devices["Pixel 7"] },
    },
    {
      // Pixel baselines for the key screens. Platform is part of the snapshot
      // name, so each OS has its own committed baselines rather than one
      // tolerance wide enough to hide a regression.
      name: "visual",
      testMatch: /visual\.spec\.ts/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 1,
        locale: "en-US",
        timezoneId: "America/Los_Angeles",
        colorScheme: "light",
        reducedMotion: "reduce",
      },
      expect: {
        toHaveScreenshot: {
          animations: "disabled",
          caret: "hide",
          maxDiffPixelRatio: 0.002,
        },
      },
    },
    {
      // The week has to be readable before any script runs. This project
      // turns JavaScript off entirely, so a page that only renders after
      // hydration fails here rather than in a parent's browser.
      name: "no-js",
      testMatch: /nojs\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], javaScriptEnabled: false },
    },
    {
      name: "storybook",
      testMatch: /storybook\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:6006" },
    },
  ],
  webServer: [
    {
      command: "pnpm build && pnpm start --port 3000",
      url: "http://localhost:3000",
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        // A fixed secret so a session cookie survives a restart mid-run. It is
        // a test value and is not a secret anywhere else.
        AUTH_SECRET: "e2e-not-a-secret-0000000000000000",
        // `baseURL` and this must be the same origin. Auth.js resolves a
        // relative callback URL against `AUTH_URL`, and when it is unset the
        // redirect lands on `http://localhost:3000` — a *different host* from
        // `127.0.0.1`, where the suite's cookies live. Every magic-link sign-in
        // then arrived with no session cookie and no `ntt_onboarded` cookie, so
        // `/` sent a freshly signed-in parent back to onboarding. It went
        // unnoticed while `/` was the dashboard: `waitForURL(pathname === "/")`
        // matched the redirect target before the client-side bounce, so the
        // suite kept talking to the API on one host while the page sat on
        // another. One origin, named twice, so the two cannot drift.
        AUTH_URL: "http://localhost:3000",
        // Opens /api/auth/dev/link, which is how the suite gets a real magic
        // link without an inbox. Unset everywhere else.
        AUTH_TEST_MODE: "1",
        // Placeholders so the sign-in page draws the two real buttons. Nothing
        // is clicked: the consent screens belong to Google and Apple and a test
        // that needs somebody else's server fails when that server is down.
        AUTH_GOOGLE_ID: "e2e-google-id",
        AUTH_GOOGLE_SECRET: "e2e-google-secret",
        AUTH_APPLE_ID: "e2e-apple-id",
        AUTH_APPLE_SECRET: "e2e-apple-secret",
        // Keeps the suite off the CPSC and FDA registers. A test that needs
        // somebody else's server fails when that server is down, and the
        // fallback it exercises is the one a parent sees when it is. The live
        // path is unit-tested against fixtures instead.
        RECALLS_OFFLINE: "1",
      },
    },
    {
      command: "pnpm build-storybook && npx http-server storybook-static -p 6006 -s",
      url: "http://127.0.0.1:6006",
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
    },
  ],
});
