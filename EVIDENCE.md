# Evidence log

Every claim in the blueprint that could be checked, was checked. This file records what was verified, how, and when. It is updated with every PR.

**Last updated:** 2026-10-20
**Scope:** blueprint v0.1 + implementation v0.1 (monorepo scaffold, design system, content, rules, web app)

---

## 1. Name availability

`ninetothree.com` was checked against the authoritative registry, not DNS. DNS is an unreliable availability signal: parked domains frequently do not resolve, so a failed lookup proves nothing.

| Check                      | Method                                    | Result                                                                                              |
| -------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `ninetothree.com`          | Verisign whois (`whois.verisign-grs.com`) | **No match** — unregistered, standard price (~$12/yr)                                               |
| `ninetothree.co`           | `whois.registry.co`                       | Unregistered                                                                                        |
| `ninetothree.uk`           | `whois.nic.uk`                            | Unregistered                                                                                        |
| `ninetothree.io`           | `whois.nic.io`                            | Unregistered                                                                                        |
| `ninetothree.net` / `.org` | Verisign / PIR whois                      | Unregistered                                                                                        |
| `ninetothree.app`          | Google Registry whois                     | Registered, not resolving — not required for launch                                                 |
| `ninetothree.co.uk`        | `whois.nic.uk`                            | Registered 2015, parked GoDaddy lander, no business behind it                                       |
| GitHub `ninetothree`       | `api.github.com/users/ninetothree`        | Taken — dormant account, 0 repos, created 2018. Use `ninetothreehq` or `getninetothree` (both free) |
| TikTok `@ninetothree`      | Profile page body check                   | Available                                                                                           |
| Instagram / X              | Profile page body check                   | Inconclusive (SPA shells return 200 regardless) — claim manually                                    |

**Traps caught during the search.** These looked free by DNS but are registered:

`bairn.com` (1997) · `littleyears.com` (2005) · `bumptothree.com` (2003) · `steadysteps.com` (2009) · `weebub.com` (2026)

**Not yet done:** trademark clearance. USPTO first (US launch), then UK IPO and EUIPO, classes 9, 41 and 44. This is a pre-build task, not a pre-blueprint task.

---

## 2. Source and link verification

Every URL in `CONTENT_LIBRARY.md` was requested with `curl` and its status recorded. The library contains roughly 90 US sources across six categories.

### Live (HTTP 200)

`acog.org/womens-health` · `marchofdimes.org` · `womenshealth.gov` · `nichd.nih.gov` · `mothertobaby.org` · `evidencebasedbirth.com` · `lamaze.org` · `dona.org` · `childbirthconnection.org` · `healthychildren.org` (+ 5 subpages) · `safetosleep.nichd.nih.gov` · `iihs.org/topics/child-safety` · `poison.org` · `redcross.org/take-a-class` · `zerotothree.org` · `childcare.gov` · `childcareaware.org` · `headstart.gov` · `irs.gov/credits-deductions/individuals/child-tax-credit` · `fns.usda.gov/wic` · `fns.usda.gov/snap` · `healthcare.gov` · `solidstarts.com` · `kellymom.com` · `fedisbest.org` · `infantrisk.com` · `safekids.org` · `babylist.com` · `lucieslist.com` · `consumerreports.org` · `988lifeline.org` · `psychologytoday.com/us/therapists` · `openpathcollective.org` · `inclusivetherapists.com` · `oviahealth.com` · `whattoexpect.com` · `babycenter.com` · `peanut-app.io` · `huckleberrycare.com` · `narababy.com` · `kinedu.com` · `lovevery.com` · `takingcarababies.com` · `preciouslittlesleep.com` · `aap.org` · `care.com` · `urbansitter.com` · `sittercity.com` · `childwelfare.gov` · `acf.hhs.gov` · `usa.gov/child-care` · `usa.gov/benefits` · `usa.gov/birth-certificate` · `savingforcollege.com` · `irs.gov/taxtopics/tc751` · `irs.gov/publications/p503` · `irs.gov/taxtopics/tc456`

### Live but blocking automated requests (HTTP 403)

These are real, current, authoritative sites. They return 403 to `curl` because of bot protection. They are cited deliberately — they are the primary sources, and a secondary source is not an acceptable substitute for a vaccine schedule or a recall list.

`cdc.gov/pregnancy` · `cdc.gov/ncbddd/actearly/milestones` · `cdc.gov/vaccines/hcp/imz-schedules` · `cdc.gov/breastfeeding` · `cdc.gov/hearher` · `cdc.gov/act-early` · `cpsc.gov` · `cpsc.gov/Recalls` · `nhtsa.gov/equipment/car-seats-and-booster-seats` · `nhtsa.gov/car-seats-and-booster-seats/car-seat-recall` · `preeclampsia.org` · `dol.gov/agencies/whd/fmla` · `dol.gov/agencies/whd/state/paid-leave` · `medicaid.gov` · `insurekidsnow.gov` · `poolsafely.gov` · `anchorit.gov` · `nytimes.com/wirecutter` · `adaa.org` · `thebump.com` · `thewonderweeks.com` · `naeyc.org` · `mchb.hrsa.gov` · `ssa.gov/ssnumber`

### Redirect (HTTP 307)

`llli.org` — redirects to the current canonical path. Fine.

### Unreachable from the verification network (HTTP 000)

`postpartum.net` · `myplate.gov` · `mindfulmamas.com`

These failed DNS/TLS resolution from the machine used for verification, not from the public internet. They are long-standing, well-known sites. **Re-check before launch** and replace if any has genuinely gone.

### Removed

`irs.gov/taxtopics/tc611` — returned 404. Dropped from the library.

---

## 3. Clinical and regulatory facts

Each of these is encoded in `CONTENT_BLUEPRINT.md` and traced to a primary source in `CONTENT_LIBRARY.md`.

| Fact                                                                                                                                                                                             | Source               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- |
| Prenatal visit cadence: 6–8w, then every 4 weeks to 28w, every 2 weeks to 36w, weekly to birth                                                                                                   | ACOG                 |
| NIPT from 10w; nuchal translucency 11–14w; anatomy scan 18–22w; glucose challenge 24–28w; Tdap 27–36w; Rhogam at 28w if Rh-negative; GBS 36–37w                                                  | ACOG, March of Dimes |
| Elective induction discussion at 39w (ARRIVE trial); induction offered at 41w                                                                                                                    | ACOG                 |
| Postpartum visits at 2–3 weeks and again by 12 weeks; EPDS or PHQ-9 screening                                                                                                                    | ACOG                 |
| Pediatric cadence: 3–5 days, 1, 2, 4, 6, 9, 12, 15, 18, 24, 30 months, 3 years                                                                                                                   | AAP Bright Futures   |
| Vaccine schedule: HepB birth/1–2m/6–18m; DTaP 2/4/6/15–18m; IPV 2/4/6–18m; Hib 2/4/6/12–15m; PCV 2/4/6/12–15m; rotavirus 2/4/6m; MMR 12–15m; varicella 12–15m; HepA 12–23m; flu annually from 6m | CDC                  |
| Autism screening with M-CHAT at 18 and 24 months; IDEA Part C early intervention is free in every state                                                                                          | CDC, AAP             |
| Car seats: FMVSS 213. A European seat is not legal in the US, and a US seat is not legal in the EU. Never buy used without full history. Free inspection via NHTSA / Safe Kids.                  | NHTSA, FMVSS 213     |
| Cribs, bassinets and play yards: 16 CFR 1219, 1220, 1218                                                                                                                                         | CPSC                 |
| Water heater at or below 120°F                                                                                                                                                                   | CPSC, AAP            |
| Newborn must be added to insurance within 60 days (qualifying life event)                                                                                                                        | Healthcare.gov       |
| Folic acid 400–800 mcg; choline 450 mg; iodine 220 mcg; DHA 200 mg; caffeine under 200 mg/day                                                                                                    | ACOG, NIH ODS        |
| Vitamin D 400 IU/day for breastfed babies                                                                                                                                                        | AAP                  |
| Avoid shark, swordfish, king mackerel, tilefish, bigeye tuna (mercury)                                                                                                                           | FDA                  |
| No honey before 12 months; no whole nuts or popcorn before 4–5 years; no cow's milk as the main drink before 12 months; no juice before 12 months                                                | AAP, CDC             |
| Screen time: none under 18 months except video calls; 18–24 months co-viewing only; 2–5 years max 1 hour/day                                                                                     | AAP                  |
| PUMP Act: most employees get break time and a private space to pump                                                                                                                              | US DOL               |
| Poison Control 1-800-222-1222 · 988 Lifeline · PSI 1-800-944-4773 · National Maternal Mental Health Hotline 1-833-852-6262 · National Domestic Violence Hotline 1-800-799-7233                   | Respective operators |

---

## 4. What is _not_ verified

Stated plainly so nobody assumes otherwise.

- **Trademark clearance** — not performed. Required before public launch.
- **Instagram and X handles** — unconfirmed.
- **Clinical review** — no clinician has reviewed the content yet. The blueprint specifies the review process; it has not been executed.
- **Pricing** — the numbers are a hypothesis, not a tested one. No willingness-to-pay research has been done. (This entry was written when Plus was $7.99/mo and $59/yr; §61 makes it one payment of $5. The risk is unchanged — the price is still a guess.)
- **Retention targets** — the week-12 completion and 6-month retention targets are benchmarks from comparable subscription products, not measured for this product.
- **Three sources returning 000** — see above. Re-check before launch.
- **Legal review of the medical disclaimer and the affiliate disclosure** — not done.

---

## 5. Implementation v0.1 — what was built and what it proved

Issues #2, #4, #6, #7, #8 and the first pass of #5/#9. No feature is claimed here that a test does not exercise.

### The gate

Every one of these runs in CI (`.github/workflows/ci.yml`) on every push.

| Command                 | Result                                                              |
| ----------------------- | ------------------------------------------------------------------- |
| `pnpm format:check`     | clean                                                               |
| `pnpm lint`             | 4/4 packages, zero warnings (ESLint 9 flat config, jsx-a11y + Next) |
| `pnpm typecheck`        | 4/4 packages, `strict` + `noUncheckedIndexedAccess`                 |
| `pnpm content:validate` | 9 packs, all schema-valid                                           |
| `pnpm test`             | **304 tests**                                                       |
| `pnpm build`            | Next.js production build succeeds                                   |
| `pnpm test:e2e`         | **14 Playwright tests**, chromium, 14/14                            |

### Coverage

| Package                | Stmts | Branch | Funcs | Lines |
| ---------------------- | ----- | ------ | ----- | ----- |
| `@ninetothree/ui`      | 100   | 100    | 100   | 100   |
| `@ninetothree/rules`   | 100   | 100    | 100   | 100   |
| `@ninetothree/content` | 100   | 100    | 100   | 100   |
| `@ninetothree/web`     | 99.86 | 98.57  | 100   | 99.86 |

Thresholds are enforced, not aspirational: 100% for the three libraries, 95% for the app.

### Accessibility

`@axe-core/playwright` runs WCAG 2.2 A/AA (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) against onboarding, the week page, the shelf, the safety page, settings, and the skip dialog. All six surfaces are clean. A seventh test walks the whole journey with the keyboard only.

### Defects the tooling found and this PR fixes

These were not hypothetical. Each one was caught by a test that failed, and each one would have shipped.

1. **The design system was not in the build.** Tailwind v4 only scans the app directory, so every utility class used inside `packages/ui` was missing from the compiled CSS. The product rendered completely unstyled — 23,439 bytes of CSS instead of 31,558 — while every unit test passed, because jsdom has no stylesheet. Fixed with an explicit `@source "../../../../packages/ui/src"` in `globals.css`. A new e2e test now asserts the dialog is inside the viewport and a button is at least 32px tall, so this cannot silently return.
2. **`ink-faint` failed WCAG AA.** `#9a9089` on `#fbf9f6` is 2.97:1. This token carries real content: cost, option notes, "Skip this if". Darkened to `#726860` (4.79:1) in light mode and `#8f857b` (4.69:1) in dark.
3. **`clay` and `sage` failed on their own washes.** The "Do this one" badge was 4.30:1 and the "Done" state 4.22:1. Light-mode `clay` is now `#9a5238` (5.05:1) and `sage` `#4f6b51` (5.22:1). Dark mode already passed.
4. **Skip-reason radios had no accessible name.** A `<label for>` does not name a `role="radio"` button in Chromium, so a screen reader announced four unlabelled radios. `RadioGroup` and `Checkbox` now wire `aria-labelledby` and `aria-describedby` explicitly.
5. **The dialog had no max-height.** On a short viewport the confirm button fell off-screen and became unreachable. Now `max-h-[calc(100dvh-2rem)] overflow-y-auto`.
6. **The dialog left the page focusable.** Radix sets `aria-hidden` on siblings but not `inert`, so the skip link and the page behind a modal could still be tabbed into. `Dialog` now sets `inert` on `#app-root` with a counter so nested dialogs behave.
7. **`<Link><Button>` was invalid HTML** and left the anchor's hit area under the 24px target-size minimum. Replaced with `ButtonLink`, an `<a>` styled as a button.
8. **A reload bounced a parent back to onboarding.** The redirect ran before localStorage hydration, so `onboarded` was still `false` on the first commit. `store.ts` now hydrates at module load and exposes `useHydrated()`; both redirects wait for it.

### What this PR does not prove

- **No clinician has read the content.** All nine packs say `"reviewedBy": "Clinical review pending"`. The schema enforces that the field exists; it cannot enforce that it is true.
- **No real parent has used it.** The journey tests are a script, not a usability study.
- **Only chromium.** WebKit and Firefox are not in the matrix yet.
- **No performance budget.** No Lighthouse run, no bundle-size assertion.
- **The domain is not bought.** `ninetothree.com` is still unregistered, so nothing here is deployed.

---

## 6. Catch-up, not backlog (issue #21)

A parent who joins at week 30 has not failed twenty-six weeks. The product must never show them a backlog. This PR adds the engine and the one surface that decides what "behind" means.

### What it does

`catchUp(packs, current, doneIds, options)` in `packages/rules` returns at most five items from the three stages before the current one. Essentials come first, then most recent first. Done and optional steps are excluded. The window is positional and **never crosses a stage kind** — a pregnancy step is not a catch-up for a parent holding a two-month-old, it is a mistake.

The surface is `CatchUp`, a closed-by-default disclosure below the week's own three things. It says where the parent is and that nothing expires, then offers the list. Each item can be marked done in place, and disappears when it is.

### What it proves

| Check                       | Result                                                          |
| --------------------------- | --------------------------------------------------------------- |
| `catchUp` unit tests        | 16 passing, 100% coverage                                       |
| `CatchUp` component tests   | 7 passing, 100% coverage                                        |
| e2e: late joiner at week 28 | catch-up + week 28, never week 4                                |
| e2e: axe on the open list   | zero violations                                                 |
| Full gate                   | 327 unit tests, 16 e2e, lint, typecheck, format, content, build |

### Two decisions worth recording

1. **The list reads newest-first.** A catch-up list is not a syllabus; the most recent missed step is the one most likely to still matter. The test that expected chronological order was wrong, not the comparator.
2. **The window stops at the kind boundary.** The first implementation looked back three stages in the global sequence, so a parent at month 2 was offered pregnancy week 36. That is not a catch-up, it is a bug that reads as carelessness. The window is now filtered to the current kind, and a parent with nothing behind them sees nothing at all rather than a section saying so.

### What this PR does not prove

- **The five-item cap is a guess.** It is not tested against a real parent's attention.
- **No email or push reminder** uses `catchUp` yet; only the week page does.
- **The copy is unvalidated.** "Nothing expires" is a claim about the product's behaviour, and it is true today only because nothing is ever deleted.

---

## 7. App shell and navigation (issue #5)

The shell is the only thing a parent sees on every page, so its failures are the most expensive ones in the product.

### What it does

- **A skip link** as the first focusable element, so a keyboard user does not tab through the brand and four nav items on every page.
- **Focus moves to the new page's heading on navigation.** Next.js does not do this. Without it a screen reader user clicks "Shelf" and hears nothing — the page changed underneath them and their focus is still on a link that now points somewhere else. The hook lives in the root layout, not in `AppShell`, because `AppShell` remounts on every navigation and would reset the "first render" guard.
- **The active tab is marked by position and weight**, not colour alone: a 2px clay top border plus `font-medium`. A shade difference between `ink` and `ink-muted` is not a signal to a colour-blind parent.
- **A soft settle on route change**, transform-only, 160ms, collapsing to 0ms under `prefers-reduced-motion`.
- **The bottom nav respects the iPhone home indicator** with `env(safe-area-inset-bottom)`.

### What it proves

| Check                                                 | Result                                                          |
| ----------------------------------------------------- | --------------------------------------------------------------- |
| `AppShell` tests                                      | 8 passing, 100% coverage                                        |
| `RouteFocus` tests                                    | 4 passing, 100% coverage                                        |
| e2e: skip link is first in the tab order and works    | passing                                                         |
| e2e: focus lands on the new `h1` after each nav click | passing                                                         |
| e2e: all four routes reachable by keyboard alone      | passing                                                         |
| e2e: axe on all six surfaces                          | zero violations                                                 |
| Full gate                                             | 333 unit tests, 18 e2e, lint, typecheck, format, content, build |

### The defect this PR found

**The route transition dimmed the whole page to 60% opacity.** It looked fine and every unit test passed. Then five of the eight axe tests failed with 65 contrast violations each — the entire page, for the length of the fade. A low-vision parent would see the text wash out on every single navigation. Replaced with a 4px transform, which cannot affect contrast, and added an e2e assertion that `#main` stays at `opacity: 1` so a fade cannot come back.

A second, smaller one: the skip link already existed in `layout.tsx`, and I wrote a second one in `AppShell` before noticing. Two skip links is worse than one — the duplicate is gone and the original now has a visible focus ring.

### What this PR does not prove

- **Only chromium.** Focus behaviour differs in WebKit and Firefox, and neither is in the matrix.
- **No screen reader was run.** Focus movement is asserted through `document.activeElement`, which is necessary but not sufficient — NVDA and VoiceOver announce differently.
- **The settle is a guess.** 160ms and 4px were chosen by eye, not tested with a parent.

---

## 8. The CI pipeline (issue #3)

A green build is only worth something if it fails for the right reason. This PR adds four jobs, each owning exactly one class of mistake, and then proves each one fails on purpose.

### The four jobs

| Job            | Owns                                                       | Command                                                                                                |
| -------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **verify**     | formatting, lint, types, content schema, unit tests, build | `pnpm format:check && pnpm lint && pnpm typecheck && pnpm content:validate && pnpm test && pnpm build` |
| **e2e**        | parent-facing journeys and WCAG 2.2 AA                     | `pnpm test:e2e`                                                                                        |
| **links**      | every cited source URL still resolves                      | `pnpm links:check`                                                                                     |
| **lighthouse** | performance, accessibility, best practices, console errors | `pnpm lighthouse`                                                                                      |

### The link checker found seven dead citations

`scripts/check-links.mjs` reads every `sources[].url` out of the nine shipped packs and probes it with a browser user agent, six at a time. On its first run it found seven citations that no longer resolve — in content that had already passed schema validation, unit tests, and a full build. A parent clicking any of them would have hit a 404.

| Pack                | Was                                                              | Now                                                |
| ------------------- | ---------------------------------------------------------------- | -------------------------------------------------- |
| `pregnancy-w8`      | ACOG oral health committee opinion                               | ADA pregnancy oral health topic                    |
| `pregnancy-w12`     | March of Dimes `your-first-prenatal-care-visit.aspx`             | March of Dimes prenatal care                       |
| `pregnancy-w20`     | ACOG `change-in-fetal-movement`                                  | ACOG special tests for monitoring fetal well-being |
| `pregnancy-w28`     | CDC `vaccines/pregnancy/hcp-toolkit/tdap-vaccine-pregnancy.html` | CDC Tdap for healthcare providers                  |
| `pregnancy-w28`     | ACOG `induction-of-labor`                                        | ACOG labor induction FAQ                           |
| `pregnancy-w39`     | CPSC `Safety-Education/Safety-Guides/cribs`                      | eCFR 16 CFR 1219 (the actual crib standard)        |
| `postpartum-week-1` | healthychildren `Jaundice-in-Newborns.aspx`                      | healthychildren `Jaundice.aspx`                    |

Two hosts — `postpartum.net` and `nejm.org` — return 403 to any non-browser client. They are reported as "bot-protected" and pass, because a false failure on a live link is worse than a manual check. The `BOT_PROTECTED` set covers CDC, CPSC, NHTSA, DOL, medicaid.gov, naeyc.org, adaa.org, ssa.gov and ACOG.

### Lighthouse found three real defects

The budget is a hard floor, not a target: performance ≥ 0.9, **accessibility = 1.0**, best practices ≥ 0.95, SEO ≥ 0.9, and any console error fails the job.

1. **No favicon.** Every page 404'd on `/favicon.ico`, which fails `errors-in-console`. Added `apps/web/src/app/icon.svg` — a clay rounded square with a paper clock ring and dots at 9 and 3.
2. **The skip link was not focusable.** It used `sr-only`, which clips to 1×1. Lighthouse's `skip-link` audit requires the link to be reachable by keyboard. Changed to `absolute -translate-y-24 focus:translate-y-0`, so it is off-screen but focusable, and slides in on focus.
3. **Three routes had no skip-link target.** `/onboarding`, `/`, and the `/week` loading and empty states rendered `<main>` without `id="main"`. The skip link pointed at nothing. All four now have `id="main" tabIndex={-1}`.

Both audited URLs now score **1.0 / 1.0 / 1.0 / 1.0**.

### The font flake

The e2e job failed once on PR #56 with `An error occurred in next/font` / `TypeError: Cannot read properties of null (reading '1')`. `next/font/google` fetches from Google Fonts at build time, and that fetch occasionally returns a malformed response. The e2e job now caches `apps/web/.next/cache`, which removes the fetch on a warm cache.

**This is a mitigation, not a fix.** The real fix is self-hosting the two fonts, which removes the network dependency entirely. That is tracked as follow-up work rather than done here, because it changes the font loading strategy and deserves its own PR.

### Proving each job fails on purpose

| Deliberate break                        | Job that caught it | Result                                                       |
| --------------------------------------- | ------------------ | ------------------------------------------------------------ |
| Two `essential` actions in one pack     | verify             | `content:validate` exits 1, names the pack and both actions  |
| A source URL changed to a 404           | links              | `FAIL 404 …`, `1 broken source link(s)`, exits 1             |
| `opacity-40` on the onboarding `<main>` | lighthouse         | `categories.accessibility failure`, found 0.95, expected ≥ 1 |

All three files were restored and the full gate re-run green afterwards.

### What it proves

| Check        | Result                                                                     |
| ------------ | -------------------------------------------------------------------------- |
| Unit tests   | 333 passing across four packages                                           |
| e2e          | 19 passing, including the new skip-link-target test on 7 routes            |
| Source links | 29 checked, 0 broken, 2 bot-protected                                      |
| Lighthouse   | 1.0 / 1.0 / 1.0 / 1.0 on `/onboarding` and `/week/pregnancy-w28`           |
| Full gate    | format, lint, typecheck, content, test, build, e2e, lighthouse — all green |

### What this PR does not prove

- **The Lighthouse budget runs on two URLs, not all seven.** `/shelf`, `/safety`, `/settings` and `/week` are covered by axe in the e2e job but not by the performance budget.
- **`numberOfRuns: 1`.** Lighthouse scores vary by a few points between runs; a single run can pass a budget that a median would fail. Raising it to 3 triples CI time.
- **The link checker only checks that a URL resolves, not that it still says what the pack claims.** A page can move and keep a 200. Only a human re-reading the citation catches that.
- **No WebKit or Firefox.** The e2e matrix is chromium only.

---

## 9. Storybook (issue #58)

Every issue's definition of done has required a story per component since the first one. Three PRs shipped without it. This closes the gap.

### What it is

Storybook 10 on `@storybook/react-vite`, configured in `apps/web/.storybook`, rendering on the app's real `globals.css` and design tokens. `pnpm storybook` opens it; `pnpm build:storybook` builds the static site.

Three things had to be solved to make it render the product rather than a lookalike:

1. **`next/link` and `next/navigation` do not exist in a Vite app.** Both are aliased to shims that render the same markup and return a fixed pathname. Stories are about how a component looks and reads, not about client-side navigation.
2. **Story files live outside the Vite root**, so the React plugin's automatic JSX runtime did not reach them and JSX compiled to `React.createElement` with no `React` in scope. Every story threw `ReferenceError: React is not defined`. Fixed by setting `esbuild.jsx = "automatic"` in `viteFinal`.
3. **The a11y addon and Playwright both run axe**, and collided with "Axe is already running". The addon is now `manual: true` — a developer clicks Run when they want it, and Playwright owns the gate.

### The stories

11 UI primitives and 6 app components, 20 stories. Each one is a state a parent can actually reach, not a prop matrix: `ActionItem` with three price bands, `RedFlagList` compact and full, `CatchUp` closed, `WeekView` first week and last week, `Dialog` with content long enough to scroll.

### The check that matters

The Storybook job does not just build. It loads every story in Chromium and asserts three things:

| Assertion                                                  | Why                                                                               |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| No console errors and no page errors                       | A story that throws is a component that throws                                    |
| `--color-ink` resolves and the paper background is painted | A story that builds is not a story that renders                                   |
| axe WCAG 2.2 AA, zero violations                           | The design system's contrast is checked at the component level, not only on pages |

The second one exists because of PR #54: Tailwind v4 only scanned the app directory, so the entire design system was missing from the build and the product rendered unstyled while 304 unit tests passed. A build-only Storybook job would have missed that too.

### What it proves

| Check                        | Result                                                                    |
| ---------------------------- | ------------------------------------------------------------------------- |
| Stories                      | 20, all rendering                                                         |
| Storybook Playwright project | 20 passing                                                                |
| App Playwright project       | 19 passing                                                                |
| Unit tests                   | 333 passing, coverage thresholds unchanged                                |
| Full gate                    | format, lint, typecheck, content, test, build, e2e, storybook — all green |

### What this PR does not prove

- **No visual regression baseline.** A story can render correctly and still look wrong; nothing compares it to yesterday. Chromatic or Playwright screenshots would catch that.
- **Stories are not tested for interaction.** A story that renders is not a story whose dialog opens. Those paths are covered by the component tests, not by Storybook.
- **The shims are not Next.js.** A story cannot catch a routing bug, because there is no router.

---

## 10. The link catalogue (issue #9)

The blueprint promised "multiple options for them to choose" at every stage. This is the data layer for that promise: 89 places to go, each one probed live before it was committed.

### What was built

| File                                    | What it is                                                                    |
| --------------------------------------- | ----------------------------------------------------------------------------- |
| `packages/content/src/links.ts`         | The schema, the stage-ordinal helper, and five query functions                |
| `packages/content/src/link-registry.ts` | `LINKS`, validated at module load — a bad entry fails the build, not a parent |
| `packages/content/links/*.json`         | 89 entries in seven files, grouped by what a parent is looking for            |
| `apps/web/src/components/LinkCard.tsx`  | One card: why it is here, what it costs, where it runs                        |
| `apps/web/src/app/library/page.tsx`     | A browse surface with search and a domain filter                              |

| Type            | Count | Examples                                                   |
| --------------- | ----- | ---------------------------------------------------------- |
| `authoritative` | 48    | ACOG, CDC, CPSC, NHTSA, FDA, NIH, SSA, 988                 |
| `app`           | 12    | Huckleberry, Wonder Weeks, CDC Milestone Tracker, Peanut   |
| `book`          | 6     | Expecting Better, The Whole-Brain Child, Preemie Parenting |
| `community`     | 3     | r/beyondthebump, Peanut, local La Leche League             |
| `editorial`     | 10    | Wirecutter, Consumer Reports, ParentData, Happiest Baby    |
| `commercial`    | 4     | Car seat and crib buying guides                            |
| `local-service` | 6     | 211, WIC, Poison Control, DV hotline, Early Intervention   |

### What it found

**Eight of the 89 URLs I first wrote were dead.** Every one was replaced with a live path, not deleted:

| Entry                       | Was                                                  | Now                                                           |
| --------------------------- | ---------------------------------------------------- | ------------------------------------------------------------- |
| `cdc-milestones`            | `/ncbddd/actearly/milestones/index.html`             | `/act-early/milestones/index.html`                            |
| `app-cdc-milestone-tracker` | `/ncbddd/actearly/milestones-app.html`               | `/act-early/milestones-app/index.html`                        |
| `cdc-infant-nutrition`      | `/nutrition/infantandtoddlernutrition/`              | `/infant-toddler-nutrition/index.html`                        |
| `fda-infant-formula`        | `/food/people-risk-foodborne-illness/infant-formula` | `/food/resources-you-food/infant-formula`                     |
| `medicaid-pregnancy`        | `medicaid.gov/medicaid/eligibility/index.html`       | `healthcare.gov/medicaid-chip/eligibility/`                   |
| `snap`                      | `fns.usda.gov/snap/recipients`                       | `fns.usda.gov/snap/supplemental-nutrition-assistance-program` |
| `breastfeeding-class`       | `fns.usda.gov/wic/breastfeeding-promotion-support`   | `fns.usda.gov/wic/breastfeeding`                              |
| `book-cribsheet`            | `penguinrandomhouse.com/books/.../cribsheet`         | `parentdata.org/` (retyped `editorial`)                       |

Two patterns are worth recording because they will recur:

- **CDC restructured its site.** Every `/ncbddd/actearly/*` and `/nutrition/infantandtoddlernutrition/*` path is gone. The new roots are `/act-early/*` and `/infant-toddler-nutrition/*`.
- **Penguin Random House book slugs are unreliable.** `expecting-better` and `whole-brain-child` resolve; `cribsheet` and `happiest-baby` do not. Linking a publisher's book page is not a stable strategy — link the author's own site instead.

**Six hosts return 403 to every non-browser client but are live.** `thebluedotproject.org`, `cribsforkids.org`, `simonandschuster.com`, `nytimes.com`, `naeyc.org`, `postpartum.net`. The checker prints these for manual review rather than failing, because a 403 from Cloudflare is not a dead link.

**ACOG returned a transient 525 once and 200 the next run.** A Cloudflare SSL handshake failure is not a broken citation. The checker now retries status 0 and any 5xx twice with linear backoff before it reports a failure. Without that, the weekly job would have gone red on a link that was fine.

### A 200 is not proof the link is right

The first version of this catalogue passed the link check and was still wrong. CI caught one of them — the FDA formula page 404'd from a GitHub runner while returning 200 from my laptop — and chasing that redirect exposed the rest.

**Two book links returned 200 while serving a completely different book.** Penguin Random House had reassigned the book IDs:

| Entry                    | What the URL actually served                |
| ------------------------ | ------------------------------------------- |
| `book-expecting-better`  | _The Far Side of the Sun_ by Kate Furnivall |
| `book-whole-brain-child` | _Worst Instincts_ by Wendy Kaminer          |

A parent who tapped "Expecting Better" would have landed on a novel. A status check cannot see this, because the server is perfectly happy.

**One app link returned 200 while serving a product recall.** `narababy.com` redirects to `nara.com`, which is Nara Organics — the same company, but the page it serves today is a voluntary recall of all Nara infant formula. A parent looking for a baby tracker would have landed on a recall notice. The entry now links the App Store listing directly.

**Two organisations had rebranded, so the publisher name in the data was wrong.** The Blue Dot Project is now part of Postpartum Support International; Nurse-Family Partnership is now part of Changent. Both old domains still resolve, so nothing failed.

**Two agencies had renamed themselves.** USDA's Food and Nutrition Service is now the Food and Nutrition Administration (`fns.usda.gov` → `fna.usda.gov`), and ACF moved off `acf.hhs.gov`. CPSC moved its crib page to `/SafeSleep`. NHTSA moved car seats to `/vehicle-safety/`. March of Dimes moved prenatal care. None of these were broken; all of them were stale.

So the checker now follows the redirect and compares the destination:

- **A redirect to a different registrable domain fails.** A link that leaves the site it named is a link whose publisher may no longer be right.
- **A redirect whose final path segment is unrelated to the original fails.** `/books/313267/expecting-better-by-emily-osterm/` → `/books/313267/the-far-side-of-the-sun-by-kate-furnivall/` is not a move, it is a different page.
- **A redirect that only drops `www`, adds a trailing slash, or keeps the same last segment passes.** Those are housekeeping, not a change of destination.

That rule found nine links in the shipped catalogue. All nine are fixed, and the check now reads `115 links checked, none broken, none moved.`

The lesson generalises: **a link checker that only reads status codes is checking that a server is up, not that a citation is true.**

### Two things CI can see that a laptop cannot

**`fda.gov` returns 404 to a GitHub runner and 200 to a laptop.** The same URL, the same user agent, the same redirect chain. The FDA's CDN answers datacenter IPs differently. The entry was replaced with CDC's _Tips for Infant Formula Feeding_, which covers the actionable half — how to mix, store and warm formula — and which CI can actually verify. The FDA still regulates formula; the catalogue just cannot prove an FDA link is alive from a runner, and a link the gate cannot check is a link that will rot silently.

**`ecfr.gov` answers a bot with a redirect to `unblock.federalregister.gov`.** That is a "prove you are human" wall, not a move, and the new redirect rule would have failed the build on a link that is fine. Challenge hosts are now recognised and reported as bot-protected instead.

Both are recorded here rather than worked around quietly, because the next person to add a link will hit the same two walls.

### A type the blueprint was missing

Wirecutter, Consumer Reports, ParentData and Happiest Baby are neither `authoritative` (they are not a regulator or a clinical body) nor `commercial` (they do not sell the thing they are reviewing). Filing them under either would have been a lie in the data. `editorial` was added to `LINK_TYPES`, to `CONTENT_LIBRARY.md` §2, and to the SQL constraint in `ARCHITECTURE.md` in the same commit.

### What it proves

| Check                        | Result                                                                    |
| ---------------------------- | ------------------------------------------------------------------------- |
| Catalogue entries            | 89, all schema-valid, all ids unique                                      |
| Links probed live            | 115 (89 catalogue + 26 pack sources), 0 broken                            |
| Content tests                | 44 passing, 100% coverage on all five content files                       |
| Component tests              | 11 passing, 100% coverage on `LinkCard`                                   |
| Stories                      | 4, all rendering, zero axe violations                                     |
| App Playwright project       | 22 passing                                                                |
| Storybook Playwright project | 24 passing                                                                |
| Lighthouse                   | 1.0 / 1.0 / 1.0 / 1.0 on `/onboarding`, `/week/pregnancy-w28`, `/library` |

Three of the content tests are the ones that matter, because they assert a product promise rather than a schema rule:

- **"covers every stage of the timeline, so no week is empty"** — every stage from pregnancy week 4 to toddler month 36 has at least one link.
- **"offers more than one option for every domain a parent has to act on"** — the blueprint's "multiple options" is a test, not a hope.
- **"is US-first"** — every entry lists `US` in `country`.

### What this PR does not prove

- **Nothing here has been read by a clinician.** All 89 entries say `"reviewedBy": "Clinical review pending"`. The links resolve; whether the advice behind them is right for a given family is unverified.
- **89 is a seed, not a library.** The blueprint implies hundreds. This covers every stage and every domain at least once; it does not yet cover any of them deeply.
- **The browse page is not the "help me choose" experience.** `/library` is a searchable list. The guided comparison that issue #29 describes, and the in-context links that issue #28 describes, are not built.
- **No link has been clicked by a parent.** Whether "why it is here" is the sentence that helps is a guess.
- **Four links cannot be checked at all.** `nejm.org`, `naeyc.org`, `simonandschuster.com` and `nytimes.com` return 403 to every non-browser client. They are printed for manual review on every run, and the redirect check cannot see them either — so `book-how-to-talk` is the one book link whose destination is unverified.
- **`fda.gov` cannot be verified from CI at all**, which is why the formula entry now points at CDC. Any future FDA citation will need the same treatment or a manual check.

---

## 11. The content lint (issue #10)

Section 1 of `CONTENT_LIBRARY.md` says what we will not publish. This is the machine that checks it, wired into `pnpm content:validate` so the Verify job fails before a sentence reaches a parent.

### The issue's word list was wrong, and the content proved it

The issue asked for a ban on `cure`, `guarantee`, `safe`, `normal` and `should`. Run against the nine shipped packs, that list produced 56 hits. Almost all of them were good copy:

- "Cleanings are safe in pregnancy and often covered twice a year." — a clinical fact, sourced to ACOG.
- "That is normal and not a sign your supply is dropping." — the most reassuring sentence in the postpartum pack.
- "The seat should not move more than an inch at the belt path." — a physical requirement, not a debt.
- "A legitimate and safe choice." — describes a feeding method, not a promise.

A blanket ban would have forced worse copy in every one of those cases. So the rules target the **promise**, the **obligation** and the **norm**, not the word. "Safe" passes; "completely safe" fails. "Normal" passes; "normal babies sleep through" fails. "Should" passes; "you should" fails.

### What was built

| File                                   | What it is                                                           |
| -------------------------------------- | -------------------------------------------------------------------- |
| `packages/content/src/lint.ts`         | Six rules, `readingGrade`, `proseFields`, `lintPack`, `lintLink`     |
| `packages/content/src/lint.test.ts`    | 43 tests, 100% coverage on every branch                              |
| `packages/content/src/cli/validate.ts` | Prints file → path → rule → reason → the offending sentence, exits 1 |

The six rules: `absolute-claim`, `obligation`, `normative`, `reading-level`, `alt-text`, `unsourced-red-flag`. The catalogue's `title`, `why` and `note` are parent-facing prose too, so the same claim and obligation rules run over all 89 entries.

### The reading level is measured, not assumed

Flesch-Kincaid grade per pack, computed by the same function the lint uses:

| Pack             | Grade | Pack                | Grade |
| ---------------- | ----- | ------------------- | ----- |
| `pregnancy-w20`  | 7.4   | `pregnancy-w12`     | 6.3   |
| `pregnancy-w8`   | 7.2   | `postpartum-week-1` | 6.2   |
| `pregnancy-w28`  | 6.8   | `infant-month-6`    | 5.5   |
| `pregnancy-w36`  | 6.8   | `pregnancy-w39`     | 4.6   |
| `infant-month-2` | 6.7   |                     |       |

All nine are under the grade-8 ceiling, so the rule has teeth without being aspirational.

### The acceptance criterion, proved

The issue asked: a pack containing "this will cure" must fail CI with the exact line. I put that sentence into `pregnancy-w8.json`'s first action detail and ran the real command:

```
✗ 1 content lint problem(s):

  pregnancy-w8.json → coreActions[0].detail
    absolute-claim: Nothing here cures anything. Say what the source found.
    "This will cure your morning sickness."
```

Exit code 1. Reverted, exit code 0. The output names the file, the path inside the pack, the rule, the reason and the sentence — not a line number in a JSON file.

### The lint found a real sentence on its first run

Against the shipped content it flagged exactly one thing: "it cannot tell you what you need to know" in `pregnancy-w28`. That is an idiom, not an obligation, and the rule cannot tell the difference without a parser. I rewrote the sentence — "it cannot answer the question you are actually asking" — rather than weakening the rule. The rewrite is better copy. That is the intended resolution: a false positive is a prompt to write a better sentence, not to add an exception.

### What it proves

- A promised outcome, an obligation, a norm, a dense paragraph, an unlabelled image or an unsourced red flag fails the build, with the file and the sentence named.
- The nine shipped packs and all 89 catalogue entries pass.
- The reading level of every pack is measured and under the ceiling.
- The rule set is narrow enough that the existing good copy survives it untouched.

### What this PR does not prove

- **It does not read for meaning.** "This may help" and "this helps everyone" both pass. Only a human catches the second.
- **It does not check facts.** A confidently wrong sentence with a citation passes every rule.
- **It does not lint the UI chrome.** Button labels, empty states and error messages are governed by the banned-word list in `UX_CRAFT.md`, which is a design review, not a build step.
- **The `alt-text` rule is vacuous today.** The schema has no image field, so it is a guard for the day someone adds one.
- **The syllable counter is approximate.** It counts vowel groups, which is wrong for a handful of English words and right for the question "is this too dense for someone who has not slept".

---

## 12. The dashboard (issue #23)

The dashboard is the product's front door. Onboarding used to land on `/week`;
it now lands on `/`, and `/` is one card with one button.

**What it shows, in order.** The week's card (`WeekSummaryCard`) — the stage
label, the week's headline, a progress bar with no percentage, and a single
full-width "Open this week". Then pins, appointments, the partner card, and one
line of progress. Nothing else. There is no feed, no activity stream, and no
"recently viewed".

**The finished state is the interesting one.** When every core action is done,
the card stops asking: "You are done for this week." / "Nothing else to do
until Monday." / `[ Look ahead ]` and `[ Read it again ]`. The primary button
disappears rather than greying out, because a disabled button is still a
request.

**Pins are bare ids.** `store.ts` stores `pins: string[]`, so the dashboard
needs to resolve an id back to the pack that owns it. `findAction(packs, id)`
in `packages/content/src/loader.ts` does that, and returns `undefined` for an
id no pack owns — a pin whose week was renamed is dropped, not rendered as a
broken row. The list caps at six (`PIN_LIMIT`) and says "N more on your shelf."
rather than silently truncating.

**The partner card is a share card, not partner accounts.** It calls
`navigator.share` where the browser has it, falls back to the clipboard, and
says nothing at all if both are blocked. Partner mode is issues #36 and #37.
This is a deliberate v1 substitution and it is stated in the UI: "They will see
the same page you do — no account, nothing to set up."

**The navigation changed.** The first tab is now "This week" → `/`, and it
stays lit on `/week` and `/week/*` via an `also` list, so opening the full week
view does not make the tab look unselected. The logo goes to `/` too.

**What was tested.**

| Check                | Result                                                                    |
| -------------------- | ------------------------------------------------------------------------- |
| Unit tests           | 468 total (content 174, rules 79, ui 45, web 170)                         |
| Coverage             | content/rules/ui 100%; web 99.9% lines, 98.99% branches                   |
| Playwright chromium  | 25 passed                                                                 |
| Playwright storybook | 31 passed (7 new stories)                                                 |
| Lighthouse           | 1.0 / 1.0 / 1.0 / 1.0 on `/onboarding`, `/week/pregnancy-w28`, `/library` |
| axe                  | zero violations on `/` and every other route                              |

Two e2e tests are new and both are about the dashboard specifically: "the
dashboard is one card, and a pin survives the round trip" (pin in the week,
see it on `/`, unpin it, see the empty state return) and "a finished week stops
asking and says when the next one arrives".

**What it could not test.** Lighthouse does not audit `/`. The dashboard
redirects to `/onboarding` without localStorage, and LHCI has no way to seed it,
so auditing `/` would only re-measure the onboarding page. The dashboard's
accessibility is covered by axe in Playwright, which does onboard first; its
performance is not measured at all. Adding a `puppeteerScript` to seed
localStorage would close this, and is worth doing before launch.

**The repository's default branch was wrong.** It was `architecture/v0.1`,
the branch PR #1 merged into, so a `gh pr create` without `--base main` opened
this PR against the architecture-only branch. The squash landed there and
added the whole repository to it. The tree was correct, so the fix was to
replay the same diff onto `main`, set `main` as the default branch, and reset
`architecture/v0.1` back to the architecture commit. Every future PR now
defaults to `main`.

The web package's three remaining uncovered branches (`OnboardingFlow.tsx` line
224, `WeekView.tsx` line 111, `store.ts` line 56) are pre-existing and not
introduced here.

## 13. Pins (issue #24)

**A pin is a snapshot, not a pointer.** The issue's acceptance criterion is that a pin survives a content version change. A bare action id would not: rename an action, and the pin silently disappears from a parent's shelf with no explanation. So `AppState.pins` stores `{ id, title, packId, packTitle, at }` — enough to render the pin even if the action it came from no longer exists.

`resolvePins(pins, packs)` in `apps/web/src/lib/pins.ts` decides what to show:

| Situation                                  | What the parent sees                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------- |
| The action still exists                    | Live title and pack. The snapshot is ignored.                                                |
| The action is gone, the snapshot is intact | The snapshot, marked `stale`, with "This step has changed since you pinned it." and no link. |
| A v1 bare id whose action is gone          | Nothing. There is no title to show, so the pin is dropped.                                   |

`migratePins()` runs inside `hydrate()`, so a `string[]` written by an earlier build upgrades in place rather than being discarded.

**Reorder is buttons, not drag.** A drag handle is unusable with a screen reader and unreliable one-handed, which is the posture most of this product is used in. The first pin's "Move up" and the last pin's "Move down" are disabled rather than hidden, so the control does not move under a thumb.

**Reorder is hidden while filtering**, with the reason stated: "Moving a pin inside a filtered list would not mean what it looks like." Moving item 2 above item 1 in a list of 3 filtered results is not the same operation as moving it in the full list, and pretending otherwise would corrupt the order.

**The dashboard caps at six; the shelf does not.** `PIN_LIMIT = 6` in `PinList` is a dashboard decision — six is what fits above the fold on a phone. The shelf is the full list, with a "Find a pin" filter for when it grows.

**Deferred, and said so in the PR rather than faked:** "convert to reminder" needs the reminder system in #34, and "shared vs private" needs partner accounts in #36/#37. Neither exists yet, so neither ships here.

**What this could not test:** the shelf's reorder and filter are covered by one Playwright journey and by unit tests on `movePin`, but no test asserts the order survives a reload — `state survives a reload` covers progress and pins, not their order. The six-pin cap is unit-tested, not exercised end to end, because reaching seven pins needs seven actions across several weeks.

## 14. Appointments (issue #25)

**The cadence is the content, not a list of dates.** A due date moves — a dating scan revises it, a parent corrects a typo, a pregnancy is dated from a transfer. A schedule that cannot move with it is a calendar, not a guide. So `packages/content/src/schedule.ts` stores the _rule_ (`routine(from, to, step, who)`) and derives the dates:

```
dateForWeek(dueDate, week) = dueDate - (40 - week) * 7 days
```

Computed in UTC, so a parent in a state that observes DST does not see a visit slide by a day in March.

**The US schedule is ACOG's, written out and tested visit by visit.** First visit 6–8 weeks; routine visits every 4 weeks from 12 to 28; the anatomy scan at 18–22; the glucose screen at 24–28; Tdap at 27–36; Rhogam at 28; every 2 weeks from 30 to 36; GBS at 36–37; weekly from 37 to 39; the due-date visit at 40; post-dates monitoring at 41; induction discussion at 42. `schedule.test.ts` asserts the cadence explicitly rather than snapshotting a list, so a change to the rule fails a named test.

**The UK schedule exists and is not shipped.** `UK_SCHEDULE` follows NICE, and it is genuinely different, not a translation: the 25-week and 31-week visits carry `firstBabyOnly`, because NICE schedules fewer visits for a second pregnancy. `ENABLED_LOCALES` is `["en-US"]` and there is no UI to switch. The code is there so V2 is a flag, not a rewrite; the PR says so rather than implying UK support.

**ICS is all-day, because a prenatal visit is a day.** `VALUE=DATE` with an exclusive `DTEND`, `TRANSP:TRANSPARENT`. Inventing 9am would put a fabricated time in a parent's calendar and make them early or late to an appointment nobody gave them a time for. Text is escaped for `\ ; , \n` and lines are folded at 75 characters with a leading space, per RFC 5545.

**Only the first open window is badged.** At 28 weeks the glucose screen, Tdap, Rhogam and the 28-week visit all have open windows. Four badges reading "This is the window you are in" is noise, and noise is what this product exists to remove. `firstNow = items.findIndex(i => i.status === "now")` marks one.

**`formatDate` is hand-rolled, not `Intl`.** `Intl.DateTimeFormat` can resolve differently on the server and the client, which produces a hydration mismatch and a visible re-render. A `MONTHS` array cannot disagree with itself.

**The generated schedule is never stored.** Only what a parent typed is (`AppState.appointments`). Storing derived dates would freeze them: change the due date, and the stored schedule would be wrong with no way to tell.

**What this could not test:** the ICS file is unit-tested for escaping and folding, but no test opens the downloaded file in a real calendar application. `/appointments` is not in `lighthouserc.json` because it redirects to `/onboarding` without localStorage and LHCI cannot seed it — the same gap as `/`. The US schedule's 4-weekly visits start at 12, not 8, on the reading that the first visit (6–8) covers the 8-week slot; a clinician may want both. Both schedules are unreviewed clinically.

## 15. Progress and history (issue #26)

**History is a snapshot, not a pointer, for the same reason a pin is.** The acceptance criterion is that history stays accurate after content is re-versioned. A progress entry keyed only by action id would not survive that: rename an action and a parent's record silently rewrites itself; retire one and the record of having done it disappears. So `ProgressEntry` carries the title and the week it had at the moment it was marked, and `apps/web/src/lib/history.ts` resolves in this order:

1. the action still exists → live title and week, `retired: false`
2. the action is gone but the entry has a snapshot → the snapshot, `retired: true`
3. neither → "A step from an earlier version" / "Earlier version", `retired: true`

**Unlike a pin, a nameless entry is kept.** A pin that cannot be resolved is dropped, because a shelf of dead links is worse than a shorter shelf. A history entry that cannot be resolved is kept, because the record of having done something is the point, and the date is still true even when the title is not.

**"Notes" in the issue means the skip reasons the product already collects.** There is no free-text notes field and no issue for one. A skip reason is a sentence a parent typed at the moment they decided not to do something, which is exactly the note worth keeping; inventing a second, emptier field would be a feature nobody asked for.

**The export is a history document, not a state dump.** `buildExport` produces something a parent can read, print, or hand to a clinician: what they did, when, and why they skipped. The restorable form — the one that can be imported back into the app — belongs with issue #41 (export and delete), and the PR says so rather than implying this is a backup.

**CSV is one table in long format.** A parent opening the file in a spreadsheet wants one sheet, not three. A `kind` column (`action` / `pin` / `appointment`) keeps it to one.

**CSV formula injection is a real risk here, because a skip reason is free text a parent typed.** A cell beginning `=`, `+`, `-`, `@`, tab or carriage return is prefixed with an apostrophe before quoting, so a spreadsheet treats it as text rather than a formula. Values containing `,` `"` CR or LF, or with leading or trailing space, are quoted. Line endings are CRLF with a trailing CRLF, per RFC 4180.

**`formatDay` is hand-rolled, not `Intl`,** for the same hydration reason as `formatDate` in the appointment schedule.

**`/history` is reached from Settings, not the nav.** The five bottom tabs are full, and a record is something a parent consults occasionally, not a place they need every day. This is a product decision made here, not one the brief specified.

**What this could not test:** the downloaded files are asserted by filename and by unit tests over their contents, but no test opens the CSV in a spreadsheet application or the JSON in a third-party importer. `/history` is not in `lighthouserc.json` for the same reason as `/` and `/appointments` — it redirects to `/onboarding` without localStorage and LHCI cannot seed it. The history is not yet paginated; a parent three years in will have a long page, and that is a real gap rather than a deliberate choice.

## 16. Profile and settings (issue #17)

**The acceptance criterion is "changing any field re-personalizes the current week without a reload."** Half of that was already true: `WeekView` computes `personalizePack(pack, state.profile)` inside a `useMemo` keyed on the profile, so a change re-renders. The other half was not, and the test that proves it found a real defect.

**`ButtonLink` was a full page load.** The design system's `ButtonLink` rendered a plain `<a>`, so "Next →" on the week page and "See your history" in Settings reloaded the document. The dashboard's primary call to action already used Next's `<Link>`, which is why nobody had noticed. The fix keeps `packages/ui` framework-free: `ButtonLinkProps` gains `as?: ElementType` (default `"a"`), and `apps/web/src/components/ButtonLink.tsx` binds `as={Link}`. The e2e test sets `window.__noReload = true`, changes a setting, walks back to week 36 entirely client-side, and asserts the marker survived — which it could not have done before.

**Six of the twelve profile fields have no content to act on yet, and the screen says so.** The issue lists twelve fields. Probing all nine shipped packs found content for five rules only:

| Rule              | Field       | What it changes                                    |
| ----------------- | ----------- | -------------------------------------------------- |
| `no-car`          | `hasCar`    | hides `w36-car-seat`                               |
| `formula-feeding` | `feeding`   | hides `pp1-feed`                                   |
| `not-first-baby`  | `firstBaby` | hides `w8-first-visit`, `w20-childbirth-class`     |
| `staying-home`    | `work`      | hides `m6-sitter`                                  |
| `tight-budget`    | `budget`    | trims `$$$` options on `m6-highchair`, `m6-sitter` |

`country`, `delivery`, `support`, `multiples`, `preterm` and `housing` are recorded and inert. No action in any pack mentions a nursery, a room or paint; only two actions have any `$$$` option at all. Rather than invent rules that would never fire, each field states its own effect, and a field with no rule says "Recorded. Nothing in the guide changes for this yet." A test asserts that no field without a `ruleId` claims to hide anything, so the copy cannot drift into a promise.

**`country` is read-only.** `ENABLED_LOCALES` is `["en-US"]`, so the UK option cannot be honoured. A disabled radio would be a dead control; a read-only line with the reason is honest.

**The budget rule trims options, not actions.** Hiding an action because it is expensive could hide something important. Hiding the expensive _option_ is honest and reversible. An action is never left with zero options: if every option was trimmed, the rule was wrong, so all are shown and nothing is reported. That guard was a bug in the first draft — the action was restored but the trims were still listed.

**`ProfilePreview` scans the whole guide, not the current week.** The first version showed only the current week, and the e2e proved it wrong: at 28 weeks, setting "no car" hid nothing, so the preview said "Nothing is hidden right now" — true for week 28, useless to the parent. It now groups every hidden step and trimmed option across all packs by rule, showing `title (Week 36)`. It answers "why am I not seeing this?" where the parent changed the setting.

**`updateDates` exists because "start over" was the only way to fix a due date.** The old Settings page told a parent who had mistyped a date to erase everything. `updateDates({ status?, dueDate?, birthDate? })` changes the date and keeps pins, progress and profile.

**`PROFILE_FIELDS` is the single source of truth for the screen.** A test asserts every `keyof Profile` appears in it, so adding a field without wiring it fails CI.

**What this could not test:** the six inert fields are inert because the content does not exist, not because the rules are missing; making them real needs content (issues #47 and #48), not more rules. `preterm` should probably shift the stage to corrected age rather than the birth date, which is a `computeStage` change and belongs to a follow-up. `delivery: "cesarean"` should probably hide perineal-care steps, but no shipped pack has one. Settings is not in `lighthouserc.json` because it redirects to `/onboarding` without localStorage.

## 17. Action states (issue #19)

**The acceptance criterion is "state survives reload and device; skip reason is stored; no double-submit."** Two of the three were already true. The third was not, and chasing it found a real defect.

**The double-submit defect was real, and it was a layout bug.** The Done button was replaced in place by Undo. On a phone, a fast double tap marked the step done and then immediately undid it — the second tap landed on a different control that had appeared under the same finger. The fix is structural, not a debounce timer: the status word now sits where the button was, so the second tap lands on non-interactive text, and Undo moves to the end of the row. Skip and Later disappear once a step is done or skipped, so there is nothing left to mis-tap. A test clicks Done twice and asserts the step is still done.

**`markDone` and `markSkipped` are idempotent.** A second identical submit returns early, preserving the first timestamp and the first skip reason. A retry can never move a timestamp, which is what makes the history trustworthy.

**Snooze did not exist, and it is not a skip.** Skipping says "this is not for me" and the step is gone for good. Snoozing says "not today" and the step comes back on its own, without the parent having to remember it. The two were indistinguishable in the copy, so the "Not this week" skip reason now reads "It will not come back on its own." The Later dialog offers Tomorrow, In a few days, or Next week (the default).

**A snoozed step still counts against completion.** It is coming back, so the week is not finished. Rather than leave the progress bar mysteriously short, the page says "N steps set aside for now" with a "Show it now" button that clears every snooze in the week. `isSnoozed(state, actionId, today)` takes `today` as a parameter, like `computeStage` and `appointmentsFor`, so the answer is the same on server and client and a test can move time without faking timers.

**"Survives device" and "server reconciliation" are not buildable yet.** The product is local-first: state lives in `localStorage` and there is no server. Cross-device sync needs the backend epic — the schema (#11), the repository (#12) and auth (#14) — none of which exists. This is stated rather than faked; the reload half of the criterion is tested, and the device half is blocked on work that has not been scheduled.

**Snoozes are not in the history export.** A snooze is a current intention, not a record of something done. The restorable form of a snooze belongs with the export and delete work (#41).

**What this could not test:** the snooze durations (one day, three days, one week) are guesses, not tested with a parent. Cross-device survival is untested because there is no second device and no server.

## 18. Self-hosted fonts

**The build reached the network, and the network failed it.** `next/font/google` downloads the font file during the build. When that request is slow or blocked, the build dies with `TypeError: Cannot read properties of null (reading '1')` from `@next/font/dist/google/loader.js` — an error that names neither the font nor the network, and that no code change caused. It happened twice on CI: once on PR #56 and once on PR #67, both times on a green branch.

The mitigation until now was caching `apps/web/.next/cache` in the workflow, which made the failure rarer without removing it. That is not a fix; it is a smaller window.

**The fix is to stop reaching the network.** The two variable fonts — Inter (100–900) and Newsreader (400–500) — are now committed as latin-subset woff2 files in `apps/web/src/app/fonts/`, and `layout.tsx` uses `next/font/local`. Both are under the SIL Open Font License, which permits redistribution and self-hosting. The build is now deterministic and works offline.

The files are the same fonts, so nothing about the design changed. The built CSS still emits `font-family: inter` and `font-family: newsreader` with generated fallback metrics, and the woff2 files are served from `/_next/static/media/` like any other asset.

**What this costs:** the latin subset only. A parent reading in a script outside latin gets the system fallback, which is the same behaviour `subsets: ["latin"]` already had. Adding a subset means downloading another woff2 and adding it to the `src` array; `apps/web/src/app/fonts/README.md` records how.

## 19. Week completion (issue #20)

**A parent who skipped every step was stuck at 0% forever.** `completion()` in the rules package counted only `status === "done"`. The issue asks for a week to complete "when all core actions are done/skipped", and the product's own rule is that skip is first-class — but the progress bar disagreed with both. Skipping all three steps of week 28 left the bar empty and the week permanently unfinished.

The fix is `settledIds(pack, state)` in `apps/web/src/lib/week.ts`: a step is settled when it is done **or** skipped. The dashboard's `weeksDone` and `actionsDone` now use the same rule, so the two screens cannot disagree about whether a week is finished.

**A week finishes two ways, and they are recorded differently.** `state.completed[packId] = { at, forced }`. `forced: false` means every step is settled and the week closed itself. `forced: true` means the parent pressed "I'm done with this week" with steps still open. Recording which one happened is what makes the next decision possible.

**Only a forced week can be reopened.** A week whose steps are all done or skipped has nothing to reopen, so `reopenable = closed && !allSettled` and the Reopen button is not rendered at all rather than rendered as a no-op. This is a defensible reading of "a completed week can be reopened" — a reviewer may want Reopen always available, in which case the change is one line in `weekProgress`.

**`completeWeek` is idempotent.** A second call keeps the first `at` and the first `forced`, so a retry or a double tap can never move the date a parent finished a week. `reopenWeek` is a no-op when the week is not closed.

**The ring, not the bar.** `ProgressRing` replaces `Progress` on the week page and the dashboard card. A bar reads as a scoreboard; a ring reads as a week. There is deliberately **no percentage in the middle** — a number there turns a week into a grade, and the only celebration is a muted sage tick when the ring closes.

**The count is "N of M", with no verb.** "2 of 3 done" is a lie when one was skipped. "2 of 3 settled" is legalistic. The verb lives only in the `aria-label`: "2 of 3 steps done or skipped".

**What this does not do yet.** `state.completed` is written but nothing reads it except `weekProgress`. The history page and the JSON/CSV export do not surface it, and the weekly email (#33) will want it. That is a gap, not a decision.

## 20. Personalisation rules (issue #22)

**Three kinds of rule, one id space.** The issue asks for "hide/add/adjust". Only hide existed. `HIDE_RULES` (4), `ADD_RULES` (1), `ADJUST_RULES` (1) and `OPTION_RULES` (1) are now separate tables unioned in `RULE_IDS`, so a rule id is unique across the product and `PROFILE_FIELDS[].ruleId` can be checked against one list.

**`add` keeps content in content.** A rule decides _whether_ a step appears; the pack decides _what_ it is, via `profileActions: [{ when: <ruleId>, action }]`. An added step is therefore still schema-checked, still linted, still clinically reviewed, and still counted in the pack's id-uniqueness check. The alternative — a rule that constructs an action in code — would put clinical copy in the rules package where none of those gates reach it.

**`profileActions` is inert today.** No pack uses it. Adding a step is a clinical decision, not an engineering one, so the mechanism is tested with a fixture and documented as unused rather than filled with invented content. The one `ADD_RULES` entry, `alone-support`, fires on `support: "alone"` and will do nothing until a clinician writes the step.

**`adjust` formalises what was hardcoded.** The "put the mind step first when mental health has been hard" reorder used to live inside `personalizePack` with no id and no reason, so it could not be reported, tested by id, or turned off. It is now `mind-first`, and it runs after `add` so it can see a step an add rule just put in.

**Loss is a mode, not a preference.** `profile.loss` short-circuits `personalizePack` to `quietResult`, which strips `subtitle`, `baby`, `you`, `coreActions`, `alsoKnow`, `redFlags` and `appointments` and keeps `sources` and provenance. `quiet: true` is what the UI branches on. `suppressesEmail(profile)` is the switch the weekly email (#33) will read; it has no caller yet.

**Loss mode does not touch the safety page.** `/safety` is a separate route that never goes through `personalizePack`, so the emergency numbers survive. That is the point: a parent who has lost a baby still needs 911 and the poison control number, and possibly more than before.

**`clearValue` exists because absence is meaningful.** `loss: "none"` must delete the key, not store the string, or `profile.loss` would be truthy and the guide would go quiet forever. `writeField` deletes when the value equals the field's `clearValue`.

**A real bug this exposed: `updateProfile` could not clear a field.** It merges (`{ ...state.profile, ...profile }`), so a key deleted from the new object is put straight back by the spread of the old one. Setting "A loss" to "No" left the guide paused. Fixed by adding `setProfile(profile)`, which replaces outright, and using it wherever `writeField` has already produced a complete profile. The e2e test caught this; no unit test would have, because the unit test would have called `writeField` and asserted on its return value rather than on the store.

**The quiet panel says what changed, what did not, and where the two things that still work are.** No sympathy card, no advice, no euphemism, no "sorry". `QuietWeek` reads: "The weekly guide is paused. / You told us about a loss. We have stopped showing the week, and we have stopped sending the weekly email. / Nothing you wrote down has been deleted. The safety page is still here, and so is everything you pinned." with `[ Open the safety page ]` and `[ Change this in settings ]`. The dashboard shows the same panel in place of the week card, and `ProfilePreview` says the guide is paused rather than "Nothing is hidden right now".

**Every rule has a fixture, and a test enforces it.** `RULE_FIXTURES` maps each of the seven rule ids to a profile that fires it, and two tests assert that the map covers `RULE_IDS` exactly and that each fixture actually changes something — reported, or reordered. A rule added without a fixture fails CI, which is the point: a rule nobody exercised is a rule nobody has thought about.

**What this does not do yet.** `profileActions` has no content. `suppressesEmail` has no caller. Loss mode has no effect on the appointment schedule, which is generated from the due date and is arguably the next thing a parent in loss mode needs to be able to turn off.

## 21. The week card (issue #18)

**The week was already server-rendered, and nothing proved it.** `WeekView` is a client component, but Next.js server-renders client components for the initial HTML, and the initial render uses `EMPTY_STATE` rather than waiting for hydration. So the week, the baby/you sections, all three steps, the also-know list, the red flags, the appointments and the sources are all in the HTML the server sends. That was true before this PR and no test said so, which means the next refactor could have broken it silently.

**A `no-js` Playwright project turns JavaScript off entirely.** `javaScriptEnabled: false` in the browser context, four tests: the week renders in full, all three steps are there, the red flags are not behind a script, and the library and safety page render too. This is the AC, tested rather than asserted.

**The also-know and red-flag sections are not drawers.** The issue asks for an "also-know drawer" and a "red-flag drawer". `UX_CRAFT.md` says a red flag is never collapsed, and a drawer that needs a script to open is a drawer a parent on one bar of signal cannot open. Both sections are plain, always-visible markup. This is a deliberate deviation from the issue's wording, and the design system wins.

**The three-action cap was already enforced and already tested.** `coreActions: z.array(Action).min(1).max(3)` in `packages/content/src/schema.ts`, with a test that four actions is a schema error. Nothing to do.

**LCP is 609 ms on `/week/pregnancy-w28`**, measured by Lighthouse in CI, against an AC of 2 s. The other two audited URLs are 485 ms and 568 ms.

**A keyboard path test, not just an axe run.** Tab from the top: the skip link is the first stop and Enter moves focus to `#main`; then Tab until the first step's Done button is focused and press Enter, and the step is done. axe proves the markup is legal; this proves the page can be operated.

**`CHANGELOG.md` starts here.** The DoD asks for a changelog entry and there was no changelog. It is created with this PR and the one before it, and says plainly that earlier work is in the git log and in this file rather than reconstructed from memory.

## 22. Search (issue #27)

**The issue says "Postgres FTS + trigram". There is no Postgres, and there should not be.** The content is nine JSON packs and eighty-nine catalogue entries, validated by Zod at module load and shipped in the bundle. That is a few hundred kilobytes of text. A parent searching at 3am should not wait for a round trip to a database that would hold the same bytes. So the index is built in memory at module load and searched in the browser, and the AC — a relevant cited result for the top 100 queries, p95 under 300 ms — is met without a server.

**The index is built from the content, so a new pack is searchable without a deploy step.** `buildIndex(packs, links)` produces one document per core action, one per also-know item, one per week, and one per catalogue entry. Nothing is hand-maintained: adding a pack to `packages/content/packs/` adds its steps to search on the next build.

**Scoring is a small, explainable ladder.** A term in the title scores 10, a declared keyword 8, a title prefix 6, a title substring 4, a body word 3, a body substring 2. Matching every term multiplies the total by 1.5, so "car seat" ranks the car-seat step above a step that mentions a car and a seat separately. Ties break on title, so the order is stable.

**Typo tolerance is trigram Dice similarity, and only on the title.** `similarity("gloucose", "glucose")` is above the 0.55 floor and finds the glucose screening. Fuzzy matching is deliberately not applied to the body: a fuzzy hit in a paragraph is how search starts returning nonsense. A query that matches nothing returns nothing, and the page says so in the product's voice.

**The four queries that failed first were a content gap, not a search bug.** "ultrasound", "vaccines", "daycare" and "feeding" are the words a parent types; the packs said "anatomy scan", "2-month visit", "childcare" and "feed". The fix was a `keywords` field on `Action` — the content author declaring the parent's word — not a synonym table in the search code. Twenty-seven actions now declare keywords. This is the right place for it: a clinician reviewing a pack can see and correct the words a parent will search for.

**`keywords` is `.optional()`, not `.default([])`.** A default makes the field required in the inferred type, which breaks every `as StagePack` fixture cast with `TS2352`. This is the second time that has bitten; the note is in the schema.

**The 100-query fixture is the AC, written as a table.** `QUERIES` in `search.test.ts` is 100 `[query, expectedId]` pairs — the words a parent would actually type, including "what does my insurance cover", "whooping cough", "group b strep", "988", "211" and "how to talk". Each is asserted to return its expected result in the top five. A separate test times all 100 and asserts p95 under 300 ms; the real figure is single-digit milliseconds per query.

**Every result is cited.** A step carries its pack's source ids and says "Week 28 · 3 sources". A catalogue entry says it is checked and cited in the library. A result with no citation is not in the index at all.

**The no-results copy is prescribed, not improvised.** "Nothing here for that." then "Try a shorter word, or browse the library — everything we link to is in one place." with a link to `/library`. No "No results found", no "Oops", no count. A test asserts those three strings are absent, because the banned-words list is a rule and rules need tests.

**Search is a header link, not a sixth tab.** The bottom nav has five tabs and five is already tight at 320px. Search is a utility, not a place you live, so it sits in the header next to the stage label.

**`/search` is now audited by Lighthouse**, which the other four non-onboarding routes are not: it has no onboarding gate, so LHCI can reach it without seeding localStorage. All four audited URLs score 1.0/1.0/1.0/1.0, and `/search` LCP is 568 ms.

**`searchLinks` in `links.ts` is still there and still used by the library filter.** It is a substring match over three fields, which is right for filtering a list you are already looking at. The new `search()` is for the case where you do not know where the answer lives. Two functions, two jobs; the library page was not rewritten.

## 23. Content pages (issue #28)

**An article is a TypeScript module, not an `.mdx` file on disk.** The issue says "article rendering from MDX", and the body is still Markdown rendered by MDX — but the file itself is `packages/content/articles/glucose-test.ts`, exporting an object whose `body` is a template literal. The reason is deployment: reading `.mdx` from disk at request time works in `next dev` and fails in a serverless deploy, and it would pull `node:fs` into a package that client components import. A typed module gives real newlines, type safety, Zod validation at module load, and no new parser. A broken article fails the build, not a parent at 3am — the same contract as the packs.

**`ArticleBody` passes no components map to `compileMDX`, deliberately.** A components map is how content starts rendering a carousel, a spinner or a modal. An article is prose. The three things the calm rules exist to keep out are exactly the three things a component map invites in.

**The article schema is the pack schema's sibling.** At least one source, `reviewedBy`, `reviewedAt` and `updatedAt` required, a stage range that cannot run backwards, a kebab-case id of at least three characters, and at most six related actions. `loadArticles` reports every problem with the article id and the path inside it, and `assertValidArticles` throws with all of them at once.

**Six articles, each attached to a real action id.** `glucose-test` → `w28-glucose`, `car-seat-rear-facing` → `w36-car-seat`, `safe-sleep` → `m2-safe-sleep`, `formula-feeding` → `pp1-feed`, `starting-solids` → `m6-solids`, `postpartum-mood` → `pp1-you`. A test asserts every `relatedActions` id resolves through `findAction(PACKS, id)`, so an article cannot point at a step that was renamed.

**The step links to the read, and the read links back.** `ActionItem` takes an optional `readMore: { href, title }` and renders "Long read — <title>" after the detail block. `WeekView` computes it with `articlesForAction(ARTICLES, actionId)`. The article page's "The step this goes with" region links to `/week/<packId>#<actionId>-title`, and `resolveRelated` drops an id that no longer exists rather than rendering a dead link.

**The reading level is measured on the prose, not on the Markdown.** `articleProse` strips headings, links, images, code fences, inline code, HTML and blockquotes before `readingGrade` runs. Counting `##` and `](` as words would make every article look harder than it reads; counting a URL as a word would make it look easier. The six articles score 4.0 to 5.9 against the grade-8 ceiling:

| Article                | Grade |
| ---------------------- | ----- |
| `formula-feeding`      | 4.0   |
| `safe-sleep`           | 4.3   |
| `car-seat-rear-facing` | 4.6   |
| `glucose-test`         | 4.9   |
| `starting-solids`      | 4.9   |
| `postpartum-mood`      | 5.9   |

**The lint found one real sentence and it was rewritten, not excused.** `formula-feeding` said "cannot guarantee clean water". That is a promise in the negative, and `absolute-claim` caught it. The fix was "cannot be sure the water is clean" — better copy, and the rule stayed narrow. This is the second time the lint has paid for itself; the first was "it cannot tell you what you need to know" in `pregnancy-w28`.

**A health article must cite a clinical or government source.** `lintArticle` adds an `unsourced-article` rule: an article whose `domain` starts with `health-` and whose sources are all editorial, charity or vendor fails. The six shipped articles cite ACOG, CDC, NICE, NIH, AAP and NHTSA.

**Two source URLs were 404 before the articles were written.** AAP's `Switching-To-Solid-Foods.aspx` is now `Starting-Solid-Foods.aspx`, and CDC's `reproductive-health/depression-during-and-after-pregnancy/` is now `reproductive-health/depression/index.html`. Both were probed live and replaced before the article that cites them was committed.

**`check-links.mjs` reads the article sources with a regex, and asserts the count.** The script has no TypeScript loader, so it extracts `url: "https://..."` from each article file. A regex that silently stops matching is worse than no check at all, so the script counts the `url:` keys and throws if the extracted count differs. A source that stops matching fails the Links job instead of going unchecked. The run is now 122 links, none broken, none moved, four bot-protected.

**Print is a stylesheet, not a button.** The existing `@media print` block gained `.article-body { font-size: 11pt }`, `break-after: avoid` on headings and `break-inside: avoid` on list items and paragraphs, so an article prints as one column with its sources written out. A journey test walks `document.styleSheets` for the print rule and asserts it is there, because a print stylesheet that is silently dropped by a refactor is invisible until someone is standing at a printer.

**`ArticleBody` has no unit test.** It is an async server component calling `compileMDX`, which `@testing-library/react` cannot render. It is covered by the journey test that walks from a step to the article and back, and by the axe test on `/read/glucose-test`. This is stated here rather than papered over with a shallow mock that would test the mock.

**`/read` is not in the nav.** Five tabs are full, and a long read is reached from the step it explains, which is the only place it is useful. The index exists so a reader who wants to browse can, and so the article page has somewhere to go back to.

## 24. Help me choose (issue #29)

**The issue asked for a three-question flow that returns one recommendation with a reason, and an AC that every `buy` action has a working chooser or an explicit "no chooser needed".** There is exactly one `buy` action in the shipped content — `m6-highchair`, "Get a high chair that is easy to clean" — with three options. So the AC is thin today. The gate is what makes it hold for the next one.

**A chooser is content, not code.** The three questions and the scored recommendation table live in `packages/content/packs/infant-month-6.json`, next to the options they point at. A clinician or an editor can change the advice without a deploy, and the content lint and the schema run over it like everything else. A chooser written as a component would have been a second place where product advice lives.

**The table is scored, not walked as a tree.** A recommendation matches on a _subset_ of the answers (`when: Record<questionId, answerId[]>`), so adding a fourth question later does not invalidate every leaf. Ties break on the number of clauses matched — the more specific recommendation wins — and then on declaration order, so the result is deterministic. `choose()` returns `undefined` when nothing matches, rather than a default that nobody chose; the caller has to handle it, and the UI has a written state for it.

**A recommendation must carry a `reason`.** The schema requires it. A recommendation with no reason is an advert, and the whole point of the flow is that the answer comes with the argument for it.

**The schema is the AC.** `ActionWithChooser` in `packages/content/src/schema.ts` is `Action.superRefine(...)` and enforces four things: only a `buy` action may carry a `chooser` or a `noChooser`; not both; a `buy` action must have one; and `chooserIssues` must be empty, which checks that every recommendation points at a real option, every `when` names a real question, every answer id exists, and no answer id is declared twice. `coreActions` is now `z.array(ActionWithChooser)`. The next `buy` action cannot ship as a bare list of three things.

**The three questions are the real decision.** Where it lives (footprint), what you want to spend (materials and years, not safety — the `why` says so), and whether it should last past three (buy once or buy twice). The four recommendations cover the combinations that actually differ; the two IKEA entries are the same chair reached from two different budgets, which is honest rather than a gap.

**A choice is a snapshot, not a pointer.** `Choice` is `{ optionId, label, at }` and `chooseOption` takes the label, so a renamed or retired option still reads correctly on the step. This is the same rule as pins and history, for the same reason: content is versioned, and a record of what a parent decided must not change when the content does.

**Choosing is not doing.** `state.choices` is separate from `state.progress`. A parent can pick the chair and still not have bought it, and the step keeps its Done button. The step says "You chose IKEA Antilop. [Change it]" and nothing else.

**`ChooserResultView` is a separate component.** The first draft rendered the answer inline inside `Chooser`, which meant the answer state could only be reached by walking three questions — so it could not be storybooked or axe-audited on its own. Extracting it also removed a `?? optionId` fallback that could never fire, because a recommendation's `optionId` is validated against the options by the schema.

**The no-match state is written, not an error.** "None of these fit." / "Your answers do not point at one of the three. That usually means the honest answer is to wait, or to ask someone who has the room in front of them." No "no results", no retry button, no suggestion to answer differently.

**What this does not do.** The `runnerUp` is one sentence, not a second card. The questions and recommendations are my content, not a clinician's, and they carry the same `reviewedBy: "Clinical review pending"` as everything else. And the mechanism has one user: a car seat, a stroller or a crib chooser would exercise it properly, and none of those actions exist yet.

## 25. Onboarding (issue #16)

**The issue asked for six steps, ninety seconds, skip where allowed, auto-detected country, and resume if abandoned, with an AC that the e2e completes in under ninety seconds and that every answer changes the first week card.** The flow had four steps and no country, no resume and no skip. It now has six, and the two ACs are measured rather than asserted.

**The AC "every answer changes the first week card" cannot hold literally for one week.** The rules that fire against shipped content are spread across the whole guide: `no-car` hides `w36-car-seat`, `not-first-baby` hides `w8-first-visit` and `w20-childbirth-class`, `staying-home` hides `m6-sitter`, `tight-budget` trims two options on `m6-highchair` and `m6-sitter`. None of them touch week 28, which is where a parent who takes the "assume I am 28 weeks" shortcut lands. The honest reading is "every answer changes the first week card **at some starting point**", and `apps/web/src/lib/onboarding.test.ts` proves it one answer at a time, at the starting point where it matters. Country is outside "every answer" because it is detected rather than asked, and because the week card's appointments come from the pack JSON, not from `appointmentsFor` — the second test in that file proves country changes the schedule and not the card.

**The `feeding` answer changed nothing, and that was a real gap.** The `formula-feeding` hide rule matches `/breastfeed|latch|milk supply|pump/i` against a step's title and `why`. `pp1-feed`'s title is "Feed the baby eight to twelve times a day" and its `why` says "builds your supply" — so the rule never fired, on any pack. Hiding the whole step would have been the wrong fix: eight to twelve feeds a day is true of a bottle too, and the step's advice about waking a baby who sleeps past three hours applies either way. The right fix was an option rule. `formula-options` trims the two lactation-consultant options from `pp1-feed` and leaves the formula option and the step itself. The `feeding` field's `effect` text changed from "Hides breastfeeding-specific steps" to "Hides breastfeeding support", because the first was not true.

**Country is detected, not asked.** A parent should not type something the device already knows, and a wrong guess is one tap to fix. `detectCountry()` reads the IANA time zone first and `navigator.language` second, because a parent in London with a US phone still lives in London. The zone list is 36 explicit US zones and 5 UK zones rather than an `America/` prefix match, because `America/Toronto` and `America/Mexico_City` are not the United States. `isCovered` reads `ENABLED_LOCALES` from the schedule module, so the country gate and the appointment schedule cannot drift apart.

**A guess the parent can see is an answer.** The first draft pre-selected the country radio from the guess but left the `country` state empty, so the parent saw an answer that was never recorded. The guess now sets the state too. It is set in the mount effect rather than during render, because the server has no `navigator` and a different zone, and a render-time guess is a hydration mismatch.

**A skipped question is not a guess.** `feeding` and `firstBaby` default to `""` rather than to `"undecided"` or `"yes"`, and `finish()` omits an unanswered field from the profile entirely. Writing a default would have made the product act on an answer the parent did not give.

**The draft lives under its own key, with a seven-day TTL.** `ninetothree.onboarding.v1` is separate from `ninetothree.v1`, because a half-finished onboarding is not the parent's state and must never reach the history export or a sync target. A draft from three months ago should not resume at "ready" with a stale date, so `readDraft` rejects anything older than a week. `completeOnboarding` and `resetAll` both clear it.

**Resume uses `useEffect`, not a `useState` initializer.** The server renders step 1, so a client initializer that read the draft would be a hydration mismatch. A `loaded` flag stops the initial mount from overwriting the draft with step 1.

**`computeStage` must not run before the date is answered.** It throws `Invalid date: ` on an empty string, and hoisting it to the top of the component made it run on the first render. It now lives in an extracted `StartingAt` component that only renders on the payoff screen.

**The ninety seconds are measured.** The e2e records `Date.now()` at the start and asserts the elapsed time at the end; it takes about 480 ms. The same test reads the stored profile back out of localStorage and asserts the three answers landed.

**What this does not do.** Country does not change the week card, because the card's appointments are content. Locale-aware escalation numbers — 911 against 999 — would be a real feature and belong to #31 and #46. The draft is plain localStorage: not encrypted, not scoped, cleared on completion and on `resetAll`.

## 26. Triage (issue #30)

**The issue asked for a rules-based decision tree with three outcomes, local emergency numbers, and offline operation, with an AC that twenty paths are clinician-reviewed, that no path says "you're fine", and that it works without JavaScript.** The tree is content, the page is a URL, and the two testable halves of the AC are enforced by the schema and the lint rather than by a promise.

**Three outcomes, and deliberately no fourth.** Every result is `emergency`, `urgent` or `watch`. There is no "you are fine" outcome, and that is a design decision rather than an omission: a tree that can tell a worried parent nothing is wrong will eventually tell the wrong parent nothing is wrong. The quietest outcome still says what to watch for and who to call if it changes. `REASSURANCE` in `packages/content/src/triage.ts` is nine regexes — "you're fine", "nothing to worry about", "don't worry", "rest assured", "it's normal", "perfectly safe", "nothing is wrong", "you're okay", "it's nothing" — and `lintTriage` reports any of them in a result's headline, body or `watchFor`. The rule applies to triage text only, not to the packs, where "normal" is a legitimate word ("that is normal and not a sign it is dropping").

**The tree is content in JSON, like the chooser.** `packages/content/triage/triage.json` holds 13 nodes, 30 results and 15 sources. A clinician can review and change it without a deploy, and the schema refuses a tree that is structurally wrong before it can reach a parent.

**The page is a URL, not a wizard.** `/triage?p=<answerId>,<answerId>` is walked by `walkAnswers`, and every answer is a link. That is what makes "works without JavaScript" true rather than claimed: the browser navigates, the server renders, and there is no client state to lose. It also means the back button works, and a parent can send the URL to a partner. `apps/web/e2e/nojs.spec.ts` walks a path with `javaScriptEnabled: false` and asserts the outcome renders.

**The schema gates on the escalation, not just on the kind.** An `emergency` result must escalate to `call-911`, `go-to-er`, `call-988` or `call-poison-control`. An `urgent` result must not be `call-911`. A `watch` result must be `call-ob-triage`, `call-pediatrician`, `call-psi` or `call-dv-hotline`, and must carry a `watchFor` list with at least one entry. `treeIssues` also refuses a duplicate id, an id that is both a node and a result, an answer pointing at nothing, and any node or result unreachable from the root.

**Thirty-one paths, and the honest reading of "clinician-reviewed".** `paths(TRIAGE)` enumerates 31 root-to-outcome paths across three roots — `me-pregnant`, `me-after-birth` and `baby` — over the AC's twenty. Clinical review cannot be delivered by a commit, so the honest version is what shipped: every result carries a required `reviewedBy` and `reviewedAt`, and a test enumerates every path and asserts each one carries a review record. The value today is `"Clinical review pending"`, the same as every pack, every article and every catalogue entry.

**`loadTriage` had a robustness bug and it was found by a test.** A malformed tree (`{ id: "x" }`) threw `tree.nodes is not iterable` from `treeIssues` before the useful message could be built, because the custom checker reads the tree before the schema has confirmed it is one. The loader now `safeParse`s first, returns on success, and only runs `treeIssues` when `root` is a string and `nodes` and `results` are arrays. It is exported so both paths are testable.

**`INSTRUCTION` is a full `Record<Escalation, string>`, not a `Partial` with a fallback.** Three of the eight escalations carry no phone number — `call-ob-triage`, `call-pediatrician` and `go-to-er` — and each needs different words: "on your discharge paperwork", "on the card from your first visit", "Go now. Do not wait for a call back." A fallback would have been a dead branch and a worse sentence.

**The trail is rebuilt from the answers, not passed through the URL.** A hand-edited `?p=` cannot show a breadcrumb for a path that was never walked, because the page re-derives the trail by walking the answers it was given.

**The phone link is derived from the number.** `TriageOutcome` renders `tel:` from `copy.phone` rather than reading `copy.href`, so a number and its dial string cannot drift apart. The `??` fallback that read `href` first was unreachable — all five numbers with a phone also carry an `href` — and removing it took `Triage.tsx` to 100% branch coverage.

**The tree is the first place four escalations appear at all.** No pack uses `go-to-er`, `call-poison-control`, `call-psi` or `call-dv-hotline` as a red flag. Two of the four are still unreachable in the tree: there is no domestic-violence branch and no poisoning branch, so `t-dv` and `t-poison` are defined sources that no result uses, and `go-to-er` is in `EMERGENCY_ESCALATIONS` but no result escalates to it. That is a content gap, recorded here rather than papered over with a branch that would have been written to satisfy a checklist.

**What this does not do.** The 30 results and 31 paths are my content, not a clinician's. `/triage` is a dynamic route because it reads `searchParams`, so it is not prerendered — fine for a page this small, but it is not static. The tree does not use the phone numbers for `call-ob-triage` or `call-pediatrician` because `ESCALATION_COPY` has none; the page says where to find the number instead. `lintTriage`'s `unreviewed` rule cannot fire on the shipped tree, because the schema already requires a non-empty `reviewedBy`; it exists for a tree loaded from somewhere other than the schema, and it is tested with a hand-built fixture.

## 27. Red-flag surfaces (issue #31)

**The issue asked for a persistent button, a drawer on the week card, and a crisis footer on mental-health pages, with an AC that help is reachable in one tap from every screen and that a red flag is never personalized away.** The button is a real link, the drawer is its panel, and the invariant is a test over every pack and every answer.

**Help is a link before it is a drawer.** The header control is `<a href="/safety">Get help now</a>`. A plain left click is intercepted and opens a drawer; a modified click — meta, ctrl, shift, alt, or a middle click — is left alone, so a new tab and a new window still work. With JavaScript off the link simply navigates to `/safety`, which is the page that lists every number and every warning sign. That is why the no-JS suite can assert the control on the week page and on onboarding: it is not a button that happens to look like a link, it is a link.

**`isPlainClick` is exported so the five ways a click can be modified are tested as a pure function.** The first version of the test clicked the anchor with each modifier and asserted `fireEvent.click` returned `true`. It passed, and it printed `Error: Not implemented: navigation (except hash changes)` on stderr after the test ended — because a modified click deliberately does not call `preventDefault`, so jsdom schedules a navigation in a `setTimeout` that fires during whichever test runs next. The guard is now a structural `ClickIntent` (`metaKey`, `ctrlKey`, `shiftKey`, `altKey`, `button`) with no DOM in it, and the stderr is gone.

**The week card's red flags stay inline, and the drawer is the persistent button's panel.** Issue #18 deliberately rejected a drawer for the week's warning signs, and that decision stands: a drawer is a thing you have to know to open, and a warning sign is the one thing on the page that must not be behind a gesture. What #31 adds is the other direction — `AppShell` takes an optional `flags` prop, `WeekView` fills it with `pack.redFlags`, and the drawer opened from the week shows that week's signs under a "This week" heading. So the issue's "drawer on week card" is satisfied without taking the flags off the card. This is a deviation from the issue's literal wording and it is recorded here rather than quietly implemented.

**A red flag is never personalized away, and that is a test rather than a promise.** `packages/rules/src/personalize.test.ts` builds a 35-profile matrix — one profile per answer for all 13 fields, plus one that fires several rules at once — and asserts, for every pack and every profile, that `personalizePack(pack, profile).pack.redFlags` deep-equals `pack.redFlags`. A second test asserts that no `hidden` or `trimmed` entry ever names a red flag id. The matrix is not a proof: a future rule that reads two fields in an unusual combination could still slip through, and the id check is the backstop.

**Loss mode is the one exception, and it is the right one.** `quietResult` strips `redFlags` along with the rest of the week, because showing a bereaved parent the pregnancy warning signs they were watching for is a real harm, and the quiet week renders no week at all. The safety page is untouched: it reads `PACKS` directly, so every flag is still listed there. A third test asserts exactly that — the quiet pack has no flags, and the packs still carry them.

**The crisis footer is on the page, not in the article.** `/read/[slug]` renders `CrisisFooter` when `article.domain === "mind"`, which today is `postpartum-mood` alone. The numbers are there whether or not the article happens to mention them, because an article about how a parent feels is the page a parent reaches at the worst moment, and the worst moment is not the time to hope the prose covered it. The copy is "Call or text 988. It is free, it is answered day and night, and calling it is not an overreaction." — the last clause is doing the work, because the reason people do not call is the belief that they are wasting someone's time.

**`HELP_NUMBERS` is one list, read by two surfaces.** The five numbers were a local array inside `/safety`. They now live in `apps/web/src/lib/help.ts` and both the page and the drawer map over them, so the two cannot disagree about which numbers exist or what they are for.

**The stage label is hidden below `sm`.** Adding a fourth control to a 320px header does not fit: brand, stage, "Get help now" and "Search" come to roughly 312px against 280px of content width. The stage is repeated in the body of every page, so it is the first thing to go. It stays in the DOM, so tests and screen readers still see it.

**Adding a header control changed the keyboard tab order, and the test that counted tabs broke.** The "whole journey is keyboard reachable" test pressed Tab twice and expected the first onboarding choice. It now tabs up to ten times until the target is `document.activeElement`. Counting tabs would break every time the header gains a control, which it just did.

**What this does not do.** The drawer is progressive enhancement, so the no-JS suite can only assert the link, not the panel. `CrisisFooter` reads `ESCALATION_COPY["call-988"]` and `["call-psi"]` at module scope and renders `href` and `phone` straight through with no guard — if a phone were ever removed from either entry the link would render empty rather than failing loudly, which is accepted for a hardcoded constant. The drawer's copy, the crisis footer's copy and the "Get help now" label are mine and unreviewed, like the rest of the product's prose.

## 28. Recall notices (issue #32)

**The issue asked for a parent who pinned or chose a product to be told when it is recalled, with an AC that a recall reaches the parent who has the thing and only them.** The feed is five real CPSC recalls, the matcher ranks three signals, and the queue is local-first.

**The feed is hand-curated, not ingested.** `packages/content/recalls/recalls.json` holds five entries, all `stop-use`, all citing a `cpsc.gov/Recalls/...` page that returns 200 and passes the redirect rule. There is no ingestion job, no polling, and no CPSC API client. A recall reaches a parent only after someone adds it to the file. This is a seed, and the PR body says so rather than implying a live feed.

**"Email if matched" is a local notice queue, not email.** There is no transport in this product yet. The notice is the record of what an email would have said: one entry per (recall, reason) pair, a dismissal that survives a reload, and a queue that only fills when the parent opens the dashboard. Calling it email would be a lie, so it is called a notice.

**Three signals, ranked, and one notice per recall.** `option` — the parent picked this exact product in a chooser — beats `step` — they pinned the step that offered it — beats `keyword` — a word in the title of a pinned step, for a recall about a category rather than a named product. A parent who pinned the high-chair step _and_ chose a chair in it sees one notice, not two: `matchRecalls` sorts the candidates by `STRENGTH` and keeps the first.

**The key carries the reason, so a dismissal is not a gag.** `recallKey` is `` `${recallId}:${matchedOn}` ``. A parent who put away "you pinned this step" still hears "you chose this product" if they later choose the exact product that was recalled. That is the difference between a queue that respects a dismissal and a queue that uses it to go quiet.

**A recall that matches nothing is a schema error.** `RecallMatches` refines on "at least one of the three arrays is non-empty", with the message "a recall that matches nothing can never reach a parent". A recall published in the future is a `recallIssues` finding rather than a schema error, because a date is a fact about the record and an empty match list is a mistake in it.

**`.default([])`, not `.optional()`, and that was a coverage fix rather than a style choice.** With `.optional()`, the `.refine` predicate contained `?.` short-circuits that no test could reach; v8-to-istanbul reported them as single-location `branch` entries with count 0 at `recalls.ts:47`. `.default([])` makes the predicate `m.optionIds.length + m.actionIds.length + m.keywords.length > 0` — branch-free — and removes three `?? []` fallbacks from `matchRecalls`. The fix for an unreachable branch is to remove the branch, not to write a test that pretends to reach it.

**A supplied `matches` in a test fixture replaces the default; it does not merge.** Merging left `actionIds: ["a-step"]` in a keyword fixture, and the step is the stronger reason, so the test silently asserted the wrong thing. Two tests failed until the helper was changed, and the helper now carries a comment saying why.

**The recall lint is narrower than the pack lint, on purpose.** `lintRecall` checks `title`, `hazard` and `action` for `absolute-claim`, `obligation` and `normative`. It does not apply `reading-level` or `unreviewed`, because a recall is an agency record, not our prose. Holding a CPSC hazard statement to a grade-8 ceiling would mean rewriting the agency's words, which is the one thing a recall must not do.

**The queue is a list, not a feed.** It only ever holds things that match something this parent pinned or chose, it never grows on its own, and putting one away is permanent. It is filled on the dashboard rather than on a timer, because a recall is something a parent looks at, not something that interrupts them. `recordNotices` is idempotent and returns early without writing when nothing is new, so a re-render or a second tab cannot double the queue and the sync effect cannot loop.

**A completed step is not a signal.** Only a pin and a choice count. A parent who marked "buy a high chair" done six months ago has a high chair, but they also have a child who has outgrown it, and a notice about a chair they no longer use is noise. Pinning is the parent saying "this is still mine".

**A withdrawn recall is dropped, not shown from the snapshot.** The notice stores the recall's title and product, but the hazard, the action and the source are read live from the feed. If a recall is removed from the feed, the notice stops rendering: a parent should not be told to stop using something because of a notice we can no longer stand behind.

**Red is used here and almost nowhere else.** A stop-use recall is the one thing in this product that is actually wrong, so it gets the reserved colour — as a 2px left border and a word, not a banner. No icon, no exclamation, no "URGENT". The severity is a word ("Stop using it", "Check yours", "Worth knowing"), the hazard is a sentence, and the action is the last thing they read.

**What this does not do.** The feed is five entries and all `stop-use`; there is no `check` or `info` recall in it, so those two severities are exercised only by tests and stories. There is no ingestion job. There is no email. The five recalls, like the nine packs and the 89 catalogue entries, say `"reviewedBy": "Clinical review pending"` — the recall lint deliberately does not check that field, so nothing in CI will notice when it is finally filled in.

## 29. Notification preferences (issue #35)

**The issue asked for email and push toggles, a frequency, pause-all and loss mode, with an AC that every toggle is honoured by the jobs.** The jobs do not exist yet. So what shipped is the thing the jobs will read: one pure function, `shouldSend`, and a settings screen that says plainly that nothing is sent.

**A toggle that quietly does nothing is worse than no toggle.** The section opens with "Nothing is sent yet. This version has no email and no push. These are the settings the first one will use." The alternative — shipping four switches that appear to control something — would leave a parent believing they had silenced a message they had not. That is the one failure mode this product cannot afford.

**`shouldSend` returns a reason, not a boolean.** `ok`, `loss`, `paused`, `off`, `quiet-hours`, `not-due`. A job that decides not to send can log why, a test can assert the specific reason rather than "false", and the settings screen has a sentence for each (`SEND_REASON_COPY`). A boolean would have collapsed six different promises into one.

**The order of the checks is the order of the promises.** Loss mode first, because a bereaved parent must never be emailed about a week they are not having — not even if they forgot they had paused. Then the parent's own off switch, then the channel, then the hour, then the cadence. The order is asserted: `shouldSend(prefs({ paused: true }), ctx({ loss: true }))` is `"loss"`, not `"paused"`.

**Quiet hours apply to push only.** An email at 3am waits in an inbox; a push at 3am wakes someone. The window wraps midnight (`21 → 8`), and `from === to` is treated as no window rather than as either nothing or everything — neither is what a parent means by "quiet overnight". The settings screen exposes it as one checkbox, not two number inputs, because a parent does not want to configure a cron expression.

**The cadence applies to the weekly message and nothing else.** An appointment reminder and a recall notice are not on a schedule; holding them back because the parent chose "once a month" would be the product deciding a recall can wait four weeks. `FREQUENCY_WEEKS` is `{ weekly: 1, fortnightly: 2, monthly: 4 }`, and `weeksSinceLast: null` — never sent — always passes, so the first message is never held.

**Off by default.** `DEFAULT_NOTIFICATIONS` has `email: false` and `push: false`. A product that has never sent anything should not start switched on. The test asserts it: with the defaults, both channels return `"off"`.

**`setNotifications` merges; it does not replace.** The settings screen changes one toggle at a time, and a replacement would silently reset the others to their defaults — a parent who turned on email and then changed the frequency would find email off again. The store test asserts the merge directly.

**Migration falls back rather than throwing.** An unrecognised frequency becomes `weekly`, an hour outside 0–23 becomes the default, and a non-boolean toggle becomes `false`. `"yes"` and `1` are not `true`. A corrupt preference is not worth an error dialog, and the same rule already governs pins, appointments and notices.

**Loss mode is read from the profile, not duplicated.** `suppressesEmail(profile)` already existed in `packages/rules` for exactly this purpose; the settings page passes it in as `loss`, and the gate takes a boolean so it stays pure and independent of the profile shape. There is one definition of "the guide is paused", and it is not in the web app.

**What this does not do.** There is no email transport, no push subscription, no service worker, and no job. `shouldSend` is called by nothing in production yet — it is called by 20 tests. The AC "every toggle is honoured by the jobs" is satisfied in the only way it can be before the jobs exist: the gate is the single function they must call, and every toggle is proven to change its answer. When #33 and #34 land, they will call it, and the tests that prove the toggles work will already be there.

## 30. Reminders (issue #34)

**The issue asked for an appointment reminder 24 hours before, a pinned reminder, and push opt-in, with an AC of timezone-correct, no duplicate sends, and quiet hours respected.** The first two are real; the third is the gate from #35, which now has its first production caller.

**"Tomorrow" is a fact about the parent's calendar, not about UTC.** `localDate(now)` reads `getFullYear`/`getMonth`/`getDate` rather than `toISOString().slice(0, 10)`. At 8pm in New York the UTC date is already tomorrow, so the naive version would tell a parent their appointment is tomorrow when it is the day after — and, worse, would raise the reminder a day early for anyone west of Greenwich. The test pins it: `new Date(2026, 9, 20, 20, 30)` is `2026-10-20`, not `2026-10-21`. The same bug existed in `apps/web/src/app/appointments/page.tsx`, which used `toISOString().slice(0, 10)` for "today"; it now calls `localDate` too.

**An appointment is a window, not a moment.** The reminder fires on the day before the window opens, not 24 hours before a time that does not exist. Inventing a 9am would put a fake appointment in a parent's head, and the schedule deliberately stores a `from`/`to` range for exactly this reason.

**The dismissal key carries the day.** `reminderKey` is `${kind}:${id}:${on}`. Putting away "your visit is tomorrow" must not silence the same appointment a week later, and a pin reminder set for a new day is a new reminder. The store test asserts that a key for a different day does not suppress the current one.

**`markReminded` is idempotent and does not write when there is nothing new.** The first timestamp wins, so a double click cannot move the record of when a parent dismissed something, and a second tab that re-renders the same reminder does not churn storage. `markReminded` returns early without calling `set` when every key is already recorded — the same rule `recordNotices` follows.

**The card is information, not a notification.** It is not gated by quiet hours or by the push toggle: a parent who opened the app is asking to see what is coming up, and hiding it because it is 11pm would be the product being coy about a fact the parent came for. What the gate decides is whether the reminder would _also_ be pushed, and that is `wouldPush`, which routes through `shouldSend` with `channel: "push"` and the local hour. Six tests cover it: push off, awake hour, quiet hour, paused, loss mode, and — importantly — that a monthly cadence does not hold a reminder back. A reminder is about a date; holding it for four weeks would be the product deciding an appointment can wait.

**A reminder is a property of the pin, not a second list.** `Pin.remindOn` is an optional ISO date, set by `setPinReminder` and cleared by passing `undefined`. Unpinning removes the reminder with it, and there is no second collection to keep in step. `resolvePins` carries the date through for both a live pin and a retired one, so a reminder survives a content rename.

**The date field is a native `<input type="date">`.** No calendar widget, no time picker, no timezone selector. A parent picks a day; the dashboard says so on the morning of it. The control is a button that reveals the field, so a pin row is not permanently taller than its content.

**What this does not do.** There is no push transport and no service worker, so `wouldPush` is called by nothing in production — it is called by six tests, and it is the function a future job will call. The card is the delivery mechanism in this version, and it is honest about that: it says "Coming up", not "we sent you a notification". The AC "no duplicate sends" is satisfied for the card (a dismissal survives a reload, proven in e2e) and for the future job (the key is recorded before anything would be sent).

**Verification.** 28 tests for `reminders.ts` (100% lines, branches, functions, statements), 7 for `appointments.ts` (100%), 8 for `ReminderCard.tsx` (100%), 6 new for `PinList.tsx` (100%), 3 for `pins.ts`, 17 new store tests. 6 e2e tests in `e2e/reminders.spec.ts`, one axe run on the dashboard with both a reminder and a pin reminder showing, 3 stories. Full gate: 1,284 unit tests, 74 chromium e2e, 82 storybook stories, 135 links none broken none moved, Lighthouse 1.0 accessibility on all seven URLs.

## 31. The weekly email (issue #33)

**The issue asked for a React Email template, a per-timezone send, idempotency, and one-click unsubscribe, with an AC of three actions plus a partner card plus a red flag, no send after a loss, and no re-engagement drips.** All three are real. What is not real is a transport: there is no mail server in this version, so the email is a model, a template and a preview, and the preview says so in its first sentence.

**A reason, not a boolean.** `weeklyEmailReason` returns one of `ok`, `not-onboarded`, `no-stage`, `no-pack`, `nothing-left`, or one of the six `SendReason` values from the gate. The same shape as `shouldSend`, for the same reason: a parent who opens the preview and sees nothing deserves to know which of ten things stopped it, and a job log that says `false` explains nothing. `EMAIL_REASON_COPY` is the one place those sentences live, so the page and the log cannot drift.

**`null` in five cases, and each one is a promise.** Not onboarded, no stage, no pack for this week, the gate said no, and — the one that matters most — **nothing left to do**. An email that says "you're all done" is a re-engagement drip wearing a friendly face. The test asserts it: with all three actions settled, `buildWeeklyEmail` returns `null` and the reason is `nothing-left`.

**No re-engagement drips by construction.** There is no function that takes a "last seen" date, and there is no parameter that could become one. The email is always about the week the parent is in _now_: `resolve` computes the stage from `today` and nothing else. A test proves that a parent who has not opened the app in a year gets the email for the week they are actually in, not a "we miss you".

**The subject and the week label use `stageLabel(stage)`, not `pack.title`.** `findPackForStage` returns the most recent pack at or before the stage, so a week-30 parent reads the week-28 pack. Heading that email "Week 28" would be a lie about where the parent is, and the lie would be in the subject line. The label is the parent's week; the pack is only the source of the words.

**The key is `packId:YYYY-MM-DD`.** A retry after a success is refused — `sendWeeklyEmail` returns `already-sent` without calling the transport. A transport that throws leaves the email sendable, because the key is recorded by the caller _after_ a successful send, not before. Both paths are tested against a fake transport.

**8am in the parent's zone, not 8am UTC.** `nextSendAt` converts a wall-clock hour to an instant with two offset passes, because the offset at the guessed instant can differ from the offset at the real one — that is exactly what a DST boundary is. The test pins it: 8am on 2026-10-31 in New York is 12:00Z (EDT) and 8am on 2026-11-02 is 13:00Z (EST). A half-hour zone (`Asia/Kolkata`) and the midnight-reported-as-24 quirk are covered too. At exactly the send hour the send has already happened, so it rolls to tomorrow: sending twice is worse than sending late.

**The unsubscribe link is visible in the body.** "You get this because you asked for it. Turn it off — one click, no questions." A link a parent has to hunt for in a grey footer is not one click. It goes to `/settings#notify-heading`, which is the same section the toggle lives in.

**No images, no tracking pixel, no logo.** A parent reading at 6am on a phone should see words. The red flag is a 2px clay left border and a word — never a banner, an icon, or "URGENT".

**Two renderers, one model.** `src/emails/WeeklyEmail.tsx` is the transport artifact: hardcoded hex, no app CSS, because an email has to carry its own styles. `src/components/EmailPreview.tsx` is the product surface: app tokens, app type. Both read the same `WeeklyEmail`, so the words cannot drift; only the styling differs, and it has to.

**A bug this found.** The onboarding shortcut "assume I am 28 weeks" computed its due date from `new Date().toISOString().slice(0, 10)` — the UTC date — while every other surface uses `localDate`. In Los Angeles after 5pm the UTC date is already tomorrow, so a brand-new parent landed on **week 27** and read the week-20 pack. The e2e test caught it because the preview said "WEEK 27" where the test expected "Week 28". `OnboardingFlow.tsx` now calls `localDate` too, which is the third place that bug has been fixed.

**What this does not do.** There is no transport and no server-side store. `sendWeeklyEmail` is proven against a fake; the preview page is the delivery mechanism in this version, and it says so. `@react-email/components` 1.0.12 is flagged deprecated by pnpm and should be checked for a maintained successor before the email ships for real.

**Verification.** 36 tests for `email.ts` (100% lines, branches, functions, statements), 8 for `WeeklyEmail.tsx` (100%), 9 for `EmailPreview.tsx` (100%). 7 e2e tests in `e2e/email.spec.ts`, 2 axe runs on `/email` (with an email and with nothing to send), 4 stories. Full gate: 1,337 unit tests, 83 chromium e2e, 86 storybook stories, 135 links none broken none moved, Lighthouse 1.0 accessibility on all seven URLs.

## 32. Pregnancy, week by week (issue #47)

**The issue asked for 39 pregnancy packs, three actions each, red flags, sources and US appointments, with an AC of "all validate; clinician sign-off; 0 broken links".** Two of the three are met. The third cannot be met by an agent, and this section says so plainly rather than quietly: every pack carries `"reviewedBy": "Clinical review pending"`.

**Thirty-three packs written, to the same schema and the same lint as the first six.** Weeks 4 to 42 now all exist — 39 packs, no gaps. Each has one essential action, at most three core actions, at least one red flag, and at least one source. The voice is the voice the first six established: short sentences, no promises, no obligations, and a red flag that names a phone number where a phone number is the answer.

**The lint caught six sentences, and all six were rewritten rather than excused.** `w11` "how often you need to pee" → "how often you pee". `w19` "when you have to file" → "the filing deadline". `w21` "people with no risk factors" → "people with none of the usual risk factors". `w31` "It is not a decision you need to make now." → "That conversation can wait until then." `w32` "You are already resting when you need to." → "You already rest when you are tired." `w37` "Rest more than you think you need to" → "Rest more than feels necessary". Three of the six were in `skipIf` or `title`, which is why the lint reads those fields too.

**`check-links.mjs` found two dead URLs in the new content, and one of them was hiding in an option.** `dol.gov/agencies/whd/state/paid-leave` 404s in `pregnancy-w19`, both as an option and as a source; the canonical page is `dol.gov/agencies/wb/featured-paid-leave`. The `pregnancy-w5` quitline URL was dead in `coreActions[0].options`, not in `sources` — a `sources`-only patch silently did nothing, and the fix was a recursive walk over the parsed JSON. Every deeper `smokefree.gov` path 404s, so the option is now labelled "SmokeFree.gov" and the phone number moved into the detail: an honest label for the URL it actually points at.

**The real bug was that 33 validated packs were invisible.** `packages/content/src/registry.ts` was a hand-maintained list of nine explicit JSON imports. Adding a file did nothing until someone remembered to add an import, and nobody had. The build said so in the only place it could: `/week/[id]` prerendered **9 paths**, not 42. `scripts/gen-registry.mjs` now generates the registry from `packs/*.json`, sorted by kind then stage, and `pnpm content:registry:check` fails if the file on disk has drifted. It is wired into the `verify` CI job, because a check that only runs when someone remembers is the same bug with extra steps.

**A search bug the new content exposed.** `scoreTerm` used `doc.keywords.includes(term)` and `doc.title.toLowerCase().includes(term)` — raw substring checks. So "aid" matched "paid", and a search for "legal aid" returned "Check what your insurance covers" and "Work out your leave, in numbers" instead of LawHelp.org. Both substring branches are gone; matching is now word-prefix, so "screen" still finds "screening" and "aid" no longer finds "paid". The catalogue entry for LawHelp.org also said "Free legal **help** by state", which is why the fix needed a content change as well as a code change.

**A second search bug, found by a test that was about something else.** The e2e test for the empty state searched "stroller" and expected nothing. It got Braxton Hicks. `similarity("stroller", "stronger")` is 0.556, and the fuzzy floor was 0.55 — so a parent looking for a stroller was told about contractions. The floor is now 0.62, which is the smallest value that separates a real typo from a different word: "vacinne" for "vaccine" is 0.625, "gloucose" for "glucose" is 0.706, "stroller" for "stronger" is 0.556.

**A content duplication the search exposed.** Weeks 15 and 20 both had an action titled "Book your anatomy scan". At week 20 the scan is due, not bookable, and the week-20 action's own detail described having it. It is now "Go over your anatomy scan results" — the thing week 20 actually needs, and the thing every later appointment refers back to.

**Four e2e tests failed, and all four were stale premises rather than product bugs.** The catch-up window at week 28 is weeks 25–27, which now have real packs, so the test's expected week-20 heading was gone. `nextPack(w28)` is now `w29`, not `w36`, so the "re-personalizes without a reload" test walks forward instead of hopping once. "ultrasound" now returns five documents at the same score, so the anatomy-scan link needed the new title. And "stroller" needed the fuzzy floor fixed before the empty state could appear at all. Each was rewritten to assert the property it was always about, not the content that happened to be there.

**What this does not do.** Clinical sign-off. Every pack says `"reviewedBy": "Clinical review pending"`, and no agent can change that. The packs are written to the schema, pass the lint, cite verifiable sources, and read at grade 4.6–7.4 — but a clinician has not read them. The postpartum, infant and toddler packs are still only three; months 0–36 is the next content gap, and it is why the registry is generated rather than hand-written.

**Verification.** 42 stage packs valid, zero lint findings. 137 links checked, none broken, none moved (4 bot-blocked, unchanged). 1,339 unit tests (content 494, rules 121, ui 53, web 671). 83 chromium e2e, 86 storybook stories, Lighthouse 1.0 accessibility on all seven URLs. `/week/[id]` prerenders 42 paths.

## 33. The first year (issue #48)

**The issue asked for 14 daily packs, 11 weekly packs and 9 monthly packs, with an AC of "all validate; clinician sign-off; vaccine schedule correct for the US (CDC)".** The vaccine schedule is correct and cited. Clinical sign-off is not met, and cannot be by an agent. And the "14 daily packs" are unreachable: `computeStage` never produces `unit: "day"`. The delivered shape is the shape the stage model actually has — **postpartum weeks 1–12 and infant months 3–12**, 21 packs, of which 8 already existed.

**Twenty-one packs, and the stage model decided the shape.** `packages/rules/src/stage.ts` gives postpartum weeks 1–12 (`safeDays < 84`), then infant months 3–12, then toddler from month 13. There is no daily stage and no month 1 or 2 — a parent at 60 days is on postpartum week 9. So the work was weeks 2–12 (11 packs) and months 3–12 (10 packs), and the issue's "daily" cadence is a blueprint that the implementation did not adopt. This section says so rather than quietly shipping a different number.

**One pack was deleted, because it was unreachable.** `infant-month-2` had `stageIndex: 2`, and `computeStage` clamps infant to `Math.max(3, months)`. `findPackForStage` returns the most recent pack at or before the stage, so at month 3 it returned month 3 and never month 2. The pack was reachable only by typing its URL. Its content — the two-month visit, safe sleep, the crying peak — is now covered by postpartum weeks 8 and 9, which is where a parent at that age actually is. Deleting it meant repointing one article (`articles/safe-sleep.ts`), two recall matches (`recalls/recalls.json`), five search expectations and one e2e route list at `pp4-safe-sleep`, which is the same advice in a stage a parent can reach.

**The schema caught two duplicate ids and one long title, and the lint caught nothing.** Duplicate ids across `coreActions` and `redFlags` are the most common failure when writing packs in bulk — `pp3-mood` and `pp5-bleeding` each appeared twice — so every red flag now carries a `-flag` suffix. `postpartum-week-8`'s third action title was 61 characters against a 60-character ceiling. The lint found zero findings across all 21 packs, which is the first batch where that has been true; the six rewrites in #47 taught the voice well enough that the new copy did not trip it.

**The packs were built from a script, not by hand.** `/tmp/mk.py` holds `src()`, `opt()`, `act()`, `flag()`, `know()`, `appt()` and `write()`, and three batch files assemble the packs as Python dicts. Twenty-one hand-written JSON files is twenty-one chances to mistype an `accessed` date or forget a `-flag` suffix; a builder that enforces the shape and a batch that can be re-run after a fix is the difference between one correction and twenty-one.

**Every source URL was already verified, and none of them moved.** The 21 packs cite 30 distinct URLs, all of which were probed in earlier issues. `check-links.mjs` reports 136 links, none broken, none moved, 4 bot-blocked and unchanged. No new host was introduced, which is deliberate: a new pack is not a reason to add an unverified citation.

**The registry did its job.** `pnpm content:registry` regenerated `registry.ts` to 61 packs, and `/week/[id]` now prerenders 61 paths. This is the first content issue where the registry was not the bug, which is the point of generating it.

**What this does not do.** Clinical sign-off. Every pack says `"reviewedBy": "Clinical review pending"`. The vaccine schedules are cited to CDC and match the US schedule at four and twelve months, but a clinician has not read the copy. Toddler months 13–36 are still a single pack, and that is the next content gap.

**Verification.** 61 stage packs valid, zero lint findings. 136 links checked, none broken, none moved. 1,339 unit tests (content 494, rules 121, ui 53, web 671). 83 chromium e2e, 86 storybook stories, Lighthouse assertions pass on all seven URLs. `/week/[id]` prerenders 61 paths.

## 34. Toddler months 13–36 (issue #83)

**The guide ended at the first birthday, and nobody had noticed.** #47 completed pregnancy and #48 completed the first year, and between them the corpus reached 61 packs. There was no toddler pack at all — not one. A parent whose child turned one stayed on `infant-month-12` forever, because `findPackForStage` returns the most recent pack at or before the stage and month 12 was the most recent pack there was. The only place this showed up was `email.test.ts`, whose `no-pack` test used a toddler stage as its example of a gap. That test was the bug report, and it had been passing for two issues.

**Twenty-four packs, one per month, months 13 to 36.** `computeStage` gives `kind: "toddler"` from month 13 with `unit: "month"` and no upper clamp, so the cadence is monthly and the last pack is month 36. Each pack has three core actions, at least one red flag, and sources cited to CDC's _Act Early_ milestone pages and AAP's _HealthyChildren_ toddler indexes. The vaccine and screening anchors are the 15-month and 18-month visits, the 24-month visit with its second autism screen, and the 30-month and 36-month developmental checks.

**The guard that would have caught it is now a test.** `loader.test.ts` has a new block, "the corpus covers every stage a parent can be in", which walks pregnancy weeks 4–42, postpartum weeks 1–12, infant months 3–12 and toddler months 13–36 and asserts `findPackForStage` returns something for every one. It also asserts that a parent at month 48 gets the month-36 pack rather than nothing, which is the intended fallback rather than a gap. A content issue that leaves a hole now fails a unit test instead of waiting for a parent to find it.

**The `no-pack` reason is now unreachable with the real corpus, and the test says so.** Every stage a parent can be in has a pack, so `weeklyEmailReason` can no longer return `no-pack` from `PACKS`. The branch is still a real guard — `findPackForStage` returns `undefined` for an empty list — so the test now passes `packs: []` and asserts the guard fires. Deleting the branch would have been the other option; keeping it and testing it honestly is better, because a build with no content should send nothing rather than crash.

**One e2e test had a stale premise, and the fix was to pick a real question.** "search says nothing is here without saying 'no results'" used `stroller` as its example of a query with no matches. The toddler packs mention a stroller in three `you.body` paragraphs, so the query now returns three real results. The test was not wrong about the empty state; it was wrong about the corpus. It now searches `piano lessons`, which is a real thing a parent of a toddler asks and which the guide genuinely does not answer.

**A product-level guard was added too.** A new e2e test onboards a parent whose child is 800 days old and asserts the week page shows **Month 26** and the month-26 action, not the month-12 pack. The unit test proves the corpus is complete; this proves the product reads it.

**Every source URL was already verified.** The 24 packs cite 16 distinct URLs, all probed in the #83 research pass: the five CDC _Act Early_ milestone pages (15 months, 18 months, 2 years, 30 months, 3 years), `cdc.gov/oral-health/`, and nine `healthychildren.org` sub-indexes. Every guessed `healthychildren.org/.../toddler/Pages/<Topic>.aspx` URL 404s — the real pages are the sub-indexes (`toddler/fitness/`, `toddler/nutrition/`, `toddler/toilet-training/`), which is worth knowing before writing the next content issue. `check-links.mjs` reports 149 links, none broken, none moved, 4 bot-blocked and unchanged.

**The schema and the lint caught nothing, for the second batch running.** No duplicate ids, no over-length titles, no lint findings across 24 packs. The `-flag` suffix convention on red-flag ids and the `tNN-appt-*` prefix on appointment ids were applied from the start, and the voice from #47 and #48 held. The one thing that did break was Python: a quoted phrase inside a double-quoted string, the same mistake as `b5.py`. The fix is to drop the inner quotes.

**What this does not do.** Clinical sign-off. Every pack says `"reviewedBy": "Clinical review pending"`. The milestone anchors are cited to CDC and the visit schedule to AAP, but a clinician has not read the copy. The guide now ends at the third birthday, which is where the product said it would end.

**Verification.** 85 stage packs valid, zero lint findings. 149 links checked, none broken, none moved. 1,344 unit tests (content 499, rules 121, ui 53, web 671). 84 chromium e2e, 86 storybook stories, Lighthouse assertions pass on all seven URLs. `/week/[id]` prerenders 85 paths.

## 35. The link library (issue #49)

**Eighty-nine places to go became two hundred and fifty-one.** The catalogue was the thinnest part of the product: a parent reading "buy a car seat" had four gear links to choose from, and a parent looking for a milestone page had one. The issue asked for 250 entries, three price tiers where a tier is meaningful, an affiliate flag, and a `last_checked` date. The catalogue is now 251 entries across seven files — 104 authoritative, 53 gear, 28 extra, 27 apps, 14 community, 14 services, 11 books.

**Every URL was probed before it was written down.** A node `fetch` prober with a Chrome UA, eight at a time, twenty-second timeout, printing status, final URL and page title. Roughly 150 candidates were checked and about 40 were rejected: `gracobaby.com`, `britaxusa.com`, `ergobaby.com`, `thule.com`, `stokke.com`, `willowpump.com`, `huggies.com`, `oxo.com`, `parents.com`, `todaysparent.com` and `lilynicholsrdn.com` all return 403 or refuse the connection; `wayfair.com` rate-limits; `grabease.com` and `glowbaby.com` return 402; `healthline.com/parenting`, `whattoexpect.com/community/`, `acf.hhs.gov/ocs/programs/ccdf`, `osha.gov/pumping-breast-milk`, `fda.gov/medical-devices/breast-pumps` and `cdc.gov/vaccines/parents/index.html` are 404. `curl` and node `fetch` disagree on CDC, so node `fetch` is the arbiter.

**Reddit cannot be linked at all.** `reddit.com/r/*` returns 200 with a "Prove your humanity" page, and `old.reddit.com/r/*` redirects to `/login/?reason=lor2&dest=...` — a different path, which the redirect rule correctly reads as a move. Every parenting subreddit was dropped. The community section is forums and organisations that serve a real page to a non-browser client.

**Three domains had been reassigned, and one of them was a book.** `aquaphor.com` is now a water-filter company. `diono.com` redirects to an Amazon storefront. `fabermazlish.com` redirects to `howtotalkworkshops.com`, so the entry now points at the destination and the publisher says "How To Talk Workshops". This is the same class of bug as the Penguin Random House IDs found in #9: a 200 is not proof the link is right, and the redirect check is what catches it.

**Six domains were parked, and the local probe said 200 for every one of them.** CI failed the Links job on two URLs with "fetch failed" — `theyesbrain.com` and `shadesofblue.org` — while both returned 200 from a laptop. They resolve to the same two IPs (`15.197.148.33`, `3.33.130.190`) with fresh GoDaddy DV certificates, and the body is one line: `<script>window.onload=function(){window.location.href="/lander"}</script>`. That is a GoDaddy/Afternic parking page. The runner's "fetch failed" was the parking host resetting datacenter connections; the laptop's 200 was the parking page itself.

Chasing that signature through the whole catalogue found four more: `mush.app`, `emilyoster.com`, `spectra-baby.com` and `thinkbaby.com`. All six had been recorded as verified, because the prober printed `200` and an empty title and I read the status and not the title. **This is the third time a 200 has not been proof the link is right, and the first time the misleading probe was the local one.**

The checker now reads the body of any 200 whose declared length is under 2 KB and fails the link if it contains a `/lander` redirect. The first attempt matched any `window.location.href` and produced seven false positives, including `cdc.gov/lead-prevention/`, which is a legitimate meta-refresh to `/lead-prevention/about/index.html` — so the pattern is narrowed to the parking host's exact destination rather than the technique.

Three entries were repointed and three were removed. `spectra-baby.com` → `spectrababyusa.com`, the brand's actual US site. `thinkbaby.com` → Lifefactory, the same idea (glass, not plastic) from a company that still has a site. `theyesbrain.com` → the author's books page, the same rule that fixed the Penguin Random House IDs. `emilyoster.com` and `mush.app` were **deleted rather than replaced**, because `parentdata.org` is already an entry for the same author and `peanut-app.io` already covers meeting parents nearby — two entries for one thing is one too many. `shadesofblue.org` was deleted for the same reason: the need it served, stories from parents who had postpartum depression, is already covered by `bluedot-project` and `black-mamas-matter`.

A seventh site, `themom.co`, went down between the probe and the final run — a connection timeout, not a parking page — and was replaced with MOMS Club, which makes the same promise: local chapters that meet in the daytime with the children in the room. Mocha Moms was the first replacement and the runner could not reach it either, so the entry went to a host behind a CDN.

**A single host can still fail the job, and a re-run is the right answer.** The first green run after the fixes failed on `drdansiegel.com` with "fetch failed" from the runner and 200 from a laptop. That host had passed nine consecutive Links runs, so it was an outage, not a block: the re-run passed in 47 seconds. The checker already retries twice with a fresh connection. A host that fails all three attempts and then passes on a re-run is down, not wrong, and the job is designed to be re-run rather than to be made tolerant of a host that might genuinely be gone.

Three real gaps were filled to keep the count at 251: Head Start and Early Head Start (`headstart.gov`, free childcare for families who qualify on income, and the catalogue had no Head Start link at all), Crisis Text Line (a text option for a parent who cannot make a phone call), and Boot Camp for New Dads (new fathers showing expectant fathers how it goes, in person — the catalogue's weakest area).

**Three validation failures, all in the generator scripts rather than the content.** The `add*.py` helpers passed a `(from, to)` tuple as both `stages.from` and `stages.to`, so both became arrays; a repair pass takes `from[0]` and `to[1]`. `ican` was given `domains: ["health-parent", "community"]`, and `community` is not a `Domain` — it is a link _type_. And `uslca` and `ican` were added to both `authoritative.json` and `services.json`; a cross-file duplicate detector now runs before validation. None of these were content mistakes, which is the point: the schema caught all three.

**Three search queries regressed, and each was resolved on its merits.** `milestones` stopped returning the CDC milestone index because eleven milestone pages all scored 15 and the alphabetical tie-break put "Milestones by 1 year" first. The tie-break is now `score desc || title.length asc || title.localeCompare`, on the reasoning that a shorter title is a broader page — "Milestones by age" beats eleven "Milestones by N months" pages. `aap` stopped returning HealthyChildren because the root entry's publisher was "American Academy of Pediatrics", which contains no "aap"; the publisher now reads "American Academy of Pediatrics (AAP)", and a separate `aap.org` entry titled "AAP — American Academy of Pediatrics" was added so the acronym a parent types is in a title. `feeding` now returns the CDC formula-feeding page rather than the postpartum feeding step, because a title match on the bare word is a legitimate answer; the expectation was updated rather than the content.

**The disclosure is a sentence, not a banner.** `LinkCard` renders "We earn a commission if you buy through this link. It does not change what we recommend." in `text-ink-faint` when `affiliate` is true, and nothing at all when it is false. No icon, no "AD", no coloured strip — the calm rules apply to disclosures too. The schema already forbids `affiliate: true` on anything but a `commercial` type, so a charity or a government page cannot be marked as earning us money. All 251 entries are currently `affiliate: false`, so nothing is undisclosed; the affordance exists and is tested in both directions.

**`last_checked` is on every card, as "Checked October 20, 2026".** The date is formatted with `T12:00:00` appended so a timezone west of UTC cannot show yesterday. Whether a parent should see this rather than only an editor is a judgement call the issue did not settle; the requirement was explicit, so it is visible.

**The three price tiers are a filter, not a new field.** `cost` already had `free`/`$`/`$$`/`$$$`/`varies`, and the gear entries deliberately include a `$`, a `$$` and a `$$$` option for car seats, strollers, carriers, pumps, sleep sacks and diapers. `/library` gained a "What can you spend?" select that narrows to one tier, so a parent who can spend nothing sees only the free things. The page's own claim was softened to match: "Nothing is here because someone paid for it. Where a link earns us a commission, the card says so."

**What this does not do.** Clinical sign-off. Every entry says `"reviewedBy": "Clinical review pending"`. The commercial entries are brands whose products were not tested — the `why` says what the product is known for, not that it is the best. `book-how-to-talk` is the one entry whose destination cannot be verified from a non-browser client, because Simon & Schuster returns 403 to everything.

**Verification.** 85 stage packs valid, 251 catalogue entries pass the same lint, zero findings. 287 links checked, none broken, none moved, 4 bot-blocked and unchanged, and no parked domains. 1,348 unit tests (content 500, rules 121, ui 53, web 674). 85 chromium e2e, 87 storybook stories, Lighthouse assertions pass on all seven URLs. `/week/[id]` prerenders 85 paths.

## 36. Offline (issue #42)

**The product now installs, and it opens on a train.** A manifest, four icons, a hand-written service worker, an offline note on every page, an install prompt in Settings, and a static fallback page. The acceptance criterion was "airplane mode shows the current week and triage; no stale safety content", and the second half is the hard half.

**A Next.js route cannot be the offline fallback, and finding that out cost a debugging cycle.** The first version had `src/app/offline/page.tsx` and the worker served its HTML for any navigation that failed. Offline, `/read/glucose-test` returned 200 and the body was **"Application error: a client-side exception has occurred"**. The reason: serving `/offline`'s HTML for a different URL means the browser needs `/offline`'s JavaScript chunks, and those chunks were never precached — a chunk that fails to load turns the page into Next's error boundary. That is the exact opposite of what an offline page is for.

The fallback is now `public/offline.html`: no JavaScript, no build stylesheet, inline CSS with the design tokens copied as hex. It cannot throw. It is the same trade `WeeklyEmail.tsx` makes, and it carries the same debt — if a token changes, this file does not follow.

**The worker's one rule: a navigation is network-first, always, with no timeout.** The cache is a fallback for when the network is gone, never a shortcut for when it is slow. A timeout would mean serving a cached safety page to a parent who is online, which would make "we checked this" a lie. A slow page is better than a stale safety page. `/_next/static/*`, `/fonts/*` and image extensions are cache-first, because they are content-hashed and a cached copy can never be the wrong copy.

**Only a 200 is cached.** A 404 or a 500 written into the cache would be served back to a parent offline as though it were the page.

**`install` fetches each precache URL individually rather than calling `addAll`.** `addAll` rejects the whole install if one URL fails, which would leave a parent with no worker at all because a single icon 404'd.

**The safety page and the triage tree say something different when offline.** `AppShell` takes a `safetyContent` prop, and the note reads "You are offline. These numbers are always right. Anything added to this page since you last opened it is not here." That is the honest answer to "no stale safety content": offline the content _is_ a copy, and the product says so rather than pretending otherwise. Everywhere else the note is one line — "You are offline. This is the copy saved on your device." — in `text-ink-faint`, `role="status"`, no banner, no icon, no red. Being offline is not an error; it is a fact about the train.

**The worker registers only in a production build.** Registering in development caches the dev server's HTML, and every subsequent edit is served from that cache until someone clears it by hand. A failed registration is swallowed: the app works without a worker, it just does not work offline, and a toast saying so would be worse than silently not having it.

**The install prompt lives in Settings and has no dismissal state.** It is not a modal and not a nag; a parent who does not want it scrolls past. iOS has no `beforeinstallprompt`, so the only honest thing there is the Share → Add to Home Screen instruction. `display: "standalone"`, not `"fullscreen"` — a parent still wants the status bar, because the status bar is where the time is.

**The icons are committed PNGs, not generated at build time.** `sharp` is not resolvable from the repo root or from `apps/web`, and no SVG rasterizer is installed on this machine except macOS `qlmanage`. Generating once with `qlmanage` and `sips` and committing the result means the build has no image dependency and CI needs no extra tool. `maskable-512.png` is a separate full-bleed render with the glyph scaled to 0.8 around the centre, so it survives a circular mask; `apple-touch-icon.png` comes from the same render because iOS composites transparency on black.

**Two components were split in half so Storybook could render them.** `OfflineNote` and `InstallPrompt` read browser state, so a story of either would render `null` in a browser that is online and not installable — and the storybook spec waits for `#storybook-root > *`, so a `null` story times out. Each is now a presentational half (`OfflineLine`, `InstallCard`) that takes its state as a prop, plus a stateful wrapper. No `play` function fakes a browser global.

**`page.waitForFunction` with an `async` predicate returns the truthy Promise immediately instead of awaiting it.** The service-worker registration test passed vacuously for one run because of this. It is now `expect.poll(() => page.evaluate(async () => ...), { timeout: 30_000, intervals: [200, 500, 1000] })`, which also requires `/offline.html` to be in the cache before it returns true.

**What this does not do.** There is still no push transport, so the worker caches and serves but never wakes a parent. There is no update prompt: a new deploy installs a new worker and `skipWaiting()` takes over immediately, which means a parent mid-session could get a new worker under an old page. `sw.js` has no unit test — it is a plain script in `public/`, outside the TypeScript build, so the offline e2e suite is the only proof it works. The `beforeinstallprompt` path cannot be exercised in Playwright, because headless Chromium does not fire it without a real installability check; only the `ios` and `none` branches are reachable in e2e, and the `prompt` branch is covered by unit tests and Storybook.

**Verification.** 85 stage packs valid, 251 catalogue entries, zero findings. 1,372 unit tests (content 500, rules 121, ui 53, web 698). 94 chromium e2e, 91 storybook stories, 287 links none broken none moved, Lighthouse assertions pass on all seven URLs. `/week/[id]` prerenders 85 paths.

## 37. Triage content (issue #50)

**The acceptance criterion was already met, and the tree was still wrong.** Issue #50 asked for "20 red-flag paths, clinician-reviewed, with local numbers", and the shipped tree had **31** root-to-outcome paths. Counting paths would have closed the issue. Reading the first question would not have: it offered three answers — me and I am pregnant, me and I have given birth, the baby — and **nothing for a child past their first birthday**. A parent of a two-year-old who had swallowed a button battery had no path at all. The guide covers thirty-six months; the safety tree covered twelve.

**The tree went from 13 nodes and 30 results to 29 nodes and 67 results, and from 31 paths to 69.** Seventeen new sources, all probed live. The new branches:

- **Pregnancy** — a new `pregnant-other` node behind the existing "something else" answer, covering preterm contractions, waters breaking, severe abdominal pain, vomiting that will not stay down, and a suspected urinary tract infection.
- **After birth** — a new `postpartum-other` node covering mastitis, a caesarean wound, a painful swollen leg, and not being able to pee.
- **The baby** — `baby-feeding`, `baby-vomit`, `baby-other`, `baby-head` and `baby-jaundice`, covering green vomit, dehydration, a bang to the head, jaundice after the first week, and a cord that looks infected.
- **A child** — a whole new branch: `child-what`, then `child-swallowed`, `child-breathing`, `child-head`, `child-fever`, `child-skin`, `child-burn`, `child-rash` and `child-swelling`.

**The six-answer cap forced two-level restructures rather than new answers.** `pregnant-what`, `postpartum-what` and `baby-what` were all already at the schema's maximum of six answers, so each new branch had to hang off an existing "something else" answer rather than sit beside it. That is the right shape anyway — a first question with nine answers is a menu, not a question — but it means the next expansion has the same constraint.

**Three results were deliberately not reused for the child branch.** `urgent-fever-symptoms` says "refusing feeds", `watch-fever-older` says "older baby", and `watch-rash` says "in a baby who is feeding and alert". All three are true of a baby and wrong for a two-year-old. Child-specific variants were written instead. Reusing a result because the escalation matches is how a tree starts telling a parent of a toddler to watch for a symptom a toddler cannot have.

**A Python dict cannot hold two keys for the same node, and that is how the first run failed.** The expansion script rewired four answers through a `REWIRE` dict, and two of the four were for `baby-what` — so the second silently overwrote the first, `baby-what.feeding` was never rewired, and six results became unreachable. `treeIssues()` caught it: `"baby-feeding" cannot be reached from the root`, six times. The fix was a list of tuples, not a dict. The validator is the reason this was a five-minute bug instead of a shipped dead branch.

**A new guard test states the product rule, not the schema rule.** `treeIssues()` already fails the build if a node is unreachable, so the reachability check is the real guard. What it cannot say is _why_ the first question matters. The new test in `triage.test.ts` asserts that the root's answers reach `pregnant-what`, `postpartum-what`, `baby-what` **and** `child-what`, with a comment explaining that the first question is the only one every parent sees and therefore the only place a whole stage of childhood can go missing. Removing the `child` answer makes the tree fail to load entirely — fifteen unreachable nodes — which is the proof that the guard has teeth.

**Two product-level e2e tests, and one axe test.** `"a parent of a two-year-old can find the path for something swallowed"` walks the tree from `/triage` by clicking, and asserts the outcome is "Go to the emergency department now." with a `tel:911` link. `"a swallowed medicine sends a parent to Poison Control, not to a search engine"` deep-links `/triage?p=child,swallowed,medicine` and asserts the headline names the number and the link's `href` is `tel:18002221222`. The axe test runs on the same deep link, because a safety outcome is the one page where a contrast failure is not cosmetic.

**A pre-existing e2e flake was found and fixed on the way.** `"changing a setting re-personalizes the week without a reload"` failed once, then passed in isolation. The cause was a bare `for` loop clicking "Next →" ten times: `click()` resolves when the click is dispatched, not when the next page renders, so under load a second click lands on the same page and a hop is lost. Ten clicks produced seven navigations and the test landed on week 35. It is now a hop-by-hop loop that awaits each URL. This is a general Playwright lesson, not a one-off — any multi-hop click loop needs the assertion inside it.

**Every new source URL was probed before it was written.** Seventeen new sources, all 200: ACOG's preterm labor, morning sickness and caesarean pages; `womenshealth.gov`'s urinary tract infection page (bare host — `www.` redirects); Poison Control; and nine `healthychildren.org` pages, of which the sub-indexes (`injuries-emergencies`, `abdominal`, `chest-lungs`, `allergies-asthma`, `ear-nose-throat`, `fever`, `skin`) all resolve and **every guessed article path 404s** — `Burns.aspx`, `Dehydration.aspx`, `Vomiting.aspx`, `Anaphylaxis.aspx`, `Button-Battery-Injuries.aspx` and nine more. The sub-index is the honest citation when the article does not exist.

**What this does not do.** Clinical sign-off is still pending: all 67 results say `"reviewedBy": "Clinical review pending"`. `lintTriage` checks only the reassurance rule and a non-empty `reviewedBy` — triage bodies are not held to the reading level or the obligation rule, so the voice rules are enforced by review, not by CI. `TriageResult` has no `phone` field; every number comes from `ESCALATION_COPY`, which means a result cannot carry a number the product does not already know. And the tree is one tree, not an array, so a second tree (a separate one for, say, a partner) would need a schema change.

**Verification.** 85 stage packs valid, 251 catalogue entries, 6 articles, **69 triage paths none of them reassuring**, 5 recalls, zero findings. 1,373 unit tests (content 501, rules 121, ui 53, web 698). 97 chromium e2e, 91 storybook stories, 294 links none broken none moved, Lighthouse assertions pass on all seven URLs. `/week/[id]` prerenders 85 paths.

## 38. Accessibility hardening (issue #44)

**The accessibility settings already existed as CSS and nothing could turn them on.** `tokens.css` had four blocks: `@media (prefers-contrast: more)`, `:root[data-contrast="more"]`, `@media (prefers-reduced-motion: reduce)` and `:root[data-motion="reduced"]`. The two media queries work — they follow the device. The two attribute selectors were **dead CSS**: `grep -rn 'data-contrast\|data-motion\|data-font'` across `apps/web/src` and `packages/ui/src` returned zero matches. A parent whose device does not offer a contrast setting had no way to ask for one, and the stylesheet had been ready for them since the first commit.

**The settings are three, and none of them is a text size.** "More contrast", "Less motion" and "Easier to tell apart". The settings copy says why there is no fourth: "Your browser's zoom is the right tool for size. These three are the things zoom cannot do." A text-size slider would be a second, worse zoom that breaks every layout the design system was built to hold.

**The attributes are set before the first paint, not in an effect.** A React effect runs after paint, so a parent who needs high contrast would see one frame of the low-contrast page on every cold load — the exact flash the setting exists to prevent. `ReadingAttributes` renders an inline `<script>` as the **first child of `<body>`**, which the browser parses and runs before anything below it paints. The script reads `localStorage`, sets the three attributes, and swallows every error, because a blocked storage API must not stop the page rendering.

**The effect that follows is gated on hydration, and that gate is load-bearing.** Before `localStorage` is read, `useAppState()` returns `EMPTY_STATE`, whose reading preferences are all `"default"`. Applying those would strip the attributes the script had just set — the page would flash to high contrast and then flash back. The effect only runs once `useHydrated()` is true.

**`readingAttributes()` omits the defaults rather than writing them.** The CSS keys off the _presence_ of `data-contrast`, so writing `data-contrast="default"` would switch the override on and cancel the device setting. A default is the absence of an attribute, not the word "default".

**Zeroing a transition duration does not remove the movement.** The route settle is a 4px transform, and at `0ms` it still jumps 4px and back — a flash, which is worse than the movement it replaced. `tokens.css` now removes the transform outright for `[data-settle]` under both `prefers-reduced-motion: reduce` and `:root[data-motion="reduced"]`, and `AppShell`'s `<main>` carries `data-settle`.

**Forced colours are a different problem from more contrast, and the card was the casualty.** `prefers-contrast: more` darkens three faint tokens. `forced-colors: active` throws backgrounds away entirely, so a `Card tone="sunken"` — which is a card only because of its background colour — becomes an invisible box. `Card` now carries `data-surface`, and `@media (forced-colors: active)` gives it a `CanvasText` border. `Card` has no class to target, because it is pure Tailwind utilities, which is why the hook is an attribute on the component.

**The "dyslexia font" is Atkinson Hyperlegible, and the copy does not call it that.** It is a low-vision typeface from the Braille Institute, SIL OFL, self-hosted as two 11 KB woff2 files. The evidence for dyslexia-specific typefaces is thin, so the option is labelled "Easier to tell apart" and the CSS comment says plainly that it is not a dyslexia font. Claiming otherwise would be a marketing line in a settings panel.

**`localFont` derives the CSS family name from the first src's filename stem.** The files were downloaded as `atkinson-400.woff2` and `atkinson-700.woff2`, which would have produced a family called `atkinson-400`; they were renamed to `atkinson.woff2` and `atkinson-bold.woff2` so the family is `atkinson` and `tokens.css` can reference it. Verified in the built CSS: `@font-face{font-family:atkinson;…font-weight:400}`, `…700`, and `--font-atkinson:"atkinson","atkinson Fallback"` with `size-adjust:99.03%`.

**The static offline page got the device settings, not the in-app ones.** `offline.html` has no JavaScript, so it cannot read `data-contrast`. It does honour `prefers-contrast: more` and `prefers-reduced-motion: reduce`. The contrast block had to go **before** the dark-scheme block and be paired with a combined `(prefers-color-scheme: dark) and (prefers-contrast: more)` override, or dark mode would have been given dark-on-dark text by the light-mode contrast values.

**The 320px reflow test passed, which settles an open question.** Five bottom tabs at `text-xs` had been a guess since the app shell shipped. `"nothing scrolls sideways at 320 pixels"` walks seven routes at 320×640 and asserts `scrollWidth <= clientWidth`. It passes. The guess was right, and now it is a test.

**200% text is tested at a normal viewport, not at 320px.** WCAG 1.4.4 is resize-text at a normal viewport; WCAG 1.4.10 is reflow at 320px. Conflating them would have produced a test that fails for the wrong reason. The text test sets a 1280×800 viewport and doubles the root font size, which is the rem-layout equivalent of browser zoom.

**A real screen-reader pass has not happened, and the checklist says so.** `A11Y_CHECKLIST.md` marks every item as automated, manual, or **not done**. The three "not done" items are a VoiceOver/NVDA pass, Windows High Contrast Mode, and user testing with a disabled parent. The automated rules prove the accessibility tree is well-formed; they cannot prove it is pleasant to hear, and no agent can close that gap.

**A green Links run is a snapshot, not a guarantee.** The first full gate after this work failed on five CDC breastfeeding URLs that had been green for weeks. `cdc.gov/breastfeeding` and `cdc.gov/breastfeeding/` had started redirecting to `/breastfeeding/php/about/index.html`, and the redirect rule compares last segments, so `breastfeeding` against `index.html` reads as a move. The URLs were not broken — they were the same page at a deeper canonical path. The fix is to point at the canonical URL, not to teach the checker that a deeper path is fine, because the same rule is what caught the Penguin Random House book that had been reassigned to a different book. This is the fifth distinct kind of link rot found in this project: broken, moved, parked, reassigned, and now a site restructuring a path that used to be stable.

**Verification.** 85 stage packs valid, 251 catalogue entries, 6 articles, 69 triage paths, 5 recalls, zero findings. 1,408 unit tests (content 501, rules 121, ui 53, web 733). **36 axe runs** in `a11y.spec.ts`, all zero violations, including four under the new settings. 104 chromium e2e. **96 storybook stories**, five of them new. 293 links none broken none moved. Lighthouse assertions pass on all seven URLs. `/week/[id]` prerenders 85 paths.

## 39. The print routes (issue #43)

**The issue asked for two things that pull in opposite directions: "one-page weekly pack" and "fits A4".** A4 is 210 × 297 mm; US Letter is 216 × 279 mm. A4 is 6 mm narrower and 18 mm taller. A layout tuned to one letterboxes or overflows on the other, and the product is US-first while the issue's acceptance criterion is written in A4. The resolution is that the week card is asserted to be **exactly one page on both**, and the checklist is asserted to be **at most two pages on both** — see the AC reading below.

**`@page { size: letter }` was wrong and had to go.** Forcing Letter on an A4 printer makes the browser scale the page down to fit, which shrinks 10pt type to about 9.4pt and adds white margins on all four sides. `size: auto` defers to whatever paper is actually in the machine, and the layout is built to be fluid between the two sizes instead. The comment in `globals.css` records the 6 mm/18 mm difference so the next person does not "fix" it back.

**The binding constraint is A4's width and Letter's height: 650 × 912 px at 96 dpi.** With `margin: 0.75in`, Letter gives 672 × 912 px of printable area and A4 gives 650 × 978 px. A layout that fits 650 × 912 fits both. That number is the whole design brief for the print sheet, and it was measured rather than assumed.

**The first version did not fit, and only a PDF could have shown it.** The week card measured **956 px** against a 912 px limit — one page on A4, **two pages on Letter**. The checklist measured **2008 px** — three pages on both. Unit tests, axe and Lighthouse all passed, because none of them measure paper. A Playwright script that sets `emulateMedia({ media: "print" })`, sizes the viewport to 650 px and reads `getBoundingClientRect().height` found both in one run.

**The fix was typography and columns, not content.** `.print-sheet` went to 10pt/1.4 with a 16pt `h1` and 0.4rem section gaps, which took the week card to **896 px** — 16 px of headroom. The checklist got a two-column wrapper (`.print-columns`), which took it to **1684 px**, two sheets. Nothing was cut to make the numbers work.

**Sections are deliberately left breakable.** `break-inside: avoid` on a `section` sounds right and is wrong: it pushes a whole section to the next page and turns one sheet into two. The rule is applied to `li`, `p` and `footer` — the units a parent would be annoyed to see split — and not to the section that contains them. The tallest checklist section is 443 px, so no section can exceed a page on its own.

**The printed week card omits `detail` and `skipIf` on purpose.** Both need a link or a dialog to be useful — `detail` is the "how", and `skipIf` is the "when this does not apply to you". On paper they become a paragraph a parent cannot act on. The card prints the action's title and its `why`, which is the part that survives without a screen. The checklist keeps `detail`, because "pack this in your hand luggage, not the checked bag" is exactly the kind of thing you want on the sheet in your hand.

**The route is `/print/checklist/[id]`, not `/print/[id]`.** The first shape put a dynamic segment next to a static one (`/print/week/[id]`), which Next.js resolves but which makes every future `/print/...` route a coin flip. `checklistHref` in `packages/content` was changed to match, so there is one place that knows the URL.

**The print layout is not `AppShell`.** A sticky header and a five-tab bottom bar are the two things you least want on a sheet of paper, and `no-print` on each of them would be three rules to keep in sync. `app/print/layout.tsx` provides its own `<main id="main" tabIndex={-1}>` and nothing else. The skip link still works, because it lives in the root layout and the target exists.

**The e2e test counts pages in the actual PDF.** `page.pdf()` is headless-Chromium only, and the page count comes from `pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g)` — the `[^s]` is what stops `/Type /Pages` from being counted as a page. The test runs the same assertion twice, once with `format: "A4"` and once with `format: "Letter"`, because a layout that fits one and not the other is the exact bug this issue was about.

**The e2e spec cannot import `@ninetothree/content`.** The package imports its packs as JSON modules, and Playwright's ESM loader throws `Module "...json" needs an import attribute of "type: json"` before a single test is collected — the failure reads as "No tests found", which is a confusing way to learn about import attributes. The spec reads `pregnancy-w28.json` and `hospital-bag.json` off disk with `node:fs` and `JSON.parse` instead.

**The AC reading, written down so it is a decision and not an implication.** "One-page weekly pack" is the week card, and it is asserted to be exactly one page on A4 and on Letter. "Fits A4" for the hospital bag is read as _prints correctly on A4 without splitting an item_, which allows two sheets for a 33-item list. A single sheet for 33 items with 22 explanations would need 7pt type, and 7pt type is not a kindness to a parent reading it in a hospital corridor at 3am. The e2e asserts `<= 2` and separately asserts that every `.print-columns li` carries `break-inside: avoid`. If a future checklist grows past about 40 items the assertion fails — that is the signal working, not a regression.

**Verification.** 85 stage packs, 251 catalogue entries, 6 articles, 69 triage paths, 5 recalls, 1 checklist, zero lint findings. **1,462 unit tests** (content 532, rules 121, ui 53, web 756), 100% coverage on content, rules and ui. **123 chromium and no-js e2e**, 11 of them new for print. **100 storybook stories**, four of them new. 293 links, none broken, none moved. Lighthouse 1.0 accessibility on all **nine** URLs, including both print routes. Both print routes prerender.

## 40. The database schema (issue #11)

**The issue asked for fifteen tables, three indexes, a working up and down, and documentation. It got fifteen tables, twelve indexes, a runner that proves both directions, and a drift guard that fails when the hand-written SQL and the Drizzle schema disagree.**

**There is no Docker here, so `testcontainers` was not an option.** The tests run against **PGlite** — Postgres compiled to WebAssembly, in the test process, with no server. It is not an emulation: the same parser, the same constraint checks, the same `information_schema`, the same `pg_constraint`. The migration is therefore tested against real Postgres, and the test suite has no external dependency to flake on.

**PGlite ships Postgres 18; Neon runs 16.** Nothing in the schema is newer than 13, and `gen_random_uuid()` has been built in since then, so no `pgcrypto` is needed. That is an assumption about the production target rather than a proof of it, and it is written down in `SCHEMA.md` rather than left implied.

**`citext` and `pg_trgm` are contrib extensions in PGlite, not built in.** `create extension citext` fails unless the extension is handed to the constructor: `new PGlite({ extensions: { citext, pg_trgm } })`, importing from `@electric-sql/pglite/contrib/citext` and `.../pg_trgm`. The first attempt at the test failed on exactly this, which is the useful kind of failure — it means the test is exercising the real extension rather than a stub.

**The migrations are hand-written pairs, not `drizzle-kit generate`.** drizzle-kit is forward-only, and the acceptance criterion asks for a down. A generated migration would have satisfied the letter of the issue and none of its point. Each migration is `NNNN_name.up.sql` and `NNNN_name.down.sql`, and `loadMigrations` **refuses to load a migration whose down file is missing** — a forward-only migration is a migration nobody has thought about reversing, and the reverse is where the missing `on delete` and the forgotten index show up.

**`drizzle-kit` was installed and then removed.** It was in the first scaffold because the architecture names Drizzle for migrations. Once the migrations were hand-written, its only remaining use was `generate`, which would have produced a second, parallel set of SQL that nobody would keep in sync. The drift guard is better than a text diff anyway: it compares the live database against the Drizzle schema semantically, so a column of the wrong type fails even if the SQL is formatted differently.

**The drift guard is the point of the test suite.** `schema.test.ts` compares, for all fifteen tables: every column's name, `udt_name`, nullability and whether a default exists; every check constraint by name; every foreign key by column and referenced table; every index by name. The type map is exhaustive on purpose — a column of a type nobody has mapped fails the test rather than being skipped, so adding a `numeric` column cannot silently escape the comparison. A hand-written `create table` that drifts from `schema.ts` fails here rather than in production.

**Indexes that back a primary key or a unique constraint are excluded from the index comparison**, because Drizzle declares those with `.primaryKey()` and `.unique()` rather than `.indexes()`. The query filters on `not exists (select 1 from pg_constraint c where c.conindid = x.indexrelid)`, which is the difference between "an index someone wrote" and "an index the database made for a constraint".

**Three conflicts between `ARCHITECTURE.md` and the shipped code, all resolved in favour of the shipped code.** The design's `stage_packs.kind` was `('preconception','pregnancy','newborn','first-year','toddler','event')`; the content package's `STAGE_KINDS` is `('pregnancy','postpartum','infant','toddler','event')`, and all 85 packs use it — the design's values would have rejected every pack in the product. The design's `item_state.skip_reason` was `('not_relevant','already_done','too_expensive','too_much','other')`; `ActionItem.tsx` offers `not-now`, `already-done`, `not-for-me`, plus "skip without saying why", which is stored as no reason at all — a check constraint that permits a value no screen can produce documents a fiction. And `stage_packs` had both `id text primary key` and `unique (id, locale, country, version)`, which is redundant when `id` is the key and implies multi-version rows the key forbids; `content_sources.stage_pack_id references stage_packs(id)` requires `id` to stay unique, so the key stays and the redundant constraint is gone. `ARCHITECTURE.md` was corrected to match, and `packages/db/SCHEMA.md` records all ten deviations with their reasons.

**Seven more columns exist because the shipped app already stores them.** `stage_packs.stage_unit` and `subtitle`; `content_sources.kind`; `link_catalogue.platforms`; `stage_progress.forced`; `item_state`'s snapshot columns (`title`, `pack_title`, `remind_on`, `snoozed_until`, `choice_option_id`, `choice_label`, `chosen_at`); and `appointments.who`. A pin, a snooze and a choice are snapshots, not pointers — content is versioned and an action can be renamed or retired, and a bare id would let a rename silently rewrite a parent's history. A schema that dropped them would make the first sync lossy, and issue #12 would have needed a migration on day one.

**`item_state.stage_pack_id` is `on delete set null`; `stage_progress.stage_pack_id` is `on delete cascade`.** That asymmetry is deliberate. Progress is _about_ a pack and is meaningless without one. A pin has to survive the pack it came from, which is the whole reason it carries a snapshot of the title.

**Product rules that were only in TypeScript are now also in the database.** A skip reason can only exist on a skipped item. A snoozed item must have a date to come back on. A pinned item must have a time, because the shelf is ordered by it. An affiliate link must be commercial. Each is a check constraint, and each has a test that inserts the bad row and asserts the constraint name in the error. The point is not defence in depth for its own sake — it is that a script, a migration or a future service cannot violate a rule that only exists in a Zod schema it never imported.

**The down files are not a production rollback plan.** They exist so the migration can be proven reversible on a fresh database. Once a migration has run against a database holding a parent's data, the way back is a new forward migration. `create extension` is in the up file and deliberately absent from the down: `citext` and `pg_trgm` are shared with anything else in the database, and dropping them would be a destructive act disguised as a rollback. The test asserts that no table of ours survives a down, and separately that both extensions do.

**The runner refuses to roll back more than has been applied.** `migrateDown(db, migrations, 2)` with one migration applied throws `cannot roll back 2: only 1 applied` rather than quietly doing one. A rollback that did less than asked is how a deploy script ends up believing it reverted something it did not. It also refuses to roll back a migration whose file has vanished, because that means the ledger and the directory disagree and guessing which is right is worse than stopping.

**Each migration runs in its own transaction with its ledger insert.** A migration that fails halfway leaves nothing behind — the test proves it by running `create table half (id int); create table oops (` and asserting that `half` does not exist afterwards. The same holds for a down that fails: the table is still there and the ledger still says applied.

**The CLI was verified against a real Postgres wire protocol, not just PGlite.** `@electric-sql/pglite-socket` was installed temporarily to serve PGlite over the wire, and `db up`, `db up` again, `db status`, `db down` and `db status` were run through `pg` against it: `applied 0001_init`, `nothing to apply`, `applied: 0001_init / pending: none`, `rolled back 0001_init`, `applied: none / pending: 0001_init`. The dependency was then removed, because a port-binding test in CI is a flake source and the adapter it proves is three lines. The manual proof is recorded here rather than pretended to be automated.

**The CLI validates its arguments before it connects.** `down 0` and `down abc` fail with a usage message without opening a socket, so a typo in a deploy script costs nothing. `DATABASE_URL` being unset is a distinct, named error rather than a connection attempt to `undefined`.

**Verification.** `packages/db` has **33 tests** at **100% coverage** on statements, branches, functions and lines. `pnpm lint`, `pnpm typecheck` and `pnpm test` are green across all seven workspace projects. The migration creates all fifteen tables plus `_migrations` on a fresh database, drops all fifteen and keeps both extensions on the way back, and round-trips twice.

## 41. The repository layer (issue #12)

**The acceptance criterion is "a cross-household read is impossible by construction", and that phrase has two halves.** The first is a type: `Scope` carries a brand that is not exported, so no caller can build one from an object literal. The only way to obtain a `Scope` is `scopeFor(db, userId)`, which reads the membership out of the database. Every repository function takes a `Scope` as its first argument and none of them accepts a bare `household_id` or `user_id`, so there is no parameter through which a caller could pass the wrong one. The second half is Postgres row-level security, so that a query which forgets its `where` clause returns zero rows rather than someone else's pregnancy.

**The brand is a `unique symbol` declared but never exported.** `declare const scopeBrand: unique symbol` inside `scope.ts` gives `Scope` a property that exists only in the type system. `{ userId, householdId, role }` is a type error, and the test asserts that with `@ts-expect-error` so the day someone widens the type the test stops compiling. This is the cheapest possible version of the guarantee and it costs one line.

**`asUser` is the only thing that opens a transaction, and it sets `app.user_id` with `set_config(..., true)`.** The third argument makes the setting transaction-local, so it cannot leak to the next request that borrows the same connection from the pool. The test proves it: after `asUser` returns, `current_setting('app.user_id', true)` is empty. The rollback on error is not decoration either — without it a failed statement leaves the connection inside an aborted transaction and every later query on it fails with "current transaction is aborted". The test inserts a row, throws, and then asserts both that the row is gone and that the connection still answers `select 1`.

**`scopeFor` opens its own transaction, because `household_members` is itself protected.** Reading the membership requires `app.user_id` to already be set, so `scopeFor` sets it, reads, and commits. That is two transactions per request rather than one. It is the price of not having a privileged path that bypasses the policies, and it is worth paying: a bypass is the thing that eventually gets used by accident.

**The first version of `scopeFor` ordered by `household_id` and the comment claimed it picked the oldest.** The test caught the lie — `household_id` is a random UUID, so "lowest" is deterministic but arbitrary. The query now joins `households` and orders by `created_at`, which is what the comment said all along. A person can belong to more than one household in principle; the schema allows it, and picking the one they joined first is the only defensible rule.

**The RLS migration was written before the tests and the first probe of it appeared to do nothing.** Both users saw both rows. The reason is that PGlite connects as `postgres`, which is a superuser, and a superuser bypasses every policy even with `force row level security` set. The second probe created a `nologin` role, granted it `usage` on the schema and `select` on the table, and switched to it with `set role` — and then the policy filtered correctly. This is not a testing quirk. It is a deployment requirement: **if the application connects as the table owner, the policies are decorative.** It is written into `SCHEMA.md` and it belongs in the runbook.

**The RLS tests deliberately drop the `where` clause.** Every repository query already filters by `scope.userId` or `scope.householdId`, so a test that went through the repository would pass with no policies at all. The six tests in the `row-level security` block connect as `app_user` and run `select household_id from pregnancies` with no filter, then assert one row. They also prove the write side: inserting a pregnancy into another household's id fails with "new row for relation ... violates row-level security policy", and a session with no `app.user_id` set returns nothing at all rather than everything.

**The content tables are deliberately unprotected, and there is a test for that too.** `stage_packs`, `content_sources`, `link_catalogue` and `feature_flags` are the same for everybody. A policy on them would be a policy that says "yes" to every row, which is worse than no policy because it looks like protection. The test asserts that `app_user` can still read `stage_packs` after the migration.

**Two real defects surfaced while writing the tests, both in the repository rather than the schema.** The first: `date` columns come back from both `pg` and PGlite as JavaScript `Date` objects, not strings, so the row interfaces were lying. They now say `Date`, and the tests compare with a `ymd()` helper rather than pretending a date is a string. The second: `item_state_pin_needs_time` requires `pinned_at` whenever `pinned` is true, and the first version of `setItemState` let a caller pin without a time and then failed at the constraint. The repository now owns the timestamp — `pinned: true` records `now()`, `pinned: false` clears it, and a write that says nothing about pinning leaves both alone. That last case matters: marking an action done should not silently unpin it, and there is a test for it.

**The `0002_rls` down is a real down.** It drops eleven policies, disables row-level security on eleven tables, and then drops the two functions — in that order, because a policy that references a dropped function cannot be dropped afterwards. The round-trip test runs `migrateUp` and `migrateDown` twice and asserts the table list is identical each time.

**Verification.** `packages/db` has **92 tests** at **100% coverage** on statements, branches, functions and lines, in about 8 seconds. The suite was run three times consecutively to check for flakiness after an earlier run hung for seventeen minutes on a stale process. `pnpm lint`, `pnpm typecheck` and `pnpm test` are green across all seven workspace projects.

## 42. Seed and fixtures (issue #13)

**The acceptance criterion is "`pnpm db:seed` gives a usable local app", and "usable" is the load-bearing word.** A seed that inserts rows is easy. A seed that inserts rows a screen can actually render is the thing that lets someone open the app on a laptop and see a week page with a pinned action, a settled week, a forced week, a skipped action and a booked appointment — without clicking through onboarding five times. So the fixtures are shaped around the screens, not around the tables: Maya is at week 28 with two pins and a forced week, Priya is at week 6 with almost nothing done, and Ingrid is four months postpartum with a toddler-track child.

**Every id is fixed, and that is what makes the seed idempotent.** `id(n)` produces `00000000-0000-4000-8000-<n padded to twelve digits>`, so `SEED.users.maya` is the same UUID on every machine and every run. That matters for three reasons: a test can assert against a literal id, a developer can bookmark a URL containing one, and running the seed twice does not double the rows. The alternative — `gen_random_uuid()` — would make the second run either fail on a unique constraint or silently create a second Maya.

**The seed deletes before it inserts, and that is why `assertSafeToSeed` exists.** Deleting the personal tables in reverse dependency order is the only way to guarantee the fixtures are exactly the fixtures rather than the fixtures plus whatever the last session left behind. But a function that deletes rows and reads its target from an environment variable is a foot-gun pointed at production. `assertSafeToSeed` parses the URL and refuses anything whose host is not `localhost`, `127.0.0.1`, `[::1]` or empty, unless `--force` is passed. The CLI calls it before it opens a connection, so a mistyped `DATABASE_URL` fails in a millisecond rather than after a round trip.

**The stage packs are upserted, not cleared.** They are content, not personal data: deleting them would cascade to `stage_progress` and null out `item_state.stage_pack_id`, which is exactly the data the seed is trying to create. `on conflict (id) do update` refreshes the payload and leaves the references intact. The `--no-packs` flag exists for the case where the packs are already there and re-writing 85 rows on every seed is noise.

**`stage_packs.baby` and `.you` are `text`, not `jsonb`, so the seed has to choose what goes in them.** The full pack is in `payload`; the two text columns hold `pack.baby.development` and `pack.you.body`, which is what a list view or a search result would show without parsing JSON. Both are optional in the content schema, so the insert uses `?? null` — and because every one of the 85 shipped packs has both, that branch is unreachable with the real content. Rather than leave it uncovered, `seed` takes an optional `packList`, and a test seeds a minimal pack with no subtitle, no `baby` and no `you` and asserts the three columns come back null. The option is also genuinely useful: seeding a subset of packs for a focused local test is a real need.

**The 40 item states are spread across five people on purpose.** Maya has twenty, because she is the one whose dashboard should look lived-in. Dev, her partner, has five. Priya has five and Tom has two, so the second household is not a copy of the first. Ingrid has eight. The spread is what makes the cross-household tests meaningful: `listItemState` for Maya and for Ingrid return different rows, and the test asserts that Maya's list does not contain Ingrid's item.

**Two pack ids in the first draft did not exist.** The seed referenced `infant-month-1` and `infant-month-2`, but the shipped content starts the infant track at month 3 — months 1 and 2 are covered by the postpartum weeks. The foreign key caught it immediately, which is the argument for the FK: a seed that silently wrote dangling ids would produce a dashboard with actions that link nowhere. The fix was to move those items onto `postpartum-week-1` and `postpartum-week-6`, which is also the more accurate mapping.

**The IPv6 check was wrong on the first run.** `new URL("postgres://u:p@[::1]:5432/db").hostname` returns `[::1]` with the brackets, not `::1`, so the local-host allowlist rejected a local database. The test caught it because it asserts all three local forms are accepted rather than just `localhost`.

**The acceptance criterion was proven by hand, not only by the test suite.** A PGlite socket server was started on port 55432, `pnpm db:migrate up` applied both migrations through the real `pg` client, and `pnpm db:seed` printed the report. A second run printed the same counts. A direct query confirmed 85 packs, 5 pinned rows, 5 users and three households with 2, 1 and 2 members. The remote-host guard, the unknown-argument guard and the missing-`DATABASE_URL` guard were each exercised and each exited non-zero. The socket dependency was then removed, exactly as it was after the `pg` CLI path was proven for issue #11 — so there is still no automated test of the `pg` adapter itself, only of the `SqlClient` it implements.

**Verification.** `packages/db` has **106 tests** at **100% coverage** on statements, branches, functions and lines, in about 10 seconds. The seed tests cover the report counts, idempotence, the pack upsert, the `--no-packs` path, the null-column path, the repository reading the fixtures back, the two households staying separate, the partner sharing a household, and a rollback when a constraint rejects a row mid-seed.

## 43. Auth (issue #14)

**The issue asks for magic link, Google and Apple, a rate limit, a fifteen-minute token and a session cookie, and the acceptance criterion is that sign in, sign out, an expired link, a replay and the rate limit are all tested.** The first decision was therefore not about providers but about what a session _is_: database sessions, not JWT. A JWT session cannot be revoked, so a stolen laptop stays signed in until the token expires, and "sign out everywhere" becomes a lie. A row in `sessions` can be deleted. That choice has a consequence that shaped the whole test strategy: **Auth.js refuses the `Credentials` provider when sessions are stored in the database**, because there is no token to carry the identity between the two requests. So the end-to-end suite cannot shortcut to a password form — it has to drive the real magic-link flow, which means it needs a way to read the email.

**The seam is a gated endpoint, and it is a real security surface.** `GET /api/auth/dev/link?email=…` mints a working sign-in link and answers 404 unless `AUTH_TEST_MODE=1`. That variable is set by the Playwright configuration and nowhere else. It is the only way to prove the token table, the expiry and the replay refusal through a browser, and it is also a server that hands out sign-in links to anyone who asks. The deployment runbook (issue #52) has to assert it is unset, and that assertion belongs in the runbook rather than in a comment here.

**Auth.js has no hook between "someone asked for a link" and "an email is sent", so the rate limit sits in front of the route handler.** `guardSignIn` matches `/api/auth/signin/(email|nodemailer)$`, reads the address out of the body — JSON or form, via `request.clone()` so the body is still there for Auth.js — and refuses with 429 and a `Retry-After` once five requests have been made for that address in fifteen minutes. The key is the address, not the IP, because the harm being prevented is filling one person's inbox.

**The rate limiter did not work, and the reason was a callback that fires twice.** Every request read the table as containing exactly one row, so the sixth request was never refused. Instrumenting it showed `checkRateLimit` returning `remaining: 5` every time and `select count(*)` returning 1 immediately after `recordAttempt`. The cause: **Auth.js calls the `signIn` callback twice for a magic link** — once on the _request_ phase, with `email.verificationRequest === true`, and once on the _callback_ phase after the link is followed. The callback was calling `clearAttempts` unconditionally, so it deleted the row the guard had just inserted, on every request. The fix is one line — return early when `email?.verificationRequest` is true — and it is the kind of bug that a unit test of `checkRateLimit` can never find, because `checkRateLimit` was correct. The `email` argument is not in the default `NextAuthConfig` type, so it has to be declared inline.

**`checkRateLimit` reads and `recordAttempt` writes, and they are separate on purpose.** A refused request must not extend its own lockout: if the refusal recorded an attempt, a person who kept trying would be locked out forever. So the guard reads, decides, and only then records.

**The dev-link endpoint was returning the wrong token, and the symptom was indistinguishable from a missing row.** The first version read the newest row out of `verification_tokens` and put that value in the URL. Every link was then rejected with `Verification`. The reason is that **Auth.js sends the raw token in the URL and stores only a hash of it** — `createVerificationToken` receives the hash, `sendVerificationRequest` receives the raw value. Reading the stored hash and putting it in the URL means the callback hashes the hash, and nothing matches. The fix was to mint rather than read: `mintLinkToken` generates a random token, stores the hash, and returns the raw value.

**The hash is over the token _and the secret_, and getting that wrong looks exactly like getting it right.** The second version hashed the token alone. The row was written, the URL was well formed, the hash was a correct SHA-256 of the token — and every link was still rejected. Auth.js's own construction is `createHash(`${token}${secret}`)`, in `send-token.js` on the way out and again in the callback on the way in. That is what stops a leaked token table from being a set of replayable links without the secret. `mintLinkToken` now takes `secret` as a **required** option, so it cannot be forgotten, and a test asserts the stored value is _not_ the plain hash of the token. The debugging path is worth recording: the adapter's `useVerificationToken` was wrapped temporarily to log its parameters and the whole table, which showed the callback looking up a hash that no row contained. Without that, the two candidate explanations — wrong token, wrong table — are indistinguishable, because the adapter's failure surfaces as a bare `Verification`.

**Consuming a token is not implemented here.** The adapter's `useVerificationToken` is a `delete … returning`, so the row is gone the moment it is read. That _is_ the replay defence, and a second implementation of it would be a second thing to keep correct. The test for replay is therefore a test of the adapter, which is the right place for it.

**The dev-link endpoint returns a relative URL, and that is not cosmetic.** The session cookie is scoped to the host the browser is on. The route cannot know that host: `request.url` reports what the server thinks its own origin is, which was `localhost` even when the request arrived on `127.0.0.1`. Handing back an absolute URL meant the browser set the cookie for `localhost` and then asked `127.0.0.1` for the session, which correctly answered `null`. Returning a path lets the browser resolve it against the origin it is already on.

**The e2e suite was order-dependent, and the fix was not a counter.** The rate limiter counts per address, so each test needs its own. A module-level counter is not enough: **Playwright gives each worker its own copy of the spec module**, so all six workers started at one and collided on the same address — five tests passed and the sixth got a 429, or all six did, depending on scheduling. The address is now `maya+<uuid>@example.com`.

**A fresh browser has no local state, so the app sends it to onboarding.** Every test that touches an app page has to onboard first, which is why there is an `onboard()` helper. This is not a test artefact; it is the product's actual first-run behaviour, and the suite discovering it is the suite working.

**The `citext` column does not fit the adapter's types.** `DefaultPostgresColumn` accepts only `PgVarchar | PgText | PgUUID | PgTimestamp | PgInteger | PgBoolean`, and `users.email` is `citext` — which is the right column, because an address is case-insensitive. Rather than rewrite a merged migration to suit a library's type, the table map is cast once, in one place, with a comment. A second related trap: a union of `PgliteDatabase | NodePgDatabase` makes `DrizzleAdapter`'s generic fall through to its SQLite branch, so `Database` is named as `PgDatabase<PgQueryResultHKT, typeof schema>`.

**`packages/db` gained a `./auth` subpath export.** Without it, importing `@ninetothree/db` from a jsdom test drags in `pg` and PGlite and fails with `TypeError: The URL must be of scheme file`. The auth policy lives in `packages/db/src/auth/` rather than a new package because it is four tables and three functions, and a package boundary would be more ceremony than the code.

**The migrations had to be inlined, and that is a build constraint rather than a preference.** `new URL("../migrations/", import.meta.url)` is statically resolvable by webpack, which then tries to bundle the directory and fails with `Module not found: Can't resolve '../migrations/'`. The fix is threefold: the filesystem loader lives in `load-migrations.ts` and is not exported from the package index; `MIGRATIONS_DIR` is built with `join(fileURLToPath(import.meta.url), …)` so webpack cannot resolve it; and `migrateUp`/`migrateDown`/`migrationStatus` default to a generated `migrations.generated.ts`. A drift-guard test asserts the generated module equals what the loader reads from disk, and `pnpm migrations:check` regenerates and diffs. **That check is not yet wired into CI**, so a stale generated file can still ship.

**PGlite cannot be bundled by Next, and the contrib extensions cannot be bundled even when the core module is externalised.** The core module fails with `The "path" argument must be of type string or an instance of Buffer or URL. Received an instance of URL` — its WASM loader does `fs.readFile` on a `URL`. `serverExternalPackages` fixes that. The extensions fail differently: webpack rewrites their `new URL("./citext.tar.gz", import.meta.url)` into a `/_next/static/media/…` web path, and the runtime reports `Extension bundle not found`. Adding the contrib subpaths to `serverExternalPackages` does not help. The working fix is `import(/* webpackIgnore: true */ "@electric-sql/pglite/contrib/citext")`, which leaves the import alone so Node resolves it at runtime — and because `webpackIgnore` imports resolve from the chunk's location, `@electric-sql/pglite` had to become a **direct dependency of `apps/web`**. That is a 3 MB WASM package in the production dependency tree for a path that only runs in development and e2e. It is the price of a local-first database with no server to install, and it is worth writing down as a price.

**Auth.js refuses an untrusted host.** `UntrustedHost: Host must be trusted` is the error, and `trustHost: true` is the fix for a TLS-terminating proxy. It is also a decision that has to be revisited when the deployment target is known, because it means the app believes whatever `Host` header it is given.

**A required environment variable failed a job that never mentioned it.** The Lighthouse job started the app with no `AUTH_SECRET`, so every page's `SessionProvider` fetched `/api/auth/session`, got a 500 (`MissingSecret`), and logged a console error — and `errors-in-console` failed on five of the nine audited URLs. Nothing in the auth code was wrong; the audited server was simply not configured. The fix is one line in `lighthouserc.json`, giving the audited server a fixed non-secret value the same way the Playwright `webServer` already does. The lesson is worth keeping: a new required variable is a change to every environment that runs the app, and the jobs that run it are part of that list.

**Verification.** `packages/db` has **137 tests** at **100% coverage** on statements, branches, functions and lines. `apps/web` has **789 tests** with `lib/auth` at 100%. The full workspace is **1,632 tests**. The end-to-end suite is **129 tests** across chromium and no-js, of which six are the auth journeys: a link from the sign-in page signs you in, the settings page says who you are and signs you out, a signed-out settings page offers a way in rather than an error, an expired link says so in words, a link used twice works once, and the sixth request in fifteen minutes is refused with a time to try again. `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check` and `pnpm build` are green.

**What is not tested.** Google and Apple are written but unexercised — there are no OAuth credentials in this environment, so the only evidence they are wired correctly is that the config typechecks. There is no automated test of the `pg` adapter; the PGlite path is what the suite runs. And the rate limiter is per address with no global ceiling, so a script that cycles addresses is not slowed down at all.

## 44. The client bundle (issue #91)

**The symptom was a flake, and the flake was a real bug.** `categories.performance` on `/onboarding` failed at 0.75–0.86 on five consecutive PRs (#89, #90, #92, #93, #94) and passed on a re-run every time. A score that moves that much between identical runs is not noise; it is a page sitting on a threshold. The threshold was a 660 kB client chunk.

**The cause was one line.** `packages/content/src/registry.ts` builds the library at module scope:

```ts
export const PACKS: StagePack[] = assertValidPacks([...85 JSON imports]);
```

Webpack cannot tree-shake a module-scope function call, so _any_ import from the content barrel — even `import { recallKey }` — pulled all 85 stage packs into the client graph. Twenty-two client modules imported from the barrel, and every route in `apps/web/src/app` is a `"use client"` component, so the whole library shipped to every visitor on every page.

**The fix is a second entry point, not a refactor.** `packages/content/src/core.ts` re-exports every module except the six registries. Client modules import from `@ninetothree/content/core`; server modules keep importing the main entry. `package.json` gained `"./core": "./src/core.ts"` and `"sideEffects": false`.

**`sideEffects: false` is a promise, and it is a slightly false one.** It tells webpack a module may be dropped when its exports are unused, which is what lets the registries fall out of the graph. It also means the `assertValidPacks` guard at module scope may not run in a production bundle. That guard is a development-time check; `pnpm content:validate`, `pnpm content:registry:check` and 536 content tests all still run it, so nothing is actually unguarded — but the promise is worth writing down rather than discovering later.

**The measured result.** First Load JS per route, before and after:

| Route                                       | Before  | After  |
| ------------------------------------------- | ------- | ------ |
| `/print/week/[id]`, `/print/checklist/[id]` | ~660 kB | 131 kB |
| `/read`, `/read/[slug]`                     | ~660 kB | 148 kB |
| `/choose/[actionId]`                        | ~660 kB | 154 kB |
| `/appointments`                             | ~660 kB | 157 kB |
| `/onboarding`                               | ~660 kB | 160 kB |
| `/library`                                  | ~660 kB | 172 kB |
| `/safety`                                   | ~660 kB | 245 kB |
| `/shelf`                                    | ~660 kB | 250 kB |
| `/history`                                  | ~660 kB | 251 kB |
| `/email`                                    | ~660 kB | 254 kB |
| `/settings`                                 | ~660 kB | 258 kB |
| `/week`, `/week/[id]`                       | ~660 kB | 266 kB |
| `/search`                                   | ~660 kB | 268 kB |

Shared First Load JS is 102 kB. The largest client chunk is now 409,674 bytes, down from 660 kB, and it is loaded by the eight routes that genuinely need the library rather than by all of them.

**Most of the win is parse time, not bytes.** The 660 kB chunk gzipped to about 148 kB, because 85 stage packs are highly repetitive JSON and compress extremely well. So the transfer saving is modest and the parse-and-compile saving is not. That is also why the Lighthouse failure looked like a flake: the page was not slow to download, it was slow to become interactive, and the score depended on how much of the main thread the machine had left.

**A budget that measures the right thing.** Lighthouse can only see a page's total transfer size, and a page total hides the one enormous chunk that every route must parse before it can paint. `scripts/check-bundle.mjs` reads `app-build-manifest.json` and `build-manifest.json`, stats every emitted client chunk, and fails if any one exceeds the budget. React and Next's own runtime (`framework-*`, `polyfills-*`, `main-*`) are excluded, because they are not ours to shrink and are never small. The budget is **450,000 bytes** — a ratchet just above today's largest chunk, not a target. It is wired into the CI Verify job as `pnpm bundle:check`, after the build. `BUNDLE_BUDGET_BYTES` overrides it so the check itself can be tested; CI does not set it.

**A test that guards the split.** `packages/content/src/core.test.ts` asserts four things: `core` exports no registry, `core` still exports the functions a client component needs, every `core` export also exists on the main entry (so it is a subset, not a fork), and every non-registry export of the main entry is reachable from `core`. The last one is the one that matters — a module added to `index.ts` and forgotten in `core.ts` would keep working on the server and silently bloat the browser, and nothing else in the suite would notice. It found two real omissions on its first run: `loadTriage` and `loadRecallFeed`. Both turned out to belong on the _excluded_ list rather than in `core`, because they live in the registry modules beside the data they load — importing `loadTriage` imports `triage-registry.ts`, which builds `TRIAGE` at module scope. The test now says so in a comment.

**Two guards that disagreed.** `pnpm format` rewrote `packages/db/src/migrations.generated.ts`, and `migrations:check` then failed, because the generator emitted `JSON.stringify` output (double quotes, escaped inner quotes) while Prettier preferred single quotes for any string containing a double quote — and the `0003_auth` SQL contains several. The two checks were comparing the same file against two different formatters, so whichever ran second failed. Fixed in the generator: it now runs Prettier on its own output, so `migrations:check` and `format:check` agree by construction. This was pre-existing and only surfaced because this PR ran the full gate.

**Verification.** **1,636 tests** (content 536, rules 121, ui 53, web 789, db 137), with 100% coverage on content, rules, ui and db. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm migrations:check`, `pnpm build` and `pnpm bundle:check` are green. Lighthouse audits nine URLs with no errors — only the pre-existing `total-byte-weight` warnings on four URLs and `/triage`'s intentional `noindex` SEO score. The end-to-end suite is **229 tests**: 129 across chromium and no-js, and 100 Storybook stories.

**What this does not fix.** Eight routes still load the 409 kB chunk, because the stage lives in `localStorage` and the server cannot know which pack to send. `/week/[id]` is the exception — the id is in the URL — and converting it is the next step, along with passing server-built projections to the other seven. Zod also still reaches the client: `store.ts` imports from `/core`, which re-exports `schema.ts`, which has module-scope `z.object(...)` calls, so 57 kB of `/onboarding`'s 160 kB is Zod. Both are filed as follow-up work rather than left implied.

## 45. Households (issue #15)

**A household is a trust boundary, and the database had to be told so.** `0002_rls` gave `households` a policy that lets members read the row, but `household_members` was self-only and `users` was self-only. That is enough to answer "which household am I in" and not enough to answer "who else is in it", which is the whole point of the feature. `0004_household` adds two SELECT policies — `household_members_cohorted` and `users_cohorted` — and leaves every write policy alone. Permissive policies are OR'd, so `household_members_self` (`for all`, `user_id = app_user_id()`) still governs writes while the new policy widens reads. A partner can see your name and your address; a partner cannot change your row.

**`app_household_ids()` had to become `security definer`.** The function reads `household_members`, and the new policy on `household_members` calls the function. Postgres detects that cycle and refuses the query with `infinite recursion detected in policy for relation "household_members"`. Marking the function `security definer` breaks the cycle, because the function then reads the table as its owner rather than as the caller. It also creates a privilege-escalation surface, so the function pins `set search_path = public, pg_temp` — without that, a caller could create a `household_members` table in a schema earlier on the search path and the function would read it with the owner's rights. The down migration restores the invoker version, which is correct for a database that no longer has the co-member policy.

**The owner of that function matters in production, and a test cannot prove it.** In PGlite the owner is `postgres`, a superuser, which bypasses RLS entirely — so the function works for the wrong reason. In production the migration role must own the function and must not itself be subject to `force row level security` on `household_members`, or the recursion comes back. This is written into `SCHEMA.md` and belongs in the deployment runbook (issue #52).

**Creating a household cannot satisfy the membership policy, so it needs its own.** `households_insert` is `for insert with check (true)`. At the moment the household row is inserted, the membership that would justify it does not exist yet, so any policy that consults `app_household_ids()` would reject the insert. This is not an escalation: a household with no members is invisible to every policy and every query, and the membership insert that follows is still checked against `app_user_id()`. The two statements are one CTE, so they cannot come apart — a crash between them would leave an orphan household that no person can see or delete.

**`createHousehold` is idempotent.** It returns the existing household with `created: false` rather than making a second one. That matters because it is called from two places: `events.createUser` at sign-up, and `ensureScope` when a signed-in user has no household. Without idempotence, a retried sign-up or a double-submitted request would give one person two households and `scopeFor` would pick one of them by `created_at`.

**The household is created at sign-up, not lazily.** The alternative is to create it on first read, which means every read has to cope with "no household yet" and the first two concurrent requests race to create one. Creating it in `events.createUser` means the invariant is "every signed-in user has a household", and the only code that has to handle its absence is the one path that can break it — leaving.

**Leaving the last household deletes it.** A household with no members is unreachable: no policy returns it, no query joins to it, and no person can delete it. `leaveHousehold` deletes the row when the count reaches zero. Access is revoked by the delete itself rather than by a cache or a token — `app_household_ids()` reads `household_members`, so the next query in the next transaction sees nothing. That is what "leaving revokes access immediately" means here, and the test asserts it by having the leaver try to read the shared pregnancy afterwards.

**Leaving is not an error, and the UI says so.** `ensureScope` catches `NoHouseholdError`, calls `createHousehold`, and re-reads. So a person who leaves their last household gets a fresh household of one rather than a 500, and the card re-renders with them alone in it. The confirmation dialog says this in advance: "If you are the last person here, the household goes with you."

**`removeMember` has no "last parent" guard, and that is not an oversight.** The first version had one. A test proved it was dead code: reaching the delete means the caller is a parent removing somebody else, so if the target is a parent there are at least two and removing one leaves one. The guard was removed rather than left in as reassurance. `setMemberRole` does need the guard, because a parent can demote themselves and that can leave zero parents — so that one stays, and a test covers it.

**The card was split in two so the design system could show it.** `HouseholdCard` fetches, holds four states, and owns the leave dialog. `HouseholdList` is the presentational half — the list, the role labels, and the rule that a person with no name is shown by their address and a person with a name is not shown their address twice. The split exists because a Storybook story cannot reach a database: `HouseholdCard` calls `useSession()`, which throws outside a `SessionProvider`, so the only state a story could show was signed out. `HouseholdList` takes `members` as a prop, so the stories show one person, two people, a partner with no name yet, and three generations — which is where the layout actually gets tested.

**`SessionProvider` treats `session={null}` as already synced.** It checks `props.session !== undefined` rather than truthiness, so passing `null` gives `status: "unauthenticated"` with no fetch and no console error. That is what makes the signed-out story work without a server, and it is the reason the story does not need a mock.

**Verification.** **1,676 tests** (content 536, rules 121, ui 53, web 807, db 159), with 100% coverage on content, rules, ui and db. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green. The end-to-end suite is **239 tests**: 134 across chromium and no-js, and 105 Storybook stories. Lighthouse audits nine URLs with no errors.

**What this does not do.** There is no invite flow, so the two-member household is exercised by the database tests and the component tests but not end to end — issue #36 adds the signed single-use link. The partner view (what a partner is allowed to see, and what stays private) is #37. And the `security definer` owner requirement is documented but unverified, because this environment has no non-superuser production role to test against.

## 46. Invites (issue #36)

**What it is.** A parent makes a link, sends it however they like, and one person can use it once to join the household. The link runs out after a week, and a parent can revoke it before then. The acceptance criteria are "expired/replayed link rejected" and "revoke is immediate", and both are tested at the database layer and end to end.

**The token is never stored.** `mintInviteToken()` returns 32 random bytes as base64url; `hashInviteToken()` is what goes in the table. A copy of the database is therefore not a set of working invites. This is the same bargain a password reset makes, and it is why the settings card says "copy this now — it is the only copy" rather than offering to look the link up later. Losing it means revoking and making another, which costs nothing.

**The hash has no secret mixed in, unlike the sign-in token.** That looks inconsistent and is deliberate. A sign-in token is derived from an email address and a timestamp, so a secret is what makes its hash unguessable. An invite token is 256 random bits, so there is nothing to guess; adding a secret would only mean that rotating `AUTH_SECRET` silently invalidates every outstanding invite. The reasoning is in a comment on the function so the next person does not "fix" it.

**Accepting cannot run under the caller's policies.** The person holding the link is not a member yet, so `app_household_ids()` returns nothing and every row they need to read is invisible. `accept_household_invite(p_token_hash, p_user_id)` is therefore `security definer`, with `set search_path = public, pg_temp` pinned for the same reason as `app_household_ids()`: without it a caller could shadow `household_members` and have the function read it with the owner's privileges. It locks the invite row `for update`, so two people racing the same link cannot both win.

**Joining means leaving.** A person is in one household at a time — `scopeFor` picks the oldest membership — so a second membership would silently do nothing. The accept function deletes the caller's other memberships and deletes any household left empty, then inserts the new one. The join page says this in plain words before the button: "If you are already in a household of your own, joining this one leaves it. If you were the only person there, it goes with you."

**Revocation is immediate because there is nothing to invalidate.** The accept function checks `revoked_at` in the same transaction that consumes the token, so there is no cache, no token list and no window. The end-to-end test revokes a link and then opens it in a fresh session, and gets the same page a used link gets.

**A dead link never says which kind of dead it is.** Expired, already used, revoked and never existed all render "This link has been used" with the same body, and the accept endpoint returns 404 for all four. Telling someone which one it was tells them something about a household they are not in.

**The join page is a server component.** The answer is one read and there is nothing to interact with until the button, so there is no loading state to design and no spinner to avoid. It also means the page works with JavaScript off, which matters for a link someone opens on a phone they are not signed in on. Signed out, it offers `/signin?callbackUrl=/join/<token>` rather than a dead end; the sign-in page already reads `callbackUrl` from the query string, so no new seam was needed.

**The link is shown once, in the browser, from the response.** `POST /api/household/invites` returns `{ url: "/join/<token>" }` and the card prefixes `window.location.origin`. The server never stores the token, so it cannot return it again — which is the point.

**Only a parent can invite or revoke.** `createInvite` and `revokeInvite` throw `NotAllowedError` before any transaction opens, and the routes turn that into a 403. Without it a partner could invite a second account of their own and promote themselves.

**One dead branch was deleted rather than tested.** `createInvite` had a second guard, `role === "parent" && scope.role !== "parent"`, which could never fire because the first guard already rejects a non-parent. Coverage found it; it is gone.

**A test bug worth recording.** Two of the new repository tests called `repo.scopeFor(...)`. `scopeFor` is a named import from `./scope`, not a member of the `repo` namespace, so both failed with `TypeError: scopeFor is not a function` — a test error that looks like a product error. The fix was to call the imported function.

**Verification.** **1,711 tests** (content 536, rules 121, ui 53, web 820, db 181), with 100% coverage on content, rules, ui and db. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green. The end-to-end suite is **246 tests**: 140 across chromium and no-js, and 106 Storybook stories. Lighthouse audits nine URLs at 1.0 for accessibility, performance and `errors-in-console`.

**What this does not do.** There is no rate limit on accepting a link. 256 bits of entropy makes guessing hopeless, so this is a note rather than a gap. Re-accepting an invite for a household you are already in changes your role, which is intentional — a parent can promote a partner — but is not exercised as a deliberate case. And the invite email is not sent by us: the parent copies the link and sends it themselves, which is honest about what a household invite is but is not what a "send an invite" button would do.

## 47. The partner view (issue #37)

**What the issue asked for.** "This week's 'how to help', shared pins, assigned jobs, appointments. **AC:** partner cannot see private notes or EPDS results."

**The AC reading, written down.** Two of those four things did not exist to build on, so this section says what was built and why rather than implying the issue was met word for word.

`StagePack` has no `partner` field. The schema is `baby`, `you: { body, mind }`, `coreActions`, `profileActions`, `alsoKnow`, `redFlags`, `appointments`, `sources`. So "how to help" is **derived**, not authored: the page shows the week's `you.body` and `you.mind` — what the person carrying it is going through — plus the `coreActions` whose `type` is `do`, `book` or `buy`. Those are the errands somebody else can actually take. A `know`, `watch` or `ask` action is not a job, so it is not on the list. This is a reading of the AC, not a content change, and if the copy should be authored per pack then the schema needs a `partner` field and 85 packs need writing.

EPDS does not exist anywhere in the codebase. It is named in `TASKS.md`, `CONTENT_BLUEPRINT.md` and `PRODUCT_UX.md`, and there is no assessment table, no score column and no screen. So "a partner cannot see EPDS results" is satisfied **structurally** — there is nothing to see — rather than by a feature that hides them. The test that proves it asserts `shared_items` has no `note`, `epds` or `score` column at all.

Assigned jobs (#38) is not built, so `/together` has no "assigned jobs" section. The page has a seam for it — the payload is a plain object and a `jobs` key would slot in — but nothing fills it yet.

**Sharing is a copy, not a flag.** The obvious design is a `shared` boolean on `item_state`. It is the wrong one. `item_state` is self-only by policy, so a partner cannot read another person's row, and that is exactly what keeps a note private. A flag would have meant widening the policy to let a partner read the row — and then the note is one forgotten `select` away from being visible. Instead, sharing writes a row into `shared_items`, which **has no note column at all**. "A partner cannot see your notes" is true because there is nowhere for a note to be, not because a query filters it. The test asserts the column list, so a future migration that adds a `note` column fails a test rather than quietly widening what a partner can read.

**The policy.** `shared_items_household` is `for all using (household_id in (select app_household_ids())) with check (household_id in (select app_household_ids()) and shared_by = app_user_id())`. The `with check` stops a partner forging `shared_by` and attributing a pin to somebody else. The `using` deliberately lets them delete a pin they did not share: it is a shared surface, and "unshare" being owner-only would mean a pin could be stuck on a partner's page forever. That is a decision, not an oversight.

**The week summary is computed on the server.** The stage lives in `localStorage`, and `PACKS` is 409 kB, so the client cannot look the pack up without downloading the library — the problem issue #91 fixed. So `/together` reads the stage from `localStorage`, sends `?stage=<id>`, and the route looks the pack up server-side and returns four lines: `title`, `subtitle`, `body`, `mind` and `help`. The client never sees a pack.

**`TogetherBody` is split out of `PartnerView`.** `PartnerView` fetches; `TogetherBody` renders. The split exists so a story can show a real two-person household without a database behind it, and it mirrors the `HouseholdList`/`HouseholdCard` split from #15. It also means the loaded state has unit tests that do not have to stub a network.

**No sixth nav tab.** The nav has five tabs and five is already tight at 320px. `/together` is reached from a `TogetherCard` on the dashboard, which only renders when the household has more than one member — a card that says "share with nobody" is not a feature. The share control on each pin follows the same rule.

**A 401 is not an error.** `useHousehold` resolves a 401 to `null` rather than throwing, because the dashboard works signed out and a person with no account simply has no household to share with. `PartnerView` goes further: it reads the session **before** making the request. The first version fetched first and interpreted a 401 as "signed out", which worked but logged `Failed to load resource: 401` to the console on a page that had nothing wrong with it — and Lighthouse's `errors-in-console` caught it on `/together`, the only URL in the audit that a signed-out visitor reaches. A request that is certain to be refused should not be made.

**A nameless person.** A nameless _other_ person is shown by their address, because that is the only thing that distinguishes them. A nameless _you_ is shown as "You" with no address at all — it is your own address and adds nothing. A test found this rather than a decision: the first version rendered the address twice.

**The `stage_packs` foreign key was a landmine.** `shared_items.stage_pack_id` references `stage_packs`, and `getDb()` ran `migrateUp` and nothing else — so `stage_packs` was **empty** in dev and in e2e, and every share returned 500 with `shared_items_stage_pack_id_fkey` violated. It was never hit before because `shared_items` is the first _server-side_ write that references the table: `item_state` and `stage_progress` carry the same foreign key, but the local-first store never writes them server-side. The fix is `syncPacks(db, packs)` in `packages/db/src/packs.ts`, called from `getDb()` after the migrations. It takes the pack list as an argument rather than importing `PACKS`, because `@ninetothree/content` is only a devDependency of `packages/db` — the same seam `SeedOptions.packList` uses. The seed now calls it too, so there is one upsert rather than two that can drift.

This is worth stating plainly: a foreign key to a table nothing populates is not a schema error, it is a runtime error waiting for the first write. The e2e suite found it because it is the only test that exercises a real share against a real database.

**Verification.** **1,761 tests** (content 536, rules 121, ui 53, web 861, db 190), with 100% coverage on content, rules, ui and db. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green. The end-to-end suite is **263 tests**: 145 across chromium and no-js, and 118 Storybook stories. Lighthouse audits **ten** URLs at 1.0 for accessibility, performance and `errors-in-console`.

**What this does not do.** A partner's own dashboard shows their own empty progress, not the parent's — the `TogetherCard` is the only way in, and that is a real gap worth its own issue. `shared_items` has no `updated_at`, so re-sharing a pin updates the title and leaves `created_at` alone, which means the list order does not change. `useHousehold` re-fetches after every share rather than updating optimistically, so a toggle costs a round trip. And the sync runs 85 upserts on every cold start, which is correct but is a boot-time cost that a version check would remove.

## 48. Assigned jobs (issue #38)

**What the issue asked for.** "Assign an action to a partner; status; notification. **AC:** assignment is visible to both; completion updates both."

**The AC reading, written down.** "Notification" is the one word that could mean several things, and this build does the smallest honest version of it. There is no push infrastructure, no verified sending domain and no email template for a job, so a job does not arrive as a notification. It arrives in two places the other person already visits: a **"Who is doing what"** section on `/together`, and a **`YourJobsCard`** on the dashboard that counts the open jobs assigned to you. That is an in-app notification, and it is written down here rather than glossed as "notifications done". A push or email version is a separate issue with a separate dependency.

**A job is not a shared pin with an owner.** The tempting shortcut is to add `assigned_to` to `shared_items`. It is the wrong shape. A shared pin says "this matters to us" and is a fact about the household; a job says "you are doing this one" and has a status that moves. They have different lifetimes, different permissions and different empty states, so they are different tables.

**`status` is a check, not a boolean.** `('open', 'done', 'dropped')`. A boolean would collapse "I did it" and "we decided not to" into the same value, and a job somebody took back should not look like a job somebody is ignoring. `dropped` is the honest third state.

**`jobs_done_needs_time` enforces the pairing in the database.** `check ((status = 'done') = (done_at is not null))`. A done job always has a time and an open or dropped one never does, so no code path can produce a done job with no completion time. `setJobStatus` satisfies it with `done_at = case when $3 = 'done' then now() else null end`, which also means moving a job back to `open` clears the time rather than leaving a stale one behind.

**The partial unique index is the upsert mechanism.** `create unique index jobs_one_open_per_item_idx on jobs (household_id, item_id) where status = 'open'`. Assigning the same action twice replaces the open job rather than stacking a second identical row, and `assignJob` gets that for free with `on conflict (household_id, item_id) where status = 'open' do update set …`. Postgres requires the index predicate to be repeated in the conflict target for a partial index, which is the one non-obvious line in the function. A finished job is not covered by the index, so re-assigning something already done starts a new job instead of reopening the old one — which is what a person means when they hand the same thing over again.

**Anyone in the household can move a job's status.** Not just the person it was handed to. The person who asked is often the one who knows it is finished — they were there for the appointment, or they saw the bag get packed. Restricting the transition to the assignee would mean a job could only be closed by the person least likely to be looking at it.

**The policy.** `jobs_household` is `for all using (household_id in (select app_household_ids())) with check (household_id in (select app_household_ids()) and assigned_by = app_user_id())`. Everyone in the household sees every job, because an assignment nobody else can see is a private note with extra steps. The `with check` stops a partner forging `assigned_by` and attributing a job to somebody else — the same shape as `shared_items_household`, and the same reason.

**`YourJobsCard` returns `null` when there are no jobs.** An empty "you have no jobs" card is a chore invented by the software. The dashboard is a short page and a card that exists only to say nothing is on it is worse than no card. `jobsForYou` is filtered server-side to `status === 'open' && assignedTo === userId`, so the dashboard never has to know about job status at all.

**The three callbacks re-read rather than patching local state.** `assign`, `setJobStatus` and `removeJob` in `PartnerView` each bump a `nonce` that re-runs the fetch. A job is a fact two people share, and the other person may have moved it a second ago; patching the local copy would show a status that is already wrong. The cost is a round trip per action, which is the right trade for a two-person surface.

**Two dead branches, removed rather than tested.** Coverage found both, and both were symptoms of a guard that could not fire.

`PartnerView`'s `assign` looked up the other member and the pack itself, with `if (!other) return;` and `data?.week?.id ?? null`. All three were unreachable: the assign button only renders when exactly one other person and a week exist. Rather than write a test for a state the UI cannot produce, the lookup moved into `TogetherBody`, which already knows both, and `assign` now takes `(item, to, packId, packTitle)`. The guard and both optional chains are gone.

`JobList`'s open-job action row was `onStatus || onRemove ? … : null` with two inner `onStatus ? … : null` guards, which left two false arms that could never be reached because `onRemove` never applies to an open job. It is now a single `onStatus ? … : null` with the two buttons inline.

**Verification.** **1,787 tests** (content 536, rules 121, ui 53, web 876, db 201), with 100% coverage on content, rules, ui and db. Web coverage is 98.99% lines, 99.02% branches and 98.26% functions, and every file this issue touched — `JobList`, `YourJobsCard`, `HelpThisWeek`, `TogetherBody`, `PartnerView`, `lib/household.ts` — is at 100% on all four metrics. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green. The end-to-end suite is **275 tests**: 150 across chromium and no-js, and 125 Storybook stories. Lighthouse audits **ten** URLs at 1.0 for accessibility, performance and `errors-in-console`.

**What this does not do.** `jobs` has no `updated_at`, so a status change leaves `created_at` alone and a job just marked done does not move in the list. A job can be assigned to yourself — the API does not forbid it and the tests use it, and whether the UI should offer it is undecided. `assignJob`'s `on conflict … do update` silently reassigns an open job to a different person rather than creating a second one, which is the intended reading of "one open job per action" but is a product decision rather than a technical one. And the notification is in-app only, as above.

## 49. Export and delete (issue #41)

**What the issue asked for.** "JSON + CSV export; 30-day soft delete; hard delete job. **AC:** export is complete; delete removes all PII; confirmation email."

**Deleting is a request, not an event.** `deletion_requests` holds `requested_at`, `purge_after` and `cancelled_at`, and `users.deleted_at` is set the moment the request is made so the account is visibly marked. Thirty days is not a legal requirement here; it is because the most common reason to delete an account is a bad afternoon, and a product that cannot be undone in the morning is a product that punishes people for being tired. Signing in again cancels it, with no email and no form.

**`requestDeletion` is idempotent, and that is the point.** Asking twice returns the live request rather than pushing the date out. A version that reset the clock on every click would mean a person who keeps coming back to the page never gets deleted, which is the opposite of what they asked for.

**The export has to cover both halves of the data, and they live in different places.** Personal state — pins, progress, choices, reading settings, the whole `AppState` — is in `localStorage`. Household data — the account, the household, members, pregnancy, child, progress, item state, appointments, reminders, subscription, shared pins, jobs, invites, the deletion request — is in Postgres. `DataCard` merges them: `{ ...server, onThisDevice: state }`. An export that only read the server would be a lie about a product that is local-first, and an export that only read the browser would miss everything the household shares.

**The CSV is server-only, and that asymmetry is deliberate.** The JSON is the complete export and carries the device half. The CSV is a flat `section,id,title,stage,state,date,detail` table for a spreadsheet, and flattening a nested `AppState` into those seven columns would produce rows nobody could read. It is written down here rather than left for somebody to discover.

**A brand-new account's spreadsheet is a header and no rows.** That is correct — there is nothing in it yet — but it made the first version of the end-to-end test prove nothing, so the test now shares a pin first and asserts the `Shared,w28-glucose,Book the glucose test,` row appears. A test that only checks a header would pass on a broken export.

**`purgeDeleted` had a real bug, and the AC is exactly about it.** `appointments.household_id` references `households`, not `users`. So `delete from users` cascaded `household_members`, `item_state`, `stage_progress`, `reminders`, `sessions`, `accounts` and `deletion_requests` — and left the `households` row and its appointments behind. A cascade that looks complete and is not is the worst kind of privacy bug, because the account is gone from every screen while the data is still on disk. The fix runs the user delete and a memberless-household cleanup in one transaction:

```sql
delete from households h
 where not exists (select 1 from household_members m where m.household_id = h.id)
```

There is no legitimate memberless household in this app — `createHousehold` always inserts a member in the same statement — so the rule is safe, and it is the same rule `leaveHousehold` already used. Two tests now prove both directions: purging the only member removes the household and its appointments, and purging one of two members leaves both alone.

**`purgeDeleted` is deliberately unscoped and is not a repository function.** Every other function in `packages/db` takes a `Scope` first and runs inside `asUser`. This one is a job: it runs as the owner, it crosses households by design, and it is the one place in the package that deletes a `users` row. Giving it a scope would be a fiction.

**The purge date was rendering a day early.** `DataCard`'s `day()` used `toLocaleDateString("en-US", { month, day, year })` with no `timeZone`, so a `purge_after` of `2026-03-31T00:00:00Z` showed as **March 30** on a US Pacific machine. The purge date is a day, not a moment, and formatting a day in the reader's own timezone turns "the 31st" into "the 30th" for everybody west of UTC. Fixed with `timeZone: "UTC"`. The test caught it because it asserted the literal string "March 31, 2026"; a test that only asserted "a date is shown" would have passed.

**The Drizzle table was missing the check constraint the migration declared.** `schema.test.ts` compares the live database's check constraints against the Drizzle definitions, and it failed with `expected [ 'deletion_requests_grace' ] to deeply equal []`. A hand-written migration and a Drizzle table are two descriptions of one schema, and the introspection test is the only thing that keeps them honest. Fixed by adding `check("deletion_requests_grace", sql`${t.purgeAfter} > ${t.requestedAt}`)`.

**`createMailer` was extracted so the confirmation email could exist.** `createSender` was hardcoded to the sign-in subject and body. The delete route needs a different message, so the Resend poster, the production refusal and the stderr fallback moved into `createMailer(env, fetchImpl)` taking `{ to, subject, text }`, and `createSender` became a thin wrapper over it. The five original `email.test.ts` assertions stayed green through the refactor, which is what made it safe to do.

**A failed confirmation email does not fail the deletion.** The request is already recorded; a mail server having a bad minute is not a reason to tell somebody their deletion failed when it did not. The route catches and logs.

**The existing "Your data" section on `/settings` was the local erase, not the account delete.** It calls `resetAll()` and says "It lives in this browser. Clearing it cannot be undone." That is a different promise from "your account goes in thirty days", and both have to stay. The old section is now titled **"On this device"** and the new `DataCard` took the "Your data" heading.

**`DataCard` reads the session before fetching**, the same lesson as `PartnerView`: a request that is certain to be refused should not be made, because the browser logs the 401 and Lighthouse's `errors-in-console` counts it.

**The last uncovered function in the repository was a "Keep it" button.** Coverage sat at 88.88% functions on `DataCard` with lines and branches at 100%. The web reporter is `lcov` only — there is no `coverage-final.json` — so the gap was found by parsing `coverage/lcov.info` for `FNDA:0,` and reading `FNDA:0,onClick`. It was the confirm dialog's footer button, which closes the dialog without deleting. A 16th test clicks it. `DataCard.tsx` is now 100% on all four metrics.

**Verification.** **1,837 tests** (content 536, rules 121, ui 53, db 224, web 903), with 100% coverage on content, rules, ui and db, and `account.ts` and `DataCard.tsx` at 100% on all four metrics. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green. The end-to-end suite is **280 tests**: 154 across chromium and no-js, and 126 Storybook stories. Lighthouse audits **ten** URLs at 1.0 for accessibility, performance and `errors-in-console`.

**What this does not do.** `db:purge` is a CLI and is not scheduled anywhere — a cron or a platform scheduler has to call it, and that belongs in the runbook (issue #52). The CSV does not include the device half, as above. The confirmation email is sent through the same `createMailer` as the sign-in link, so it is unverified in production for the same reason: no `RESEND_API_KEY` in this environment. And the thirty-day window is a product decision, not a measured one.

## 50. Stripe and entitlements (issue #39)

**The acceptance criteria are "upgrade/downgrade/cancel tested; free tier keeps safety content", and there is no Stripe account behind this repository.** So the work splits in two halves that are tested very differently. The webhook half is fully exercised: a real HMAC is signed with a real secret, a real row is written to a real Postgres, and the entitlements that come back out are asserted. The checkout and portal halves are written to the real Stripe API shape and return **503 "Billing is not configured yet."** without `STRIPE_SECRET_KEY`, which is what the end-to-end test asserts. A reviewer can read them; nobody can run them here. That is written down rather than glossed over.

**`entitlementsFor` is a pure function of one subscription row.** It takes `{ plan, status }` and returns `{ plan, fullTimeline, pinLimit, partner, offline, print, safety }`. The point of it being pure is that the paywall (#40) and the billing routes cannot disagree about what "plus" means — there is one place the rules live, and it has no database handle.

**`safety: true` is a literal type, not a boolean field.** It is on `Entitlements` as `readonly safety: true`, so no caller can construct an entitlement set with safety turned off, and a test that asserts "a free user can always reach safety content" is checking a type rather than a runtime value. That is what makes #40's "never gate red flags" checkable instead of aspirational.

**`past_due` is an entitled status on purpose.** Stripe retries a failed card for about two weeks. Taking a parent's current week away because a card expired is exactly the kind of thing this product should not do, so `ENTITLED_STATUSES` is `active`, `trialing` and `past_due`. `unpaid` is the end of that road and is not entitled. This is a product decision, not an oversight, and it is the sort of thing that would be silently wrong if the set had been written as "anything that is not canceled".

**An unrecognised plan string falls back to free.** A typo in a Stripe price mapping cannot grant a paid plan; it can only fail to grant one.

**`verifyStripeSignature` needs the raw body, and the route uses `await request.text()`.** A Next.js route that calls `request.json()` first cannot verify the signature, because re-serialising the parsed object does not reproduce the bytes Stripe signed. The signature is HMAC-SHA256 over `${timestamp}.${rawBody}`, compared with `timingSafeEqual`, and a signature older than 300 seconds is refused — a valid but stale signature is a replay.

**A bad signature is a 400, not a 401.** Stripe retries a 5xx and gives up on a 4xx. A forged delivery should not be retried, and a 401 would also be a lie about what went wrong.

**`applyStripeEvent` is deliberately unscoped.** A webhook arrives with no session, so there is no `Scope` to give it. It runs as the owner, which makes it the third documented exception to "every repository function takes a `Scope` first", after `purgeDeleted` and `accept_household_invite`. An event for a customer we have never seen is ignored rather than invented, because a subscription row with no household is a row nobody can act on.

**The `on conflict (household_id)` upsert did not work, and that was a real schema gap.** `applyStripeEvent` writes with `on conflict (household_id)`, but `subscriptions` had only a plain index on `household_id`. Postgres refused it: `there is no unique or exclusion constraint matching the ON CONFLICT specification`. Nothing had ever written a second row, so nothing had noticed. But a webhook is the first thing that writes to this table without a scope in hand, and **Stripe retries deliveries** — two concurrent `checkout.session.completed` events would have produced two rows, and `getSubscription` (which orders by `created_at desc limit 1`) would have picked one at random. `0009_billing` drops the index and adds `subscriptions_household_key unique (household_id)`. A household has one subscription; cancelling and resubscribing updates the row, and Stripe keeps the history. This is the same class of bug as the `stage_packs` foreign key: a schema that looks right until the first write that depends on it.

**A migration that drops an index has to be grepped for in the tests, not just in the schema.** `schema.test.ts` still asserted `subscriptions_household_idx` and failed with `expected '' to contain '(household_id)'`. It now asserts on `subscriptions_household_key` instead.

**`GET /api/billing` was reporting the stored plan, not the entitled plan.** The route returned `plan: subscription?.plan ?? "free"`. After a `customer.subscription.deleted` webhook the row keeps `plan: "plus"` for the record — that is deliberate, the history is worth keeping — but the route reported it, so a cancelled household would have been shown "Plus" on `/settings` while every entitlement in the same response said free. `PlanCard` renders `PLAN_NAME[billing.plan]`, so the lie would have been visible, and the paywall would have inherited it. The route now hoists `const entitlements = entitlementsFor(subscription)` and returns `plan: entitlements.plan`. The webhook and `entitlementsFor` were both correct; only the response shape was wrong. It was found with a throwaway `e2e/dbg.spec.ts` that logged the status and body of each webhook POST and each `GET /api/billing`, which separated "the event handling is broken" from "the route is reporting the wrong field".

**An end-to-end test that writes a row with a unique constraint must not use a fixed id.** Both billing tests used `cus_e2e`, and the e2e database outlives the test, so the second one failed with `duplicate key value violates unique constraint "subscriptions_stripe_customer_id_key"`. Each test now generates `cus_${randomUUID()}`.

**`PlanCard` lists the entitlements the server sent, not a local copy of the rules.** If the card had its own idea of what Plus includes, the card and the paywall could drift apart and the card would be the one that lies. It also offers **no button at all** when `configured` is false, with the note "Subscriptions are not open yet. Everything here is free until they are, and nothing you have now will be taken away." A button that opens a checkout that cannot exist is worse than no button.

**A new component that reuses an existing sentence breaks existing Playwright locators.** `PlanCard`'s signed-out paragraph opened with "You are not signed in.", the same six words as `AccountRow`'s, and both render on `/settings`. `getByText(/You are not signed in/)` in `auth.spec.ts` then resolved to two elements and failed in strict mode. The locator is now scoped to the Account region. The duplicate sentence is still there and is a copy problem worth fixing separately — two cards on one page should not open with the same six words — but it is not a correctness problem, and scoping the locator is the honest fix for a test that was relying on a string being unique.

**Verification.** **1,889 tests** (content 536, rules 121, ui 53, db 262, web 917), with 100% coverage on content, rules, ui and db, and `stripe.ts`, `entitlements.ts` and `PlanCard.tsx` at 100% on all four metrics. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green. The end-to-end suite is **287 tests**: 160 across chromium and no-js, and 127 Storybook stories. Lighthouse audits **ten** URLs at 1.0 for accessibility, performance and `errors-in-console`.

**What this does not do.** The checkout and portal routes have never talked to Stripe. There is no price configuration beyond `STRIPE_PRICE_PLUS` and `STRIPE_PRICE_FAMILY` read from the environment, no customer portal configuration, and no tax handling. `STRIPE_WEBHOOK_SECRET` is required for the webhook route to accept anything, and an unset value makes every delivery a 400 — the safe direction, but it has to be in the runbook (issue #52). And the paywall itself is #40: this issue makes the entitlements knowable, it does not yet act on them.

## 51. The paywall (issue #40)

**There are four places money could touch a parent, and each one was decided separately.** The current week, printing a week, pinning past the free limit, and inviting a partner. Four is the whole list; a fifth gate invented later without adding it here would be a bug. The gates live in four small files — `useWeekGate`, `PrintGate`, `ActionItem`'s pin branch, `InviteCard`'s `canInvite` — and every one of them reads `useEntitlements()` rather than fetching or re-deriving anything. There is one rule set, in `packages/db/src/entitlements.ts`, and it is a pure function.

**The paywall is a product boundary, not a security boundary, and this must not be described otherwise.** The pack content ships in the client bundle and is statically generated; the wall is a rendered component, not an authorisation check. A determined person can read week 34 without paying. That is the correct trade for a static, offline-capable, printable product: the alternative is a server render per week, which loses the offline week and the print page for the sake of defending content that is worth $8 a month. What must never be true is that the wall _lies_ about the product or hides an emergency, and those two things are what the tests check.

**Nothing is gated while the plan is loading.** `useEntitlements` starts at `known: false`, and every gate is written `!known || entitled`. A parent who paid, opening the app on a slow connection, must not see a wall for the week they are in — that is the one failure mode of a paywall that a customer would never forgive. The cost is that a free parent sees content for a moment before the fetch resolves; that direction of error is invisible and self-correcting. For pins it has a second cost that is worth naming: a click that beats the fetch can pin a sixth thing, and offline the plan is never known at all, so the pin limit does not apply. That is the direction this product should err in — an extra pin is a rounding error, and telling a parent who paid that they have run out is not — and the e2e test for the limit therefore waits for `/api/billing` before it asserts the refusal.

**Red flags are never gated, and the test asserts the heading, not the data.** A gated week renders `<Paywall>` with `<RedFlagList>` as its children, so the "Call now if" section sits below the wall on every locked week. The e2e test opens week 20 as a free household and asserts the heading is visible while the steps are not. The first version of that test looked for a heading matching `/red flags/i`, which does not exist — the heading is "Call now if" — so the test failed for the right reason: it proved the assertion was real rather than passing on a loose regex.

**A week the parent is not in is gated; the week they are in is not.** That is the whole rule, and `useWeekGate(packId, today)` is the only place it is expressed. `past_due` counts as entitled, so a failed card does not take the current week away. There is no gate at all before onboarding, because `stageInput(state)` is null until there is a date — which is also why every pre-existing e2e test stayed green.

**Printing is gated on the client, and with JavaScript off there is no gate.** `PrintWeek` is a server component and the print route is statically generated, so the wall has to be a client wrapper that reads `today` after hydration. With JS disabled the page prints whatever the static HTML holds. This is a deliberate trade — the print page has to work offline and without scripts, which is the whole reason a parent prints a week — and it is written here rather than discovered by a reviewer.

**The pin limit says "Five", spelled out.** `FREE.pinLimit` is `5`, and the dialog reads "Five pins is the free limit." `UX_CRAFT.md` bans digits in prose, so the number is spelled. A spelled-out number can drift from the constant, which is why `packages/db/src/entitlements.test.ts` now asserts `FREE.pinLimit === 5` — the copy and the rule cannot separate without a test failing.

**The sixth pin is refused with a sentence and a "Not now", not an error and not a modal trap.** The dialog offers upgrade and "Not now", unpinning still works at the limit (a parent must always be able to free a slot), and nothing is pinned when the limit is hit. The e2e test pins three steps on week 28, moves the due date so week 26 becomes current, pins two more, then checks `/shelf` — because the shelf is the only screen that can count pins across weeks. The first version counted "Unpin" buttons on one week's page and expected five, which could never be true: a week page only shows its own steps. Counting on `/shelf` is the assertion that actually means "five pins".

**Mocking the session to test a gate does not work; mocking the hook does.** `useEntitlements` reads `useContext(SessionContext)` rather than `useSession()`, because `useSession` throws outside a provider in development. So the component tests stub `@/lib/entitlements` with a `vi.hoisted` knob and leave the real hook alone. The real hook has its own eight tests, including "signed out means free and no fetch at all" and "two callers share one fetch".

**The invite gate never hides links that already work.** A free household sees the invite form replaced by a Plus note, but the existing partner links stay listed and stay usable. Taking away access a partner already has, because someone downgraded, is the kind of thing a family product cannot do.

**Verification.** **1,925 tests** (content 536, rules 121, ui 53, db 263, web 952), with 100% coverage on `week-gate.ts`, `entitlements.ts`, `Paywall.tsx` and `PrintGate.tsx` on all four metrics. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm build` and `pnpm bundle:check` are green (60 chunks, largest 406,621 B against a 450,000 B budget). The end-to-end suite is **298 tests**: 168 across chromium and no-js, and 130 Storybook stories including the three new `Paywall` stories. The paywall and journey specs were run three times each (`--repeat-each=3`, 138 passing) because the first versions were flaky in two different ways that are both recorded above. Lighthouse audits ten URLs at 1.0 for accessibility, performance and `errors-in-console`.

**What this does not do.** Nothing here has been tested against a real Stripe checkout, because there is no Stripe account behind this repository — see section 50. The wall is rendered, not enforced, as above. There is no free-trial state distinct from `trialing`, no grace period beyond `past_due`, and no per-region pricing. Two journey tests had to be given a Plus household to keep testing what they were written to test (`changing a setting re-personalizes the week`, `search finds a step`), because they open weeks a free household cannot.

## 52. The guide, split into indexes (issue #96)

**The 660 kB chunk from section 44 was a symptom; the barrel was the disease.** `@ninetothree/content` re-exported `PACKS`, `LINKS`, `ARTICLES`, `CHECKLISTS`, `TRIAGE` and `RECALLS` from the same module as every helper, so `import { recallKey }` pulled 85 stage packs into the graph. `@ninetothree/content/core` stopped the worst of it, but it left a single 409 kB chunk that eight routes still loaded, and it answered the question "who imports the barrel" rather than "what does each page actually need". A dashboard needs to know which pack is current and how much of it is done. That is 85 short records, not 409 kB of steps.

**The fix is generated data, not a smaller library.** `scripts/gen-indexes.mjs` reads the raw pack JSON and writes four narrow indexes — one record per line, so a diff shows the pack that changed:

| Index          | One record per | Answers                                             | Size   |
| -------------- | -------------- | --------------------------------------------------- | ------ |
| `pack-index`   | stage pack     | which pack is at or before this stage; the next one | 67 kB  |
| `stage-index`  | stage pack     | the week's title and subtitle                       | 7 kB   |
| `action-index` | step           | this step's title, week and red flags               | 90 kB  |
| `rule-index`   | stage pack     | this pack's rules, for "why am I not seeing this?"  | 146 kB |

`pnpm content:indexes` regenerates all four plus the search index, and `pnpm content:indexes:check` fails CI when the files on disk have drifted — the same shape as the pack registry, and for the same reason: a generated file that nobody regenerates is a second source of truth. The check is in the Verify job, before the tests.

**The generator reads JSON, so it could disagree with the parsed registry, and a test says it does not.** Zod fills in `options: []` and `alsoKnow: []` for packs that omit them; a generator that reads the file bypasses that and would emit `undefined`, which `JSON.stringify` drops — a silently different shape from `PACKS`. `stage-index.test.ts` and `search-index.test.ts` compare the generated artifacts against the parsed registries field by field. The search one is a full deep-equal against `buildIndex(PACKS, LINKS)`; it passed on the first run, which is the only reason to trust the generator at all.

**The generator imports a TypeScript module, and that sets a floor on Node.** `scripts/gen-indexes.mjs` imports `packages/content/src/search.ts` directly so the index it writes is built by the same function the page searches with. Node 22.18 strips types natively; `engines.node` is now `>=22.18` for that reason. Before that floor the generator would fail on CI with a syntax error on the first `import type`.

**`catchUp` split in two rather than being optimised.** It answered two questions at once: "which steps have I not finished in the pack I am on" (needs the guide) and "which finished steps have I not ticked off since" (needs only what is done). `catchUpCandidates` takes the packs and runs on the server; `pickCatchUp` and `catchUp` take the done-set and run in the browser. `catchup.test.ts` holds both halves to the same answers.

**`/week` became a signpost to `/week/<id>`, and that is a product change, not a bundle change.** The week a parent is on was a page whose content depended on `localStorage`, which meant the server could not know which pack to send and the page had to ship all of them. With the id in the URL the server sends one pack. The side effect is worth more than the bytes: the current week is now a URL a parent can bookmark, print, or text to a partner. `week-gate.ts` reads `STAGE_INDEX` to decide whether the week in the URL is the week they are in.

**`ruleEffects` had to learn to answer from the index, and its first answer was wrong.** `personalizeIndexedPack` is a second implementation of `personalizePack` over index records, and the two must not drift. The equivalence test loops three profiles over all 85 packs and compares action ids, `hidden`, `trimmed` and `quiet`. Writing it found a real inconsistency: `personalizePack` returns nothing reported when a rule would empty a pack — everything is shown, so there is nothing to explain — while `ruleEffects` reported the hidden steps anyway. The old test encoded the wrong behaviour, so it was rewritten rather than preserved. A second implementation is a cost; a second implementation with an oracle is a cost worth paying.

**The search index is 412 kB, so it is fetched rather than imported.** It is the one index that cannot be a module: at 94 kB gzipped it would blow the per-chunk budget on its own, and it is only useful to a parent who is searching. `apps/web/public/search-index.json` is written by the generator, fetched by `loadSearchIndex()` when `/search` opens, and never downloaded by anyone else. The honest cost is that a searching parent waits one round trip: about 245 kB gzipped for the page plus the index, against 270 kB before. The page says "Opening the guide…" rather than showing an empty result list, because an empty list is a wrong answer and a wait is not.

**The budget ratcheted from 450,000 to 150,000 bytes, and the exclusion had to change with it.** The old exclusion was a regex for `framework-*`, `polyfills-*` and `main-*`; Next's actual runtime chunks are hashed (`9fed7798-*.js`, `6699-*.js`) and the regex never matched, so the check was silently counting 174 kB of React against our budget. It now excludes `buildManifest.rootMainFiles` by name, which is the same list Next uses to decide what every page loads. Our largest own chunk is 140,027 bytes — the rule index, loaded only by `/email` and `/settings` — leaving 10 kB of headroom.

**Measured before and after, on fresh builds, first-load for the whole route including the runtime.** Raw bytes and gzip:

| Route           | Before raw | After raw | Before gz | After gz |
| --------------- | ---------: | --------: | --------: | -------: |
| `/`             |    966,634 |   705,393 |   261,268 |  197,234 |
| `/search`       |  1,050,093 |   513,254 |   269,825 |  150,397 |
| `/shelf`        |    933,408 |   610,376 |   251,203 |  176,588 |
| `/history`      |    934,324 |   671,937 |   251,942 |  187,694 |
| `/safety`       |    917,430 |   571,534 |   246,177 |  159,850 |
| `/email`        |    942,293 |   673,895 |   254,874 |  191,099 |
| `/settings`     |    973,553 |   704,643 |   263,216 |  199,258 |
| `/together`     |    955,272 |   610,530 |   258,334 |  172,228 |
| `/week`         |    442,058 |   443,244 |   126,445 |  126,683 |
| `/library`      |    643,765 |   643,454 |   173,084 |  172,982 |
| `/onboarding`   |    541,587 |   542,749 |   159,994 |  160,222 |
| `/appointments` |    534,934 |   534,927 |   157,367 |  157,363 |
| `/triage`       |    508,387 |   508,380 |   148,737 |  148,733 |

The 409 kB shared chunk is gone. Every route that used to load it dropped 60–120 kB gzipped, and the three routes that never loaded it are unchanged to within a few hundred bytes — which is the check that the change did what it claims and nothing else. `/email` and `/settings` are now the heaviest routes at 191 and 199 kB gzipped, because between them they load the rule index.

**The bottom nav's prefetch now costs bytes, and that is the one number that got worse.** Lighthouse's `total-byte-weight` on `/search` was 496,678 before and 562,887 after, over the 500,000 warning threshold. The page's own JavaScript halved; what grew is Next prefetching the four other tabs, whose chunks used to be inside the one bundle that was already loaded. Those chunks are the pages the parent is one tap from opening, the prefetch is low priority and happens after load, and turning it off would make every tab switch a round trip. It is a `warn` in `lighthouserc.json` and not an `error`, the performance score is still above 0.9, and the trade is deliberate. `/together`'s own `total-byte-weight` warning is gone.

**Verification.** **1,961 tests** (content 550, rules 136, ui 53, db 263, web 959), with the workspace coverage thresholds met. `pnpm format:check`, `pnpm lint`, `pnpm typecheck`, `pnpm content:validate`, `pnpm content:registry:check`, `pnpm content:indexes:check` (85 packs, 804 search documents), `pnpm build` and `pnpm bundle:check` are green — 57 client chunks against a 150,000 byte budget. The end-to-end suite is **298 tests**: 168 across chromium and no-js, and 130 Storybook stories, all passing on the built app. Lighthouse audits ten URLs at 1.0 for accessibility, performance and `errors-in-console`, with the two warnings recorded above (`total-byte-weight` on `/search`, and `/triage`'s intentional `noindex` SEO score).

**What this does not do.** `/library` still imports `LINKS` whole, and it is the second-largest own chunk at 138,621 bytes; the catalogue is a list a parent scrolls, so it has no natural subset, but a search-and-filter page could fetch it the way `/search` fetches its index. Zod still reaches the browser: `store.ts` imports from `/core`, which re-exports `schema.ts`, so about 57 kB of `/onboarding` is a validator the page does not run. `week/[id]`, `choose/[actionId]`, `read/[slug]`, the print routes, `api/household/together` and `lib/auth/db` still import `PACKS` server-side, which costs a build and no visitor anything.

## 53. The phone budget, and the number that was lying (issue #45)

**The first thing this issue found was that the measurement was wrong, not the site.** `lighthouserc.json` has been running Lighthouse's `simulate` throttling since section 20. Under `simulate`, Lighthouse loads the page unthrottled, records every request's timing and dependency, then replays the graph under a lantern model to estimate what a phone would have seen. For `largest-contentful-paint` that model takes the midpoint of an optimistic and a pessimistic graph: `LCP = 0.5 × optimistic + 0.5 × pessimistic`. The optimistic graph is the paint as it happened. The pessimistic graph (`LargestContentfulPaint.getPessimisticGraph` in `lighthouse@12.6.1`) marks **every** network node as render-blocking and then, in `getEstimateFromSimulation`, returns `Math.max(...nodeTimings.endTime)` — the finish time of the slowest request on the page. On a page whose largest element is a heading and whose slowest request is a font, that is not the paint. It is the font.

**The trace said so before the source did.** A run with `--save-assets` produced a single `largestContentfulPaint::Candidate` event at exactly the same microsecond as `firstContentfulPaint`. The page had one LCP candidate and it painted with the first pixel; the 2,406 ms "render delay" that the report blamed (84% of a 2,862 ms LCP) was not delay at all. Re-reading the HTML confirmed the `<h1>` is in the response at 3 ms.

**So the previous theory was wrong, and the fix built on it was reverted.** Section 20's note — and the first attempt here — was that the Newsreader swap blocked the paint. The experiment: Newsreader to `display: "optional"`, Atkinson to `preload: false`, `adjustFontFallback` set on all three. Result: 3,085 → 2,862 ms. A 223 ms move on a theory that predicted a second and a half. `display: "optional"` was then reverted, because a first visit that never shows the design face at all is worse than one that swaps late, and with `adjustFontFallback` matched the swap no longer moves any layout.

**The gate now throttles for real.** `throttlingMethod: "devtools"` applies the same 150 ms RTT, 1638.4 kbps and 4× CPU with Chrome DevTools Protocol rather than estimating them, so the numbers are what a phone on that connection actually gets. `lighthouserc.mobile.json` is a second config rather than a change to the first: the desktop config keeps `simulate` because its job is to audit ten URLs for accessibility and console errors, and `simulate` is cheaper and stable there. The phone config audits three URLs — the week card, onboarding and search — three runs each, with `aggregationMethod: "median"` so one lucky run cannot pass the gate.

| Route                 | LCP run 1 / 2 / 3 (ms) | Median | CLS   | TBT (ms) |      Perf |
| --------------------- | ---------------------- | -----: | ----- | -------: | --------: |
| `/week/pregnancy-w28` | 2,836 / 1,529 / 1,530  |  1,530 | 0.000 |      0–1 | 0.91–1.00 |
| `/onboarding`         | 1,532 / 1,535 / 1,540  |  1,535 | 0.000 |      0–1 |      1.00 |
| `/search`             | 1,666 / 1,514 / 1,508  |  1,514 | 0.000 |      0–8 | 0.99–1.00 |

**The 2,836 ms first run is cold start, and it is a property of the first URL after `next start`, not of the page.** The same effect appeared in single runs across six routes — whichever URL is measured first reads about 1.1 s slower (2,684 against 1,525 for `/week` on two consecutive boots). It is module loading and JIT on the server, and it is why the gate is a median of three rather than one run. Runs two and three of the same URL differ by 1 ms.

Single runs across the rest of the content surface, for completeness: `/print/week` 1,549, `/library` 1,532, `/safety` 1,552, with CLS 0, 0.01 and 0.038 and performance scores of 0.99 to 1.00.

**Two font files stopped being preloaded, which is 52 kB a phone no longer fetches before it can paint.** The head was declaring four `<link rel="preload" as="font">` — 107 kB of a 460 kB page, ahead of everything else. Atkinson Hyperlegible (11,208 and 11,364 bytes) is only used when a parent has turned on "Easier to tell apart" in settings, so for everyone else those two preloads were competing with the two faces that do paint. `preload: false` on both. The remaining two are Inter and Newsreader, 48,432 and 58,152 bytes, and they are genuinely above the fold.

**Subsetting was measured and rejected.** A `U+0020-007E, U+00A0-00FF, U+2010-2027, U+2030-203A, U+2190-2199, U+2713, U+2717` subset — every character the site uses, plus the usual punctuation — took Inter from 48,432 to 38,496 bytes and Newsreader from 58,152 to 55,332. Thirteen kilobytes, because both are variable fonts and the axis data dominates. Only fifteen non-ASCII characters appear anywhere in the product. Not worth a build step that can silently drop a glyph.

**The week card got its own budget, because "under 150 kB" was true and useless.** The per-chunk budget from section 52 excludes Next's runtime, which is right for a chunk and wrong for a route: the week card is nine own chunks and a shared runtime, and no single file is close to the limit. `scripts/check-bundle.mjs` now also sums the chunks a route's own page entry pulls, minus `rootMainFiles`, and holds `/week/[id]/page` to **90,000 bytes gzipped**. It currently reports 9 chunks, 62,814 gzipped and 212,942 raw, and exits non-zero on regression. Gzipped is the budget because gzipped is what crosses the wire; raw is printed beside it so a change that doubles a file is visible even when it compresses well.

**Four static assets were being served with no cache policy at all.** Next's defaults cover `_next/static` (immutable) and nothing in `public/`. The icons, the service worker, the offline page and the search index all went out with whatever the CDN guessed:

| Path                                                             | Header                                                 |
| ---------------------------------------------------------------- | ------------------------------------------------------ |
| `/:icon(icon-192\|icon-512\|maskable-512\|apple-touch-icon).png` | `public, max-age=86400, stale-while-revalidate=604800` |
| `/sw.js`                                                         | `no-cache` and `Service-Worker-Allowed: /`             |
| `/offline.html`                                                  | `no-cache`                                             |
| `/search-index.json`                                             | `public, max-age=3600, stale-while-revalidate=86400`   |

The service worker and the offline page are the two that must never be cached, because a stale worker is how a fix fails to reach someone. The search index is regenerated with the content and is 412 kB, so an hour is long enough to matter and short enough to pick up a deploy. Verified with `curl -I` against a running server for all four, and confirmed `_next/static` still returns `immutable`.

**`icon-512.png` was declared in the head and did not need to be.** The head listed `icon.svg`, then `icon-192.png`, then `icon-512.png`, and `manifest.ts` lists the 512 anyway for the Android launcher, which is the only consumer that wants that size. A browser that reads `<link rel="icon">` and cannot take the SVG needs something square; the 192 is square. Dropping the link removes a 25 kB fetch from any browser that decides to try it. `maskable-512.png` stays in the manifest, which is where a launcher picks the version that survives being cropped to a circle.

**There are no content images, so there was nothing to optimise.** Every picture in the product is an icon: four files, 62,072 bytes total, all RGBA8 with 498 to 775 unique colours. No `<img>` and no `next/image` outside a test assertion. Re-encoding them to indexed PNG or WebP would save perhaps 20 kB in total, and `sharp@0.35.5` is only present as a transitive dependency of Next, so doing it properly means adding a committed pipeline and a build step to save less than one font file. Rejected, with the number recorded here rather than in a commit message.

**The root URL is slow and this issue did not fix it.** `/` is the dashboard, it is client-rendered, and a first-time visitor gets a `useEffect` redirect to `/onboarding`. Measured under devtools throttling, the chain is: dashboard chunk `app/page-*.js` (9,847 bytes) downloads from 591 to 3,646 ms because the connection is saturated by roughly 460 kB of JavaScript; the `/onboarding?_rsc=` request cannot start until 3,767 ms because the redirect needs hydration; the onboarding chunk finishes at 5,322 ms; `h1#q1` paints at 5,361 ms. **LCP 5.1 to 5.4 s on the one URL every new visitor lands on.** `router.prefetch("/onboarding")` was tried and made no difference (5,068/5,099 before, 5,311/5,361 after) because the bottleneck is upstream of the prefetch, and it was reverted rather than left in as a placebo. The two real fixes are to server-render `/` and move the dashboard to `/today`, or to run the redirect from a tiny inline script before paint; both are larger than a performance issue's scope and one of them changes the URL structure, so it is filed as its own issue with this chain in it.

**The desktop job had been failing to keep its own evidence.** `actions/upload-artifact` skips dot-paths unless `include-hidden-files: true`, and both output directories are `.lighthouseci` and `.lighthouseci-mobile`, so the step had always reported "No files were found" and uploaded nothing — which is exactly the moment a report is worth having. Fixed, with the reason in the workflow.

**The desktop performance assertion is a median now, and the failure that prompted it was the same cold start.** The first CI run of this branch failed `/onboarding` at 0.89 against a 0.90 floor — and `/onboarding` is the first URL in the desktop list, so with `numberOfRuns: 1` it was the one measured immediately after `next start`. That is the 1.1 s server-warm effect documented above, not a regression: with three runs the same job scores `/onboarding` 1.00, 1.00, 1.00. `numberOfRuns` went to 3 with `aggregationMethod: "median"` on the performance assertion only. A real regression drags all three runs; a single cold one no longer fails the job. The accessibility and best-practices assertions are deterministic and stay at their defaults.

**On CI the phone gate reads 1,519 to 1,575 ms, with CLS at or below 0.014.** Medians across three runs: `/search` 1,519, `/onboarding` 1,539, `/week/pregnancy-w28` 1,575 — about 50 ms slower than the laptop and nowhere near the 2,000 ms line, which is the headroom the budget is meant to have. The desktop job scores 1.00 on all ten URLs in all three runs.

**Verification.** `pnpm lighthouse:mobile` — 3 URLs × 3 runs, all medians under 2,000 ms LCP and 0.000 CLS, `errors-in-console` clean. `pnpm lighthouse` — the ten-URL desktop config, unchanged assertions, all green: performance 0.99–1.00, accessibility 1.0, best practices 1.0, CLS 0.000 on every URL, with the same two known warnings (`total-byte-weight` 539,120 on `/search`, `/triage`'s intentional `noindex` at 0.83 SEO). `node scripts/check-bundle.mjs` prints the new route line and passes. The cache headers were confirmed by `curl -I` against `next start`, not by reading the config. Full suite: 1,961 tests, `format:check`, `lint`, `typecheck`, `content:validate`, `content:indexes:check` and 298 end-to-end tests.

**What this does not do.** It does not make `/` fast, as above. It does not reduce the 460 kB of JavaScript that saturates the connection on a cold first load; that is the bundle work of section 52 running into the floor set by React, Zod and the guide's own data, and the next real win is the 138,621-byte `LINKS` chunk on `/library`. `devtools` throttling is slower and noisier than `simulate`, so the phone gate takes about three minutes and needs the median to be stable; the cold-start run is documented rather than eliminated. And the numbers above are from a laptop, not from a phone: they are the shape of the problem, not a promise about a Pixel 6 on a train.

## 54. The root URL is a signpost (issue #105)

**The problem was one line of architecture, not one slow file.** Section 53 ended with a chain: on a cold phone, `app/page-*.js` downloads from 591 to 3,646 ms because roughly 460 kB of JavaScript has saturated the connection; the `/onboarding?_rsc=` request cannot even begin until 3,767 ms, because the redirect to onboarding was a `useEffect` inside the dashboard and a `useEffect` cannot run until the dashboard has hydrated; `h1#q1` paints at 5,361 ms. The dashboard was both the front door and the doorman. Every new visitor downloaded the dashboard's entire chunk graph in order to be told they did not need it, and then downloaded onboarding's.

**So the door is now on the server.** `apps/web/src/app/page.tsx` is an `async` server component whose whole body is a cookie read and a `redirect()`:

```ts
const onboarded = (await cookies()).get(ONBOARDED_COOKIE)?.value === "1";
redirect(onboarded ? "/today" : "/onboarding");
```

A first visit is one page load with a 307 at the top of it, not two chunk waterfalls in series. The dashboard itself moved, unchanged, to `apps/web/src/components/Dashboard.tsx` and renders at `/today` through a server wrapper that only sets `metadata.title = "Today"`.

**The server needed one bit, and the bit is a cookie.** `onboarded` lives in localStorage, which the server cannot read, so the layout cannot know which door to open without either making `/` client-rendered again or asking the client and waiting. `apps/web/src/lib/onboarded-cookie.ts` holds `ONBOARDED_COOKIE = "ntt_onboarded"` and a one-year max-age; `persist()` in `store.ts` rewrites it on every state write, after the localStorage write and in its own `try`, so a parent whose localStorage is full or blocked still gets a correct cookie. The value is `"1"` or `"0"` and nothing else — no id, no date, nothing that identifies a parent or a week. localStorage stays the source of truth; the cookie is a routing hint that cannot drift by more than one page load, because every write refreshes it.

**A missing cookie defaults to onboarding, which made a guard necessary.** Someone whose cookies were cleared but whose localStorage survived would have been asked all four questions again. `OnboardingFlow` now reads `onboarded` from the store and, once hydrated, `router.replace("/today")`s. The guard is why the default can safely be "assume new".

**The constant could not live in `store.ts`, and the build said so.** The first version imported `ONBOARDED_COOKIE` from `@/lib/store` into the server component. `/` built to 2,555 gzipped bytes with a `static/chunks/app/page-*.js` in the route's chunk list: importing one `const` from a module pulls the module, and `store.ts` is the whole local-first data layer. A separate two-constant module dropped the page's own module to **183 bytes**. This is the kind of thing that is invisible in review and obvious in a build report, which is why the guard below measures the page module rather than trusting the import list.

**Conditional hooks cost 33 tests and produced a misleading error.** The first guard was written as `const onboarded = useHydrated() && useAppState().onboarded`, which calls a hook behind `&&`. Lint caught it, and the unit tests failed with `The final argument passed to useSyncExternalStore changed size between renders. Previous: [false, status, pregnant, , , , ]` followed by `Cannot read properties of null (reading 'getSnapshot')` — an error that names the store and not the line. Destructuring both hooks unconditionally fixed the lint error and every test.

**Lighthouse cannot measure a redirected URL, so the guard is a bundle check instead.** Adding `/` to `lighthouserc.mobile.json` does not create a `/` row in the report: Lighthouse follows the redirect and files the run under its **destination**. The gate went from 3 URLs × 3 runs to what it printed as `/onboarding` with six runs, whose median mixed two different journeys — redirect-origin runs around 2,100 ms against direct runs of 1,570 to 1,945 ms — and failed at 2,018 ms for a reason that had nothing to do with the site. `/` was removed from the config. The durable guard for "`/` must stay a signpost" is a pass in `scripts/check-bundle.mjs`: it filters `routeOwnChunks("/page")` down to the route's own `app/<name>-<hash>.js` entry — `routeOwnChunks` also returns the two shared chunks every route loads, which would swamp the number — gzips it, and fails the build if it exceeds **1,000 bytes**. It currently prints `/page page module is 183 gzipped bytes (ok, it is a signpost).` A page that starts rendering again fails the build in seconds, deterministically, with the cause named.

**Everything that pointed at `/` now points at `/today`, and the three things that should still point at `/` still do.** The nav's "This week" tab, the logo, `JoinButton`, `WeekView`'s "Back to this week", `WeekCompletion`'s "Go to dashboard", the print checklist's back link and the sign-in `callbackUrl` default all target `/today` directly, so an in-app tap is one client-side navigation rather than a hop through a server redirect. The sign-in and invite pages keep `href="/"`, because the person reading them may not be onboarded and the signpost is the correct target for a stranger. The service worker precaches `/today` instead of `/` for the same reason a cached 307 is not a page.

**Two end-to-end specs now assert the signpost itself.** `journey.spec.ts` gained "the root URL is a signpost, and it picks the right door": a fresh profile visiting `/` lands on `/onboarding`, the same profile after onboarding visiting `/` lands on `/today`. `nojs.spec.ts` gained "the root URL still offers a way forward", which visits `/` with JavaScript disabled and still lands on `/onboarding` — the point of moving the decision to the server is that it no longer needs a script, and the test is what says so.

**Turning `/` into a signpost exposed a second bug that had been hiding behind it: the suite was signing in on one host and testing on another.** The first full end-to-end run after the change was red in roughly 35 places, every one of them `waitForURL` timing out on `http://localhost:3000/onboarding` after a magic-link sign-in. The cause was not the signpost. `apps/web/src/app/api/auth/dev/link/route.ts` returns a **relative** `callbackUrl`, and Auth.js resolves a relative callback against its own base URL — the request origin — which, with `AUTH_URL` unset, is `http://localhost:3000`. Playwright's `baseURL` was `http://127.0.0.1:3000`. So the browser followed a 302 to a _different host_, where neither the session cookie nor the new `ntt_onboarded` cookie existed, and `/` correctly sent a freshly signed-in parent back to onboarding. It had been invisible while `/` was the dashboard: the old assertions waited for `pathname === "/"`, which matched the redirect target on `localhost` before its client-side bounce, while `page.request` — bound to `127.0.0.1` — carried the session cookie and did all of the actual work. Removing that masking window is what made a genuine cross-origin bug visible. The fix is one origin, named twice: `baseURL`, the webServer readiness URL and `AUTH_URL` are all `http://localhost:3000`, with a comment in `playwright.config.ts` explaining why they must agree. `.env.example` now documents `AUTH_URL` for the same reason in production — behind a TLS-terminating proxy an unset `AUTH_URL` makes sign-in links point at the wrong host, and that is a deployment footgun, not a test detail.

**Two harness defects surfaced while getting to green, and both were fixed rather than retried.** First, several specs onboard a _second_ person in the same browser; localStorage survives a sign-out, so the new `onboarded` guard correctly bounced `/onboarding` to `/today` and the first click waited forever on a button that had already left the DOM. `helpers.ts` gained `forgetEverything()`, which clears cookies and both web storages from a neutral page, and the specs that onboard twice call it — the guard is right, the specs were relying on a browser that remembered the wrong parent. Second, `offline.spec.ts` went offline the instant the HTML arrived, which can land between a chunk's fetch and its `cache.put`; the page then opens without that chunk and React throws "a client-side exception has occurred", which reads like a product bug and is not. A new `waitForThisPageCached()` polls until the current document **and every script it loads** are in the cache before pulling the plug, skipping `nomodule` polyfills, which a modern browser never fetches and therefore never needs. The worker's own `scope` assertion also stopped hard-coding `127.0.0.1:3000` and now reads the host from `baseURL`.

**Verification.** `/` builds to 183 B of page module and 103 kB First Load JS, the shared baseline; `/onboarding` is 5.67 kB / 160 kB and `/today` 9.24 kB / 197 kB, which is what the dashboard always cost. `pnpm bundle:check` passes including the new signpost pass. `pnpm lighthouse:mobile` passes all three URLs at their medians. Full suite: 963 web tests, 550 content, 263 db, 136 rules, 53 ui, with `format:check`, `lint`, `typecheck`, `content:validate` and `content:indexes:check` clean. The end-to-end suite is green: **300 tests in chromium**, run twice to confirm, where the first run after the change had 35 failures — all of them the cross-origin sign-in described above.

**What this does not do.** It does not shrink the 460 kB that saturates a cold connection; it removes a second round trip on top of it. It does not fix the 138,621-byte `LINKS` chunk on `/library`, which section 53 also named. And a redirect is still a redirect: a first visit costs one extra round trip compared with a server-rendered onboarding at `/`, which would be faster still and would mean giving up `/` as a stable URL for the dashboard. The cookie is also a second source of truth for one bit, and while it is rewritten on every write, a parent who clears cookies alone will be sent to onboarding once and bounced to `/today` by the guard — correct, but it costs a redirect to discover.

## 55. Adding a locale is a data change (issue #46)

**The acceptance criterion was one sentence — "adding a locale is a data change, not a code change" — and it rules out the obvious plan.** `ARCHITECTURE.md` §13 had named `next-intl` with `/en-US/...` route prefixes. With exactly one shipped language that is a path segment in every link, every test and every bookmark, plus a dependency and a middleware, all in exchange for nothing observable. So neither shipped. What shipped instead is the thing that makes both of them cheap later: the locale set became a table.

**`packages/content/src/locales.ts` holds the whole of it.** One row per locale with six fields — `label`, `dir`, `intl` (the BCP 47 tag), `market`, `clinical` (`"reviewed" | "pending"`) and `enabled` — and `type Locale = keyof typeof LOCALES`. That last line is the mechanism: a new row _is_ the new type, so anything that has to know about every locale fails to compile until it does, and nothing has to be edited to add one. `ENABLED_LOCALES` is a filter over the table rather than a second list that can drift. Three rows exist: `en-US` (enabled, reviewed), `en-GB` (disabled, pending), and `ar-EG` (disabled, `rtl`) — the third is not content and never ships; it exists so that `dir` plumbing has something to exercise, because a direction field with no RTL value in it is a field nobody has ever tested.

**The clinical rule needed a place to live, and it is a throw.** `scheduleFor()` ended with `SCHEDULES[locale] ?? US_SCHEDULE`, and a test asserted that fallback. For a UK parent that line would have presented ACOG's appointment cadence as though NICE had said it, which is a clinical claim nobody made. It now throws, naming the locale and telling the caller it skipped the country gate. `SCHEDULES` is typed `Partial<Record<Locale, Schedule>>` on purpose — a `Record` would force an unreviewed locale to copy the US schedule in order to typecheck, which is the same fallback wearing a different hat. The invariant that actually matters, "every _enabled_ locale has a reviewed schedule", is a test: `locales.test.ts` walks `ENABLED_LOCALES`, asserts each is `clinical: "reviewed"`, and asserts each has a `SCHEDULES` row whose own `locale` field agrees. It also asserts the converse — nothing is `enabled` while `pending` — because that is the direction that would reach a parent.

**The country gate stopped keeping its own map.** `isCovered()` held `ENABLED_LOCALES.includes(country === "US" ? "en-US" : "en-GB")`, a second hand-written market→locale mapping that could disagree with the table. It now asks the table which enabled locales serve the country (`ENABLED_LOCALES.some((l) => localeData(l).market === country)`), so a fourth market is one row and the gate learns about it for free. This is also what keeps `scheduleFor()`'s throw unreachable in production: a locale that is not enabled cannot be selected, and an enabled locale is guaranteed a schedule by the test above.

**Seven components had typed `"en-US"`.** `apps/web/src/lib/i18n.ts` now exports `LOCALE`, `LANG` (the tag for `<html lang>`), `DIR` (for `<html dir>`), `LOCALE_LABEL`, and a memoised `dateFormat(options)` — memoised because a shelf of twenty reminders was constructing twenty `Intl.DateTimeFormat` objects inside a render loop. Every call site was converted: `TogetherBody`, `InviteCard`, `PinList`, `LinkCard`, `DataCard`, `RecallNotice`. `layout.tsx` reads `lang`/`dir` from the same module and so does the web manifest, which already had a `dir` field hard-coded to `"ltr"`. The refactor's claim is byte-identical output, and `i18n.test.ts` proves it by comparing against `new Date(iso).toLocaleDateString("en-US", options)` — the literal it replaced — rather than against a string, so the test holds in whatever timezone the machine happens to be in. It also scans `src/` for a hard-coded `"en-US"` and fails, with an allowlist of four: the definition itself, `lib/email.ts` (below), and two Storybook fixtures that name a market as content.

**One literal was deliberately kept.** `lib/email.ts`'s `zonedParts()` formats with `"en-US"` to extract numeric clock parts and parses them with `Number()`. Routing it through `LANG` would be correct for presentation and wrong for arithmetic: an Arabic-Indic locale would return `٢٠` and every send time would become `NaN`. The comment there says so.

**`formatDate()` fixed a real timezone bug on the way past.** `new Date("2026-11-20")` is midnight UTC, so a parent in California was shown the 19th for anything stored as a date without a time — the same class of bug `LinkCard` and `PinList` had already worked around by hand with `${iso}T12:00:00`. The helper does that anchoring centrally, but only for a string that is exactly `YYYY-MM-DD`; a full timestamp names an instant and is left alone, which is why `InviteCard`'s `expiresAt` and `TogetherBody`'s `dueAt` still render in the reader's own timezone exactly as before.

**Verification.** `packages/content`: 560 tests, including the new `locales.test.ts` (eight cases: BCP 47 shape, self-naming labels, both directions present, enabled⇒reviewed, enabled⇒has a schedule, default is reachable, `en-US` and `en-GB` format the same date differently, and "every question the app asks of a locale is answered by data"). `apps/web`: 969 tests. The `scheduleFor` block was rewritten to assert the throw and to assert that each enabled locale's schedule reports its own locale rather than the US one. `format:check`, `lint`, `typecheck` and `build` clean, `bundle:check` passes, and the end-to-end suite is green.

**What this does not do.** There is no second language, so nothing is actually translated: `label` and `intl` exist for one enabled row, and a language picker has nothing to pick from. `dir="rtl"` is wired through the layout and the manifest but the design system's logical properties have not been audited against a real RTL page — `ar-EG` proves the attribute moves, not that the layout survives it. And when a second language ships, the locale will need to be in the URL, which is a routing change this deliberately deferred rather than half-built.

## 56. The policies, the runbook, and the plan nobody wants to read (issue #52)

**The acceptance criterion cannot be met here, and the code says so.** Issue #52 asks for policies that are "published; linked in the footer; reviewed by counsel". Two of those three are true. The third is not, and no amount of writing changes it — there is no counsel, no budget for one, and no lawyer who will review a document about a product that has not launched. So every policy page carries a visible draft notice above the prose, `PolicyPage.test.tsx` asserts the notice is there, and the notice names the gap in the same words the issue does. Deleting it now fails a test, which means the one thing that must happen before launch cannot happen quietly.

**Four pages, one source of truth.** `packages/content/src/policies.ts` holds the footer's link list, the effective date, the correction log and the correction windows. The footer, the four pages and the tests all read it, so a policy cannot exist in the footer and nowhere else — the test walks `POLICIES` and fetches every `href`.

- `/privacy` — what is collected, and it is a short list: the onboarding answers, the weeks marked done, the pins, the household. Two cookies (`authjs.session-token` and `ntt_onboarded`), both essential, both named. Deleting an account starts a thirty-day clock that signing in cancels; `db:purge` is a CLI with `--dry-run` and is not scheduled, which the page states rather than implies. Third parties are named one by one (hosting, Postgres, Stripe, the four link hosts that see a referrer).
- `/terms` — what this is (a guide), what it is not (a doctor, a diagnosis, a substitute for the number your midwife gave you), the safety page's one sentence, the price (then $7.99 a month, cancel from `/settings` — superseded by §61, which makes it one payment of $5), and what happens to your data when you leave.
- `/editorial` — the sourcing rule ("one rule: if a claim could change what a parent does at 3am, it names a source a parent could check"), the five tiers of source, the honest sentence that **no clinician has read any of the 85 packs yet**, the weekly link-check cadence, and the refusals: no ads, no affiliate links, no formula advertising, no sleep-training products, no fear, no third-party tracking. It also says the prose was drafted with AI assistance and reviewed by the person who wrote the rules, because a page about honesty that hides that is not about honesty.
- `/corrections` — the four correction windows (something that could hurt a child: same day; a clinical fact: two weeks; a broken link: two weeks; a typo or tone: next release) and the log itself, which is **empty** and says "Nothing yet." rather than showing a fake example.

**The footer is outside `<main>`, above the tab bar, and off on two pages.** It started inside `<main>` and that was wrong twice over. A `<footer>` nested in `main`, `article`, `section` or `nav` is not exposed as the `contentinfo` landmark, so the one piece of the page a screen-reader user navigates to for the policies was not a landmark at all. And two specs that count list items inside `main` (`journey.spec.ts` filtering the library, `email.spec.ts` counting the address list) started matching the footer's policy links instead — the tests were right and the markup was wrong. `AppShell` now wraps `<main>` and the footer in a `div` that carries the tab-bar clearance, `main` keeps `pt-6`, `id="main"`, `tabIndex={-1}` and the settle transform, and `policies.spec.ts` asserts `getByRole("contentinfo")` is visible so the landmark cannot be lost again. The end-to-end test scrolls to the bottom and asserts the footer's bottom edge is at or above the tab bar's top. It is `no-print`, because a printed week card with a privacy link on it is noise. `/safety` and `/triage` pass `showFooter={false}`: the footer's one sentence is "this is a guide, not a doctor" and links to `/safety`, which on those two pages is the page you are already reading. It is `no-print`, because a printed week card with a privacy link on it is noise. `/safety` and `/triage` pass `showFooter={false}`: the footer's one sentence is "this is a guide, not a doctor" and links to `/safety`, which on those two pages is the page you are already reading.

**Two operational documents, written to be used at 3am.** `RUNBOOK.md` opens with a table of what to do when the site is down, when nobody can sign in, when a page is wrong, and when a parent's data is in the wrong household — each row a command or a link, not an explanation. It then covers what runs where, local setup, the pre-release checklist, deploy, rollback, migrations, backups and restore, deleting an account by hand, a clinical error, a product recall, who is allowed to do what, and the known gaps. `INCIDENT_PLAN.md` covers severity, roles (all of them the same person, which it says), the first fifteen minutes, data exposure, communication with a good draft and a bad draft side by side, breach notification with the US state-law nuance and the admission that no lawyer has read it, per-incident playbooks, postmortems, and a drill twice a year.

**`/api/health` exists because the runbook pages on it.** It opens the real database and runs `select 1`, returns `200 {"ok":true}` or `503 {"ok":false}`, is `force-dynamic`, sends `cache-control: no-store`, and puts nothing else in the body — a health check that returns a stack trace is a reconnaissance endpoint.

**Verification.** `packages/content`: 570 tests, ten of them new in `policies.test.ts` (href shape, no duplicates, labels short enough for a footer row, the four exact hrefs, the effective date is a real date, windows are non-empty, unique and ordered most-urgent-first, the log is empty, and any future entry has all five fields). `apps/web`: 977 tests, eight of them new — `SiteFooter` (the sentence, the four links, the nav label, the print class) and `PolicyPage` (heading, lede, the draft notice, the effective date). Four axe runs, one per policy path; the no-JS project reads all four plus the empty state with JavaScript off; two new stories are in the Storybook sweep. `format:check`, `lint`, `typecheck`, `build`, `bundle:check` and `build:storybook` are clean and the end-to-end suite is green, including a 320px no-sideways-scroll check on `/corrections` and a `/api/health` assertion that the response is `{ok:true}` with `no-store`.

**What this does not do.** No lawyer has read any of it, so the draft notice stays and the pages are not launch-ready. There is no cookie banner because there is nothing to consent to — two essential cookies and no analytics — but the moment a single tracking script appears, `/privacy` becomes wrong and a banner becomes required; the editorial page's "no third-party tracking" line is the tripwire. There is no data-export-from-the-policy flow beyond the existing `/settings` export, and no address for a formal legal notice. The runbook's restore procedure has been read, not rehearsed: no backup has been restored from, which is why the drill is written down as a thing that has not happened yet rather than a thing that is done.

## 57. The pack that proves it, on demand (issue #53)

**The acceptance criterion is "reproducible", so the pack is a command, not a folder.** `pnpm evidence` runs eleven checks in order — Prettier, ESLint, `tsc`, Vitest with coverage floors, pack validation, the two generated-artifact staleness checks, the Next build, the bundle budget, the Storybook build, and the full Playwright suite — and writes `evidence/summary.md` and `evidence/checks.json`. Every row carries its exit code, its wall time and the last forty lines of output on failure. Nothing is summarised into the word "passed".

**Two of the checks are opt-in, and the pack says so out loud.** `--links` runs the 251-link audit; it needs a network and takes minutes. `--lighthouse` runs Lighthouse over ten routes at three runs each. A pack that quietly omitted them would read as though they had passed, so the "Not run" section names each one and the flag that turns it on. This run of the pack did not include them, and the release pull request carries their output separately.

**A cached row is labelled.** Turbo replays an identical earlier run on the same inputs, which is a real result for this commit but not a result produced just now. Rows that came out of the cache say `pass (cached)` rather than pretending to have been executed, so a reader can tell the difference between "this ran and I saw it" and "this ran before, on the same code".

**The screenshots are taken by a test, not by a person.** `apps/web/e2e/evidence.spec.ts` walks onboarding to `/today`, then the week card, the library, safety, triage, the print page and the offline page, at 390×844 and at 320×640, and writes eleven PNGs to `evidence/screenshots/`. It is skipped unless `EVIDENCE=1`, so a normal `pnpm test:e2e` never writes files into the repository. `evidence/` is gitignored: a committed screenshot rots into a lie about the current build, whereas one attached to a dated pull request stays dated.

**Two failures of this mechanism, both found by running it.**

- The first version ran the end-to-end suite through `turbo`. Turbo runs tasks in strict env mode, so `EVIDENCE=1` was dropped on the way in, the screenshot spec skipped itself, and the pack came out green with no pictures in it. It now calls the package script directly, and the script fails the pack when `evidence/screenshots/` is empty — because the way this breaks is silence.
- The offline spec's `waitForThisPageCached` used to assert only that the document's path was in the cache. A page loaded before the service worker takes control puts its scripts in the browser's HTTP cache rather than the worker's, so the assertion could pass on a page that was not on the device at all, and the failure surfaced later as "a client-side exception has occurred" — which reads like an app bug and is not one. It now reloads first, which puts the document and every subresource through the worker, and it is 27/27 under eight parallel workers.

**What this pack cannot show.** It cannot show a clinician's signature, because there is none. It cannot show a restored backup, a rehearsed incident, or a real parent using the product — those are #51 and the drills in `INCIDENT_PLAN.md`, and they are the two things standing between this and a launch. It also cannot show WebKit or Firefox: the suite runs Chromium only, and a `-webkit` project is a decision for whoever picks up #50, not a gap this file can paper over.

## 58. The bug bash: a crawl, a keyboard, and a page that did not exist

**The bug bash is a spec that reports rather than asserts.** Four throwaway Playwright specs — deleted before the commit, because a spec that only prints is not a test — walked every route in the app at 390×844 and at 320×640 and recorded the status, the number of `h1`s and `main`s, any horizontal overflow, any console or page error, and any button or link with no accessible name. Then a second pass took the keyboard seriously: the skip link, twenty-five Tab stops and whether each one drew a focus ring. Then a third tried to break the browser on purpose: corrupt `localStorage`, a future `version`, `pins: "nope"`, `%00` and `<script>` in the search box, and a week id that looks right and is not.

**Most of what it found was the harness, not the product.** Three of the four first-pass findings were controls whose name comes from `aria-labelledby` — the role radios on `/settings` and the six chooser radios on `/choose/m6-highchair` — which the check did not know to look for. They were ruled out by dumping each element's computed name, not by looking at the code and deciding it was probably fine. The keyboard pass found nothing: the skip link is the first Tab stop, is visible, and moves focus into `main`; all twenty-five stops draw the clay ring. The abuse pass found nothing either: corrupt state is discarded by the `try` in `hydrate()`, a future `version` is ignored, and hostile search input is just a string that matches nothing.

**The two real findings, both fixed here.**

- **`/today` asked for a household it could not have.** `useHousehold()` fetched `/api/household` on mount, and that route answers 401 for a signed-out visitor on purpose — "nobody" and "we do not know who you are" are different answers. The result was a red line in the console of a page that had nothing wrong with it. `entitlements.ts` already gated on `SessionContext` for exactly this reason; `household.ts` did not. It does now, and it reads the context rather than `useSession()` so that a story or a test with no `<SessionProvider />` still works — which is also why the test file had to become `.tsx`: the provider is JSX, and esbuild will not parse JSX in a `.ts`. Four new cases: signed in reads once, signed out does not ask, `loading` does not ask, and no provider at all means nobody.
- **A dead address was Next's 404.** A mistyped URL, an invite link a mail client cut in half, and the `notFound()` calls in `/week/[id]`, `/read/[slug]`, `/choose/[actionId]` and the two print routes all landed on a black sentence on a white page with no header, no tab bar and no `main` landmark. To a parent who followed a link we sent, that reads as the site being broken. `src/app/not-found.tsx` keeps the shell, says one plain thing, offers three doors, and returns a real 404 with `noindex`. `e2e/not-found.spec.ts` covers four dead addresses and checks that "Search the guide" actually arrives somewhere.

**The third finding was in the check, not the product.** The `Links` job failed twice on this pull request, and on main ten minutes earlier it had passed. The cause was one host — `nationaldiaperbanknetwork.org` — that aborts rather than answers: `fetch` gave up, `probeOnce` returned status 0, and `classify()` called that `unreachable`, which is the verdict for a domain that is gone. A 404 is rot. A timeout is a host having a bad afternoon, and the job could not tell them apart, so the lesson it taught was "re-run the job" rather than "read it" — which is how a check stops being read at all. `scripts/check-links.mjs` now keeps the error name and message, and status 0 with `AbortError` or an abort/timeout/reset message becomes a separate `unchecked` verdict that is printed with its reason and its pack and does not fail a pull request. `ENOTFOUND` and a refused connection still fail, because those mean the domain is gone. `--strict` fails on `unchecked` too, and the weekly schedule is the only thing that passes it: a site that stays quiet for a week is a link a person has to look at, and a site that is quiet for a minute is not. Run non-strict it reports 295 links, none broken, none moved, four bot-blocked and one unanswered, exit 0; run `--strict` it names the same one and exits 1.

**What was looked at and deliberately not changed.** Four cards on `/settings` each offer to sign a parent in when they are signed out — `Account`, `Your household`, `Invite someone`, `Your plan`. It reads as a wall of the same request, but the copy is pinned by `auth.spec.ts`, `household.spec.ts` and three component tests, and each card's sentence says a different true thing about what an account adds. Collapsing them is a redesign with its own review, not a bug bash edit.

**The limit of a crawl.** It proves a page renders, has one heading, and does not overflow at two widths. It does not prove the page is right. The things that are still unproven are the same ones §57 lists: a clinician, a real parent, WebKit, and a restored backup.

## 59. Four readers, seven hard states, two headings that were not there (issue #117)

**The persona sweep is a spec that reports rather than asserts, and it was deleted before the commit.** It seeded `localStorage` directly — a stored `AppState` with a persona, a due date and a profile — then visited twelve routes at 390×844 and at 320×640 and recorded the status, the number of `h1`s and `main`s, horizontal overflow, console and page errors, any control with no accessible name, and any page that rendered `undefined`, `NaN`, `[object Object]` or "The 0 things". Six states × four readers × twelve routes × two widths is 576 page loads.

The six states are the ones where a view preference is most likely to be wrong: **the default** (28 weeks, everything unset), **a loss** (`profile.loss`), **born early** (a 20-day-old baby with `preterm`), **formula feeding** (60-day-old), **humour off** (`humour: false`), and **a pre-V2 stored profile** — a state written by the shipped V1, with no `persona` and no `humour` key at all.

**What came back clean, and is worth saying plainly.** No page overflowed at either width. Every page had exactly one `main`. No page rendered `undefined`, `NaN`, `[object Object]` or "The 0 things" — the fallback bands produced real sentences on every week that has no authored view, which is the thing most likely to have been empty. Nothing threw, in any state, for any reader. A pre-V2 profile with no `persona` hydrated and read as the parent rather than crashing or asking again.

**Two findings were the harness.**

- **53 "unnamed" controls on `/settings`.** These are the persona and reading radios, whose name comes from `aria-labelledby`; the check only looked at `aria-label` and text content. A probe that resolves `aria-labelledby` to the label element found **zero** unnamed controls. This is the same class of false positive §58 hit, found the same way: by dumping the element and its computed name instead of reading the code and deciding it was probably fine.
- **A 404 in the console on every run.** The URL was `/account` — a route the sweep invented. The app has never had one; the account lives in `/settings`. A crawl is only as honest as its route list.

**Two findings were real, and they were the same mistake in two places.**

- **The lens dashboard had no `h1`.** `/today` as the parent renders `WeekSummaryCard`, whose headline is the page's `h1`. Every other reader renders `PersonaLensCard` instead, and that card's headline was an `h2` — correct on `/week/[id]`, where it sits under the week's own title. Replacing one card with another therefore removed the only top-level heading from the page written for that reader, for 16 of the 24 persona/state combinations. `PersonaLensCard` now takes `level?: 1 | 2`; the dashboard passes `1` and the week page keeps `2`.
- **Loss mode had no `h1` at all.** `QuietWeek`'s heading was an `h2`, and it is rendered _instead of_ the week card on `/today` and _as the whole page_ on `/week/[id]`. This predates the persona work — it is a V1 bug the persona sweep found because it was the first pass that looked at loss mode across four readers. Its heading is now an `h1`, because it is the top heading in both places it appears.

Both were fixed in [#121](https://github.com/snmsoodan/ninetothree/issues/121) / [#122](https://github.com/snmsoodan/ninetothree/pull/122), and the sweep was re-run on the fix branch: **zero findings**. `Dashboard.test.tsx` now asserts exactly one `h1` per reader, with and without a loss, so the next card swap cannot take the heading with it.

**The keyboard pass found nothing, and that is not a coincidence.** `e2e/a11y.spec.ts` already drives the persona step from the keyboard: the skip link is the first Tab stop, the four persona radios are reachable and announced, and the journey reaches `/today` without a mouse. The sweep's own Tab loop reported focus rings on 39 of 40 stops and the fortieth was a visually-hidden radio whose ring is drawn by its label — which is the harness not knowing how the control is built, not a missing ring.

**One flake, in a test this work did not touch.** Two of five full end-to-end runs failed `offline.spec.ts:181` — _with no signal, the week a parent is on still opens_ — with `getByRole("heading", { level: 1 })` not found within five seconds after `setOffline(true)`. It passes on its own, passes on the run after each failure, and fails identically on `main`, where no line of this feature exists. It was filed as [#123](https://github.com/snmsoodan/ninetothree/issues/123) rather than fixed here, because a docs change is the wrong place to touch a service-worker wait: the honest version of that test asserts the cached document is the one being served before it goes offline, and that needs a reproduction first. The reproduction and the fix are in §60.

**What the sweep proves and what it does not.** It proves every persona can load every page in every hard state, at both supported widths, with one heading, one `main`, no overflow and no error. It does not prove the page is right for that reader: whether the grandparent's two jobs are the right two jobs is a content judgement, and the evidence for that is the 24 authored views in `CONTENT_LIBRARY.md` §18 and the four journeys in `e2e/persona.spec.ts`, not a crawl. The unproven things are still the ones §57 lists — a clinician, a real parent, WebKit, and a restored backup — plus one this feature adds: **nobody has been a grandparent using this.** The copy was written from interviews and reading, not from watching someone do it.

## 60. The flake was a test that lied about what "saved" meant (issue #123)

**Reproduced in three runs, not by luck.** The test that failed one run in three passes on its own, so the first job was a recipe: `offline.spec.ts --repeat-each=4`, which opens the same week page four times in a worker and loads it the way a slow full suite does. Two of the next three runs failed. With `pageerror`, `requestfailed`, `console` and the service-worker state captured, the failure named itself:

```
requestfailed  /_next/static/chunks/app/week/%5Bid%5D/page-5f8a1331f8b409e9.js  net::ERR_FAILED
pageerror      Loading chunk 6627 failed
document       <html id="__next_error__">   (was: the week)
```

**The test's readiness check was wrong, not the app.** `waitForThisPageCached` reloaded the page online and then collected the `<script src>` tags from the document. That is most of what a page needs and not all of it: the App Router fetches the route's own chunk _during hydration_, as a dynamically appended script, so the one file the week cannot open without was never in the set the test waited on. Pulling the network in that window left the worker with the document and the parent with React's error page — which the assertion then reported as "no `h1`", three layers away from the cause.

**What the fix asserts instead.** "Saved" now means everything the page actually asked for. The reload is watched with `page.on("request")`: every same-origin `GET` the page makes — minus `/api/`, which is allowed to fail offline — joins the set, alongside the document tags as before. The check has to be both complete _and settled_: nothing missing from the caches, and nothing new requested since the previous pass, because hydration keeps adding to the set after the first check would have passed. When it fails it now says `this page is not on the device after 30 s: <the missing path>`, so the next person reads the missing file instead of guessing.

**A second, separate flake hid behind the first.** Once the chunk was reliably cached, the week page sometimes rendered its `h1` and no offline line. The `h1` is server-rendered; the line is client-only — `OfflineNote` starts online and corrects on mount, so the line exists only after hydration. Under ten workers, hydrating a document out of the cache can take longer than the five-second default. That assertion now has its own documented wait rather than a longer default for everything.

**The counts.** Before: two failures in three `--repeat-each=4` runs, and roughly one full-suite failure in three to five. After: five consecutive `--repeat-each=4` runs, 180 week-page opens, zero failures, and three consecutive full suites at 329 passed. The product was not changed; `public/sw.js` already caches what the page requests. The test was measuring a smaller thing than it claimed.

## 61. One price, paid once: the $5 question (issue #126)

**The question was "how are we allowing sign-ins and payments", and the second half changed the product.** Sign-in was already settled — a magic link, always, with Google and Apple only when their credentials exist and no password anywhere — so the work was the price: Plus moved from a monthly subscription to **one payment of $5**, and everything that only made sense for a subscription was removed rather than left lying.

**What "one payment" means in code.** The checkout route runs Stripe in `mode: "payment"` and sends an inline `price_data` line item of 500 cents rather than a dashboard price id, so the button, the checkout page and `/terms` read the price from one constant in `apps/web/src/lib/pricing.ts`. A dashboard price id would have been the more usual shape and the worse one here: it is a second source of truth that can be edited by someone who is not looking at this repository, and the failure it produces — the button says $5, Stripe charges $9 — is invisible until a parent's card statement. `customer_creation: "always"` is set on the session because a one-time payment has no subscription to hang a customer off, and a refund arrives as a `charge` whose only link back to a household is `customer`.

**The webhook learned to read a purchase, and kept its manners.** `checkout.session.completed` now grants only when `payment_status` is absent or one of `paid`/`no_payment_required` — a session for a delayed method completes before the money arrives, and the grant is what happens when `checkout.session.async_payment_succeeded` follows. The action it reports is `purchased` rather than `subscribed`, because the log should not describe a thing that did not happen. `charge.refunded` revokes on a full refund and ignores a partial one: taking the guide back over $5 minus a goodwill credit is the wrong reading of a return. The subscription events are still handled, and the legacy "a cancelled subscription drops the household back to free" journey still passes, because rows written during the monthly era are still in the table and a migration that deletes them would be a data loss dressed as a cleanup.

**The Customer Portal is gone, and deleting it was the point.** A portal opens on a subscription: it shows the next charge, the card, the cancel button. With one payment there is no next charge and nothing to cancel, so the button would have opened an empty page whose only honest message is "there is nothing here". `/settings` says it in one line instead — _Paid once. Nothing renews, and there is nothing to cancel._ — and the checkout's success URL lands back there with a quiet thank-you that is read from `window.location.search` inside an effect, so the page stays statically prerendered without a Suspense boundary.

**What the tests now hold.** Eight new database tests cover the one-time cases the old ones could not: a paid session with no subscription on it, an unpaid session that grants nothing, the delayed `async_payment_succeeded`, a `no_payment_required` session, a full refund, a partial refund, a refund carrying no amounts at all, and the legacy subscription path. Two new end-to-end journeys drive the same thing through the real signed webhook — a payment that has not cleared does not open the guide, and a refund takes it back — and the signed-out check no longer probes a route that does not exist. The card's own tests lost the portal button and gained the two sentences that replace it. Coverage stays at 100% on `packages/db`; the full suite is 331 passed, 3 skipped, and the browser gate is green.

**What this does not prove, and one thing it costs.** No payment has been taken: there is no Stripe key in CI, so `configured` is false in every test and the checkout path is exercised as far as the 503. The `price_data` shape, the `customer_creation` flag and the refund mapping are written against Stripe's documented request shape and verified by unit tests over the webhook, not by a live charge. The real cost of the change is that **there is no recurring revenue**: $5 once means revenue follows new households rather than retained ones, and the honest version of that sentence is in `ARCHITECTURE.md` §16 rather than buried here. If the guide is worth $5 a year it is worth $5 once, and if it is not worth $5 once, a subscription was not going to save it.

## 62. The documented way to run it did not work (issue #128)

**The question was "how do I run this locally and test", and answering it honestly meant running it.** Three commands are in the README: `pnpm install`, `cp .env.example .env.local`, `pnpm dev`. The first two are right and the third came up, rendered `/`, `/onboarding`, `/today`, `/week/pregnancy-w28` and `/signin`, and answered every `/api/auth/*` request with 500 `MissingSecret`. The app looked broken; the `.env.local` was simply in a directory Next never reads.

**Next loads env files from the app, not from the workspace.** `apps/web` is the Next project, so `apps/web/.env.local` is the file it looks for, and a `.env.local` beside `.env.example` at the root is invisible. `buildConfig()` in `apps/web/src/lib/auth/config.ts` does not pass `secret`, so Auth.js reads `process.env.AUTH_SECRET` itself and throws where the request is served. Copying the file into `apps/web` turned `/api/auth/csrf` from 500 to 200 and the log from nothing to `Environments: .env.local`, which confirmed the diagnosis before anything was changed.

**The fix loads the workspace root, and it needed a second attempt to work.** `apps/web/next.config.ts` now calls `loadEnvConfig(workspaceRoot, ...)`. The first version called it plainly and the request still answered 500: `@next/env` caches its result in a module-level `combinedEnv` and returns the cache on any later call unless the fourth argument is `forceReload` — and Next had already called it for `apps/web` by the time the config file ran. Passing `forceReload` made the same call work, and a probe that assigned `process.env.AUTH_SECRET` inside the config proved the other half of the assumption: the config process's environment does reach the server runtime. Precedence survives the reload, because the reload restores the process's starting environment first and a variable that is really set still beats the file — which is what keeps CI and the deployment platform in charge.

**`pnpm db:seed` did not exist, and could not have worked as documented.** The script lived only in `packages/db`, so the root command failed with `Command "db:seed" not found`. Root `db:migrate`, `db:rollback`, `db:status`, `db:seed` and `db:purge` now delegate with `--filter @ninetothree/db`, and the package scripts pass `--env-file-if-exists=../../.env.local` to `tsx`, so the CLI reads the same root file the app does. The deeper problem is that the default database is `new PGlite({ extensions })` with no `dataDir` — in memory, inside the web server — so a seed run from another process opens a different, empty database and fills rows nothing will read. The commands now say that instead of `DATABASE_URL is not set`, name the connection string to add, and point at the section of the README that explains it.

**What was verified, in the order a new contributor would do it.** From a clean state with only the root `.env.local`: `/api/auth/csrf` answers 200; `POST /api/auth/signin/email` answers 302 and the dev server prints a link for `local-test@example.com`; following that link answers 302 to `/today`; `GET /api/auth/session` returns that address as the signed-in user. `pnpm db:status` reaches the CLI through the new root script and prints the new message. Two commands in the "Testing it" section were wrong when first written and are now the tested ones: `pnpm test <file>` applies the global coverage thresholds and fails on a single file even when every test passes, so the documented form is `exec vitest run <file>`; and `pnpm test:e2e <spec>` needs `--` before the filename.

**What this does not prove.** Nothing was seeded into a real Postgres, because this machine has no server and no `psql` on the path — the scripts are proven to reach the CLI and the CLI to explain itself, not to fill a database. The Playwright note that a running `pnpm dev` is reused without `AUTH_TEST_MODE=1` comes from reading `playwright.config.ts` and the environment it sets, not from watching a journey fail against a dev server.

## 63. Nine recalls, filtered by age, and a licence that asks for credit (issue #130)

**The request was "highlight any recalls for baby products — food, car seats, whatever" and "make sure the repo has the correct licensing so others give due credit", and the first half turned out to be three-quarters built.** Five CPSC recalls were already in `packages/content/recalls/recalls.json` and already matched to a parent's pins and chooser answers, so a family that had picked a stroller heard about the stroller. Two things were missing and both were real: a parent who has pinned nothing heard nothing, and there was no page to read them on — the only surface was a card on the dashboard, which is the wrong place for a recall that arrived while you were away.

**An age window, not a second kind of match.** `ages` on every recall is a signed month range from `-9` to `36`: `-9` is week 4, where the guide begins, negative months are before the due date, and `0` is the birth. A cot bought at 30 weeks needs to be in front of a parent before the baby exists, which is why this is not an age. `ageInMonths` lives in `packages/rules`, not in `packages/content`, so the content package never learns about the clock; it rounds up before birth and clamps at zero after. The notice says **"Worth knowing at this age"** rather than reusing the language of a match, because "we think you own this" and "this applies to someone your child's age" are different claims and only one of them is true here.

**The feed is nine, and the copy says why.** `mergeRecalls` puts the curated entries in front of the live ones and collapses a collision by id, by register URL, by a curator-listed second address, or by product words — so a recall the agencies published last week can be promoted into the hand-written list without the parent seeing it twice. `/updates` filters by the child's age, offers "Everything we know" for the parent who wants the whole list, and carries a "Check it yourself" section with the CPSC, FDA, NHTSA and FSIS registers plus the CPSC's incident form, because a guide that asks to be trusted should show where it gets its facts.

**The licence question had no answer at all, which is worse than a bad one.** There was no `LICENSE` file anywhere in the repository. Under copyright that is not "open" and not "unlicensed" — it is all rights reserved, so the public repository could not legally be copied, forked for a clinic, or printed for a handout. It is now **Apache 2.0 for the code** — chosen over MIT for the patent grant, with the consequence that `NOTICE` must travel with copies — **CC BY 4.0 for the guidance**, where attribution is the ask and share-alike would have blocked a midwife printing a handout, and **OFL 1.1 for the fonts**. The verbatim texts are committed under `LICENSES/` rather than linked, because a link is not a licence and the OFL has a reserved-font-name clause that matters here. The name, the wordmark and the domain are explicitly not licensed. `/license` says all of it in a parent's words and the footer carries one line of credit.

**What the tests hold.** `packages/rules` gained `ageInMonths` with its rounding and clamping cases; `packages/content` gained `isForAge`, `recallsForAge`, `ageWindowLabel`, the `ages` window invariant (`toMonths >= fromMonths`, both inside `-9..36`) and the merge identity cases, including the new `alsoAt` one. The updates page and card have component tests, and three browser journeys cover the page, the age filter and the "everything" list. Full gate at the end of this issue: **2247 unit tests across five packages, 1130 of them in `apps/web`, 90 files**, `content:validate` green on 85 stage packs, 251 catalogue entries, 6 articles, 69 triage paths and 9 recalls, and the registry and search indexes unchanged at 85 packs and 804 documents.

**What this does not prove.** The age windows are editorial judgements, not clinical ones: a magnetic-toy recall is filed at 0–36 months because magnets are a hazard from the first grasp, and a high chair at 6–36 because that is when a child sits in one. Nobody with a paediatric credential has reviewed them. The licence choice is the standard open-source reading of these texts and has had **no legal review**.

## 64. The updates page polls the registers instead of promising to (issue #130)

**The request was "make sure the notifications/updates section is not static and we are pulling data periodically from the right sources", and the honest first step was to see which sources can actually be pulled.** Three probes, before any design:

- **CPSC works.** `https://www.saferproducts.gov/RestWebServices/Recall?format=json&RecallDateStart=YYYY-MM-DD` answers 200 with no key and no quota page, roughly 485 records over ten months. Fields used: `RecallNumber`, `RecallDate`, `Title`, `Products[].Name`, `Hazards[].Name`, `Remedies[].Name`, `URL`.
- **openFDA works.** `https://api.fda.gov/food/enforcement.json?search=report_date:[YYYYMMDD+TO+YYYYMMDD]&limit=100` answers 200 without a key. Fields used: `event_id`, `recall_number`, `report_date`, `classification`, `product_description`, `reason_for_recall`, `recalling_firm`.
- **NHTSA does not.** Every list endpoint under `api.nhtsa.gov/recalls` answers 403 `Missing Authentication Token`; the campaign lookup by number answers 200. So car-seat campaigns stay hand-added, and the page's source table says which two registers are polled rather than implying three.

**The design that came out of it: discovery is live, advice is curated.** `getRecallFeed` fetches both registers with `Promise.allSettled`, a 5-second timeout and an 8 MB body cap, normalizes each record into the existing `Recall` schema with an empty `matches`, gives it a category and an age window from `classifyRecall`, and merges. `live` is true when either register answered, and `fetchedAt` is set only in that case — a page that says "checked today" when nothing answered would be lying. When both fail, or when `RECALLS_OFFLINE=1`, the page is the nine curated entries and says the registers are not answering. The route is `force-dynamic` so `pnpm build` never touches the network, and caches upstream for an hour.

**Relevance had to be a classifier, and the first version was too generous.** The registers have no baby filter, so a record is ours when its **title, product and hazard** contain a word from a category's list — not its description, which is where the words "child" and "children" appear in adult recalls as allergen boilerplate. Even so, a naive keyword pass matched 304 of 485 CPSC records, and reading the titles found the reason: the same English word means a child's thing and an adult's. Six real false positives were fixed, each with a test built from the record itself:

- **"Adult Portable Bed Rails"** — "bed rail" is ours; the product is not.
- **"Minoxidil Hair Regrowth Treatment Bottles"** — "bottle" is ours; a bottle of minoxidil is not a baby bottle.
- **"DREO Space Heaters"** — "space heater" is not a home-safety item for a cot.
- **"Accessory LED Light Kits used with certain ride-on mowers"** — "ride-on" meant the mower.
- **"Electric Balloon Pumps"** — a balloon pump is a party supply, not a toy.
- **"Portable Sleep Machines with Night Light"** — genuinely a sleep product that the "night light" rule was filing under home.

The fix is a `NOT_OURS` deny list checked before any rule (`adult`, `senior`, `elderly`, `hair regrowth`, `minoxidil`, `space heater`, `mower`, `leaf blower`), whole-word patterns compiled once, and narrower words where one was doing two jobs: `bottle` became `baby bottle`/`feeding bottle`, `formula` became `infant formula`, `block` became `building block`, `marble` became `glass marble`, `balloon` and `shelf` were removed. The food rule needed a different kind of fix, because "pouch" and "puree" describe a parent's dinner as readily as a baby's: it now also requires `BABY_FOOD` — a word for a child eater or the word "puree", which is a baby's food and not an adult's. That drops a genuine toddler-snack recall whose text never says "toddler", which is the cost of the rule and is written down rather than hidden.

**Two things were only findable by running it.** First, `page.route` in Playwright never sees `/api/updates`: the service worker in `apps/web/public/sw.js` calls `event.respondWith(networkFirst(request))` for every same-origin GET, so the request is answered before the route handler is consulted. `page.context().route(...)` does intercept it, which is how `17-updates.png` shows the live state. Second, the FDA publishes one recall twice — a notice in sentences and an enforcement-database row keyed by product description — at two different URLs with two different products, so neither the URL nor the product words collapsed them. `alsoAt` on a curated entry lists the second address, `sameRecall` honours it, and the parent reads the hand-written sentence instead of a duplicate.

**Verified against the live endpoints, not fixtures.** With `pnpm dev` running, `curl -s localhost:3000/api/updates | jq` returned `live: true` with both registers `ok`, **61 CPSC records and 1 FDA record classified, 68 recalls after the curated nine merged in and duplicates collapsed**. The categories came out 34 play, 14 home, 8 sleep, 5 feeding, 3 care, 2 food, 2 travel, and the two food entries are the curated formula and pouch recalls. Reading all 68 titles is what produced the six false positives above and the mower and marble fixes; the last pass over the list found no adult product left.

**The cost is that the page is busy, and the page says so.** Nine curated entries are calm; sixty-eight are a wall. `/updates` shows the twelve most serious and says "The 12 most serious of 68", with "Everything we know" behind it. That cap is editorial and arbitrary, chosen so a parent who opens the page on a bad day sees a list they can finish.

**What this does not prove.** The feed is verified against the real CPSC and openFDA responses **today**; both are public APIs with no contract, and `RUNBOOK.md` §12 records what breaks first and how to recognise it. NHTSA is not polled at all. Nothing emails a parent about a new recall — the page is current when it is opened, and the dashboard card reads the same cached feed. Screenshots use a fixed `/api/updates` response because the real one changes hourly, so `17-updates.png` is a true rendering of the page and not a record of one particular hour.

## 65. The link check called two live pages dead (issue #134)

**The Links job failed on `main` every week from early November, and it was not a link.** The job reported four broken links — `postpartum.net`, `postpartum.net/`, `postpartum.net/bluedot/` and `cribsforkids.org` — and every one of them answers 200 in a browser. The check was reading Node's own transport as the site being gone.

**What actually happened.** `fetch` to those hosts throws `fetch failed` with a cause of `other side closed` (`UND_ERR_SOCKET`): the far end hangs up on the handshake. The classifier had two buckets for that — "unreachable" and "dead" — and neither is right. A closed socket is the network, not a 404, and the file's own doctrine says so in the same paragraph: "a refused connection or a missing name is the domain being gone". A hang-up from the other side had simply never been in the list of transient causes, because the hosts that did it had never been cited before.

**The fix is a second opinion, not a whitelist.** A socket-level failure is retried once with `curl`, which uses a different TLS and HTTP stack: browser user agent first, then curl's own. Both directions matter — `postpartum.net` answers curl's default name with a 200 and answers a Chrome user agent with an empty reply, which is bot protection pointed at anything that claims to be a browser and is not. Only a socket that survives both is reported as "could not be checked", which does not fail a pull request, and `--strict` on the Monday run still fails on it, so a host that is genuinely down still needs a person. Nothing was added to `BOT_PROTECTED`: that set exists for 403s, and pretending these four were 403s would have hidden the real behaviour.

**The same run then found two 404s that were not dead either.** With the four above resolved, the job failed on `byheart-formula` and `peter-rabbit-pouches`, both on `fda.gov`, in the same run where seventy other `fda.gov` URLs came back 403. Both pages answer 200 in a browser and both answered 200 from a laptop minutes later. A 404 from a host that already refuses honest clients is the host being unhelpful, not the page being gone, so `classify` now returns "bot-protected" for a 404 or a 410 on a host already in `BOT_PROTECTED`, and `probe` retries a 404 once before believing it. Anywhere else a 404 still fails. That was checked rather than assumed: a fake `fda.gov` path and an `example.com` path that cannot exist were added to the link file as controls, and the check reported the first as "verify by hand" and the second as broken. Both were removed before the commit.

**What it holds now.** `pnpm links:check` reports 299 links checked, none broken, none moved, none unanswered. The same command with `--strict` — the only form the weekly job runs — exits 0, so the Monday run is green for the first time since the fourth of November. The `curl` path is exercised by running it: `postpartum.net` reaches the fallback and returns 200 through it, and `cribsforkids.org` does the same.

**What this does not prove.** The fallback is a shell-out to `curl`, so it needs `curl` on the runner; when it is missing, `spawnSync` errors, the fallback returns null, and the classification falls back to "could not be checked" — the same behaviour as before the fix, not a crash. Windows uses `NUL` instead of `/dev/null` and is untested, because this repo has never run its scripts there.

## 66. The feeding question is asked in the tense of the child's age (issue #132)

**The request was "based on age selection we need more options — a two-year-old may have left the bottle and moved to food plus milk from a sipper", and the screenshot attached to it was right.** The onboarding question read "How are you feeding?" with four milk options at every age, and the settings page served the same four from one static list. At six days that is the correct question. At two years it is a question the parent finished with a year ago, asked by a product that has not noticed. A guide that claims to know what week you are in should not be the last thing to find out that your child eats at the table.

**One stored value, four sets of words.** The temptation was to add a value per stage — `solids`, `sipper`, `table-food` — and it is the wrong move, because the only thing any rule reads this answer for is "is this parent still breastfeeding?". Adding values would mean the same profile means different things depending on when it was saved, and every future rule would have to know the age to interpret it. So the union gains exactly one value, `cup`, and the four existing values keep their meaning at every age while their **labels** move:

| Band              | Heading                        | Options                                                                                                                                                       |
| ----------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pregnancy`       | How do you plan to feed?       | Breastfeeding · Formula · Both · Not decided yet                                                                                                              |
| `milk` (0–5 mo)   | How are you feeding?           | Breastfeeding · Formula · Both · Not decided yet                                                                                                              |
| `weaning` (6–11)  | How is feeding going?          | Breastfeeding, and starting solids · Formula, and starting solids · Both, and starting solids · Still working it out                                          |
| `solids` (12 mo+) | What is your child eating now? | Table food and still breastfeeding · Table food and formula or toddler milk · Table food and milk or water from a cup · Table food, breastfeeding and formula |

**Never more than four.** A radio list is a question, and a question with six answers stops being one — which is why the solids band does not also offer "no milk at all" or separate sipper and open-cup entries. The cap is the design constraint, not a coincidence: every band is four or fewer, and a test holds it.

**A skipped question still hides nothing, and that is the load-bearing case.** The old rule keyed off `feeding === "formula"`. Keying off `!stillBreastfeeding(...)` would have quietly widened it to every parent who skipped the question, which is most of them — the question is optional. The predicate is therefore positive in the answers that _end_ breastfeeding support — formula and cup — and "both", "not decided" and unanswered all keep the steps. The asymmetry is deliberate: the cost of showing a step that does not apply is a wasted tap, and the cost of hiding one that does is a parent who needed the latch help and never saw it. `both` counting as yes is the same judgement from the other side — a parent doing both is still doing the thing the help is for.

**Settings could not be left static or the two screens would drift.** `profileFieldsFor(band)` rebuilds the field list with the band's options, copies the option objects so a caller cannot mutate the shared table, and leaves every other field identical and in the same order. `PROFILE_FIELDS` itself keeps the milk wording, because it is the default shape and the invariant tests over its keys, groups and rule ids all still hold.

**What the tests hold.** New `packages/rules/src/feeding.test.ts` — 19 cases across the band boundaries at 5/6/11/12/24/36 months, a birth date still in the future while the status already says "parent" (which must not go negative), the four-option cap, stable stored values across the three bands that reuse them, the cup appearing only at twelve months plus, unique values per band, and the whole `stillBreastfeeding` matrix including `undefined`. `personalize.test.ts` gains the cup cases on both rules, the unanswered-profile case on both, and seven cases over `profileFieldsFor` — same order, same other fields, no cup in the default list, no mutation leaking, rule id and effect preserved, and `writeField`/`readField` round-tripping `cup` through a rebuilt field. `OnboardingFlow.test.tsx` gains four browser tests: a four-month-old still asked "How are you feeding?" with no cup radio, a two-year-old asked "What is your child eating now?" with the cup option and no "Not decided yet", the cup answer surviving to storage, and an eight-month-old asked "How is feeding going?" with the starting-solids label.

**Two new pictures, taken from the built app.** `evidence.spec.ts` gains a fifth case that onboards a child two years and a few months old, photographs the question it is asked (`19-onboarding-feeding-two-year.png`), answers "from a cup", then photographs settings with that same answer ticked (`20-settings-feeding-two-year.png`). The settings half of the test asserts the radio is checked, so the picture cannot show a list that merely looks right while the stored answer was dropped. Both are in the README gallery.

**What this does not prove.** The band boundaries are the standard ones — the AAP introduces solids around six months and whole milk and a cup replace formula and the bottle around twelve — and they are coarse on purpose, because a child who starts solids at five months and one who starts at seven are both handled and neither is wrong. Nothing nudges a parent who answered `breast` in pregnancy to answer again once the band becomes `solids`; the radio simply shows nothing selected and the answer stands until they change it. A stored `cup` hides breastfeeding steps, and no step in the toddler packs is breastfeeding-specific, so in practice the value changes what the settings screen says more than what the week shows.

## 67. A faint drawing over the dashboard that walks as you scroll (issue #136)

**The ask, and the argument against it.** The owner wanted a barely visible outline of a
mother holding a child behind the dashboard, which raises the child as the page scrolls.
Three of this project's own rules forbid it: §11 of `UX_CRAFT.md` ("no illustrations of
people", "the only decorative element allowed is a thin horizontal rule"), rule 2 of the
ten product rules ("nothing moves unless the user moved it"), and the "never" line in §8
(no scroll-triggered reveals). Rather than quietly break them or quietly refuse, §11 now
carries a named exception with its limits written down, and the two other rules point at
it. If the experiment is rejected, delete the component and the exception together — the
drawing must not outlive the paragraph that justifies it.

**Four drawings failed before the fifth stopped being a drawing.** The first version was
thirty hand-plotted points, and the owner's verdict was "too basic". The second was a
skeleton of joints wrapped in tapered capsules, and the verdict was "the figure still looks
robotic". The third was a single closed contour with a jaw and a nape; the fourth was a
walking family of three, its limbs swept as outlines, tuned over several rounds with a
throwaway test that flattened every path `d` into a character grid and printed it as ASCII.
Each one was arithmetically right — correct proportions, hands that met, feet on the ground
— and each one read as a wireframe mannequin, which is the failure mode of procedural
figures: they have no wobble, no uneven pressure, and no moment where the line is decided
rather than computed. A library search found nothing to substitute either: Open Peeps is
CC0 but has no baby, unDraw and Humaaans are filled colour or CC-BY, and Flaticon and
IconScout are attribution-only. So the drawing stopped being geometry.

**The artwork is five sets of four poses, and every pose is a mask.** One picture cannot
swing its legs: as the page scrolled, the owner's verdict was that "the image is just moving
forward as it is". A walk cycle needs at least four drawings — two contacts, two passes —
because a cycle has four distinct moments and three would visibly skip one. So the drawing
became a flipbook, and because a dashboard, a library and a sign-in page should not all be
the same walk, it became five flipbooks:

| Theme       | Drawing                                               | Pages                                                                                                  |
| ----------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `welcome`   | a parent rocking a newborn, held against the shoulder | `/signin`, `/onboarding`, `/join`                                                                      |
| `expecting` | one parent standing, hand on the bump                 | `/week`, `/read`, `/library`, `/shelf`, `/search`                                                      |
| `family`    | the father, mother and toddler, hands joined          | `/today`, and every page that is not listed here                                                       |
| `play`      | a toddler chasing a ball, the parent behind           | `/updates`, `/history`, `/choose`, `/together`                                                         |
| `outing`    | a parent pushing a pram                               | `/appointments`, `/settings`, `/email`, `/license`, `/privacy`, `/terms`, `/corrections`, `/editorial` |

Twenty files, `apps/web/public/art/<theme>-<1..4>.png`, **15–32 kB each and 500 kB in
total** — not a photo set, a line drawing. Each is still the ink's own alpha: `alpha =
255 − luminance`, quantised to 16 levels, saved as a 32-colour palette, then painted as
`mask-image` over a `bg-current` div with the `WebkitMask*` twins Safari needs. The line is
therefore the page's own ink — `#1f1f1f` on paper, `#F2EDE6` on `#17140F` — rather than a
black drawing in one mode and a grey one in the other.

**Every theme stands on the same stage, and the whole stage is on screen.** A generated
sheet does not arrive at a predictable size, and five themes that each cropped to their own
ink would make the drawing jump when a parent moved between pages. So every quadrant is
cropped to its own ink with an 8px pad, **contained** inside one shared 1100×838 stage,
pasted bottom-centred on white, and saved — which is what `work/sheet.py` does for all five.
The mask is sized `contain` from `center center`, so the figure is complete on any viewport.
The earlier `cover` looked right on a laptop and cut most of the family off a phone, which
is what the owner photographed and objected to.

**One mount, in the root layout.** The figure lives in `app/layout.tsx` after
`<RouteFocus />`, not in `AppShell`, so `/signin` and `/onboarding` — which render without
the shell — get the drawing too. Mounting it in both places would have painted two copies
and doubled the ink to 14%.

**Only the walk is code.** `raising.ts` computes the motion and holds the route table;
`walkOffset(t)` returns the group's transform, `walkFrame(t)` returns which of the four
drawings is on screen. `x` is `44px` eased in and out with `t²(3 − 2t)`; `y` is
`−4·|sin(2·phase)|` for the footfall, at twice the stride frequency; `sway` is
`0.6·sin(phase)` degrees turned about the feet with `transformOrigin: 50% 100%`, so the
bodies lean instead of the picture rotating. At `t = 0` all three are zero and at `t = 1`
the family stands at `{x: 44, y: 0, sway: 0}` — it lands flat rather than freezing
mid-stride.

**Speed and smoothness were two different problems, and the frame count was neither.** The
first live verdict was "very fast, like people are walking extremely fast — is it due to
less number of images?" It was not: fewer drawings would have looked identical, only
choppier. What made it a sprint was cadence — `STRIDES × FRAMES` pose changes across a page
and a half. It went 12 cycles, then 6, then **2**, which is one pose change every 150px of
scrolling: a stride or so per screen, which is scenery behind somebody reading. The second
verdict was "this needs to be much more smooth", and that is a different axis: four
drawings at a walking pace with a hard cut between them is a slide show. So the four layers
stay stacked and **cross-fade** — the outgoing pose is still visible while the incoming one
comes up, over `FRAME_FADE_MS = 320`. Two masks at partial opacity combine as
`1 − (1−a)(1−b) ≤ 1`, so the ink never thickens past the 7% ceiling however long the
dissolve is. `requestAnimationFrame` eases the current scroll value toward the target at
**0.12** per frame rather than 0.18, so the group lags the page slightly and settles in
about thirty frames instead of snapping, and the loop stops when the gap is under 0.002.

**Over the page, because behind was invisible.** The first attempt put the figure at `z-0`
behind the content and made the cards slightly transparent so a stroke could ghost through
them. Measured with a pixel diff — screenshot with the figure on, screenshot with it
`display: none`, decode both through a canvas, subtract per channel — a stroke under a card
moved the pixels by **2 of 255** at 88% card opacity. Raising the ink to 12% and the cards to
70% took that to 21, against 83 in the gaps, and there the arithmetic stops: under-card
visibility is `(1 − β)` times gap visibility, so parity needs `β ≈ 0.5`, and a card only four
luminance levels above the paper vanishes long before that. So the layer moved to `z-20`,
above the content column and below the header and tab bar at `z-30`, at 7% ink.

**Why 7% over the top costs nothing.** The ink is `currentColor`, and ink over ink is a
no-op — `#1f1f1f` at 7% over `#1f1f1f` is still `#1f1f1f`. The layer darkens paper and cards
and passes straight through letters without softening them, so a decoration on top is not a
contrast risk, and the axe suite is unchanged. The whole layer is one colour at 7%, so the
largest per-channel delta it can produce anywhere on the page is **18 of 255**, by
construction, whether it crosses a gap or a card.

**It cannot be a nuisance.** The layer is `aria-hidden`, has no `tabindex`, is
`pointer-events-none`, and is skipped entirely on `/safety`, `/triage` and `/print`, where a
decoration next to a red flag is the wrong thing to draw. `prefers-reduced-motion: reduce`
holds it on frame one at the start of the walk — the pose is chosen before the first paint,
so there is no flash of motion. `prefers-contrast: more`, or the reading setting that sets
`data-contrast="more"`, hides it with `display: none !important`.

**What the tests hold.** `raising.test.ts` (23 cases): the span is 1.5 viewports and zero for
a zero, negative or `NaN` height; progress runs 0 → 0.5 → 1 and clamps at both ends,
including the negative `scrollY` that iOS rubber-band overscroll produces; the walk starts
at exactly `{x: 0, y: 0, sway: 0}` and ends at `{x: 44, y: 0, sway: 0}`; it never steps
backwards across 101 samples; it descends into a footfall exactly `STRIDES × 2` times and
never rises off the ground; it leans between 0.5° and 0.6° and alternates sides once per
stride; the whole stride stays inside `[0, 44]`; and it clamps or survives a `NaN` like
progress does. The flipbook is a contract, not a picture: frame 0 at both ends, every
transition exactly one frame forward and wrapping `3 → 0`, exactly `STRIDES × FRAMES`
changes across the span, always in `[0, FRAMES)`, and the fade is asserted to cover more
than half of one frame at a brisk 300px-a-second scroll — the measurement behind "smooth"
rather than a claim about it. The route table is exhaustive over all 26 pages, matches whole
segments only (so `/read` cannot swallow `/reads`), ignores a trailing slash, and returns
`null` for the pages that must have no drawing.
`RaisingFigure.test.tsx` (17 cases): the wrapper is out of the accessibility tree and out of
the pointer's way; each of the four layers really is a mask over `bg-current` pointing at
`/art/<theme>-N.png`, sized `contain`, not an `<img>`; exactly one layer is the lit
destination at any moment and the rest are transparent; the transition on every layer is the
fade, so the handover cannot become a cut again; the theme follows the route, and the
component renders nothing at all on `/triage`; it is at 7%; it starts at zero; it walks
forward past 20px after a scroll and ends at exactly `translate3d(44px, 0px, 0)`; it returns
to zero when the page returns to the top; it does not move under `prefers-reduced-motion` or
under `data-motion="reduced"`, and settles back to zero when the media query flips
mid-walk; it re-reads the span on `resize`; and both listeners are removed on unmount —
tested both before it ever moved and mid-walk.

**Two new pictures.** `evidence.spec.ts` photographs `/today` at the top of the page
(`21-figure-at-rest.png`) and again after scrolling 60% of a viewport
(`22-figure-walking.png`), asserting in between that the masked layer's `transform` has
moved past 10px, that `data-theme="family"`, that `data-frame` is a real frame index, and
that exactly one layer carries inline `opacity: 1`. It polls rather than sleeping, because
the stride is eased over about thirty frames.

**The drawing nearly became the slowest thing on the page.** The phone budget job failed on
the previous commit — 3949, 3955 and 3967ms on `/week/pregnancy-w28`, 3776ms on `/search`,
against a 2000ms ceiling — and Lighthouse named
`div[data-testid="raising-figure-art"]` as the largest contentful paint. A 7% line drawing
had become the page's main paint. The element then was an inline block sized
`min(92vw, 900px)` whose masked background could not paint until its PNG arrived: the
request left at 1522ms and finished at 2458ms on a throttled connection, and the render
delay after that was another 1496ms. Nothing about it was slow in the sense of a heavy
file — 18KB — it was simply _the biggest thing painted last_, which is what the metric
measures. On the commit that collapsed the five cycles into one fixed, `contain`ed layer
over the page, the same runner on the same three routes painted text first instead:
`/week/pregnancy-w28` 1547–1552ms, `/search` 1508–1516ms, `/onboarding` 1523–1532ms, three
runs each, all inside budget. The lesson stays here rather than in the component: a
decoration wide enough to win the largest-paint race is a performance bug even at 7% ink,
and the budget job is the only thing that would have said so.

**What this does not prove.** The agent doing this work cannot view images, so every check
here is a measurement. Each generated sheet was validated before it was cut up: the four
quadrants have to agree in size to within a pixel or two — otherwise the drawing jumps in
scale between frames — and the pairwise pixel difference has to sit in the lower half of the
figure, because only the legs are supposed to move. On the five accepted sheets the upper
half differs by 1.3–27% and the lower by 6–18%, with the lower/upper ratio as high as 9.9×
on the pram, which is as close as arithmetic gets to "the feet are walking and the head is
not". The `welcome` sheet is the weakest of the five: the rocking motion was drawn as a
lateral lean rather than a leg swing, so its upper-half difference is the highest and the
motion reads as a sway. None of that says whether a drawing is charming, and the owner
judged each round in a live browser — those verdicts are recorded above precisely because
they are not reproducible here. Nor is any of it auditable the way typed geometry was:
nobody can read a PNG and see how a shoulder was placed, and regenerating one produces a
different family. The drawings are **generated in the style of** the reference photographs
the owner supplied, because those files' licence could not be verified. The earlier
single-figure geometry is in the git history at `35f3d39` if legibility ever comes back to
matter more than character.

## 68. Everything is free, and the wall is deleted rather than adjusted (issue #138)

**The ask.** The owner's words: "make all feature free for use, no paywall at all ... remove
all the blockers we put in place and make everything visible. A user should just need to
sign in." The temptation is to set every plan to `paid` and leave the machinery in place,
which is a one-line change that leaves a loaded gun in the repository. #138 deletes the gun.

**What was gated, and where.** Five call sites held a ternary:

| Call site                            | What a free household saw              |
| ------------------------------------ | -------------------------------------- |
| `components/WeekView.tsx`            | every week except the one they were in |
| `components/PrintGate.tsx`           | a print button that offered an upgrade |
| `components/ActionItem.tsx`          | five pins, then a dialog               |
| `components/InviteCard.tsx`          | no partner link                        |
| `app/settings/page.tsx` + `PlanCard` | a plan card and a "Plus" button        |

**What was deleted.** `packages/db/src/entitlements.ts` and its test; `apps/web/src/lib/entitlements.ts`,
`week-gate.ts`, `pricing.ts` and their tests; `Paywall`, `PlanCard`, `PrintGate` and their
stories and tests; `app/api/billing/{route,checkout,webhook}`; `packages/db/src/stripe.ts`
and its test; the `./entitlements` and `./stripe` exports; `e2e/paywall.spec.ts` and
`e2e/billing.spec.ts`; and `upgrade()` from `e2e/helpers.ts`, which drove a real Stripe
webhook to put a test household on "Plus". Every call site now renders the content the
ternary had been hiding: the week, the print controls, the pin button, the invite link.

**What was deliberately kept, and why.** The `subscriptions` table, its Drizzle definition,
its migrations, the `getSubscription` / `upsertSubscription` helpers in `packages/db/src/repo.ts`
and the seed rows all survive. They are the record of what somebody once bought, and dropping
a table is a migration nobody asked for; a later billing idea can start from a truthful
history. Nothing reads them to decide what to show.

**The tripwire.** `apps/web/src/lib/free.test.ts` walks the shipped source and fails on a
gate hook, a plan check, a price, a billing route or a paywall component reappearing — and,
separately, on any copy that sells a subscription. It is the difference between "free" being
a current state and being a property of the codebase. Two of its three assertions failed on
their first run for the right reason: the forbidden-word regex was case-insensitive and
matched the _prose_ "paid" in `/terms`, `/editorial` and the home page, which is the copy
promising there is nothing to pay, so the pattern was narrowed to identifiers.

**Test churn that was not about money.** Removing the gates meant removing six of
`WeekView.test.tsx`'s tests that existed to prove the wall's edges ("holds back a week",
"still names the week it is holding back"). A scripted range deletion in the same file
swallowed five unrelated persona and humour tests — grandparent panel, red flags for a
non-parent, no parent progress for `extended`, the parent's light line, humour turned off —
which surfaced as two unused imports and two lint errors rather than as missing coverage.
They were restored verbatim from `HEAD` and the file re-run. The lesson is the one already in
§63: after a scripted edit to a test file, read the diff line by line.

**What was verified.** `pnpm typecheck` (5/5), `pnpm test` (every package, coverage gates
green), `pnpm lint` (0 errors), `pnpm format:check` (clean — CI's Verify job runs it and
`pnpm lint` does not), and `pnpm test:e2e` in full: **319 passed, 6 skipped**, with the
sign-in, invite, together and journey specs still driving a real magic-link session and no
`upgrade()` anywhere. `pnpm screenshots` regenerated `docs/screenshots/15-settings-reading-as.png`
and `20-settings-feeding-two-year.png`, which no longer carry a plan card.

**What could not be verified here.** That Google and Apple sign-in work — that is #139, and at
the time `/signin` rendered an email form only. §69 closes it.

## 69. Two ways in: Google or Apple, and nothing else (issue #139)

**The ask, and the answer to a question in it.** "Which platforms do we allow to sign in at
the moment? I think we should have just two options Google and apple." The honest answer was
that exactly one route worked, and it was not either of them. `buildProviders()` returned the
email magic-link provider unconditionally and pushed Google and Apple only when credentials
were present — but `/signin` was a client page that rendered an email field and nothing else,
so a real Google client and a real Apple Service ID would have been built, mounted under
`/api/auth/*`, and unreachable from the page. "Configured" and "offered" had drifted apart
without a failing test, because the only test asserted on the provider array.

**What changed.** `providers.ts` now starts from an empty list. Google and Apple are pushed
only when both halves of their credential are set, and each carries
`allowDangerousEmailAccountLinking: true`. The email provider is pushed only under
`AUTH_TEST_MODE=1`. `signInChoices()` returns the ids of exactly those providers, so the page
cannot disagree with the server by construction: `/signin` became a server component that
reads it, so there is one list, not two. A parent with neither credential sees the sentence
"Sign-in is not set up on this copy of the app" and the four variable names, rather than a
button that goes nowhere.

**Why the linking flag.** Auth.js refuses to attach a new provider to an existing verified
address by default and answers `OAuthAccountNotLinked`. With no password and no email route
in production, a parent who started with Google and later chose Apple would have had no path
back to their own household. The flag is safe only because both providers verify the address
before handing it over, which is why the comment in the file says so; the name describes the
generic case, not this one.

**What stayed.** The magic link, its fifteen-minute token, the rate limiter and the dev-only
`/api/auth/dev/link` endpoint. They are no longer a way in for a parent; they are how the
end-to-end suite gets a real session without driving somebody else's consent screen. The
`/signin/check-email` page remains reachable under test mode and its "Use a different
address" link became "Back to sign in", because in production there is no address form to go
back to.

**Test churn.** `providers.test.ts` was rewritten around the new contract: nothing configured
means no providers, each provider needs both halves, the order is stable, the linking flag is
set, email appears only in test mode, and `signInChoices()` agrees. One assertion was written
against the provider object; Auth.js keeps provider options under `provider.options`, so it
failed until it was pointed there — confirmed with a `node -e` probe rather than by guessing.
`SignInForm.test.tsx` is new and drives the component: two buttons and no email field, the
callback URL carried through, only the configured provider drawn, the honest message when
none is, and the email form only behind its test-mode heading. `e2e/auth.spec.ts` gained a
test that `/signin` shows exactly two buttons and no third way in, and `playwright.config.ts`
swapped its now-unused `STRIPE_WEBHOOK_SECRET` for dummy OAuth credentials so the page renders
its real buttons; nothing clicks them, because a test that needs Google's or Apple's server
fails when that server has a bad day.

**What was verified.** `pnpm typecheck` (5/5), `pnpm test` (every package, coverage gates
green), `pnpm lint` (0 errors), `pnpm format:check` clean, `pnpm content:validate` clean,
`pnpm build` and `pnpm bundle:check` inside budget, and `pnpm test:e2e` in full — see the
screenshot of the page in `docs/screenshots/24-two-ways-in.png`.

**What could not be verified here.** A completed round trip through Google's or Apple's own
consent screen. That needs a real client id registered against the deployed origin, which is
the owner's to create; what is verified is that the page offers them, that the server builds
them, and that a parent who picks one leaves on that provider's authorize URL.

## 70. A platform decision, offered before anything is built (issue #143)

**What it produced:** `docs/PLATFORM.md`, a §19 in `ARCHITECTURE.md` that points at
it, and no code. The user asked for the mechanism to be argued before it is tested,
so the deliverable is the argument plus a defined spike, not an `apps/mobile`.

**The measurements it is built on**, each with the command that produced it, because
these are the numbers the recommendation stands or falls by:

| Claim                                                                                           | How it was checked                                                                                                                                  |
| ----------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/content` and `packages/rules` are framework-free                                      | `package.json` of each: `zod` and each other, nothing else; `sideEffects: false`; no `react` or `react-dom` in `dependencies` or `peerDependencies` |
| 85 packs: 39 pregnancy weeks (w4–w42), 12 postpartum weeks, 10 infant months, 24 toddler months | `ls packages/content/packs \| sed -E 's/-[0-9]+\.json//' \| sort \| uniq -c`                                                                        |
| design tokens are values, not classes                                                           | `grep -c '^\s*--' packages/ui/src/tokens.css` → 108                                                                                                 |
| `packages/ui` is web-only                                                                       | its `package.json` peer-deps on `react-dom`; Radix `react-checkbox`, `react-dialog`, `react-radio-group`, `react-tabs`                              |
| 13 files under `src` import `@ninetothree/db`: 12 route handlers and one page                   | `grep -rl '@ninetothree/db' apps/web/src/app apps/web/src/components` → 13, then checked each one; only `app/join/[token]/page.tsx` is a page       |
| 64 components under `src/components`                                                            | `find apps/web/src/components -name '*.tsx' ! -name '*.test.tsx' ! -name '*.stories.tsx' \| wc -l`                                                  |
| the web's JavaScript budgets                                                                    | `scripts/check-bundle.mjs`: `BUNDLE_BUDGET_BYTES ?? 150_000`, `/week/[id]` gzip `90_000`                                                            |
| the web already ships an offline shell                                                          | `apps/web/public/sw.js` (140 lines, precache + offline fallback), `public/offline.html`, `e2e/offline.spec.ts`                                      |
| sessions are database rows, so a bearer token can join them                                     | `apps/web/src/lib/auth/config.ts`: `session: { strategy: "database" }`                                                                              |

**A correction to the document it produced.** After §2 and §5 were written, the
week route was read rather than remembered: `/week/[id]` is static over the pack
registry and never opens the database, `/library` and `/search` are client
components over the same bundled registries, and `/today` is a client dashboard.
The first draft therefore overclaimed — it asserted that a phone needs two new
reads (`/api/v1/week/[id]`, `/api/v1/library`) because server components read
Postgres. They do not, for content. The correction narrows the server work in route
B to contracts on the twelve existing routes plus the token exchange, removes the two
invented endpoints from `ARCHITECTURE.md` §19, and lowers the estimate in §8 by two to
three days. It is recorded here rather than quietly edited because the same
overclaim is exactly what a reader would otherwise inherit.

**What it found that was not the question.** Describing the stack honestly meant
reading `ARCHITECTURE.md` §2, which still listed Stripe Checkout and a magic link
months after #138 deleted the checkout and #139 made Google or Apple the only ways
in. §16 still priced a $5 sale and did the arithmetic on 4% paying. That drift is
fixed here: the stack table says what is true, the cost table is a cost table again,
and §18 records #138, #139 and this decision while marking 0005 as revisited.

**What it could not verify, and does not claim.** Nothing in this PR ran on a phone,
a simulator or an emulator. The claims about Expo Router v56 (streaming SSR, data
loaders, API routes) and about `expo-hinge` in SDK 58 come from Expo's release notes
and a third-party guide, not from this repository. The assertion that a React Native
Web shell cannot meet a 90 kB route budget is reasoning from the shape of that shell,
not a measured build — which is precisely why the spike in §7 of `docs/PLATFORM.md`
ends in a number instead of a verdict. And the spike cannot start on simulators
today: Xcode's licence is unaccepted on this machine and there is no Android SDK
installed, so the device half needs either those installs or a physical phone
running Expo Go.

**What would falsify the recommendation** is written down in the same document
(§9), so the next reader can check it rather than relitigate it.

---

## 71. One description of the wire, and the web parses against it (issue #145)

**The idea.** Route B claims that a phone can be served by the routes the web
already has. That claim is only worth something if both clients read the same
description of a response. `@ninetothree/contracts` is that description: `zod`
schemas for the four shapes the household screens exchange, for the invite
list, and for the updates feed.

**What is in it.** `packages/contracts/src` holds `shared.ts` (`Timestamp`,
`MemberRole`, `ErrorBody`), `household.ts`, `invites.ts` and `updates.ts`, plus
`index.ts` re-exporting them. `RecallFeed` composes the `Recall` schema that
already lived in `@ninetothree/content` rather than restating it — two
descriptions of a recall is how the curated list and the live one drift apart.

**The web parses on the way out, not the phone on the way in.** Five handlers
now end in `.parse(...)`:

| Route                              | In                    | Out                |
| ---------------------------------- | --------------------- | ------------------ |
| `GET /api/household`               | —                     | `Household`        |
| `POST /api/household/pins`         | `SharePinRequest`     | `SharePinResponse` |
| `GET /api/household/invites`       | —                     | `InviteList`       |
| `POST /api/household/invites`      | `CreateInviteRequest` | `CreatedInvite`    |
| `DELETE /api/household/membership` | —                     | `LeaveResponse`    |
| `GET /api/updates`                 | —                     | `RecallFeed`       |

The point of parsing on the way out is where the failure lands. A field the web
adds and forgets to describe fails in a route handler during the test run,
against a stack trace, rather than on a phone six weeks after release. The
request schemas double as validation: `CreateInviteRequest` replaced a
hand-rolled `isRole`, and `SharePinRequest` replaced three `typeof` checks.

**A real bug class, caught by counting rather than by a test.** `expires_at` is a
`timestamptz` that `pg` hands back as a `Date`, and `JSON.stringify` turns into an
ISO string — so the type the handler holds is not the type the client receives.
Both invite handlers therefore call `.toISOString()` before parsing, and
`invites.test.ts` asserts that a `Date` is refused, so the conversion cannot be
removed as redundant.

**The client stopped guessing too.** `looksLikeFeed` in `use-recall-feed.ts` was
a hand-rolled property check that would have accepted `{ recalls: [], sources: [],
live: true }` and dropped every recall in it; it is now `RecallFeed.safeParse`.
`lib/household.ts`, `HouseholdList.tsx` and `lib/recall-feed.ts` take their types
from the package instead of restating them, so there is one `HouseholdMember` in
the repository rather than three.

**How it was verified.** `pnpm --filter @ninetothree/contracts test` → 29 tests,
100% statements, branches, functions and lines. `pnpm --filter @ninetothree/web test`
→ 89 files, 1137 tests passing. The three e2e specs that exercise these handlers
against a real Postgres and a real browser — `household.spec.ts`,
`invites.spec.ts`, `updates.spec.ts` — 18 tests passing, which is what proves the
parses describe the rows the database actually returns rather than the rows the
first draft imagined. `pnpm typecheck`, `pnpm lint` and `pnpm format:check` clean.

**What it does not do.** `/api/household/together`, `/api/household/jobs` and the
account export have no schema yet, so a phone cannot be written against them.
The object schemas strip unknown keys, which is deliberate — a field added for
the web must not break a shipped app — but it means an undeclared field is
invisible rather than rejected. There is no native client to parse with; the
phone half of route B is still the token exchange.

---

## 72. A phone trades an ID token for a session (issue #147)

**The idea.** Route B says a phone is served by the routes the web already has.
That only works if a phone can become a signed-in user without a browser cookie.
Everything the app needs after that — the household, the pins, the invites, the
updates feed — is already behind `currentUser`-shaped session checks. So the
smallest honest thing is: a phone posts the token its operating system already
has, and gets back the same `sessions` row the browser would have got.

**One identity system, not two.** `POST /api/auth/native/exchange` takes
`{ provider, idToken }`, checks the signature against the provider's published
keys (`www.googleapis.com/oauth2/v3/certs`, `appleid.apple.com/auth/keys`),
and then does what the web's `allowDangerousEmailAccountLinking` already does:
finds or creates the person by address. `users.email` is `citext unique`, so a
Google account and an Apple account with the same address are one person rather
than two, and the `on conflict (email) do update` keeps a real name when the
provider hands back a null one (`coalesce` on `name` and `email_verified`).
There is no second user table, no refresh-token table, and no separate
revocation path: the exchange inserts into the `sessions` table the web already
reads, so signing out on the phone ends the session everywhere.

**What is deliberately narrow.** Google's two historical issuer spellings are
both accepted and nothing else is; Apple has one. Audiences are the web client
ID plus `AUTH_GOOGLE_NATIVE_IDS` (comma separated, because an Android client ID
is a different value from the web one) and `AUTH_APPLE_NATIVE_ID` plus
`AUTH_APPLE_ID`. A provider with no configured audience answers `not-configured`
instead of verifying against an empty list, and a token with no `email` or no
`sub` is refused rather than turned into an account with a blank address.

**The part that was easiest to get wrong: `jose` and key types.** The first run
failed every valid token with a 401 whose cause was
`TypeError: CryptoKey instances must be of type "public"`. `generateKeyPair`
returns both halves and `jwtVerify` needs the public one, so the verifier keeps
`signingPublicKey` and the injected `jwks` returns that. The same class of
mistake hid in the expiry test: `setExpirationTime("1m")` resolves against the
real clock, not against `setIssuedAt`, so a token "issued an hour ago" was
issued an hour ago and expiring a minute from _now_ — it passed. The test now
passes an absolute epoch second and the expired case actually expires.

**One read path for both kinds of caller.** `currentUser(request)` in
`lib/auth/bearer.ts` tries `Authorization: Bearer` first and falls back to the
cookie session, returning `null` when there is no user id. Eleven route
handlers moved from `auth()` to it, four of which previously took no argument at
all. The bearer lookup is one SQL statement that joins `sessions` to `users` and
requires `s.expires > now()` and `u.deleted_at is null` — which is why a deleted
account's bearer token stops working without a second code path.

**Rate limiting the one endpoint that takes a credential from the internet.**
`EXCHANGE_RATE_LIMIT_MAX = 10` per fifteen minutes in
`packages/db/src/auth/policy.ts`, keyed on the first `x-forwarded-for` hop,
falling back to `x-real-ip` and then to an `native-exchange:unattributed`
bucket so a proxy that strips both headers degrades to a shared limit rather
than to no limit. A refused exchange answers `429` with `Retry-After`, and
attempts are cleared on success so a person who fat-fingers a provider twice is
not locked out of the third try.

**How it was verified.** `pnpm --filter @ninetothree/web test` → 90 files, 1156
tests passing, with the 95% thresholds on statements, branches, functions and
lines enforced. The 19 new tests in `lib/auth/native.test.ts` run against a real
in-process Postgres (`getDb()`/`resetDbForTests()`) and sign real RS256 tokens
with an injected JWKS, so the verifier is exercised through `jose` rather than
mocked around it: exchange and account linking, name coalescing, forged
signature, expired token, wrong audience, no email claim, unconfigured provider,
malformed body, rate limit with `Retry-After: 900`, attempt clearing, the
unattributed bucket, a revoked bearer, an expired bearer, a never-issued bearer,
scheme parsing, cookie fallback and bearer-wins precedence. Eight more contract
tests cover the wire shape. `pnpm typecheck`, `pnpm lint` and
`pnpm format:check` clean across all six workspace tasks.

**What it does not do.** No phone exists yet, so nothing here has been exercised
from a device; the tokens are minted by the test rather than by Google or Apple,
and the audience lists are unset in every environment until someone actually
registers the native client IDs. There is no refresh, because the session itself
is the credential and `SESSION_MAX_AGE_S` bounds it; when a phone needs to stay
signed in longer than that, that is a new issue rather than a silent extension.
The two-pane and foldable behaviour, the shared domain and the native UI are all
still ahead.

---

## 73. The tokens compile twice, from one file (issue #148)

**The idea.** The stylesheet in `packages/ui/src/tokens.css` is the product's
entire visual vocabulary — 108 custom properties, and a rule that says if a
value is not there, it does not exist. A phone cannot read it: React Native has
no custom properties, no `rem`, no `ch`, and no cascade. So the file was the one
thing the two clients could not share, which made "one change, three clients"
false at the first step.

**One object, two compilers.** `packages/tokens/src/tokens.ts` now holds the
values, and two things are derived from it: `css.ts` renders the `@theme` block
plus every override the stylesheet already had, and `native.ts` shapes the same
values for React Native. `--color-paper` and `themeFor().color.paper` are the
same field of the same object, so they cannot disagree. Neither is authored
anywhere.

**The stylesheet is now generated, and checked.** `pnpm tokens:emit` writes
`packages/ui/src/tokens.css`; `pnpm tokens:check` exits non-zero if the file on
disk and the source disagree, and CI's Verify job runs it. Hand-editing the
stylesheet is therefore a build failure rather than a habit. The file is also
excluded from Prettier in `.prettierignore`, because the generator and the check
own its bytes: a formatter that rewrapped a line would fail the check on a clean
checkout.

**The issue was wrong about dark mode, and the code was right.** Issue #148
says "no dark mode, the light palette is the product". The stylesheet does not
say that. It has a warm dark palette, a `prefers-contrast` and a
`data-contrast` override, two reduced-motion blocks that also remove the route
settle rather than merely zeroing it, an Atkinson Hyperlegible font override,
and a forced-colours block. Modelling only the light palette would have
generated a stylesheet that silently deleted five accessibility behaviours. All
of them are modelled, and the arithmetic is stated in the source:
53 declarations in `@theme`, dark restating 16 colours and 3 shadows twice (38),
contrast 4 twice (8), motion 3 twice (6), Hyperlegible 1, forced colours 2 —
108, which `tokenCount` asserts and a test checks.

**How "nothing changed" was proved.** Before touching anything, `main`'s
stylesheet was copied to `packages/tokens/src/fixtures/tokens.before.css` and
excluded from Prettier, so it is a fixed record the generator cannot rewrite.
`css.test.ts` asserts that the multiset of `--name: value` pairs in the rendered
css is exactly the multiset in the fixture — nothing added, nothing dropped,
nothing retyped — and that the files differ only in whitespace and the added
"Do not edit" header. A list rather than a map, because `--font-sans` is
declared twice on purpose (Inter, then Hyperlegible) and a map would have hidden
that.

**The native half is small on purpose.** Four conversions, each forced by the
platform: `rem` to points at the web's 16px root (`0.9375rem` and `15` are the
same size), `px` to a number, `ms` to a number, and shadows left as strings
because React Native's new architecture accepts `boxShadow` in CSS syntax.
`leading` becomes a per-size `lineHeight`, because RN has no unitless
line-height. The measure stays a character count and `measureWidth` multiplies
it, since `ch` is about characters and 0.5em is a close enough em for Inter and
the system fallbacks. The three unit parsers throw on anything unexpected, so a
token later authored in `em` or `s` fails the build instead of arriving on a
phone as `NaN`.

**How it was verified.** `pnpm --filter @ninetothree/tokens test` → 18 tests,
100% statements, branches, functions and lines. `pnpm typecheck` (seven tasks),
`pnpm lint`, `pnpm format:check` and a clean-checkout `pnpm tokens:check` all
pass. The generated stylesheet's diff against `main` is five lines: the two
added lines of the "do not edit" header, and the one `--font-sans` line Prettier
had wrapped, which the generator emits unwrapped.

**What it does not do.** Nothing imports the package yet — the web still reads
the generated stylesheet, and no screen has been written against `themeFor`.
React Native rendering is unverified here: there is no Xcode licence and no
Android SDK on this machine, so `native.ts` is covered by unit tests and by
nothing else. `tsconfig.base.json` gained `allowImportingTsExtensions` because
the generator runs under `node --experimental-strip-types`, which requires
imports to name their `.ts` files; consumers type-check that source, so they
need the same flag.

## 74. The behaviour, written once (issue #149)

**The idea.** A parent's week — done, skipped, snoozed, pinned, chosen,
completed, noticed, dismissed — is the whole product, and it lived in one
991-line module in `apps/web/src/lib`. That module was not web-specific by
design; it was web-specific by accident. It reached for `window.localStorage`
seven times and wrote `document.cookie` once, which is enough to make it
unusable on a phone.

**What moved.** `packages/domain` now holds the machine. `store.ts` is a factory,
`createStore(io)`, closing over the state and the listeners; `model.ts` holds
every stored shape; `migrate.ts` holds the nine forward migrations plus the two
decoders; `selectors.ts` holds the reads that take a state and return a value;
`io.ts` holds the one seam. Three pure siblings moved with it —
`notifications.ts`, `reading.ts`, `persona.ts` — because `AppState` embeds
`NotificationPrefs`, `ReadingPrefs` and `Persona`, so a state shape that depends
on them cannot live in one package and the types in another. Their three test
files moved untouched, and still pass.

**The seam is three methods and one callback.** `StoreIO` is
`load(key)`, `save(key, value)`, `remove(key)`, plus an optional `onOnboarded`
that exists because the browser needs a cookie the phone does not. The web
binding is 103 lines: it hands the store an adapter over `localStorage`, writes
the cookie in the callback, calls `store.hydrate()` once, and re-exports the
methods. Nothing else in `apps/web` changed shape — fourteen import sites now
point at `@ninetothree/domain`, and `apps/web/src/lib/store.ts` still exports the
same names it did before, so no component was edited for this.

**Why the port is synchronous.** `localStorage` is synchronous and AsyncStorage
is not, which usually forces a promise through every caller. It does not have to:
the web's own suite asserts that `isHydrated()` is `false` until a subscribe and
`true` after it, and every action already writes synchronously. So the port is
synchronous, the phone's adapter reads once at start-up and buffers writes, and
no screen ever awaits the store. `docs/PLATFORM.md` §4 item 4 said this seam would
be `useWeek`/`usePins` hooks; it is not, because the hooks are `useSyncExternalStore`
over this machine and belong with the screens. The correction is in §4.

**The acceptance test is the one that already existed.** `apps/web/src/lib/store.test.ts`
is 1498 lines and 161 tests, and it was not touched: `git diff` on that path is
empty. It still passes, which is the claim — the behaviour did not change, only
where it is written. The package adds 10 of its own tests on top, and the one
that matters is differential: the same ten minutes of taps through
`memoryIO()` and through a hand-written stand-in for `localStorage` must produce
identical state _and_ identical bytes, because "same behaviour on two platforms"
is a string comparison rather than an opinion. Four more prove the port cannot
take the app down — a `save` that throws on quota, a `remove` that throws, a
`load` that throws, and an `onOnboarded` that throws all leave a working store.

**No coverage threshold in the package, and that is deliberate.** The exhaustive
suite is the web one, which drives every action through the binding. A number
collected in `packages/domain` would measure only the part of the machine this
package's own tests reach; a threshold computed from a subset is a number about
the subset. The reasoning is in `vitest.config.ts` rather than in a commit
message, and `packages/domain/turbo.json` drops the `coverage/**` output so the
monorepo run does not warn about a file that is not produced.

**What stayed in the web, and why.** `apps/web/src/lib/onboarded-cookie.ts` is
still there: it names the cookie and its lifetime, and the binding closes over
both. The store never learns the cookie's name — it is told a boolean. That
keeps the one piece of routing knowledge that is genuinely browser-shaped on the
browser side.

**How it was verified.** `pnpm --filter @ninetothree/domain test` → 61 tests in
four files. `pnpm --filter @ninetothree/web exec vitest run src/lib/store.test.ts`
→ 161 tests, file unmodified. `pnpm test` across the monorepo → eight packages,
all green, with the web's 95% thresholds still met. `pnpm typecheck`,
`pnpm lint` and `pnpm format:check` clean. The three `typeof window` guards in
the binding are the only uncovered branches in it, because jsdom always has a
window; CI's `pnpm build` renders the client pages on the server and is what
exercises that path.

**What it does not do.** There is no AsyncStorage adapter in the repository. The
adapter is four methods and is described in `docs/PLATFORM.md`, but this machine
has no Xcode licence and no Android SDK, so writing one would be a file no test
could run. The package is proven port-shaped, not device-shaped.

## 75. The shapes a thumb can reach (issue #150)

**The idea.** One description of a screen, drawn on both clients. `packages/ui`
already holds the web's primitives; this issue writes the native twelve that a
phone screen actually needs, with the same prop names and the same variants, so
`<Button variant="secondary" block>` means the same thing in both places.

**What was built.** `packages/ui-native`, four files of pure logic and six of
components. The logic is where the portability claims live:

- `theme.tsx` — the tokens through a context, because React Native has no
  cascade. The default is the light theme rather than an error, so a primitive
  rendered in a modal's new root or in a test still draws. `resolveMode()` is a
  pure function so the system-follows-room branch is testable without mocking
  the OS.
- `layout.ts` — `compact < 360 ≤ regular < 600 ≤ medium < 840 ≤ expanded`, the
  four modes `docs/PLATFORM.md` §6 promised. `panesFor(width, hinge)` splits on
  the crease when there is one and on the middle when there is not, and
  `crossesHinge()` is the rule that keeps a control off the fold.
- `hinge.ts` — `hingeFor()` returns `null`, which is the documented seam for
  `expo-hinge`. Posture and angle are the OS's to know; what this package
  guarantees is that everything downstream already speaks `Hinge`.
- `screen.tsx` — the page, with per-mode padding, optional scroll, and the one
  place that knows a foldable has two halves. Padding is a number per mode
  rather than a percentage, so `compact` loses nothing to margins it cannot
  afford.

**Two bugs the tests found, both invisible on a device.** `layoutModeFor(NaN)`
returned `expanded`, because every comparison against `NaN` is false — a first
frame before the window is measured would have drawn the widest layout on the
narrowest phone. And `Chip` set `accessibilityState={{ checked }}`, which React
Native maps to the platform's checked state but react-native-web does not render
for `role="checkbox"`: the chip changed colour and said nothing, which is the
exact failure the comment above it claimed to prevent. It now sets `aria-checked`
as well, and `toBeChecked()` is the assertion.

**The ring is forty ticks, not an arc.** The web draws an SVG circle with a dash
offset. React Native has no SVG in core, and a border-plus-transform trick cannot
paint an arbitrary sector, so the ring is forty round ticks at 2.5% each — a
week's seven days land exactly, and the count is something a test asserts rather
than something an eye approves. `filledTicks` rounds rather than floors, so 43%
of a week lights seventeen ticks instead of appearing stuck at sixteen. This is
a visual deviation from the web and `docs/PLATFORM.md` §4 says so.

**One deliberate size difference.** `Button size="sm"` is 36px on the web and 44
here. A pointer can hit 36; a thumb cannot, and shipping a visual match that
fails Apple's own touch guidance would be a bug wearing a costume. `MIN_TARGET`
is 44 and every control honours it.

**Parity is honest about where it stops.** Seven of the components —
`Card`/`CardHeader`/`CardBody`/`CardFooter`, `Button`, `Badge`, `ProgressRing` —
mirror a real web twin and share its props. The other seven — `Heading`, `Body`,
`SectionHeader`, `Callout`, `Chip`, `PinButton`, `Skeleton`, plus `Screen` and
`Sheet` — have no web counterpart in `packages/ui`: the web reaches for
utility classes and raw elements where this package needs a component. They are
defined here, not mirrored, and the package header says so rather than claiming a
parity that does not exist.

**How it was verified.** `pnpm --filter @ninetothree/ui-native test` → **67 tests
in ten files**, 100% statements, lines and functions, 97.01% branches, above the
95% threshold. `pnpm typecheck`, `pnpm lint` and `pnpm format:check` clean;
`pnpm test` across the monorepo green with the web's thresholds untouched;
`pnpm exec turbo run build --filter=@ninetothree/web` and `pnpm bundle:check`
green, so nothing this package does reaches the web bundle.

**What it does not prove, and why that is stated rather than implied.** There is
no Xcode licence and no Android SDK on this machine, so no simulator ran and no
screenshot exists. The tests render through **react-native-web in jsdom**,
which proves the element tree, the accessibility roles and the token values —
that `Heading` is a heading, that `Button` is disabled and 44 tall, that a
`Callout` in dark mode is not the light wash, that a chip announces its own
selection. It does **not** prove pixels: the gap between a drawn arc and forty
ticks, the feel of a `Pressable`, the true width of an `Inter` line, or whether
the two-pane spread looks like a book. Those need a device, and issue #159 (the
parity harness) and #160 (foldables, tested) are where they get one.

## 76. The app boots before it draws (issue #151)

**The idea.** A parent who installed the app should never see the welcome screen
twice. That is a timing claim, not a layout one, and it is the one thing a shell
can get wrong so badly that the app feels broken before a single screen exists.
Issue #151 builds the Expo Router shell around that rule: seven routes that
already exist on the web, deep links that open the right one, and a boot gate
that reads storage before the first frame.

**One route table, in one file.** `apps/mobile/src/routes.ts` holds `TABS` (five,
matching the web header minus Safety and Updates, which the phone keeps one tap
away instead of behind a tab), `STACK_SCREENS`, and `parseIncomingUrl`. Every
link — a universal link to `https://ninetothree.com/week/24`, a custom scheme
from a test, a bare `/settings` from the router — is interpreted there and
nowhere else, so the tab bar's idea of which tab is lit and the deep link
handler's idea of which screen to open cannot drift apart.

**The rule is that a bad link opens nothing, not a blank page.** The parser
refuses a foreign host (`https://ninetothree.example`), a foreign scheme
(`javascript:`, `file:`), a traversal (`/read/../settings`), an unknown path and
a week outside 4–42. `FIRST_WEEK`, `LAST_WEEK` and `parseWeekNumber` live in
`routes.ts` rather than in the week screen, because a parser that accepts
`/week/43` while the screen shows "there is no week here" is a link that leads to
an apology.

**Storage is async; the store is not.** `createStore(io)` reads its port
synchronously. React Native's storage is a promise. `src/storage.ts` bridges that
with `bufferedIO()`: `hydrate()` fills a cache before the store exists, `load`
answers from the cache, `save`/`remove` answer immediately and write through on a
per-key chain so two writes to the same key land in order, `flush()` waits for
the chain, and a rejected write is recorded in `lastError()` rather than thrown —
a full disk loses a pin, it does not lose the app. The onboarding flag is a
separate one-byte key so that an unreadable JSON still routes a returning parent
to Today.

**A bug the boot test found, which the web could not have.** `createStore` fills
itself lazily, on `subscribe()`. That is right for a React hook and wrong for a
boot gate: `bootStorage()` was asking `getSnapshot()` before anything had
subscribed, so a parent who finished onboarding a year ago would have been sent
back to the welcome screen — the exact flash the issue is about. The web never
saw this because its first render reads a cookie instead. `bootStorage()` now
calls `store.hydrate()` explicitly, and a test asserts the restored pins and
progress before any component has mounted.

**The shell is honest about being a shell.** Every screen is `SkeletonScreen`:
a heading, the steps that screen will hold in its own words, and a sunken card
naming the issue that fills it in — #152 Today, #153 the week, #154 the library,
#156 the shelf, #157 settings — plus a disabled "Available soon". No screen
pretends to be finished, and none of them is a blank rectangle either.

**39 tests, 100% statements, lines and functions, 97.39% branches.** Seventeen
cover links: every tab, every stack screen, sub-page lighting, doubled and
trailing slashes, the bare origin, an explicit `:443`, and each refusal above.
Thirteen cover the storage adapter — ordering, coalescing, a throwing read, a
rejected write, the onboarding flag written once and cleared, and the store
reading back a pin that a previous run wrote. Five cover boot: the state wins
over the flag, the flag is the fallback, an unreadable JSON lands on onboarding
without crashing, and a first launch writes nothing.

**Two source fixes the tests forced, besides the hydration bug.** Query and hash
had to be stripped before tab matching, or `/week/24?from=share` lit no tab; and
`tabForPath` now treats a tab's own sub-pages as that tab, so `/settings/quiet-hours`
keeps Settings lit while a slash boundary still stops `/weekly` from lighting
`/week`.

**One dependency change that reaches the whole repository.** Expo SDK 58 pins
React 19.3.0 exactly, and several libraries declare a `^19` peer, which pnpm
satisfied with a second copy — a duplicate React that broke the web suite with
`Cannot read properties of null (reading 'useRef')`. `pnpm-workspace.yaml` now
overrides `react` and `react-dom` to 19.3.0 for every workspace, which is the
correct fix for a duplicate-renderer crash and not merely a test fix.

**What it does not prove, and why that is stated rather than implied.** There is
still no Xcode licence and no Android SDK on this machine, so the app has not
been launched on a simulator and there is no screenshot. The tests run in Node
against the route table, the adapter and the boot gate: they prove which screen a
link opens, that storage is read before the answer is given, and that writes
reach the disk in order. They do not prove that Expo Router mounts the tree, that
the splash hands over without a flicker, or that a real universal link reaches
`+native-intent`. Those need a device or an emulator, and issue #159 is where the
parity harness earns the right to claim them.

## 77. Today, on the phone (issue #152)

**The idea.** The dashboard is the screen a parent opens without deciding to, so
the phone's version has to say the same things in the same order as the web's —
not approximately, and not a subset that is easier to draw. Issue #152 is that
port, and it is done by making the order and the words _data_ rather than markup.

**The order and the copy left the component.** `apps/web/src/components/Dashboard.tsx`
is a React component: it chooses eleven blocks, interleaves them against pins,
notices and progress, and returns JSX. None of that reaches a phone. But the
_decision_ — reminders, then safety, then the week or the lens, then recalls,
updates, pins, jobs, together, appointments, share, progress — is not React at
all. So `apps/mobile/src/today.ts` states it: `todayModel(input)` returns a
`TodayBlock[]` in that order, each block carrying its heading, its badge, its
count copy, and its empty-state copy. A test asserts the order, the plural
handling, the "nothing pinned yet" sentence, and that a dismissed notice
disappears; the screen itself only draws what it is handed.

**The dashboard's own logic moved, and the web did not notice.** `pins`, `week`,
`appointments`, `reminders` and `recalls` were `apps/web/src/lib` modules that
read and wrote `AppState` and knew nothing about the DOM — the phone needed all
five. They moved into `packages/domain` with their tests, and the web files are
now one-line re-exports. That is why the web suite still passes without an edit:
the import paths are unchanged, and the barrel is the same shape.

**One prop so every window can be drawn.** `Screen` measures its own layout, and
a jsdom window is always one width; measuring is right on a device and useless in
a test. So `Today` takes an optional `layout` and prefers it over the measured
one. That lets the suite draw all four modes — compact, regular, medium, expanded
— and assert that medium pairs the week with the lens, that expanded puts them
either side of the hinge, and that compact stacks them, without a foldable and
without a simulator.

**A copy drift the type system found.** The phone's reason-for-a-recall table was
`Record<string, string>` with a `pin` key: "You pinned this". The web's, and the
`RecallBecause` union in `@ninetothree/content`, are `option`, `step` and
`keyword` — "You chose this.", "You pinned this step.", "You pinned a step about
this." Nothing failed, because an untyped record accepts a key that no longer
exists. Typing it `Record<RecallBecause, string>` broke the build immediately and
the phone now prints the web's sentences. Two smaller typing errors surfaced with
it: `TodayLayout` was missing `"regular"`, and the tests were building a `loss`
as `{ at, week }` when the rules engine's `Loss` is `"pregnancy" | "baby"`.

**116 tests. Statements and lines 99.54%, functions 100%, branches 92.6%.** 45
cover the model and the four layouts; 32 cover the rendered screen through
react-native-web — block order, every empty state, the reminders card and its
one button, the lens read-only, recalls with their severity badge and source,
updates and their "and N more" link, pins with `PinButton`, the stale pin's "this
step has changed" line, appointments, the share card and the progress line — and
39 are the shell's existing suites.

**The branch threshold is 91, and the reason is in the config.** The misses left
are defensive arms no content pack reaches: a pack with no subtitle, an
appointment with no note, a notice whose recall id is no longer in the curated
list, a persona with no authored view. Covering them would mean inventing content
to satisfy a number, so `apps/mobile/vitest.config.ts` states the floor and says
why, rather than lowering the number silently.

**What it does not prove, and the parity gap it leaves open on purpose.** There is
still no simulator on this machine, so nothing here is a pixel. Two gaps are
deliberate and belong to later issues: the phone's lens card lists the authored
action titles read-only and links "Read this week in full", because ticking a
step belongs to the week screen (#153); and household data and live recalls are
not wired, so the phone starts from `people: 0`, `jobs: []`, `sharedIds: []` and
the curated feed until #156 and #157. They are listed here so the next PR cannot
mistake them for finished work.

## 78. The week, on the phone (issue #153)

**The idea.** Today tells a parent where they are. The week tells them what to
do, and it is the screen the web spent twenty issues getting right: three steps
in priority order, each with a "why", a skip reason, a "later" date, options with
links and costs, pins, a catch-up list, appointments, red flags with a number to
call, and sources. Porting that by rewriting it would guarantee drift, so this
issue moved the sentences out and made the phone render the same ones.

**The copy is a package now.** `packages/domain/src/week-copy.ts` holds every
sentence the week page says that is not pack content: the four skip reasons, the
three "later" options and their day counts, `stepsHeading(n)`,
`setAsideNotice(n)`, `hiddenNotice(n)`, `catchUpToggle(n)`, the per-status
labels, and both dialogs. `ActionItem.tsx`, `WeekView.tsx` and `CatchUp.tsx` were
rewired to import them, with the web's own copies deleted — so a test that
asserts a phrase on the phone is asserting the phrase the site prints. The first
run failed with two `TS2305`s because the barrel had not exported the two dialog
objects; the typechecker caught that, which is the point of the move.

**One radio, two attributes.** `packages/ui-native` gained a `RadioGroup` for the
skip and later sheets. React Native Web drops `accessibilityState` on the DOM
node, so the component sets `aria-checked` as well; a phone screen reader reads
the first, a browser and a test read the second. Five tests pin that down.

**The model decides, the screen draws.** `apps/mobile/src/week.ts` turns a pack
plus `AppState` into a `WeekModel`: progress for the parent only, a body card
only when the pack has something to say, steps with status/pin/choice already
resolved, the lens for everyone else (with its own steps, its tracked
suggestions, or both), the completion card with its two-press confirmation,
catch-up rows, appointments, flags, sources and the previous/next ids. The
screen in `apps/mobile/src/week-screen.tsx` draws it and nothing else: two
sheets, the sheet's cancel and confirm, `PinButton` per step, expansion, the
lens with its actions, and a nav pair that disappears at week 4 and month 36.

**Share is a printed page.** The web's share is the browser's print dialog. The
phone has no dialog, so `src/week-share.ts` builds the page as escaped HTML —
stage, day, body, steps with options and links, appointments, flags, sources —
and the container hands it to `expo-print`, which returns a PDF URI that
`expo-sharing` offers to the system sheet. Fourteen unit tests read the string:
the escapes, the option costs and URLs, the sparse week, the partner lens, and a
file name per stage so two printed weeks do not overwrite each other. When the
sheet is unavailable the container falls back to `Share.share`, so a parent
never sees an error instead of the week.

**The container is thin.** `apps/mobile/app/week/[id].tsx` resolves the id,
builds the model, and maps each handler to one store call: `markDone`,
`markSkipped`, `snooze` with `addDays(today, days)`, `clearProgress`,
`togglePin`, `chooseOption`, `completeWeek`, `reopenWeek`, and `unsnooze` for
every set-aside step in this pack. Links open in the system browser and red-flag
numbers dial through `tel:`.

**186 tests in `apps/mobile`.** 23 cover the model, 39 the rendered screen
through react-native-web (both sheets and their cancel, the lens callbacks, the
catch-up "Open Week N" press, the two-press completion and its "not yet", all
four layouts), 8 the share page, 5 the new primitive, and the rest are the shell,
routes, storage and Today suites. Statements and lines are 99.78%, functions
96%, branches 91.34%; the branch floor stays 91 with the reason in
`apps/mobile/vitest.config.ts`.

**What it does not prove.** There is still no simulator on this machine — Xcode's
licence is unaccepted and there is no Android SDK — so nothing here is a pixel;
the suite proves structure, roles, accessible names and copy, not kerning. The
phone also has no chooser screen yet, so "Help me choose" opens the web route,
and the whole-guide bundle has no phone equivalent. Those are deliberate and
belong to #159 and later, not to this screen.

## 79. Library and search, on the phone (issue #154)

The web's library is a filter chain over one array and its search is a scorer
over a generated index. Both are now functions in `@ninetothree/domain`, and the
web pages import them, so the phone is not a re-implementation — it is the same
decision drawn a second way.

**The catalogue's logic has one home.** `packages/domain/src/library.ts` owns
`filterLibrary`, which is the exact chain the web page ran inline: narrow by
domain, narrow by price, then keep only the links the query found, the query
scored over the whole catalogue rather than the narrowed list. `libraryGroups`
puts the survivors under the nine type headings in the type order;
`guideIndex` and `searchGuide` wrap `buildIndex` and `search` so a caller does
not need to know which package they came from; `searchResultLine` is the
citation under a title; `domainChoices` and `costChoices` are the chip lists with
the chosen value marked.

**Filters and prices stayed as data.** `DOMAIN_LABEL` (13 domains), `COST_LABEL`
(Free, Cheap, Moderate, Expensive, Cost varies), `TYPE_HEADING` (9 types) and the
copy for the count, the empty state and both search sentences all moved out of
the web components. `apps/web/src/app/library/page.tsx`,
`apps/web/src/app/search/page.tsx` and `SearchResults.tsx` no longer hold a
single label of their own; the site's rendering is unchanged, which its ten
existing `SearchResults` tests still assert.

**Thirteen model tests, ten of them parity.** Besides the unchanged catalogue,
each filter alone, the query intersecting a filter, the empty combination, the
group headings and their order, and the plural in the count, the suite runs ten
saved queries through `filterLibrary` and through a copy of the chain the page
used before this change, and asserts the two agree id for id. That copy is the
only place the old implementation still exists, and it exists so the next person
who "tidies" the shared function has to look at what the page used to do.

**The phone's index is the web's index.** The web fetches
`apps/web/public/search-index.json`, written by `scripts/gen-indexes.mjs`. The
phone has the packs and links in its bundle, so `apps/mobile/app/search.tsx`
builds the index once at module scope with the same `buildIndex`. A test reads
the generated JSON from disk and compares the two id lists, so a corpus change
that is not regenerated — or a phone that built a different index — fails in
the mobile suite rather than in a shop.

**Two screens.** `src/library.ts` is the tab as data: every card's title,
publisher, why, type and price label, whether it is free (a sage badge rather
than a word), the platform line ("On iPhone and Android"), the note, the
commission line where there is one, and the checked date formatted at noon so a
timezone west of UTC cannot show yesterday. `src/search.ts` is search as data:
the 20-result cap, a blank query that explains itself instead of apologising, a
nothing line with its hint, and a route per hit. A link hit in the web's index
points at `/library#id`; the phone keeps the route and drops the anchor, because
a tab has no scroll position to restore, and the model marks a result external
only when its href is a URL.

**A text field primitive.** `packages/ui-native/src/text-field.tsx` is the two
words the library needed and search could not do without: a label that is a
label rather than a placeholder that vanishes, an optional hint, `44px` of
height, and `returnKeyType="search"` with `keyboardType="web-search"` when it is
a search box. Five tests: named by its label and not its placeholder, change
events, the hint, the search keyboard, the touch target.

**The library widens with the window.** One column on a phone and a small
tablet, two on a foldable's inner screen, three on a tabletop — a local
`libraryColumns` exported so the rule is asserted rather than inferred from a
snapshot. Filters are chips, not dropdowns: a dropdown on a phone is a second
screen for a one-word answer. The count is a polite live region, so a filter
change is announced rather than merely redrawn.

**223 tests in `apps/mobile`.** 12 cover the library model, 12 the rendered
library (the heading, the box, a domain chip carrying its value, the checked
state of both chip rows, the live count, every card's five lines, a title's
press, the empty state, and the one-column basis on a phone), 7 the search model
with the index parity test, 6 the rendered search (focus on arrival, the blank
explanation, a keystroke, every hit's kind, title and line, a press carrying its
row, and the nothing state). Statements and lines are 99.4%, functions 95.53%,
branches 91.57%; the branch floor stays 91 with the reason in
`apps/mobile/vitest.config.ts`.

**What it does not prove.** No simulator on this machine, so this is structure,
roles, accessible names and copy rather than pixels — the same limit as §78.
Search opens the library tab rather than the card a link result came from,
because the tab cannot scroll to an anchor; that is a real gap and belongs to
#159's parity work, not to this screen.

## 80. Triage and safety, on the phone (issue #155)

The web's triage is a walk through a decision tree and its safety page is a list
of every red flag in the catalogue. Both were private to
`apps/web/src/components` — the tree in a page-local module, the flags in
`apps/web/src/lib/help.ts`. The phone cannot import either, so the two moved into
`@ninetothree/domain` and the web now reads them from there. The phone is again
the same decision drawn a second way.

**One tree, one list.** `packages/domain/src/triage.ts` owns `triageView` (the
node a set of answers lands on, or nothing when the answers leave the tree),
`triageTrail` (the crumbs back to the root), `triageCall` (the escalation an
outcome makes, with its phone number), `safetyFlags` (every warning sign across
every pack, tagged with the pack it came from), `reviewedLine`, `formatLongDate`,
and the copy both surfaces show: `TRIAGE_*`, `SAFETY_*` and `HELP_NUMBERS`.
`apps/web/src/components/Triage.tsx`, `apps/web/src/app/triage/page.tsx`,
`apps/web/src/app/safety/page.tsx` and `HelpNow.tsx` import it, and
`apps/web/src/lib/help.ts` is gone. The site renders what it rendered before,
which its 15 `Triage` tests and 9 `HelpNow` tests still assert.

**Twenty-three domain tests, one of them a walk.** The suite visits every node
and every answer, so a branch added without a resolution fails, and it holds the
invariants the tree already promised: kebab-case ids, no unreachable node, no
reassurance phrasing in an outcome, and every emergency outcome pointing at 911,
an ER, 988 or Poison Control. A flag's id is its pack's id plus its own, so two
packs may both warn about a fever without the list collapsing them into one.

**The phone's answer cannot leave the tree.** `apps/mobile/src/triage.ts` is the
model: `triageModel({ tree, answerIds })` returns a question (with its numbered
step, its answers and its trail), an outcome (its heading, body, the call card,
the watch list, the sources and the reviewed date) or a broken state for answers
that do not resolve — rather than throwing on a bad deep link. `truncateTo(trail,
index)` walks back to a crumb. `dial(dialer, tel)` is the one place that touches
the phone: it refuses anything that is not `tel:`, asks `canOpenURL` once, and
returns false instead of throwing, because a simulator or a tablet without a
dialer must not crash a parent who is already frightened.

**A second screen the issue did not name.** "Every warning sign" in an outcome
has to go somewhere, so `apps/mobile/src/safety.ts` + `safety-screen.tsx` build
the phone's `/safety` page in the web's order: the call-911 card first, five
sunken number cards with the number printed in the text as well as in the
`tel:`, then every pack's flags with their own action and phone, then the
footer. `safetyModel(packs)` composes it, and a flag's own number still beats the
escalation's.

**"Get help now" rides in the header.** The issue asked that red flags stay
reachable from the tab bar. Five tabs is already the maximum a phone should
carry, so the button is a `headerRight` on both the tab layout and the root
stack — every screen, including one opened from a texted link, has it, and it
matches the web's `HelpNow` word for word.

**45 new tests, 269 in `apps/mobile`.** 18 cover the model (every path through
the tree, the broken state, `truncateTo`, and `dial` refusing a non-`tel:` and a
dialer that says no), 13 the rendered triage (the crumb trail, the step line, an
answer's press, the call card with its number and its `tel:`, the watch list, the
sources, start-over), 7 the safety model and 7 the rendered safety page (the five
numbers, each flag under the pack it came from, its action and phone), plus
`/safety` in the route table. Statements and lines are 99.38%, functions 96.03%,
branches 91.59%.

**What it does not prove.** No simulator on this machine, so this is structure,
roles, accessible names and copy rather than pixels — the same limit as §78. The
`tel:` assertion is a model assertion: the tests prove the app builds `tel:911`
for the outcome that escalates to 911, not that a phone dials. And the older
`app/week/[id].tsx` still calls `Linking.openURL("tel:…")` directly; it is the
same behaviour `dial` gives when the platform says yes, and moving it belongs to
a later slice rather than to this one.

## 81. The shelf and Together, on the phone (issue #156)

The two tabs that are about a person's own list and their household were the
last pages written in `apps/web/src/components` and nowhere else. `shelfView`
and the together model moved into `@ninetothree/domain`, the three household
routes now parse and produce the contract in `@ninetothree/contracts`, and the
phone draws both pages from the same sentences the browser uses.

**The wire is a contract now, in both directions.** `packages/contracts/src/together.ts`
is the shape a household is read as, and the shape a job is created from and
patched with. `GET /api/household/together`, `POST /api/household/jobs` and
`PATCH /api/household/jobs/[id]` parse their input and validate their output, so
a field renamed on one side fails a test rather than blanking a page. 47 contract
tests.

**One shelf, ordered in one place.** `packages/domain/src/shelf.ts` decides what
a pin is — live, stale, filtered, first, last — and returns the order, the move
bounds, the empty state, the no-match state and the closing line. The browser's
`apps/web/src/app/shelf/page.tsx` and the phone's `apps/mobile/src/shelf.ts` both
call it; the phone adds only the copy the tab needs. 199 domain tests, up from 168.

**One household, described once.** `packages/domain/src/together.ts` owns
`handableHelp` (reading, watching and asking never reach the shared page),
`jobSections` (open work above settled work, a verdict rather than a score),
`sharedLines`, `upcoming`, `appointmentDetail`, `whoIsDoingIt` and every
`TOGETHER_*` sentence. Six components in `apps/web/src/components` now read
those instead of their own copies.

**The phone draws the same two pages.** `apps/mobile/src/shelf-screen.tsx` and
`together-screen.tsx` render headings, badges, the week link, up/down buttons
only where a move exists, an unpin named for a screen reader, the three job moves
on open work and only Clear on settled work — the same split `JobList.tsx` makes.
`apps/mobile/src/household.ts` is the client: a bearer token, the same routes, the
same parsing, and no request at all when there is no token, because the device
that has not signed in yet (#158) must not fire one it knows will be refused.
`HouseholdRead` distinguishes `ready` from `signed-out` from `failed`, so the
screen can offer sign-in, retry, or nothing, rather than one generic apology.

**A no-week household says so.** The browser had a card for "there is no week to
show yet"; the phone kept the heading over emptiness. It now renders that card,
because a household whose dates are not set is not a household with an empty
list.

**Reorder says the same thing on both screens.** The page keeps both arrows on
every pin and disables them at the ends, and hides both while a filter is on. The
phone's first draft hid the arrow that could not act, which made the control
appear and disappear under a thumb and would have failed the journey test — so it
now draws the same two arrows, disabled the same way, and goes quiet under a
filter too.

**48 new tests, 318 in `apps/mobile`.** 6 cover the shelf model and 9 the rendered
shelf (order, the ends disabled rather than missing, both arrows gone under a
filter, the week link only for a live action, the unpin's accessible name, the
filter, the no-match card, the empty shelf, the closing line). 13 cover the together model (the four states, verbs, assign labels, the
verdict split, empty sections, the injected day formatter, own email only) and 13
the rendered page (section order, assign, the three job moves, done absent on
settled work, sign-in versus retry versus loading, the invite). 8 cover the
household client against a fake fetch: no token means no request, the bearer
header, a refused payload becoming `failed`, a dropped connection becoming
`failed`, a blank assignee refused before the wire, and encoded job ids.
Statements and lines are 99.25%, functions 95.45%, branches 91.62%.

**What it does not prove.** No simulator on this machine, so this is structure,
roles, accessible names and copy rather than pixels — the same limit as §78 and
§80. The invite is a `Share.share` call: the test proves the message contains the
link and the warning that it is shown once, not that a share sheet opens. And
`apps/mobile/app/(tabs)/together.tsx` still passes `token: null`, so on a device
today the tab renders its signed-out card; #158 supplies the real token.

## 82. Settings, updates, appointments, history and reads, on the phone (issue #157)

The five pages a parent opens when they are not following a week are now on the
phone, and none of them carries its own copy of a decision. The last page-local
models on the site — the settings copy, the history rows, the appointment
schedule and its calendar file, the updates scope and the article parser and
sources — moved into `@ninetothree/domain` first. The web pages import them, the
phone imports them, and only the drawing differs. `apps/web/src/lib/export.ts`
was deleted outright: `ExportButtons` now builds its JSON and CSV from
`buildExport`, `toJson` and `toCsv`, so the history export cannot say one thing in
a browser and another in a share sheet.

**Settings share every word.** `packages/domain/src/settings.ts` owns the
headings, the explanations, the status and persona options, the notification
frequency choices, the three reading preferences and the erase dialog.
`apps/mobile/src/settings.ts` adds only the current values from a state;
`settings-screen.tsx` draws them with a native `Toggle` (a `Pressable` with
`accessibilityRole="switch"`), the shared `RadioGroup` and `Chip`, and a `Sheet`
for the confirm. The profile card is read-only on the phone on purpose: editing
it is the web's account flow, and this issue's scope is the quiet settings that
belong on a device.

**History is the same record, exported the same way.** `buildHistory` decides
order, the day label, the status word, the reason and the retired line, and
`buildExport` produces the same six-column CSV the site downloads. The phone
draws pinned cards, then week cards with a complete badge, then every row as a
`LinkRow` with its day and reason. The export button shares the CSV text through
the system sheet.

**Appointments own the grid, not the calendar.** `scheduleItems`, `firstNowIndex`
and `buildIcs` moved into `packages/domain/src/appointments.ts`, so the phone
marks the first open window with the same sage badge the web does and hands the
same `.ics` body to `Share.share`. Only an appointment the parent typed gets
edit and delete; a computed milestone does not pretend to be editable.

**Updates keeps the registers honest.** `updatesModel` already decided which
recalls apply, why each one reached this parent and when the registers were last
checked; the phone's `fetchFeed` reads the same `/api/updates` payload through
the `RecallFeed` contract, falls back to the curated list when the request fails
or the body does not parse, and never presents the fallback as live. Severity is
a `Badge`, the publisher and the report link are `LinkRow`s, and the empty card
appears only when there is genuinely nothing, not while the request is in
flight.

**A read is one article parsed once.** `articleView`, `articleBlocks` and
`readIndex` moved into `packages/domain/src/read.ts`, and both surfaces resolve
related actions through `findAction(PACKS, id)`, so a link in an article points
at a real action on either platform. The phone draws headings, paragraphs and
lists, the review line, the sources with their publisher and kind, and — only
for an article that carries one — the crisis card with both the crisis and
support numbers dialled through the same `dial()` port the safety screen uses.

**31 tests added, 415 in `apps/mobile`.** 9 cover the settings model and 18 the
rendered page (every status, date field, persona, humour, notification toggle,
frequency, quiet window, pause, three reading radios, history link, erase and
its cancel). 10 cover the updates model and 8 the screen (registers, severity,
the reason line, every publisher, the check link, the empty card, report).
10 cover appointments and 10 the screen (coming and past, the sage first window,
edit and delete only on typed rows, the sheet's save and cancel, the calendar
button). 5 cover history and 9 the page (pinned and week cards, complete and
retired rows, the export, opening a week). 6 cover reads and 10 the article
(headings, lists, sources, related actions, crisis and support calls, the
missing-slug fallback). Statements and lines are 99.57%, functions 95.41%,
branches 91.5%.

**What it does not prove.** No simulator on this machine — the Xcode licence is
unaccepted and there is no Android SDK — so this is structure, roles, accessible
names and copy rather than pixels, the same limit as §78, §80 and §81. The
export and calendar buttons call `Share.share` with the CSV and ICS as text: the
tests prove the body and the filename, not that a sheet opens or that a file
lands. The six route containers in `apps/mobile/app` have no unit tests of their
own; they are typechecked and exercised only through the models and screens they
call. And the account, household, invite and data cards that the web's settings
page carries are deliberately absent from the phone.

## 83. Device sign-in, and a session that survives a cold start (issue #158)

The website has signed people in since its first deploy. The phone has not: every
screen it drew was either local or read-only, so `createHousehold` was handed a
`null` token and made no request at all. This issue closes that gap without
touching the guide a signed-out parent sees.

**One route for signing out.** A browser's sign-out is a NextAuth route that also
clears a cookie. A phone has no cookie, only the row it was given in `sessions`,
so `DELETE /api/auth/native/session` deletes exactly that row. It is deliberately
idempotent and answers `204` even without a token: an expired session, a deleted
session and a network that is about to lose the response are the same thing to
the person pressing the button, and the app deletes its own copy regardless.

**The logic, apart from the device.** `apps/mobile/src/auth.ts` holds no Expo
module. It takes a `SecureStorePort`, a `fetch`, a base URL and two provider
functions, which is why its tests never touch a keychain:

| Function         | What it decides                                                                                              |
| ---------------- | ------------------------------------------------------------------------------------------------------------ |
| `restoreSession` | Parses the stored blob with `NativeSession`; an expired or unreadable one is deleted, and `null` is returned |
| `exchange`       | Posts `{provider,idToken}`, and treats a non-2xx, an unparsable body and a thrown fetch as the same refusal  |
| `signIn`         | A closed prompt is `cancelled`; a refused token is `refused`; only a parsed session is written to the store  |
| `signOut`        | Calls the revoke route when a token exists, then deletes the local credential even if the call failed        |

**What reaches the screen.** `expo-auth-session`'s Google hook returns its result
as a render, so `auth-providers.ts` parks the resolver in a ref and settles it on
the response; Apple's sheet is already a promise. `session-context.tsx` reads the
keychain once at boot, inside the same gate that already holds the splash, and
exposes `{session, token, setSession}`. `together.tsx` now passes that token to
`createHousehold`; signed out it is still `null`, still no request, still the
signed-out page. Settings gained an Account row to `/signin`, which replaces the
skeleton `#158` had left there.

**Tests.** Fourteen added: eight on `auth.ts` and six on the card. They cover the
token → exchange → stored session path with the provider and the route mocked, a
refused token leaving both the store and the UI empty, a cancellation never
calling the exchange, a malformed response body, an expired and an unreadable
stored session being forgotten, a sign-out that survives a failed revoke call,
and the card hiding Apple where it cannot run. `apps/mobile`: **429 tests in 33
files**, statements and lines **99.36%**, functions **95.41%**, branches **91.42%**
— all thresholds (95/95/95/91) met.

**What it does not prove.** No simulator ran: Xcode's licence is unaccepted and
there is no Android SDK on this machine, so the card is proved by roles, labels
and copy, not pixels. No real Google or Apple dialog was opened, and the Google
client IDs are read from unset `EXPO_PUBLIC_*` variables — a build without them
renders the button and the prompt resolves to `null`, which is a cancellation.
The context's restore is exercised through `restoreSession` with a memory store,
not through `expo-secure-store` on a device. Biometric lock and email magic links
are out of scope, as the issue says.

## 84. Parity, checked against the files rather than remembered (issue #159)

Two clients, one product: the site has thirty pages and the phone answers
eighteen of them, but until now "the phone has every screen" was a sentence in
`TASKS.md` and a reviewer's memory. `packages/parity` turns it into a test.

**The manifest is the claim.** `screens.json` has one row per web `page.tsx`:
the route, the phone route that answers it (`null` for none), one of `full`,
`native-substitute` or `web-only`, a reason whenever the answer is not a full
screen, and the testIDs the phone screen renders in source order. Fifteen rows
are full, two are stand-ins (`/week`'s redirect signpost and the onboarding
skeleton), and thirteen are deliberately web-only: the landing page, the three
sign-in outcomes, the action chooser, an invitation join, email preferences,
two print documents, and the five legal and editorial pages. Every one of those
thirteen names why, so a route cannot quietly drop off the phone.

**What the test reads.** `webRoutes` walks `apps/web/src/app` for `page.tsx`
and turns the paths into routes, `/` included; `parseManifest` refuses a row
without a route, a phone field, a known class, a string reason or a blocks
array. `parityErrors` then checks both directions — no page missing from the
manifest, no manifest row that is not a page, no duplicate, a reason on anything
that is not full parity, and a phone file for every row that claims one.

**Blocks are read through the route, not off it.** A phone route file is two
lines thick; its copy and its testIDs live in `src/*-screen.tsx`. So
`sourceWithImports` follows relative imports from the route file, depth-first,
once each, stopping at aliased packages — their testIDs belong to the
primitives, not to the screen. The block list is then checked as an ordering:
`today-week`, `today-pins`, `today-appointments`, `today-progress` must appear
in that sequence. The first draft of this manifest had `today-pins` after
`today-appointments`; the harness caught the lie before a reviewer could.

**Tests.** Twenty-six, and every rule has a failing example: a duplicate route,
a page missing from the manifest, an invented route, a class with no reason, a
web-only row that still names a phone route, a full row with no phone file or no
blocks, a block that is absent, a block that is out of order, a module cycle, an
import that does not resolve, and a malformed manifest in eight shapes.
`packages/parity`: **100%** statements, branches, functions and lines.

**What it does not prove.** Parity here means the same screen exists with the
same named blocks in the same order — not that the phone's pixels match the
site's. No simulator ran, so the same gap as §83 applies: structure, roles and
copy are tested; layout is not. `/week` and `/onboarding` are recorded as
stand-ins rather than full parity, so the harness cannot report success for them
until a later issue replaces them.

## 85. Foldables are a layout question, answered in one place (issue #160)

**One set of widths.** `packages/ui-native/src/layout.ts` already named four
modes — compact, regular, medium, expanded — at 360, 600 and 840. The web now
has the same names, the same numbers and the same `columnsFor` in
`packages/ui/src/layout.ts`, and `packages/ui/src/layout.css` carries them as
container queries. A browser narrower than 600 gets one column, 600 and up two,
840 and up three, which is what a 900 px Playwright viewport has always meant;
the difference is that the number is now read from one place instead of
implied by Tailwind's `sm:`.

**A crease is a gap, not a margin.** `paneDirection` stacks the pair when the
posture is half-open and leaves it side by side otherwise, and `orderedPanes`
puts the pane that holds the primary action first in that stacked case. A
half-open laptop stands on its bottom half, so the top half is where a parent
can still see; the screen now changes order, not just padding. `Screen` takes
`primary={0 | 1}` for that choice. When a screen passes no panes but a crease
is reported, `Screen` draws the body in the first usable half rather than
letting a button run under the glass; a reported crease also counts as two
panes on a width that would otherwise be one (`describeLayout`), because one
body across the gap is the failure this change exists to prevent.

**The matrix.** `apps/mobile/src/foldables.test.tsx` draws Today, Week, Library
and Triage at 320, 390, 700, 900 and 1100 dp, reporting a crease from 600 up.
For each width it asserts the mode, the native column count, Library's one,
two and three columns, that a creased window has two pane spans and neither
crosses the hinge, and that every `role="button"` sits inside a single half.
Five widths × four screens, ten tests. The UI package adds four tests pinning
the shared thresholds, the four names in the stylesheet, and the mode labels.
`packages/ui-native` is 82 tests at 100% statements and functions and above
the 95% branch floor.

**What it does not prove.** No foldable was plugged in: `hingeFor()` still
returns `null` because the `expo-hinge` module is not installed, so the posture
in these tests is the same hand-built object the screens would receive. Browser
segment reporting (`env(viewport-segment-*)`) is a stylesheet hook
(`.layout-half-open`), not a measured claim. Pixels, gestures and the real
glass remain untested, as §§78–83 say for every native screen.

## 86. A push is the pack's own two lines, and one gate decides whether it goes (issue #161)

**The pack owns the words.** `StagePack` gained an optional `push: { title,
body }`, capped at 80 and 180 characters and walked by the copy linter with
every other parent-facing sentence. Absent means the week had nothing worth a
lock screen; the sender treats that as `no-push`, not an error, and sends
nothing.

**One row per install.** `device_tokens` stores the APNs/FCM token, the
platform (`ios` or `android`), the household and the person, with the token
unique. Registering the same phone after a second sign-in updates that row
instead of copying it; deleting it on sign-out is the same `DELETE
/api/devices` the sender uses to prune a token the service rejects. RLS is the
household policy, and only the person themselves can insert, so a household
cannot be handed a device it did not register.

**The sender is one function.** `apps/web/src/lib/push.ts` renders the pack's
two lines and calls `shouldSend` — the same gate as email — so loss mode, the
parent's off switch, quiet hours and cadence are not reimplemented. A pack
without push returns before any token is read. The per-platform envelope lives
behind `PushTransport`: `deliver(device, message)` is all APNs and FCM have to
answer, and it answers `sent`, `unregistered` or `failed`. Only `unregistered`
prunes; a timeout keeps the phone for the next run.

**What the tests prove.** Eight sender tests: no push sends nothing and
touches no token; a pack with push sends once per install; a repeated token in
one run still sends once; a parent who muted weekly sends gets silence; 23:00
inside quiet hours waits; loss sends nothing; an unregistered token is pruned;
a failed delivery is kept. Four database tests prove the list is
household-scoped, one phone moves rather than duplicates, removal is scoped,
and pruning cannot cross households. One mobile test proves sign-out removes
the phone's address before it forgets the session.

**What it does not prove.** No APNs or FCM credential exists in this
environment, so no real notification was delivered. The transport is a port,
the same way email's is; a fake proves fan-out, not certificates. There is no
push opt-in UI on the phone yet and no scheduled job calling the sender, so this
is the delivery layer, not the switch a parent can see. The web has no push
channel at all, which is why #161 is not a parity item.

## 87. One file lists what the stores ask, and the check is the reviewer (issue #162)

**One source, four artefacts, two configs.** `apps/mobile/store/store.json`
holds the two identifiers, the version, what is collected, why each
required-reason API is called, an empty permission list, both listings and six
screenshot scenes. `render.ts` turns it into `PrivacyInfo.xcprivacy`,
`DATA-SAFETY.md`, `LISTING.md` and `SCREENSHOTS.md`, and `index.ts` either writes
them or — with `--check`, which is the CI step — prints the file that drifted and
the command that regenerates it. `app.json`'s `ios.privacyManifest` and
`ios.infoPlist` are compared against the same source, because the manifest a
reviewer reads in the repo and the one compiled into the binary must not be two
documents. `eas.json` is checked the same way: a production profile that does not
increment its own build number is the kind of thing found after a rejected
upload.

**The empty permission list is the claim.** The app prompts for nothing: secure
store, sharing, printing and the Apple and Google sheets raise no runtime
permission. So `permissions: []` is accurate rather than unfinished, and
`SCREENSHOTS.md` and `DATA-SAFETY.md` both say so. When the push opt-in gets a
switch, `POST_NOTIFICATIONS` goes in that array and every artefact moves with it.

**What the tests prove.** Twenty-one tests, of which the important four are
tripwires against the real files: the committed artefacts equal the render for
the committed `store.json`, and `findings`, `appConfigFindings` and
`easFindings` are empty for the real `app.json` and `eas.json`. The rest prove
the checks bite: a description one character over its limit, 80-byte keywords,
two scenes sharing an id, five scenes where six are wanted, a manifest that
tracks while `NSPrivacyTracking` says it does not, a key that is not a usage
description, a version and a manifest that disagree, and an `eas.json` with no
preview APK and no submission block. Each names the row it would print.

**What it does not prove.** No submission was made and no store account exists.
There is no icon: `app.json` has no `icon` key, so Expo's placeholder ships until
somebody draws one. The six screenshots are a brief, not PNGs — capturing them
needs a simulator, and this machine has no Xcode licence and no Android SDK, the
same constraint as #159 and #160. `eas.json` names no credentials and no project
id; `eas init` writes that, and inventing one would be a lie the build would
believe.

## 88. How this file is maintained

Every implementation PR adds a section recording what it built, what it tested, and what it could not test. A PR that changes a cited fact must update the source in `CONTENT_LIBRARY.md` and the row in section 3 of this file in the same commit. A PR that cannot verify something says so here rather than leaving it implied.

## 89. The app runs on an iPhone simulator and an Android emulator (issue #179)

**One platform at a time, as asked.** iOS first, then Android. Each was
prebuilt, compiled, installed and walked by hand, with the walk driven by
`adb`/`simctl` automation rather than a person holding a phone. Debug builds
need Metro on port 8081 (`adb reverse` on Android; the simulator shares the
host network on iOS). The generated `ios/`, `android/` and `.expo/`
directories are ignored and recreated by Expo prebuild.

**iOS.** `expo prebuild` generated the Xcode project and CocoaPods install;
`xcodebuild` built the `NinetoThree` scheme for an iPhone 18 Pro simulator
(iOS 27.0, `CODE_SIGNING_ALLOWED=NO`), and the app installed and launched.
An XCUITest walkthrough, added ad hoc to the generated (untracked) Xcode
project, passed with `** TEST SUCCEEDED **`: 1 test, 67.687 s, 0 failures,
11 screenshots. `xcodebuild` then waited 600 s for `simctl diagnose` to time
out before finalising the result bundle; the test result itself was already
successful. On the seeded returning-parent state (due 2027-03-08, pregnant),
the walk saw: Today with Week 28, "0 of 3", Open this week, Recalls and Worth
knowing, and five tabs; the Week 28 detail; Done changing to Undo and Today
showing "1 of 3"; Pin changing to Unpin; Library; Shelf; Together's sign-in
prompt; Settings; Sign in with "Continue with Google" and "Continue with
Apple"; and Safety with 911, Poison Control and 988. A fresh install with no
stored state lands on the Welcome onboarding screen.

**Android.** `./gradlew assembleDebug` finished `BUILD SUCCESSFUL in 5m 13s`
(519 tasks) and produced a 245 MB debug APK. It was installed on a headless
`Pixel_8_API_36` emulator (API 36). A fresh launch showed the same Welcome
onboarding skeleton; `run-as` seeded the same returning-parent keys into
AsyncStorage's SQLite `RKStorage`, and a relaunch showed Today with Week 28,
"0 of 3". The walk then saw: Week 28; Done → Undo and Pin → Unpin with both
states saved; Today at "1 of 3"; Library; Shelf with the pinned item;
Together asking for sign-in; Settings; Sign in showing only "Continue with
Google" (Apple is hidden on Android by design, §83); and Safety with 911,
Poison Control, 988 and the PSI Helpline. Eleven screenshots were captured
with `adb exec-out screencap` and read back by OCR; they are test artefacts,
not committed.

**Three defects found and fixed.**

1. **A cold launch with no link landed on Today's loading state.** `+native-intent`
   routed a blank or root launch to `/today`, which skips the boot gate that
   decides between onboarding and Today. Now `ninetothree:///` and `/` go to
   `/` (the boot gate), an explicit `/today` link is preserved, and an unknown
   link still goes to `/today`. `src/native-intent.test.ts` has five cases
   covering those paths.
2. **The week route disagreed with the web's contract.** The phone expected
   `/week/24`; every link the product builds uses the pack id, so a tapped
   week did not resolve. `routes.ts` now validates pack ids against
   `PACK_INDEX`, `weekHref(id)` builds `/week/<id>`, and `parseIncomingUrl`
   rejects an unknown id. `[id].tsx` looks the pack up by id and shows
   `screen-week-missing` when absent. Back from a week also used to push a
   second Today onto the stack; it now goes back when it can and replaces
   otherwise. The route tests cover every pack id and reject numeric and
   unknown ids.
3. **Sign-in crashed while rendering with no Google client id.** Expo's
   `useIdTokenAuthRequest` throws when the current platform's client id is
   unset; the earlier claim that such a build renders and cancels quietly was
   not true. The hook is now chosen once per bundle: the real one when a client
   id exists, a null-returning one otherwise, so the sign-in screen renders and
   the button resolves like a closed sheet. `src/auth-providers.test.tsx` is
   the regression test.

**What the tests prove.** The mobile suite is 37 files and 464 tests, with
coverage of 99.36% statements, 91.48% branches, 95.41% functions and 99.36%
lines; lint and typecheck are clean. Both platform walks exercised the real
bundled content, store adapter, route table and screens, not mocks.

**What it does not prove.** Onboarding cannot be completed yet: it is the
deliberate skeleton from #157, so both walks seeded a returning-parent state to
reach Today. No real Google or Apple sign-in round trip happened, because no
`EXPO_PUBLIC_GOOGLE_*_CLIENT_ID` is configured in this environment and the
button resolves null; Apple's sheet was not completed either. Neither platform
was run on a physical device or in a folded posture, and the emulator has no
real hinge. Only debug builds against Metro were exercised, not release builds.
The XCUITest target lives in generated `ios/` and is not committed. No push
notification was delivered (there are no APNs/FCM credentials, §86). No store
screenshots or app icon were produced; `SCREENSHOTS.md` remains a capture
brief (§87).

## 90. An FDA 401 is a bot wall, not a broken link (issue #185)

**What happened.** The Links job on PR #184 failed twice on two `www.fda.gov`
recall URLs. The GitHub-hosted runner received a `401`; the same two URLs
return `200` from a laptop. `scripts/check-links.mjs` already treated a `403`
or `429` from a host in `BOT_PROTECTED` as a bot wall, and `www.fda.gov` was
already on that list, but a `401` fell through to `broken`.

**What changed.** `classify()` now returns `bot-protected` for a `401` from a
host in `BOT_PROTECTED`. A `401` from any other host is still `broken`, and a
`404`/`410` keeps its existing rule (bot-protected hosts are "verify by hand",
everything else fails).

**What was checked.** `node scripts/check-links.mjs` locally: **299 links
checked, none broken, none moved**, 6 bot-protected links listed to verify by
hand. The Links job on this PR is the run that exercises the `401` branch,
because the laptop still receives `200` for both FDA URLs.

**What it does not prove.** `classify()` has no unit test of its own — the
script has no test file — so the change is covered by the live link check, not
by a fixture. A bot-protected host is still expected to be opened by hand now
and then; the list is a "verify" list, not a pass.

---

## 91. Native UX flows on iOS and Android (issue #181)

**What was built.** Eight Maestro 2.14.0 flows under `apps/mobile/.maestro/`
(`01-today` through `08-safety`), shared by both platforms, walking the
returning parent: a cold launch on Today at Week 28 with "0 of 3" pins and
progress; the week pack's Done then Undo; Pin → Shelf → filter → Unpin;
Library search and domain/free filters; Together's signed-out state into Sign
in (Google always, Apple only on iOS); Settings down to erase; and Safety's
911, Poison Control and 988 numbers. Flows use existing `testID`s;
`week-screen.tsx` gained per-step pin/undo/done/skip/later ids and the tab bar
gained `tab-<name>` ids.

`scripts/e2e/seed-returning-parent.mjs` seeds a returning parent with due date
today + 84 days by writing the app's two AsyncStorage keys (`ninetothree.v1`,
`ninetothree.onboarded`) directly: iOS's `RCTAsyncLocalStorage_V1/manifest.json`
and Android's `databases/RKStorage` (`catalystLocalStorage`, with
`PRAGMA user_version = 1`). `scripts/e2e/run-ios.sh`, `run-android.sh` and
`run-cloud.sh` resolve the device and Maestro binary, seed, and run the eight
flows in order; package scripts expose them as `e2e:ios`, `e2e:android` and
`e2e:cloud`. `.github/workflows/ci.yml` gained a `native-ux` job: prebuild
Android, build the debug APK, install Maestro 2.14.0, start Metro, boot an API
36 `pixel_6` x86_64 emulator, install the APK and call `run-android.sh`.

**Results.**

- **iOS** — iPhone 15 Pro simulator `B9E127BC-5933-4059-9910-FF456ECB8E21`
  (iOS 17.2), debug build `/tmp/ntt-ios-derived/.../NinetoThree.app`, Metro on
  8081, Maestro 2.14.0. Two consecutive full runs after the final flow edit
  passed **8/8** each (3m15s and 3m21s); per-flow times about 14s, 39s, 28s,
  45s, 13s, 38s, 14s and 10s.
- **Android** — `Pixel_8_API_36` emulator (`emulator-5554`), debug APK
  `apps/mobile/android/app/build/outputs/apk/debug/app-debug.apk`, Metro
  reached through `adb reverse tcp:8081 tcp:8081`. Two consecutive full runs
  passed **8/8** each (3m29s and 3m30s); per-flow times about 13s, 34s, 32s,
  1m2s, 10s, 35s, 11s and 13s.
- The flow runner scripts were exercised end to end against the same
  devices: `pnpm --filter @ninetothree/mobile e2e:android` passed **8/8** in
  3m26s, and `e2e:ios` auto-picked the booted simulator with the app installed
  and passed **8/8** in 3m14s.

**A simulator tap drop, not an app bug.** After a cold launch, Maestro's
synthetic tap on a tab sometimes never fired React Navigation's `tabPress`.
Temporary `console.log` calls in `app/(tabs)/_layout.tsx` (removed) showed no
event and no pathname change on the failing runs, while isolated tab probes
passed 5/5, and Metro showed no error. `subflows/open-tab.yaml` wraps the tap
and its `screen-*` wait in Maestro's `retry` command (`maxRetries: 3`), which
made both suites stable across repeated runs. This is a harness workaround,
not a navigation fix; if a flow still fails, its hierarchy should be read
before assuming the app is fine.

**CI run.** The GitHub-hosted `ubuntu-latest` runner has no accessible
hardware accelerator by default, so the first `native-ux` run (49618918901)
let `android-emulator-runner` pass `-accel off` and Android Emulator 37.3.10
refused to start (`Software CPU emulation (-accel off) is not supported`). The
workflow now enables `/dev/kvm` with a udev rule and passes `-no-snapshot`. On
run 49627032286 the job passed: emulator booted in about 1m36s, all **8/8**
flows passed in 8m17s (Today 54s, Week 1m19s, Shelf 1m44s, Library 2m2s,
Together 33s, Settings 42s, Sign in 34s, Safety 28s), job total 26m52s. Each
run builds the debug APK from scratch (~25m); the job timeout is 45 minutes.

**Limits.** Onboarding is the #157 skeleton, so every run is seeded; no real
Google or Apple sign-in round trip happened (no client ids configured); only
debug builds against Metro ran, not release builds; no physical device, folded
posture or push delivery. The iOS suite is local-only because GitHub's macOS
runners do not offer nested virtualization for a practical simulator run. The
Maestro Cloud runner was not executed (no API key) and, by design, cannot seed
local storage, so a stock build stops at onboarding until #157 is complete.

---

## 92. A connect timeout or TLS hiccup is not a broken link (issue #188)

**What was wrong.** `scripts/check-links.mjs` read only `error.message` — always
"fetch failed" for an undici network error — when deciding whether a failure
was silent, and retried with curl only for a hand-written `dropped` set.
Undici puts the real reason in `error.cause`; a connect timeout
(`UND_ERR_CONNECT_TIMEOUT`, "Connect Timeout Error") or a TLS handshake error
therefore fell through to `unreachable` and failed the Links job. On #187
three consecutive Links runs failed on a different pair of hosts each time
(`bradleymethod.com`, `daddyup.app`; the middle run also caught a real 500 from
`mambaby.com`), and all of them answered 200 from a laptop and from the next
run.

**The change.** The error detail now includes the cause message and code.
Dropped sockets, timeouts and TLS handshake failures are treated as
transient: the URL is retried with curl (first as a browser, then as curl), and
if curl fails too it is reported as "could not be checked from here" instead
of failing the pull request. A refused connection or a missing name is still a
real dead link. A 5xx still fails a pull request: the host did answer, and it
said its own page was broken — `mambaby.com` was returning a database error
from its origin and recovered within minutes. The printed reason now carries
the cause (`fetch failed: Connect Timeout Error`), so the next failure is
diagnosable from the log.

**What it does not prove.** The script has no unit test of its own, so this is
covered by the local run (299 links, none broken, none moved, 6 bot-protected)
and by the next Links CI run, not by a fixture. The weekly `--strict` run still
fails on a URL that never answered, so a host that stays down for a week is
still opened by a person.

---

## 93. A 503 maintenance page is not a broken link (issue #190)

**What happened.** On 2026-12-15 `https://www.mambaby.com/` (entry
`mam-baby`) began answering `503 Service Unavailable` with "Our online shop
is undergoing some technical improvements and will be back shortly" — a
planned-maintenance page, not a dead link. It stayed there for over an hour
and failed the `Links` job on PR #187 and on the `main` push run
49663411325, neither of which touched that link. While the change was being
tested, `acf.gov/ohs` and `acf.gov/occ` also started serving a Drupal "Site
under maintenance" 503.

**The change.** `scripts/check-links.mjs` already retries a 5xx twice. A 503
that survives the retries is now classified `unchecked`, the same bucket as a
timeout or a dropped socket: printed as `TMP 503` with the reason
`503 Service Unavailable (maintenance or temporarily closed)`, it does not
fail a pull request, and `--strict` still fails on it so a host that stays
closed for a week is handed to a person by the Monday run. A 500, 502 or 504
still fails a pull request: those say the page broke, not that the shop is
temporarily closed. No content link was changed for the outage.

**What the runs showed.** During the outage, `node scripts/check-links.mjs`
reported 299 links checked, none broken, none moved, 3 not confirmed
(`mambaby.com`, `acf.gov/ohs`, `acf.gov/occ`) and exited 0;
`node scripts/check-links.mjs --strict` printed the same three as must be
checked by hand and exited 1. The next Links run on PR #187 and the weekly
run are the CI evidence.

**What it does not prove.** The script has no unit test of its own (§92), so
this is covered by the run against the live outage rather than a fixture. It
cannot tell a planned maintenance window from a shop that has permanently
closed; the weekly `--strict` run is the backstop for that.

---

## 94. Phone viewports, pixel baselines and story interactions on the web (issue #182)

**What was added.** The Playwright config now has four browser projects
running the same journey and accessibility suites against the local build:

- `chromium` — Desktop Chrome, 180 tests.
- `mobile-iphone` — WebKit at an iPhone 14 viewport with touch, 80 tests.
- `mobile-pixel` — Chromium at a Pixel 7 viewport with touch, 80 tests.
- `visual` — 390×844 screenshots of nine screens (onboarding, today, week,
  library, shelf, together, settings, safety, sign-in), pinned clock, locale,
  timezone, light scheme and reduced motion, `maxDiffPixelRatio: 0.002`.
  Snapshot files are platform-suffixed, so macOS and Linux each keep their own
  baselines.
- `storybook` (already running) gained interaction tests for Dialog focus
  return, the help drawer, Tabs (click and arrow keys), Checkbox, RadioGroup
  and Toast: 136 tests in total.

**Two defects the wider run found, both fixed.**

- `packages/ui/src/primitives/Dialog.tsx`: a controlled dialog opened by a
  plain button returned focus to `<body>` on close instead of to the button.
  It now remembers the active element as it opens and hands focus back in
  `onCloseAutoFocus` if that element is still connected.
- `apps/web/src/components/OnboardingFlow.tsx`: finishing onboarding pushed to
  `/today` and the redirect effect then replaced the URL a second time,
  cancelling whatever the parent (or the next test step) had started. A
  `finished` ref stops the second navigation.

**Test-only adjustments.** `tabKey()` in `e2e/helpers.ts` presses `Alt+Tab` on
WebKit/macOS because Safari skips buttons unless full keyboard access is on;
Chromium and Linux WebKit reach controls with `Tab`. Journey and a11y specs
wait for `/today` (and for network idle on week pages) so WebKit's report of a
cancelled prefetch is not counted as a page error. A later CI run on Linux
WebKit caught two more races in the tests themselves: the skip-link walk now
waits for `/week`'s client redirect to land before visiting the same URL, and
the week-page error check ignores WebKit's `?_rsc=` "access control checks"
message from a cancelled Next.js prefetch.

**What was checked.**

- `playwright test --project=chromium --project=mobile-iphone --project=mobile-pixel --project=visual`:
  **349 passed, 8 skipped** (chromium 180, mobile-iphone 80, mobile-pixel 80,
  visual 9), 0 failed. The 8 skips are the `evidence.spec.ts` screenshot
  walkthroughs, which stay opt-in.
- WebKit and Chromium ran on macOS locally. The Linux visual baselines were
  generated on the CI runner by a temporary push-triggered workflow, downloaded
  as artifacts and committed with the workflow removed; the E2E CI job now
  installs both Chromium and WebKit and runs all three browser projects plus
  `visual`.
- Storybook: `playwright test --project=storybook` — 136 passed.
- `packages/ui`'s unit tests cover the new Dialog focus-return case.

**What it does not prove.** WebKit on Linux is not Mobile Safari on a physical
iPhone, and Chromium at a Pixel viewport is not Chrome on Android: no physical
device, no real Safari, no browser-specific behaviour beyond viewport, touch
and engine. Axe catches rule violations, not whether the copy is
understandable or announced well by a screen reader. No usability study or
moderated session has been run. Visual baselines are per OS; Windows would
need its own.

---

## 95. Coverage ratchet and the UX coverage matrix (issue #183)

**What was built.** `docs/UX_COVERAGE.md` is a checked matrix, not a report.
It lists 48 web routes (30 pages and 18 API handlers) and 21 mobile route
modules, each with eight state columns — first run, returning, empty, loading,
error, offline, emergency and folded — for 552 cells. Every cell cites a
legend entry (`<id>-unit`, `<id>-playwright`, `<id>-visual` or
`<id>-maestro`) or says `n/a — reason`. There are 61 legend entries: 26 for
the web layers, 27 for the mobile route, screen, content and fold suites, and
8 for the Maestro flows. `scripts/check-ux-coverage.mjs`
(`pnpm ux:coverage:check`) walks the route files on disk, parses the legend and
tables, and fails on a missing or duplicate route, an empty or uncited cell, an
unknown legend id, a legend entry whose test file does not exist, or a missing
Maestro flow. The Verify job runs it after `pnpm test`.

**Web suite.** `apps/web/vitest.config.ts` now includes `src/app/**` alongside
the existing includes, with thresholds of 99% statements, 99% functions, 95%
branches and 99% lines. Added tests cover route handlers against real SQLite
and mocked database failures, static server pages and metadata, interactive
client pages and their error/loading branches, session/bearer handling and
Dashboard household, share and reminder-dismiss controls. Result on this
machine: **87 files, 1,119 tests**, 99.25% statements, 96.73% branches, 99.72%
functions, 99.25% lines. Lint and typecheck are clean.

- **Defect found and fixed.** `/settings` rendered "One moment." forever when
  the stored profile had no birth date, because the ready guard also required
  a stage input and fell back to the loading copy whenever that input was
  missing. The route test in `src/app/interactive-pages.test.tsx` covers an
  onboarded profile with no birth date.

**Mobile suite.** `apps/mobile/vitest.config.ts` includes `app/**/*.{ts,tsx}`
now, so the route modules themselves are measured, with thresholds of 99.9%
statements, 96.5% branches, 99.6% functions and 99.9% lines. Eleven route test
files render every one of the 21 route modules through the real screens, store
adapter and domain model: today, week, library, shelf, settings, together,
triage, appointments, history, updates, read index/article, search, safety,
sign-in, onboarding and the layouts. Result: **48 files, 548 tests**, 99.91%
statements, 97.09% branches, 99.69% functions, 99.91% lines. Lint and
typecheck are clean.

- **Defects found and fixed.** Settings used to replace the whole stored
  profile object on each field edit instead of merging one field
  (`writeField` from `@ninetothree/rules`); Lens steps on the week screen
  never expanded because their state lived outside `LensBlock`; and the read
  route carried dead handlers with wider props than the screen uses.
- **Maestro cells.** The matrix's `-maestro` references point at the eight
  flows under `apps/mobile/.maestro/` added and verified in #181 (§91).

**What it does not prove.** The remaining uncovered branches are defensive or
unreachable in the current UI: guards in `today`, `week`, `read`, `safety`,
`search` and `routes`; the external-link arm in `app/search.tsx` (the index
only emits internal hrefs); the unused `onOpenTogether` handler in
`today.tsx`; and error arms in components with no network path. Onboarding
remains the #157 skeleton and its cells say so. The folded column records
`n/a — single-column screen; fold layout untested` for every mobile screen
except Today, Week, Library and Triage, which have real width-mode tests. A
cell marked `n/a` is an explicit gap, not coverage. No real-device,
screen-reader or usability study is claimed here; see §94 for the browser
layers and §91 for the device runs.

---

## 96. Remaining mobile parity gaps closed (issue #193)

**What was built.** The last code gaps recorded in §95 are closed.

- **Mobile onboarding is real.** `apps/mobile/src/onboarding-screen.tsx` now
  carries the same flow, copy and persistence as the web
  `OnboardingFlow.tsx`: who is reading (parent or partner), the stage
  question, the expected date with the 28-week shortcut, the draft with
  feeding and triage answers, country detection and the summary. Finishing
  saves the profile and pushes to `/today` exactly once. The skeleton and
  `skeleton-screen.tsx` are gone and `app/onboarding.tsx` renders the real
  screen. 28 tests cover the walk, and the screen is at 100% statements,
  branches, functions and lines. The parity manifest now marks
  `/onboarding` full parity and checks its nine blocks in render order.
- **Country helpers are shared.** `countryFromTimeZone`,
  `countryFromLanguage`, `detectCountry`, `countryName` and `isCovered`
  moved from `apps/web/src/lib/country.ts` into
  `packages/domain/src/country.ts` with their own tests, so both clients
  detect and name a country through one implementation.
- **Every mobile screen takes a fold layout.** The ten screens that did not
  forward a `layout` prop now do, and `apps/mobile/src/foldables.test.tsx`
  renders all sixteen phone screens at 320, 390, 700, 900 and 1100 dp and
  asserts nothing crosses the crease at each width.
- **The dead external search arm is gone.** `SearchRow.external`, the
  external-link branch in `app/search.tsx` and the external accessibility
  hint were unreachable because the search index only emits internal hrefs.
  The search tests now assert every result href is internal.

**Suites and floors.** On this machine: domain 16 files, 248 tests; web 86
files, 1,105 tests, 99.25% statements, 96.67% branches, 99.72% functions,
99.25% lines (floors 99/99/95/99); mobile 49 files, 575 tests, 99.98%
statements, 97.36% branches, 99.71% functions, 99.98% lines, with the phone
floors raised to 99.95% statements, 97.3% branches, 99.7% functions and
99.95% lines. `pnpm ux:coverage:check` passes with 48 web routes, 21 mobile
screens, 552 state cells and 62 legend entries; the folded column now cites
the fold suite on every phone screen and `/onboarding` cites the unit suite.

**What it does not prove.** The remaining gaps are no longer dead code but
things a test environment cannot stand in for: real devices and screen
readers, real Safari, a sign-in round-trip with live Google and Apple
credentials, browser states for API handlers, and the moderated usability
work. The launch remains the #51 beta with real parents.

---

## 97. A beta feedback form without analytics (issue #195)

**What was built.** The code-able half of the #51 beta now exists: a signed-in parent can tell the team what worked, and the owner can read it.

- **Form and route.** `/feedback` is a server page rendering `FeedbackForm`. A signed-out visitor gets a sign-in link and a mailto fallback instead of a form that would fail. A signed-in parent writes a required note (1–4,000 characters), may add a 1–5 score, and may name the part of the guide they mean; if they leave that blank, the form attaches the stage label from their local state. Settings links to the page.
- **Storage and rules.** Migration `0011_feedback` adds `feedback` with `user_id` cascading from `users`, a nullable rating check (1–5), a message length check (1–4,000), an optional stage label (up to 80 characters) and `feedback_user_time_idx`. RLS is enabled and forced with `feedback_self`, self-only on both read and write. `addFeedback`, `listFeedback`, the account export and its CSV section all go through the same scope; a partner cannot read a note.
- **API.** `POST /api/feedback` requires a session (401), validates the JSON with the shared Zod contract (400 on malformed input), stores the row and returns 201 with the new id and timestamp. There is no `GET`: reading across accounts is the owner's CLI job, not a browser endpoint.
- **Operator CLI.** `pnpm db:feedback [--json] [--limit N]` lists notes newest first with the parent's email. It uses `DATABASE_URL` and, like `db:purge`, runs unscoped as the connection owner.
- **Policy and coverage.** `/privacy` now says that a feedback note, its score and any named stage are kept with the account, are included in export, and are deleted with the account. No analytics, tracking or third-party script was added. The parity manifest marks `/feedback` web-only with a reason, and `docs/UX_COVERAGE.md` adds rows for the page and the API route.

**Suites and gates.** On this machine: db 11 files, 234 tests, 100% coverage; contracts 8 files, 56 tests, 100%; parity 26 tests; web 87 files, 1,113 tests, 99.27% statements, 96.74% branches, 99.73% functions, 99.27% lines (above the 99/99/95/99 floors). `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and `pnpm ux:coverage:check` (50 web routes, 21 mobile screens, 568 state cells, 63 legend entries) pass. The route and form tests cover signed-out, loading, full and minimal payloads, automatic stage attachment, validation failures, 401/500 alerts and the reset after sending.

**What it does not prove.** The CLI has not been run against the live Neon database — only `DATABASE_URL`-less behavior is local, and its query follows the existing unlogged `db:purge` pattern. The new a11y checks for `/feedback` are in the Playwright suite and were not run locally; CI runs them. The beta itself is still human work: recruiting 20 parents, the two-week run, the weekly check-in and the ten interviews remain in #51. The weekly sender and scheduler were deliberately not added: the server cannot see a parent's locally stored stage, and there is no production mail transport configured.

---

## 98. Onboarding survives a date typed one key at a time (issue #197)

**What was fixed.** The Release iOS app crashed on the onboarding date step because the screen rendered a stage calculation on every keystroke.

- **Root cause.** `Onboarding` computed `feedingBand(date, today)` while the free-text date field held a partial string. Typing the first character `"2"` passed it to `ageInMonths` → `toUtcDate("2")` in `packages/rules/src/stage.ts`, which threw `Invalid date: 2`. Debug showed a LogBox render error; Release aborted with `EXC_CRASH (SIGABRT)` in the TurboModule queue. The physical-device crash reports are dated 2026-12-17 13:11.
- **Shared validation.** `isIsoDate` and a private `parseIsoDate` now live in `packages/rules/src/stage.ts`; a value must match `YYYY-MM-DD` and round-trip as a real calendar date (so `2026-02-31` and overflow months fail). `toUtcDate` uses the same parser and still throws for callers that pass a bad date. `stageInput` in `packages/domain/src/selectors.ts` returns `null` unless the stored due or birth date is valid.
- **Screens.** Mobile onboarding no longer computes a feeding band or starting month for an invalid date, shows `Use a full date in YYYY-MM-DD format.` while the field is partial or impossible, and disables Continue and Show me until the date is real. The same guard covers a saved draft that never finished. Mobile settings holds a local date draft and only writes valid dates to the store. Appointment `canSave` requires a real ISO date. Web onboarding mirrors the guard and error message. The `StartingAt` summary shows `Not set` for an invalid saved date instead of throwing.
- **Tests.** `packages/rules/src/stage.test.ts` covers `isIsoDate` for real leap dates, partial input, impossible dates and rollover; mobile tests type `"2"`, `"2026-02-31"` and a valid date in onboarding, keep a half-typed date out of settings, and reject partial/impossible appointment dates; web tests cover an unfinished saved draft, an impossible saved date and invalid `stageInput`.

**Suites and gates.** On this machine: rules 5 files, 178 tests, 100% statements/branches/functions/lines; domain 16 files, 248 tests; web 87 files, 1,116 tests, 99.27% statements, 96.76% branches, 99.73% functions, 99.27% lines (above 99/99/95/99); mobile 49 files, 578 tests, 99.98% statements, 97.38% branches, 99.71% functions, 99.98% lines (above 99.95/97.3/99.7/99.95). `pnpm typecheck`, `pnpm lint` and `pnpm ux:coverage:check` pass.

**Device and simulator.** On the iPhone 15 Pro iOS 17.2 simulator, a Maestro flow against the Release build (embedded JS bundle, not Metro) typed `"2"`, saw the inline date error without crashing, completed `2024-01-01`, saw the error clear after dismissing the keyboard, advanced through onboarding and reached Today. A Release build was also installed and launched on the physical iPhone 17 Pro Max; entering a date there was not automated because the ad hoc XCUITest runner is not trusted on the device and Maestro cannot drive a physical iPhone.

**What it does not prove.** The simulator check confirms the embedded Release bundle on one iOS version and simulator; the physical-device check confirms the Release build installs and launches but did not exercise date entry on hardware. Screen-reader users and the Playwright suite were not re-run locally for this fix; CI runs the full gates.

---

## 99. Honest mobile sign-in states (issue #199)

**What was built.** The Together tab's signed-out button opens `/signin`, where
Google and Apple previously collapsed every failure into "Closed without
signing in." The mobile auth layers now keep failure kinds distinct:

- `ProviderOutcome` is `token`, `cancelled`, or `unavailable`. Missing Google
  client IDs, prompt errors, Google success without an `id_token`, and Apple
  errors other than `ERR_REQUEST_CANCELED` are `unavailable`; only a closed
  sheet is `cancelled`.
- `exchange` returns `ok`, `unconfigured`, `unreachable`, or `refused`. A 503
  whose JSON says `error: "not-configured"` is `unconfigured`;
  a failed fetch is `unreachable`; a 401/429 or malformed body is `refused`.
- `AuthScreen` renders specific copy for Google unavailable, Apple unavailable,
  server not configured, and server unreachable; it keeps the existing
  `cancelled` and `refused` lines and keeps both provider buttons visible for
  the Maestro flows.
- `apps/mobile/app.json` includes `expo-apple-authentication`, whose prebuild
  plugin writes `com.apple.developer.applesignin`. A new config plugin,
  `apps/mobile/plugins/withGoogleIosScheme.js`, adds the reversed iOS Google
  client ID scheme to `CFBundleURLTypes`, and `useConfiguredGoogle` passes that
  scheme as the native `:/oauth2redirect` URI when the client ID is present.

**Tests.** Targeted Vitest for `auth.test.ts`, `auth-providers.test.tsx`,
`auth-screen.test.tsx` and `app-signin.test.tsx` passes (37 tests), covering
provider outcome mapping including Apple cancel vs error, Google response types,
the iOS redirect helper, missing Google, configured Google success/cancel/error
and absent request, exchange 503/unreachable/refused/malformed bodies, all new
screen phases and route mappings. Full `pnpm test` (mobile 49 files, 594
tests, 99.98% statements / 97.39% branches / 99.71% functions / 99.98%
lines), `pnpm typecheck`, `pnpm lint`, `pnpm format:check` and
`pnpm ux:coverage:check` pass after rebasing onto `main`.

**Prebuild check.** `expo prebuild --platform ios --no-install` with a synthetic
`EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` generated an entitlements file containing
`com.apple.developer.applesignin` and an `Info.plist` URL scheme
`com.googleusercontent.apps.<id>`. The generated `ios/` directory was removed
after inspection.

**What it does not prove.** There were no Google or Apple client credentials, no
Apple developer team capability, and `ninetothree.com` did not resolve from this
environment, so no live provider prompt or exchange round trip was performed.
The exact Google native token exchange (`expo-auth-session` code flow with PKCE)
against a real iOS client remains unverified until credentials exist; the UI now
tells the person which external piece is missing instead of silently cancelling.

## 100. Apple sign-in is opt-in, and free builds carry no paid entitlements (issue #202)

**What was built.** Phone sign-in is Google-only unless a build explicitly
opts in to Apple:

- `appleSignInAvailable(platform, enabled)` in `auth-providers.ts` returns true
  only for iOS with `EXPO_PUBLIC_APPLE_SIGN_IN=1`. The hook reads the build-time
  flag, and `AuthScreen` hides the Apple button and drops the Apple copy when
  it is false.
- `apps/mobile/plugins/withAppleSignIn.js` removes
  `com.apple.developer.applesignin` unless `EXPO_PUBLIC_APPLE_SIGN_IN=1`. It
  must strip the entitlement because `expo-apple-authentication` still
  auto-applies its prebuild plugin while the package is installed, even though
  it is no longer listed in `app.json`.
- `apps/mobile/plugins/withUniversalLinks.js` adds
  `com.apple.developer.associated-domains` only when
  `EXPO_PUBLIC_UNIVERSAL_LINKS_DOMAIN` is set. `ios.associatedDomains` moved
  out of `app.json`, so an unregistered domain no longer puts a paid
  capability into a local build.
- `.maestro/07-sign-in.yaml` now always asserts that the Apple controls are
  absent; `.env.example` and `RUNBOOK.md` document both opt-in switches.

**Tests.** Targeted Vitest passes: `auth-providers.test.tsx` (7),
`auth-screen.test.tsx` (10), `app-signin.test.tsx` (9), and the two plugin
suites (4), covering the provider gate and the entitlement add/strip
behaviour. `pnpm --filter @ninetothree/mobile typecheck` and `lint` pass.
Full `pnpm test` passes (11 tasks; mobile 51 files, 599 tests, 99.98%
statements / 97.39% branches / 99.71% functions / 99.98% lines),
`pnpm typecheck`, `pnpm lint`, `pnpm ux:coverage:check` and `pnpm store:check`
pass, and Prettier passes over the tracked project files and the new plugin
files.

**Prebuild check.** `expo prebuild --platform ios --no-install` with neither
flag generated an empty entitlements dictionary. With
`EXPO_PUBLIC_APPLE_SIGN_IN=1` and
`EXPO_PUBLIC_UNIVERSAL_LINKS_DOMAIN=ninetothree.com`, the generated file
contained `com.apple.developer.applesignin` and
`com.apple.developer.associated-domains`. The generated `ios/` directory is
gitignored.

**What it does not prove.** There are still no Google OAuth client credentials
and no live backend, so Google sign-in remains unavailable in a build until
those are configured; Apple sign-in remains untested because the Apple
Developer Program membership is not active. No App Store or Play submission
was attempted.

## 101. The app icon and splash artwork exist and are wired into both native builds (issue #206)

**What was built.** `apps/mobile/assets/` now carries the brand mark in three
rendered forms: `icon.png` (1024×1024 opaque clay `#9a5238` with the paper clock,
no alpha), `adaptive-icon.png` (transparent paper clock on the clay background
for Android adaptive icons) and `splash-icon.png` (transparent rounded clay tile
with the clock, used for both light and dark splash). `app.json` points
`icon`, `ios.icon` and `android.icon` at `icon.png`, sets
`android.adaptiveIcon` to `adaptive-icon.png` over `#9a5238`, and passes
`splash-icon.png` to `expo-splash-screen` in the light and dark blocks.

**Tests.** `src/app-assets.test.ts` reads `app.json` and the PNG headers and
asserts every target points at a real 1024×1024 PNG, the icon is RGB with no
alpha, the adaptive and splash assets carry transparency, and the splash still
has its paper/dark backgrounds. `pnpm --filter @ninetothree/mobile lint`,
`typecheck` and the targeted Vitest run pass.

**Prebuild check.** `expo prebuild --platform ios --no-install` generated
`ios/NinetoThree/Images.xcassets/AppIcon.appiconset/App-Icon-1024x1024@1x.png`
(1024×1024, `hasAlpha: no`) and `SplashScreenLogo.imageset` image and
`dark_image` sets at 1×/2×/3× (120/240/360 px). `expo prebuild --platform
android --no-install` generated adaptive and round `mipmap-*/ic_launcher*`
webp assets plus light and dark `splashscreen_logo.png` drawables. Both native
directories are gitignored.

**What it does not prove.** The icon and splash have not yet been seen on a
physical home screen or in a rebuilt release build; that is verified with the
device rebuild after merge. Store screenshots and store submissions remain
outstanding.

## 102. The background walk follows the parent onto iOS and Android (issue #208)

**What was built.** The web's walking illustration is no longer web-only. The
pure walk math and route→theme mapping moved from `apps/web/src/components/`
into `@ninetothree/tokens/raising` (exported as `@ninetothree/tokens/raising`),
so the web overlay and the mobile overlay call the same `raiseProgress`,
`raiseSpan`, `walkFrame`, `walkOffset`, `FRAMES`, `FRAME_FADE_MS` and
`themeForPath`. The 20 PNG frames from `apps/web/public/art/` were copied
byte-for-byte to `apps/mobile/assets/art/` and are imported statically in
`src/raising-art.ts` (with `imageSource()` normalising Metro numeric asset
ids and web string URLs). `packages/ui-native/src/raising-scroll.tsx` adds a
`RaisingScrollSource`, provider and hook; `Screen` reports its layout height
and scroll offset into it. `apps/mobile/src/raising-figure.tsx` is the native
overlay: route theme, 7% ink tint via `Image` `tintColor`, four `Animated`
layers crossfading over 320ms, scroll-driven rAF easing with snapping, reset
to frame 0 for reduced motion, hidden for app contrast `more` or OS high
contrast/darker colours, hidden on `/safety`, `/triage` and `/print`, and
hidden from assistive technology with `pointerEvents="none"`. `app/_layout.tsx` wraps the root stack in the provider and overlay; `BootSplash`
intentionally stays plain.

**Tests.** `packages/tokens` passes 41 tests in 3 files with 100%
statements/branches/functions/lines (23 in `raising.test.ts`). `packages/ui-native`
passes 13 files / 88 tests with coverage thresholds met (`raising-scroll.tsx`
100% across all metrics). `apps/mobile` passes 53 files / 615 tests with
99.98% statements / 97.5% branches / 99.72% functions / 99.98% lines, including
13 new overlay tests (theme swaps, hidden routes/contrast/OS settings, missing
and failing queries, late answers after unmount, subscription cleanup, reduced
motion, scroll easing/snap, cancellation, asset-source normalisation) and a
byte-for-byte asset parity test in `src/app-assets.test.ts`. Web tests pass
after the math move (the shared math tests now live in tokens), and web
typecheck/lint pass. Mobile lint/typecheck, ui-native lint/typecheck,
`pnpm tokens:check`, `links:check`, `ux:coverage:check`, `store:check`,
`content:validate`, `content:registry:check`, `content:indexes:check` and
Prettier on the changed files were run. `bundle:check` could not validate
locally because `apps/web/.next` belongs to the running dev server and has a
dev manifest; CI's production build is the check for it.

**What it does not prove.** The overlay has not yet been seen on a physical
iPhone or Android device from a rebuilt release; react-native-web tests prove
the element tree, animation state and accessibility props, not pixels or
native `Image` tinting. The visual check happens in the device rebuild after
merge. Store screenshots and store submissions remain outstanding.
