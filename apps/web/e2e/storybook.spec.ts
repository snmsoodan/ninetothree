import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

/**
 * Storybook is the design system's only visual contract. A story that throws,
 * renders unstyled, or fails axe is a component that will do the same in the
 * product — and this suite catches it before a parent does.
 *
 * Runs against the static build, so it needs `pnpm build:storybook` first.
 */
const STORYBOOK = "http://127.0.0.1:6006";

const STORIES = [
  "primitives-button--primary",
  "primitives-button--all-variants",
  "primitives-buttonlink--primary",
  "primitives-badge--all-tones",
  "primitives-card--raised",
  "primitives-progress--default",
  "primitives-progressring--partway",
  "primitives-progressring--closed",
  "primitives-textlink--external",
  "primitives-checkbox--with-hint",
  "primitives-radiogroup--with-hints",
  "primitives-tabs--default",
  "primitives-dialog--default",
  "primitives-toast--default",
  "app-actionitem--essential",
  "app-actionitem--with-options",
  "app-redflaglist--default",
  "app-sourcelist--default",
  "app-catchup--closed",
  "app-appshell--default",
  "app-weekview--default",
  "app-onboardingflow--default",
  "app-linkcard--official",
  "app-linkcard--app",
  "app-linkcard--paid",
  "app-linkcard--affiliate",
  "app-linkcard--local-help",
  "app-weeksummarycard--open",
  "app-weeksummarycard--finished",
  "app-pinlist--with-pins",
  "app-pinlist--empty",
  "app-pinlist--stale",
  "app-helpthisweek--third-trimester",
  "app-helpthisweek--nothing-to-do",
  "app-helpthisweek--no-week-yet",
  "app-sharedlist--empty",
  "app-sharedlist--two-people",
  "app-sharedlist--no-name-for-the-other-person",
  "app-togethercard--two-people",
  "app-togethercard--three-generations",
  "app-datacard--signed-out",
  "app-joblist--nothing-yet",
  "app-joblist--one-open",
  "app-joblist--yours",
  "app-joblist--settled",
  "app-joblist--three-generations",
  "app-yourjobscard--one",
  "app-yourjobscard--two",
  "app-togetherbody--two-people",
  "app-togetherbody--nothing-shared-yet",
  "app-togetherbody--three-generations",
  "app-partnerview--loading",
  "app-profilepreview--nothing-hidden",
  "app-profilepreview--no-car",
  "app-profilepreview--tight-budget",
  "app-profilepreview--both",
  "app-schedulelist--upcoming",
  "app-schedulelist--single-day",
  "app-schedulelist--own",
  "app-schedulelist--empty",
  "app-historylist--with-weeks",
  "app-historylist--retired",
  "app-historylist--empty",
  "app-exportbuttons--default",
  "app-appointmentlist--scheduled",
  "app-sharecard--default",
  "app-progressline--some-progress",
  "app-quietweek--default",
  "app-helpnow--link",
  "app-helpnow--drawer",
  "app-helpnow--drawer-with-flags",
  "app-crisisfooter--default",
  "app-searchresults--results",
  "app-sourceblock--default",
  "app-sourceblock--one-source",
  "app-relatedactions--default",
  "app-relatedactions--two-steps",
  "app-searchresults--nothing-found",
  "app-weekcompletion--open",
  "app-weekcompletion--settled",
  "app-weekcompletion--forced",
  "app-chooser--first-question",
  "app-chooser--recommendation",
  "app-triage--question",
  "app-triage--outcome",
  "app-triage--emergency",
  "app-triage--trail",
  "app-recallnotice--pinned-step",
  "app-recallnotice--chosen-product",
  "app-recallnotice--keyword",
  "app-recallnotice--check-yours",
  "app-recallnotice--worth-knowing",
  "app-recalllist--empty",
  "app-recalllist--one",
  "app-recalllist--several",
  "settings-householdcard--signed-out",
  "settings-invitecard--signed-out",
  "settings-householdlist--alone",
  "settings-householdlist--with-partner",
  "settings-householdlist--partner-without-a-name",
  "settings-householdlist--three-generations",
  "settings-notificationsettings--nothing-on",
  "settings-readingsettings--following-the-device",
  "settings-readingsettings--more-contrast",
  "settings-readingsettings--less-motion",
  "settings-readingsettings--easier-letters",
  "settings-readingsettings--all-three",
  "settings-notificationsettings--email-weekly",
  "settings-notificationsettings--both-channels-monthly",
  "settings-notificationsettings--paused",
  "settings-notificationsettings--loss-mode",
  "app-remindercard--tomorrow",
  "app-remindercard--today",
  "app-remindercard--both",
  "app-emailpreview--this-week",
  "app-emailpreview--turned-off",
  "app-emailpreview--nothing-left",
  "app-emailpreview--after-a-loss",
  "app-offlinenote--default",
  "app-offlinenote--safety",
  "app-installprompt--prompt",
  "app-installprompt--ios",
  "app-printweek--default",
  "app-printweek--month-pack",
  "app-hospitalbag--default",
  "app-printtoolbar--default",
  "app-sitefooter--default",
  "app-sitefooter--narrow",
  "app-policypage--short",
  "app-policypage--long",
];

/**
 * The a11y addon is set to manual, but it still starts one run when a story
 * mounts. Playwright's axe can arrive mid-run and axe refuses to run twice
 * ("Axe is already running"). One retry after the addon's run settles is
 * enough, and it is a real race rather than a flaky assertion.
 */
async function auditStory(page: Page) {
  const builder = () =>
    new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
  try {
    return await builder().analyze();
  } catch (error) {
    if (!String(error).includes("Axe is already running")) throw error;
    await page.waitForTimeout(500);
    return await builder().analyze();
  }
}

for (const id of STORIES) {
  test(`story ${id} renders, is styled, and has no axe violations`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    await page.goto(`${STORYBOOK}/iframe.html?id=${id}&viewMode=story`);
    await page.waitForSelector("#storybook-root > *", { timeout: 15_000 });

    expect(errors, `console errors in ${id}`).toEqual([]);

    // The design system is applied, not just present. This is the check that
    // would have caught Tailwind failing to scan packages/ui: the tokens
    // resolve, and the paper background is actually painted.
    const tokens = await page.evaluate(() => {
      const root = getComputedStyle(document.documentElement);
      return {
        ink: root.getPropertyValue("--color-ink").trim(),
        paper: getComputedStyle(document.body).backgroundColor,
      };
    });
    expect(tokens.ink, "design tokens are not loaded").not.toBe("");
    expect(tokens.paper, "the paper background is not painted").not.toBe("rgba(0, 0, 0, 0)");

    const results = await auditStory(page);
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}

async function openStory(page: Page, id: string) {
  await page.goto(`${STORYBOOK}/iframe.html?id=${id}&viewMode=story`);
  await page.waitForSelector("#storybook-root > *", { timeout: 15_000 });
}

/**
 * Rendering is not the same as working. These drive the interactive
 * primitives the way a parent does — a click, a label tap, a keyboard arrow —
 * so a Radix upgrade or a restyled control cannot leave a dialog that opens
 * but traps focus, or a checkbox that paints a tick without changing state.
 */
test("dialog opens with focus inside, closes on Escape and on Close, and returns focus", async ({
  page,
}) => {
  await openStory(page, "primitives-dialog--default");
  const open = page.getByRole("button", { name: "Open" });
  const dialog = page.getByRole("dialog", { name: "Skip this step?" });

  await open.click();
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("It stays on your shelf.");
  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();

  await open.click();
  await dialog.getByRole("button", { name: "Close" }).click();
  await expect(dialog).toBeHidden();
  await expect(open).toBeFocused();
});

test("the help drawer opens from the header link without losing the page", async ({ page }) => {
  await openStory(page, "app-helpnow--link");
  const help = page.getByRole("link", { name: "Get help now" });
  await expect(help).toHaveAttribute("href", "/safety");

  await help.click();
  const dialog = page.getByRole("dialog", { name: "If something is wrong" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("You will not be wasting anyone's time.");
  await expect(dialog.getByRole("link", { name: "911" })).toHaveAttribute("href", "tel:911");
  await expect(dialog.getByRole("link", { name: "1-800-222-1222" })).toHaveAttribute(
    "href",
    "tel:18002221222",
  );
  await expect(dialog.getByRole("link", { name: "Every warning sign" })).toHaveAttribute(
    "href",
    "/safety",
  );

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  // The click opened the drawer, it did not follow the link.
  await expect(page).toHaveURL(/app-helpnow--link/);
});

test("tabs switch on click and on the arrow keys", async ({ page }) => {
  await openStory(page, "primitives-tabs--default");
  const first = page.getByRole("tab", { name: "This week" });
  const second = page.getByRole("tab", { name: "Also know" });
  const third = page.getByRole("tab", { name: "Sources" });

  await expect(first).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Three things to do.")).toBeVisible();

  await second.click();
  await expect(second).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Two things worth knowing.")).toBeVisible();
  await expect(page.getByText("Three things to do.")).toBeHidden();

  await second.press("ArrowRight");
  await expect(third).toBeFocused();
  await expect(third).toHaveAttribute("aria-selected", "true");
  await expect(page.getByText("Where this came from.")).toBeVisible();
});

test("checkbox toggles by its box, its label, and Space", async ({ page }) => {
  await openStory(page, "primitives-checkbox--with-hint");
  const box = page.getByRole("checkbox", { name: "Pack your hospital bag" });
  await expect(box).not.toBeChecked();
  await expect(box).toHaveAttribute("aria-describedby", /-hint$/);
  await expect(page.getByText("You will not need most of it.", { exact: false })).toBeVisible();

  await box.click();
  await expect(box).toBeChecked();

  await page.getByText("Pack your hospital bag").click();
  await expect(box).not.toBeChecked();

  await box.focus();
  await page.keyboard.press("Space");
  await expect(box).toBeChecked();
});

test("radio group selects by label and moves with the arrow keys", async ({ page }) => {
  await openStory(page, "primitives-radiogroup--with-hints");
  await expect(page.getByRole("radiogroup", { name: "Why are you skipping this?" })).toBeVisible();
  const done = page.getByRole("radio", { name: "Already done" });
  const notNow = page.getByRole("radio", { name: "Not this week" });
  await expect(done).toHaveAttribute("aria-checked", "false");
  await expect(notNow).toHaveAttribute("aria-checked", "false");

  await page.getByText("Already done").click();
  await expect(done).toHaveAttribute("aria-checked", "true");
  await expect(done).toHaveAttribute("aria-describedby", /-hint$/);
  await expect(page.getByText("You told us this at your last visit.")).toBeVisible();

  await done.focus();
  // Roving focus moves on the next tick and selects while the key is still
  // held, so hold it for a real key-repeat moment rather than a zero-ms tap.
  await page.keyboard.press("ArrowDown", { delay: 100 });
  await expect(notNow).toBeFocused();
  await expect(notNow).toHaveAttribute("aria-checked", "true");
  await expect(page.getByText("It stays here. Nothing expires.")).toBeVisible();
});

test("toast announces, shows, and clears itself", async ({ page }) => {
  await openStory(page, "primitives-toast--default");
  const live = page.locator("[aria-live='polite']");
  await expect(live).toHaveAttribute("aria-atomic", "true");
  await expect(live).toHaveText("");

  await page.getByRole("button", { name: "Show a toast" }).click();
  await expect(live).toHaveText("Saved to your shelf.");
  await expect(page.getByText("Saved to your shelf.")).toBeVisible();
  await expect(page.getByText("Saved to your shelf.")).toBeHidden({ timeout: 4_000 });
});
