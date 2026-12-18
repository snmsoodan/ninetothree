import { mkdir } from "node:fs/promises";
import { join, resolve } from "node:path";

import { expect, test, type Page } from "@playwright/test";

import { gotoWeek, onboard } from "./helpers";

/**
 * The pictures that go on a release pull request.
 *
 * A reviewer should be able to see the product without running it, and a
 * future maintainer should be able to regenerate exactly these pictures
 * rather than hunting for whatever was pasted into an old PR. So they are
 * taken by a test, at a fixed phone size, from the shipped build.
 *
 * Skipped unless `EVIDENCE=1` (which `pnpm evidence` sets): a normal
 * `pnpm test:e2e` should not write files into the repository.
 */
const DIR = resolve(process.cwd(), process.env.EVIDENCE_DIR ?? "../../evidence/screenshots");
const PHONE = { width: 390, height: 844 };

test.skip(!process.env.EVIDENCE, "set EVIDENCE=1 to write the evidence screenshots");

test.use({ viewport: PHONE, deviceScaleFactor: 2 });

async function shot(page: Page, name: string) {
  await mkdir(DIR, { recursive: true });
  /* Let the settle transition finish: a blurred mid-fade screenshot is not
     evidence of anything. */
  await page.waitForTimeout(400);
  await page.screenshot({ path: join(DIR, `${name}.png`), fullPage: false });
}

test("the walkthrough: onboarding to the third trimester", async ({ page }) => {
  await page.goto("/onboarding");
  await shot(page, "01-onboarding-welcome");

  await page.getByRole("button", { name: /^I am the parent/ }).click();
  await page.getByRole("button", { name: /^I am pregnant/ }).click();
  await shot(page, "02-onboarding-stage");

  await page.getByRole("button", { name: /assume I am 28 weeks/ }).click();
  for (let i = 0; i < 4; i += 1) await page.getByRole("button", { name: "Continue" }).click();
  await shot(page, "03-onboarding-details");

  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page).toHaveURL(/\/today$/);
  await shot(page, "04-today");

  await gotoWeek(page);
  await shot(page, "05-week");

  await page.goto("/library");
  await shot(page, "06-library");

  await page.goto("/safety");
  await shot(page, "07-safety");

  await page.goto("/triage");
  await shot(page, "08-triage");

  await page.goto("/print/week/pregnancy-w28");
  await shot(page, "09-print-week");

  await page.goto("/offline.html");
  await shot(page, "10-offline");
});

test("a grandparent reading over the parent's shoulder", async ({ page }) => {
  await page.goto("/onboarding");
  await page.getByRole("button", { name: /^I am a grandparent/ }).click();
  await shot(page, "12-onboarding-persona");

  await page.getByRole("button", { name: /^My grandchild is on the way/ }).click();
  await page.getByRole("button", { name: /assume I am 28 weeks/ }).click();
  // A grandparent is not asked about feeding or first babies: two steps, not four.
  for (let i = 0; i < 2; i += 1) await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page).toHaveURL(/\/today$/);
  // The lens is the page for this reader, so the picture starts at it rather
  // than at whatever reminder card happens to be above it today.
  await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await shot(page, "13-today-grandparent");

  await page.getByRole("link", { name: "Read this week in full" }).click();
  await expect(page).toHaveURL(/\/week\/[a-z0-9-]+$/);
  await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { level: 1 })).toBeInViewport();
  await shot(page, "14-week-grandparent");

  await page.goto("/settings");
  // "Reading as" is the second section, below the dates on a phone.
  await page.getByRole("heading", { name: "Reading as" }).scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "Reading as" })).toBeInViewport();
  await shot(page, "15-settings-reading-as");
});

test("what applies at this age: the card and the updates page", async ({ page }) => {
  // The registers are polled on every visit, so the real response changes hourly
  // and would make this picture a coin toss. The run is offline (see
  // `playwright.config.ts`), so the route answers with the curated list and
  // `live: false`; this rewrites only the freshness fields to the state a quiet
  // hour produces — both registers answered, nothing new classified — so the
  // screenshot shows the sentence a parent actually reads on a normal day. No
  // recall is invented: every entry in the list is the one on disk.
  // `page.route` would be ignored: the service worker calls `respondWith` for
  // every same-origin GET, and a request a worker answers never reaches page
  // interception. Routing on the context does see it.
  const curated = await (await page.request.get("/api/updates")).json();
  expect(Array.isArray(curated.recalls)).toBe(true);
  await page.context().route(/\/api\/updates$/, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        recalls: curated.recalls,
        sources: [
          { id: "cpsc", name: "Consumer Product Safety Commission", ok: true, count: 0 },
          { id: "fda", name: "Food and Drug Administration", ok: true, count: 0 },
        ],
        live: true,
        fetchedAt: new Date().toISOString(),
      }),
    }),
  );

  await page.goto("/onboarding");
  await page.getByRole("button", { name: /^I am the parent/ }).click();
  await page.getByRole("button", { name: /^My baby is here/ }).click();
  // Eighteen months old, so the age filter has something to exclude as well as
  // something to show: infant formula and a lounger are both behind this baby.
  const born = new Date();
  born.setUTCMonth(born.getUTCMonth() - 18, 15);
  await page.locator("#date").fill(born.toISOString().slice(0, 10));
  for (let i = 0; i < 4; i += 1) await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page).toHaveURL(/\/today$/);

  // The card sits behind the one disclosure, so the picture starts at its
  // heading rather than at the top of the page.
  await page.getByText("More for this week").click();
  const card = page.getByRole("heading", { name: "Worth knowing now" });
  await card.scrollIntoViewIfNeeded();
  await expect(card).toBeInViewport();
  await shot(page, "16-today-updates");

  await page.goto("/updates");
  // The picture has to show the state the route above was written for, or the
  // rewrite is pointless and the screenshot quietly shows the offline fallback.
  await expect(page.getByText("Checked against the official registers every hour.")).toBeVisible();
  await expect(page.getByText(/^Registers checked today\./)).toBeVisible();
  await shot(page, "17-updates");

  await page.getByRole("link", { name: "Check it yourself" }).click();
  await expect(page.getByRole("heading", { name: "Check it yourself" })).toBeInViewport();
  await shot(page, "18-updates-check-it-yourself");
});

test("the feeding question at two years, on both screens that ask it", async ({ page }) => {
  await page.goto("/onboarding");
  await page.getByRole("button", { name: /^I am the parent/ }).click();
  await page.getByRole("button", { name: /^My baby is here/ }).click();
  // A child past their second birthday: the bottle and the formula are behind
  // them, and the question should sound like it knows that.
  const born = new Date();
  born.setUTCMonth(born.getUTCMonth() - 24, 15);
  await page.locator("#date").fill(born.toISOString().slice(0, 10));
  for (let i = 0; i < 2; i += 1) await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: "What is your child eating now?" })).toBeVisible();
  await shot(page, "19-onboarding-feeding-two-year");

  await page.getByRole("radio", { name: "Table food and milk or water from a cup" }).click();
  for (let i = 0; i < 2; i += 1) await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Show me" }).click();
  await expect(page).toHaveURL(/\/today$/);

  await page.goto("/settings");
  const feeding = page.getByRole("heading", { name: "Feeding", exact: true });
  await feeding.scrollIntoViewIfNeeded();
  await expect(feeding).toBeInViewport();
  await expect(
    page.getByRole("radio", { name: "Table food and milk or water from a cup" }),
  ).toBeChecked();
  await shot(page, "20-settings-feeding-two-year");
});

test("the figure over the page, at rest and walking as the page scrolls", async ({ page }) => {
  await onboard(page);
  const figure = page.getByTestId("raising-figure");
  const art = page.getByTestId("raising-figure-art");
  await expect(figure).toHaveAttribute("aria-hidden", "true");
  await shot(page, "21-figure-at-rest");

  /* The artwork is four drawings painted through a mask, stepped through like
     a flipbook, so there are no parts to measure. What can be measured is the
     walk: a forward stride that eases in as the page scrolls, and exactly one
     of the four drawings lit at any moment. */
  const walked = () =>
    art.evaluate((node) => {
      const match = /translate3d\((-?[\d.]+)px/.exec(node.style.transform);
      return match ? Number(match[1]) : 0;
    });
  expect(await walked()).toBe(0);

  await page.evaluate(() => window.scrollTo(0, window.innerHeight * 0.6));
  /* The stride is eased over ~20 frames, so poll for it rather than sleeping a
     guessed number of milliseconds. */
  await expect.poll(walked, { timeout: 5_000 }).toBeGreaterThan(10);
  await expect(figure).toHaveAttribute("data-theme", "family");
  await expect(art).toHaveAttribute("data-frame", /^[0-3]$/);
  const lit = await page.evaluate(
    () =>
      Array.from(document.querySelectorAll('[data-testid^="raising-figure-frame-"]')).filter(
        (node) => (node as HTMLElement).style.opacity === "1",
      ).length,
  );
  expect(lit).toBe(1);
  await shot(page, "22-figure-walking");
});

test("a week that is not yours, readable without paying", async ({ page }) => {
  /* The wall used to sit here: a parent at week 28 who opened week 34 was
     offered an upgrade instead of a week. It is gone (#138), and the honest way
     to show that is the picture a reviewer would have needed before. */
  await onboard(page);
  await page.goto("/week/pregnancy-w40");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/Upgrade|part of Plus|Start your|\$5/)).toHaveCount(0);
  await page.getByRole("heading", { level: 1 }).scrollIntoViewIfNeeded();
  await shot(page, "23-week-not-yours");
});

test("two ways in, and no third", async ({ page }) => {
  /* Signed out. #139 replaced an email field with two buttons, and the honest
     picture is the page as a parent meets it: Google, Apple, and the
     test-mode email form below the fold, which production does not have. */
  await page.goto("/signin");
  await expect(page.getByRole("button", { name: "Continue with Google" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue with Apple" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Send me a link" })).toBeVisible();
  await shot(page, "24-two-ways-in");
});

test("the narrowest phone we support, with nothing sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await onboard(page);
  await shot(page, "11-today-320");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});
