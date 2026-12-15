import { expect, test, type Page } from "@playwright/test";

import { gotoWeek, onboard } from "./helpers";

/**
 * Pixel baselines for the screens a parent sees most.
 *
 * Every test pins the browser clock to one instant and the project pins the
 * viewport, locale, timezone and colour scheme, so a due date, a weekday or a
 * "this week" label cannot drift between runs. `animations: "disabled"` and
 * reduced motion stop the walking figure and transitions mid-frame.
 *
 * Playwright names snapshots by platform, so macOS and Linux each keep their
 * own baselines for the same screens; `maxDiffPixelRatio` is small enough to
 * catch a moved control or clipped text, not a font antialiasing difference.
 */
const FIXED_TIME = new Date("2026-12-15T12:00:00-08:00");

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  /* One frame after fonts and hydration so a layout shift cannot land inside
     the screenshot. */
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))));
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: FIXED_TIME });
});

test("onboarding", async ({ page }) => {
  await page.goto("/onboarding");
  await settle(page);
  await expect(page).toHaveScreenshot("onboarding.png");
});

test("today", async ({ page }) => {
  await onboard(page);
  await settle(page);
  await expect(page).toHaveScreenshot("today.png");
});

test("week", async ({ page }) => {
  await onboard(page);
  await gotoWeek(page);
  await settle(page);
  await expect(page).toHaveScreenshot("week.png");
});

test("library", async ({ page }) => {
  await onboard(page);
  await page.goto("/library");
  await settle(page);
  await expect(page).toHaveScreenshot("library.png");
});

test("shelf", async ({ page }) => {
  await onboard(page);
  await page.evaluate(() => {
    const key = "ninetothree.v1";
    const raw = window.localStorage.getItem(key);
    const state = raw ? JSON.parse(raw) : {};
    state.pins = [
      {
        id: "m6-highchair",
        title: "Get a high chair that is easy to clean",
        packId: "infant-month-6",
        packTitle: "Month 6",
        at: "2026-01-10T00:00:00.000Z",
      },
    ];
    window.localStorage.setItem(key, JSON.stringify(state));
  });
  await page.goto("/shelf");
  await expect(page.getByText("Get a high chair that is easy to clean")).toBeVisible();
  await settle(page);
  await expect(page).toHaveScreenshot("shelf.png");
});

test("together", async ({ page }) => {
  await onboard(page);
  await page.goto("/together");
  await settle(page);
  await expect(page).toHaveScreenshot("together.png");
});

test("settings", async ({ page }) => {
  await onboard(page);
  await page.goto("/settings");
  await settle(page);
  await expect(page).toHaveScreenshot("settings.png");
});

test("safety", async ({ page }) => {
  await page.goto("/safety");
  await settle(page);
  await expect(page).toHaveScreenshot("safety.png");
});

test("sign-in", async ({ page }) => {
  await page.goto("/signin");
  await settle(page);
  await expect(page).toHaveScreenshot("sign-in.png");
});
