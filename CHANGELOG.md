# Changelog

What changed, in the order it changed. Every entry links to the section of
[`EVIDENCE.md`](EVIDENCE.md) that records how it was verified.

This file starts at the week card (#18). Everything before it is in the git
log and in `EVIDENCE.md` §1–§20; it is not reconstructed here, because a
changelog written after the fact from memory is a changelog nobody can trust.

## Unreleased

### Apple sign-in is opt-in, and free builds carry no paid entitlements (#202)

- Phone sign-in now shows Google only unless a build sets
  `EXPO_PUBLIC_APPLE_SIGN_IN=1`. iOS no longer offers a dead Apple button, and
  the sign-in copy drops the Apple mention when that button is hidden.
- `apps/mobile/plugins/withAppleSignIn.js` strips the
  `com.apple.developer.applesignin` entitlement that
  `expo-apple-authentication` adds automatically when the opt-in is absent.
  `apps/mobile/plugins/withUniversalLinks.js` adds
  `com.apple.developer.associated-domains` only when
  `EXPO_PUBLIC_UNIVERSAL_LINKS_DOMAIN` is set. A free personal Apple team can
  now prebuild and install the default Google-only app.
- `EVIDENCE.md` §100.

### Honest mobile sign-in states (#199)

- The phone's Google and Apple buttons no longer report "Closed without
  signing in" when a provider is missing, errored, or the server cannot be
  reached. Provider prompts return token/cancelled/unavailable; the exchange
  separates 503 `not-configured` and network failure from refusal, and the
  sign-in screen says which case applies.
- `app.json` now applies `expo-apple-authentication` during prebuild, and a
  small config plugin adds the reversed Google iOS client ID URL scheme when
  `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` is present. iOS prompts use the matching
  `:/oauth2redirect` URI.
- No credentials or bypass login were added: a real round trip still requires
  Google/Apple client IDs, Apple's Sign in with Apple capability, server
  audience variables and a reachable HTTPS backend.
- `EVIDENCE.md` §99.

### Onboarding date crash (#197)

- Fixed the Release iOS crash when the birth or due date was typed one key at
  a time. `isIsoDate` in `packages/rules` now requires a real calendar date,
  and onboarding, settings and appointments compute stage and feeding data
  only from valid dates. An inline message explains the `YYYY-MM-DD` format
  and blocks Continue until the date is real.
- Added regression tests across rules, domain, mobile and web, including
  partial input, impossible dates and unfinished saved drafts.
- `EVIDENCE.md` §98.

### Beta feedback form (#195)

- Added `/feedback`, a signed-in form for beta notes with an optional 1–5
  rating, the parent's current stage attached automatically and a link from
  Settings. Signed-out visitors get sign-in and email links instead.
- Added `feedback` (migration `0011`) with self-only RLS, cascade on account
  deletion, account export and CSV inclusion, plus `POST /api/feedback` with
  shared Zod validation.
- Added `pnpm db:feedback` for the beta owner to read submissions. No
  analytics or tracking was added; the privacy page discloses the note.
- `EVIDENCE.md` §97.

### Remaining mobile parity gaps (#193)

- The phone has the real onboarding flow now — same questions, draft,
  feeding and triage answers, country and summary as the web — at 100%
  coverage, and the #157 skeleton is gone.
- Country detection and naming live once in `packages/domain`, shared by the
  web app and the phone.
- Every mobile screen accepts a fold layout, and the crease suite renders
  all sixteen at five widths from 320 to 1100 dp.
- Removed the unreachable external-link arm from phone search; every result
  href is internal.
- Phone coverage floors raised to 99.95/97.3/99.7/99.95 with 99.98% measured
  statements; `docs/UX_COVERAGE.md` now cites a test in every folded cell.
  `EVIDENCE.md` §96.

### Coverage ratchet and the UX coverage matrix (#183)

- `docs/UX_COVERAGE.md` maps every web route (48, pages and API handlers) and
  every phone screen (21) to the eight states a parent can meet — first run,
  returning, empty, loading, error, offline, emergency and folded — with
  552 state cells citing 61 legend entries. `pnpm ux:coverage:check` is a gate
  in CI: a new route without a row, an empty or uncited cell, a missing test
  file or an unknown legend id fails the build. `EVIDENCE.md` §95.
- The web suite now measures `src/app/**` as well as `src/lib` and components:
  87 files, 1,119 tests, 99.25% statements, 96.73% branches, 99.72% functions
  and 99.25% lines (thresholds 99/95/99/99). It found and fixed a Settings page
  stuck on "One moment." when a profile had no birth date.
- The mobile suite measures `app/**` routes too: 48 files, 548 tests, 99.91%
  statements, 97.09% branches, 99.69% functions and 99.91% lines (thresholds
  99.9/96.5/99.6/99.9). It found and fixed Settings overwriting profile fields
  instead of merging them, Lens steps that never expanded, and dead read
  handlers.
- Not proved: the remaining defensive branches listed in §95, the #157
  onboarding skeleton, fold layouts on screens without a fold row, browser
  states for API handlers, and real-device or screen-reader walks.

### Phone viewports, pixel baselines and story interactions on the web (#182)

- Playwright now runs the journey and accessibility suites on an iPhone 14
  viewport in WebKit (`mobile-iphone`) and a Pixel 7 viewport in Chromium
  (`mobile-pixel`), adds nine 390×844 pixel baselines (`visual`) with pinned
  clock, locale, timezone and reduced motion, and the Storybook suite gained
  interaction tests for Dialog, the help drawer, Tabs, Checkbox, RadioGroup and
  Toast. CI installs WebKit and runs all three browser projects plus `visual`.
- A controlled `Dialog` now returns focus to the button that opened it instead
  of `<body>`.
- Finishing onboarding no longer navigates to `/today` twice and cancels the
  parent's next action.
- `EVIDENCE.md` §94 records the runs (349 passed, 8 skipped; Storybook 136
  passed) and the limits: no physical devices, no real Safari, no usability
  study.

### A 503 maintenance page does not fail the link check (#190)

- `scripts/check-links.mjs` treats a 503 that survives the usual retries as
  "could not be checked from here" instead of a broken link, so a vendor's
  planned maintenance window no longer blocks every pull request. The weekly
  `--strict` run still fails on it; 500, 502 and 504 still fail. `EVIDENCE.md`
  §93.

### A connect timeout or TLS hiccup is not a broken link (#188)

- `scripts/check-links.mjs` now classifies a dropped socket, a connect
  timeout and a TLS handshake failure as transient, reads the real reason from
  `error.cause` and retries the URL once with curl before giving up. If curl
  fails too the URL is reported as "could not be checked from here" rather
  than failing a pull request; a refused connection or missing name is still a
  dead link, and a 5xx still fails. `EVIDENCE.md` §92.

### The link checker treats an FDA 401 as a bot wall (#185)

- `scripts/check-links.mjs` classified a `401` from a `BOT_PROTECTED` host as
  `broken`, so the Links job failed on two `www.fda.gov` recall URLs that
  answer `200` in a browser and had started answering `401` to the GitHub
  runner. A `401` from a listed host is now `bot-protected`, like `403` and
  `429`; a `401` from any other host still fails. `EVIDENCE.md` §90 records
  the local run (299 links, none broken).

### Native UX flows run on iOS and Android (#181)

- Eight Maestro 2.14.0 flows in `apps/mobile/.maestro/` cover the returning
  parent from a cold launch: Today at Week 28, the week pack's Done/Undo and
  Pin/Unpin, Shelf filters and empty states, Library search and filters,
  Together's signed-out state into Sign in (Google on both platforms, Apple on
  iOS only), Settings, and Safety's 911, Poison Control and 988. Every step is
  addressed by an existing `testID`; the week's step actions and tab buttons
  gained ids where none existed.
- `scripts/e2e/seed-returning-parent.mjs` writes the app's two storage keys
  straight into an iOS simulator's AsyncStorage manifest or an Android
  emulator's SQLite store, so the flows start at Week 28 while onboarding
  remains the #157 skeleton.
- Runnable scripts (`e2e:ios`, `e2e:android`, `e2e:cloud`) and a `native-ux`
  CI job that builds the debug APK and runs the suite on an API 36 emulator.
  Both platforms passed 8/8 twice; iOS is local-only because of macOS runner
  cost. `EVIDENCE.md` §91 records the runs, the intermittent simulator tap
  drop and the retry helper that handles it.
- Not proved: no real Google/Apple sign-in round trip, no physical device or
  folded posture, no push, debug builds only, and Maestro Cloud was not run
  (no API key; cloud cannot seed local storage).

### The app runs on an iPhone simulator and an Android emulator (#179)

- Both debug builds launch and walk the real screens from bundled content:
  Today (Week 28), Week (Done/Undo, Pin/Unpin), Library, Shelf, Together,
  Settings, Sign in and Safety, on an iPhone 18 Pro simulator (iOS 27.0) and a
  `Pixel_8_API_36` emulator. `EVIDENCE.md` §89 records each screen and the
  limits.
- A cold launch with no link now goes to `/` so the boot gate runs, instead of
  landing on Today's loading state; explicit `/today` links are preserved.
- The week route takes pack ids (`/week/pregnancy-w28`), matching the web's
  contract, and answers an unknown id with "There is no week here". Back
  returns to the previous screen instead of stacking a second Today.
- Sign-in renders with no Google client id for the current platform instead of
  throwing in the provider hook; the button resolves like a closed sheet.
  Android still hides Apple by design.
- `apps/mobile`'s `ios` and `android` scripts now run `expo run:ios` /
  `expo run:android`; generated `ios/`, `android/` and `.expo/` are ignored.
- Not proved: onboarding (#157) is still a skeleton, so the walks seed a
  returning-parent state; no real Google/Apple sign-in round trip; no physical
  device or foldable posture; no store screenshots or icon.

### The store artefacts are generated from one file, and CI reads it (#162)

- `apps/mobile/store/store.json` is the only place the identifiers, the
  collected data, the required-reason APIs, the permission list, both listings
  and the six screenshot scenes are written.
- `render.ts` turns it into `PrivacyInfo.xcprivacy`, `DATA-SAFETY.md`,
  `LISTING.md` and `SCREENSHOTS.md`; `pnpm store:check` fails when any of them,
  `app.json`'s `ios.privacyManifest`/`ios.infoPlist`, or `eas.json` disagrees
  with it.
- `eas.json` gains development, preview and production profiles. No credentials,
  no project id, no icon and no screenshots: those need a store account and a
  simulator, and `EVIDENCE.md` §87 says so.

### Push is the pack's own words, not a second content system (#161)

- `StagePack` gained an optional `push: { title, body }`, linted with the rest
  of the pack. A week without it sends nothing.
- `device_tokens` holds one row per install, scoped to the household, unique on
  the token; signing in elsewhere moves the row and signing out removes it.
- `sendPackPush` renders the two lines and calls the existing `shouldSend`
  gate, then delivers once per token behind a transport port. Quiet hours,
  loss mode, mute and cadence are the domain's decisions, not the sender's.
- Eight sender tests, four database tests and one sign-out test cover the four
  cases in the issue. No APNs/FCM credential exists here; see `EVIDENCE.md`
  §86.
- Not a parity item: the browser has no push channel.

### One set of width names, and a crease that moves the primary action (#160)

- `packages/ui/src/layout.ts` names compact, regular, medium and expanded at
  the same 360/600/840 as the phone, and `layout.css` carries them as container
  queries, so 900 px means the same thing in a browser and on a tablet.
- A half-open window stacks its panes and draws the primary pane first;
  `Screen` gained `primary={0 | 1}`, and a creased window with no panes passed
  keeps its body in the first usable half.
- A creased narrow window counts as two panes in `describeLayout`, so a body
  can no longer be drawn across the gap.
- Ten tests draw Today, Week, Library and Triage at 320, 390, 700, 900 and
  1100 dp and assert the mode, the columns, and that no pressable thing lands
  on the hinge. No physical foldable was available; see `EVIDENCE.md` §85.

### A parity harness that reads both clients (#159)

- `@ninetothree/parity` holds a 30-row manifest: every web `page.tsx`, the
  phone route that answers it, the testIDs it owes in order, and a reason on
  every row that is a stand-in or web-only.
- The test walks the real page directory in both directions, so a new page
  without a manifest row fails, and a manifest row without a page fails.
- Phone testIDs are read through a route file's local imports, which is where
  the screens actually live; block order is checked, not just presence.
- **26 tests**, 100% statements, branches, functions and lines.

### Sign in with Google and Apple, on the phone (#158)

- `DELETE /api/auth/native/session` revokes the bearer session a phone holds,
  idempotently and with no cookie involved.
- The phone's `signIn`, `exchange`, `restoreSession` and `signOut` live in a
  port-based module over `expo-secure-store`; a refused token stays signed out
  and silent, and a cancellation is not an error.
- A session context reads the keychain once at boot, so Together's household
  calls finally carry a real token and survive a cold start.
- The `/signin` skeleton is now the shared card: Google always, Apple on iOS
  only, and an Account row in Settings that opens it.

### Settings, updates, appointments, history and reads, on the phone (#157)

- **The last page-local models moved into `@ninetothree/domain`.** `read`,
  `settings`, `history`, `appointments`, `updates` and the export document
  builders now live there; the web pages import them and `lib/export.ts` was
  deleted, so the site and the phone cannot disagree about a row, a date, a
  scope or a CSV column.
- **Five more screens exist on the phone.** Settings with native switches and
  radios, updates with the contract-parsed feed and its curated fallback,
  appointments with the shared scheduler and `.ics` body, history with the same
  export, and reads with the shared article parser, sources and crisis card.
- **Both exports are the same text.** The CSV the site downloads and the CSV the
  phone shares come from `toCsv`; the calendar file comes from `buildIcs`.
- **415 mobile tests**, 31 added; statements and lines 99.57%, functions 95.41%,
  branches 91.5%.

### The shelf and Together, on the phone (#156)

- **The household is a contract, both ways.** `packages/contracts/src/together.ts`
  describes the payload a household is read as and the body a job is created or
  patched with; the three household routes parse their input and validate their
  output, so a renamed field fails a test rather than blanking a page.
- **The shelf and the shared page are decided in one place.**
  `packages/domain/src/shelf.ts` owns order, move bounds, stale pins, the filter,
  the no-match state and the closing line; `packages/domain/src/together.ts` owns
  `handableHelp`, `jobSections`, `sharedLines`, `upcoming` and every `TOGETHER_*`
  sentence. Six web components now read them instead of their own copies.
- **The phone draws both tabs.** `shelf-screen.tsx` and `together-screen.tsx`
  render the same headings and the same rules: both reorder arrows on every pin,
  disabled at the ends and hidden under a filter, the week link only for a live
  action, three job moves on open work and only Clear once settled.
- **`household.ts` is the bearer client**, with the same routes and the same
  parsing, and it makes no request at all without a token. `signed-out`, `failed`
  and `ready` are three different cards, so a partner is offered sign-in, a retry,
  or the household — not one generic apology.
- **A no-week household says so**, as the browser does, instead of keeping a
  heading over emptiness.
- **Coverage:** 318 tests in `apps/mobile` (48 new), 99.25% statements and lines,
  95.45% functions, 91.62% branches; 199 domain tests, 47 contract tests. Still no
  simulator, so this is structure and copy, not pixels — see
  [`EVIDENCE.md`](EVIDENCE.md) §81.

### Triage and safety, on the phone (#155)

- **The decision tree and the red-flag list are shared.**
  `packages/domain/src/triage.ts` owns `triageView`, `triageTrail`, `triageCall`,
  `safetyFlags`, the reviewed-date line and every `TRIAGE_*`/`SAFETY_*` sentence.
  The web's triage page, safety page and "Get help now" button import it, and
  `apps/web/src/lib/help.ts` is deleted.
- **Twenty-three domain tests**, one of which walks every node and every answer,
  so a branch that does not resolve — or an emergency outcome that does not point
  at 911, an ER, 988 or Poison Control — fails the suite.
- **The phone's triage cannot leave the tree.** `apps/mobile/src/triage.ts` turns
  a trail of answers into a question, an outcome or a broken state, and `dial()`
  is the only code that touches the phone: it refuses a non-`tel:` URL, asks once
  whether the platform can open it, and returns false rather than throwing.
- **A `/safety` screen on the phone**, in the web's order: 911 first, the five
  numbers with their digits printed, then every pack's warning signs under the
  pack they came from.
- **"Get help now" in the header**, on the tab layout and the root stack, so the
  red flags are one tap from every screen without a sixth tab.
- **Coverage:** 269 tests in `apps/mobile`, 99.38% statements and lines, 96.03%
  functions, 91.59% branches. Still no simulator, so this is structure and copy,
  not pixels — see [`EVIDENCE.md`](EVIDENCE.md) §80.

### Library and search, on the phone (#154)

- **The catalogue's logic is shared.** `packages/domain/src/library.ts` now owns
  the domain/price/query chain, the type grouping, the guide index behind search,
  the citation line, both chip lists and every label and sentence the two pages
  say. The web's library, search page and result list import them; no label or
  filter expression is left in the components.
- **Thirteen model tests, ten of them parity.** Ten saved queries run through
  the shared filter and through a copy of the web page's old inline chain, and
  must agree id for id.
- **The phone's search index is the web's.** `apps/mobile/app/search.tsx` builds
  `buildIndex(PACKS, LINKS)` once at start-up; a test compares its ids with
  `apps/web/public/search-index.json`.
- **`packages/ui-native` has a text field.** A label that is a label, an optional
  hint, a search keyboard, and a 44px target — five tests.
- **Two screens and two models.** The library tab filters by search, domain and
  price in chips, says how many there are in a live region, and puts cards in one,
  two or three columns by window; search focuses its box on arrival, explains
  itself while blank, and marks a result external when its href is a URL.
- **Coverage:** 223 tests, 99.4% statements and lines, 95.53% functions, 91.57%
  branches. Still no simulator, so this is structure and copy, not pixels —
  see [`EVIDENCE.md`](EVIDENCE.md) §79.

### The week, on the phone (#153)

- **The week's sentences are shared.** `packages/domain/src/week-copy.ts` now
  owns the skip reasons, the three "later" dates, the steps heading, the
  set-aside and hidden notices, the catch-up toggle, the status labels and both
  dialogs; `ActionItem`, `WeekView` and `CatchUp` import them, so the site and the
  phone cannot drift apart.
- **`apps/mobile/src/week.ts` is the page as data.** Progress, the baby/you card,
  visible and set-aside steps, the persona lens with its own actions and tracked
  suggestions, the two-press week completion, catch-up rows, appointments, red
  flags, sources and the previous/next ids — all decided in one tested function.
- **The screen is `week-screen.tsx`.** Two sheets, a radio group, pins, expansion,
  the partner lens and four width modes drawn in jsdom; the container in
  `app/week/[id].tsx` maps every press to one store call.
- **Share prints a page.** `week-share.ts` builds escaped HTML and the container
  turns it into a PDF through `expo-print`, offered by `expo-sharing` with a
  text fallback. A printed week carries the options, their costs and their links.
- **Coverage:** 186 tests, 99.78% statements and lines, 96% functions, 91.34%
  branches. Still no simulator, so this is structure and copy, not pixels —
  `EVIDENCE.md` §78 records what that leaves out.

### The phone's Today is the web's Today (#152)

- **The block order is data now.** `apps/mobile/src/today.ts` returns the
  dashboard's eleven blocks in the web's order, each with its heading, badge,
  count and empty-state copy, so a test can assert the order and the screen
  cannot quietly reorder it. The screen draws what it is handed.
- **The dashboard's arithmetic is shared.** `pins`, `week`, `appointments`,
  `reminders` and `recalls` moved from `apps/web/src/lib` into
  `@ninetothree/domain` with their tests; the web files re-export them, so
  `useWeek`, the stale-pin test and the phone all read the same functions.
- **`Today` can be drawn at any width.** An optional `layout` prop overrides the
  measured one, so the suite exercises compact, regular, medium and expanded —
  two-pane and hinge included — without a device.
- **A stale copy table, caught by types.** The phone printed "You pinned this"
  for a recall because its reason table was `Record<string, string>` with a key
  the `RecallBecause` union no longer has. It is now typed against that union and
  prints the web's three sentences.
- **Coverage:** 116 tests, 99.5% lines and statements, 100% functions, 92.6%
  branches; the branch floor is 91 with the reason written in
  `apps/mobile/vitest.config.ts`. Still no simulator on this machine, so nothing
  here is a pixel — `EVIDENCE.md` §77 says what that leaves open.

### The app boots before it draws (#151)

- **`apps/mobile` exists.** Expo Router with five tabs — This week, Library,
  Shelf, Together, Settings — and the stack screens behind them, sharing the
  tokens, the content, the contracts and the state machine rather than
  re-describing them. `main` stays web-only: the app has no `build` script, so
  `pnpm build` and the bundle budget are untouched.
- **One route table, one link parser.** `src/routes.ts` maps `/week/24`,
  `https://ninetothree.com/week/24`, `ninetothree://week/24` and a bare
  `/week/24` to the same screen, and refuses a foreign host, a foreign scheme, a
  traversal, an unknown path and a week outside 4–42 — a bad link opens nothing,
  rather than a blank page.
- **Storage is async, the store is not.** `src/storage.ts` hydrates a cache
  before `createStore()` runs, answers reads from memory, chains writes per key,
  records a rejected write instead of throwing, and keeps the onboarding flag on
  its own one-byte key so unreadable JSON still routes a returning parent to
  Today.
- **A boot bug the web could not have.** The shared store hydrates lazily on
  `subscribe()`, so the boot gate's first `getSnapshot()` said
  `onboarded: false` for a parent who finished onboarding a year ago. It now
  calls `hydrate()` explicitly; five boot tests, thirteen storage tests and
  seventeen link tests hold it. `EVIDENCE.md` §76 records the rest.
- **One React for the whole repository.** Expo pins React 19.3.0 exactly, and a
  `^19` peer had installed a second copy beside it — a duplicate renderer that
  crashed the web suite on `useRef` with `Cannot read properties of null`.
  `pnpm-workspace.yaml` now overrides `react` and `react-dom`, which fixes the
  crash at its cause rather than in the tests.

### The shapes a thumb can reach (#150)

- **`@ninetothree/ui-native` exists, with the primitives a phone screen needs.**
  Twelve components and four modules of pure logic, imported from the same
  tokens as the web, so a colour changed once changes in both places. Where the
  web has a twin (`Card`, `Button`, `Badge`, `ProgressRing`) the prop names and
  variants are the same; where it does not (`Heading`, `Body`, `SectionHeader`,
  `Callout`, `Chip`, `PinButton`, `Skeleton`, `Screen`, `Sheet`) the component is
  defined here and the package header says so instead of claiming parity.
- **The window decides the layout, not the device.** `layoutModeFor` gives four
  modes at 360/600/840, `panesFor` splits a two-pane "book" on a real hinge when
  one exists and on the middle when it does not, and `hingeFor()` returns `null`
  as the documented seam for `expo-hinge`. Unfold, rotate and split-screen all
  arrive through one width.
- **Two bugs found by tests.** `layoutModeFor(NaN)` returned `expanded`, so an
  unmeasured first frame would have drawn the widest layout on the narrowest
  phone; and `Chip` announced nothing to a web screen reader, because
  `accessibilityState` is not rendered for `role="checkbox"` by
  react-native-web. It now sets `aria-checked` too.
- **The ring is forty ticks, not an SVG arc.** React Native has no SVG in core
  and a border cannot paint a sector, so the native `ProgressRing` is countable
  ticks at 2.5% each — a week's seven days land exactly. `Button size="sm"` is 44
  rather than the web's 36, because a thumb is not a pointer.
- **67 tests, 100% lines and functions, 97.01% branches.** They render through
  react-native-web in jsdom, which proves structure, roles and tokens and does
  not prove pixels: there is no simulator on this machine, so `EVIDENCE.md` §75
  states that limitation rather than leaving it implied.

### The behaviour, written once (#149)

- **The week-by-week state machine moved out of the web app and into
  `@ninetothree/domain`.** 991 lines in `apps/web/src/lib/store.ts` were three
  things at once — the state shapes, the migrations, and the machine — reaching
  straight into `window.localStorage` seven times and `document.cookie` once.
  That is what made it unportable, not React. `apps/web/src/lib/store.ts` is now
  a 103-line binding, and nothing a component imports changed name.
- **The platform seam is three methods and one callback.**
  `createStore(io)` takes `load`, `save`, `remove` and an optional `onOnboarded`,
  which exists only because the browser needs a cookie and the phone does not.
  `memoryIO()` ships for tests and for a platform that has not been written yet.
- **The port is synchronous on purpose.** `localStorage` is synchronous and
  AsyncStorage is not; the web's suite already requires that actions write
  before they return and that `isHydrated()` flips exactly once, so the phone's
  adapter buffers its own writes rather than making every screen await.
- **The acceptance test is the one that already existed.** The 1498-line,
  161-test `apps/web/src/lib/store.test.ts` was not edited and still passes. The
  new `packages/domain` suite adds 10, including a differential test that runs
  the same ten minutes of taps through two adapters and compares the resulting
  bytes.
- **`notifications`, `reading` and `persona` moved with the store**, because
  `AppState` embeds their types; their tests moved untouched. The onboarded
  cookie's name and lifetime stayed in the web, so the store is told a boolean
  and never learns what a cookie is.
- **No coverage threshold in the new package, deliberately:** the exhaustive
  suite is the web one, and a threshold measured over a subset of the suite
  would be a number about the subset. `packages/domain/turbo.json` drops the
  empty coverage output so the monorepo run stays quiet. See `EVIDENCE.md` §74.

### The tokens compile twice, from one file (#148)

- **`@ninetothree/tokens` is the source of truth, and `packages/ui/src/tokens.css` is now generated
  from it.** 108 custom properties, one object, two compilers: `renderTokensCss()` for the web and
  `themeFor()` for React Native. `--color-paper` and `themeFor().color.paper` are the same field,
  so the two clients cannot disagree about a colour.
- **`pnpm tokens:check` fails the build when the stylesheet and the source differ**, and CI's
  Verify job runs it. Hand-editing the stylesheet is no longer possible without a red check, which
  is the point.
- **Issue #148 said "no dark mode". The stylesheet disagreed, and the stylesheet was right.** It
  has a warm dark palette, a high-contrast override, two reduced-motion blocks that also remove the
  route settle, an Atkinson Hyperlegible override and a forced-colours block. All six are modelled
  rather than silently deleted on the next regeneration.
- **The native half is four conversions and no invention:** `rem` to points at the web's 16px root,
  `px` and `ms` to numbers, shadows left as strings because RN's new architecture takes `boxShadow`
  in CSS syntax, plus a per-size `lineHeight` because RN has no unitless line-height. The three unit
  parsers throw rather than returning `NaN`.
- **"Nothing changed" is a test, not a claim.** The pre-#148 stylesheet is a fixture excluded from
  Prettier, and the suite asserts the rendered css has exactly the same `--name: value` multisets —
  nothing added, dropped or retyped — and differs only by whitespace and the added header. 18
  tests, 100% coverage; typecheck, lint and format clean. See `EVIDENCE.md` §73.

### A phone trades an ID token for a session (#147)

- **`POST /api/auth/native/exchange` is the only new server code route B owes.**
  A phone posts `{ provider, idToken }`, the handler verifies the signature against Google's or
  Apple's published keys, links the person by address the way the web's
  `allowDangerousEmailAccountLinking` already does, and inserts into the same `sessions` table the
  browser reads — so signing out on the phone ends the session everywhere, and revoking one revokes
  both.
- **`currentUser(request)` replaces `auth()` in the eleven handlers the phone will call.** It tries
  `Authorization: Bearer` first and falls back to the cookie, so `api/household/**` and
  `api/account/**` serve a device and a browser through one read path. The bearer lookup requires
  `s.expires > now()` and `u.deleted_at is null`, which is why a deleted account's token stops
  working without a second code path.
- **The refusals are the interesting part.** A provider with no configured audience answers
  `not-configured` rather than verifying against an empty list; a token with no `email` or no `sub`
  is refused rather than becoming a blank account; Google's two historical issuer spellings are
  accepted and nothing else; the exchange is rate limited to 10 per fifteen minutes with a
  `Retry-After`, keyed on the first forwarded hop and degrading to a shared bucket rather than no
  limit.
- **Two `jose` mistakes that each looked like a passing test.** `jwtVerify` needs the _public_
  `CryptoKey` from `generateKeyPair`, and `setExpirationTime("1m")` resolves against the real clock
  rather than `setIssuedAt` — so the "expired token" test was passing a token that was not expired.
  Both are fixed and both are recorded in `EVIDENCE.md` §72. 90 files, 1156 web tests; 8 new contract
  tests; typecheck, lint and format clean.

### One description of the wire: `packages/contracts` (#145)

- **The routes a phone needs now have `zod` schemas, and the web parses against them on the way
  out.** `@ninetothree/contracts` describes `Household`, `SharePinRequest`/`SharePinResponse`,
  `InviteList`, `CreateInviteRequest`/`CreatedInvite`, `LeaveResponse` and `RecallFeed`; six
  handlers end in `.parse(...)`. A field the web adds and forgets to describe fails in a route
  handler during the test run rather than on a phone six weeks after release.
- **`RecallFeed` composes the existing `Recall` schema from `@ninetothree/content`** instead of
  restating it, and the hand-rolled `looksLikeFeed` guard in `use-recall-feed.ts` is now
  `RecallFeed.safeParse` — the old one would have accepted a feed whose `recalls` array it then
  dropped.
- **The client stopped restating the server's types.** `lib/household.ts`, `HouseholdList.tsx` and
  `lib/recall-feed.ts` import them, so there is one `HouseholdMember` in the repository rather
  than three. 29 contract tests at 100% coverage; 1137 web tests; 18 e2e tests across household,
  invites and updates against a real database and a real browser.

### One codebase, three platforms: route B (#143)

- **`docs/PLATFORM.md` is the answer to "how would iOS and Android work", written before a line
  of it exists.** It measures what already crosses to a native client — `packages/content` (85
  packs) and `packages/rules` are plain TypeScript with no React and no DOM, and the 108 design
  tokens are values rather than classes — then states what cannot: the Radix view layer, the
  print stylesheets and the drawn scroll walk.
- **Four routes weighed, one recommended.** Expo for all three; Next plus Expo with a shared
  domain (recommended); a Capacitor shell; Flutter or Compose. The recommendation is reversible:
  if Expo Router's web output catches up, the second becomes the first by replacing the web app,
  not the domain.
- **The data access crosses too, which the first draft of the document got wrong.** Counting
  instead of assuming: `/week/[id]` is static over the pack registry and never opens the database,
  `/library` and `/search` are client components over the same bundled registries, and `/today` is
  a client dashboard — twelve of the thirteen files that import `@ninetothree/db` are route
  handlers. A phone therefore bundles the packs exactly as the web does, and the server work in
  route B is contracts on the existing routes plus a token exchange, not a new read API. The two
  invented endpoints are gone from `ARCHITECTURE.md` §19; `EVIDENCE.md` §70 records the correction
  rather than quietly rewriting it.
- **Foldables are a layout question, not a device question.** Four width modes and a two-pane
  "book", `useWindowDimensions` for width and `expo-hinge` for posture, the same four widths on
  the web through container queries, and a test matrix of the iPhone Duo simulator, a Pixel Fold
  emulator and a Playwright sweep.
- **The route is chosen, not guessed.** B — Next keeps the web, Expo takes iOS and Android, and a
  shared domain carries content, rules, contracts and behaviour — was accepted by the owner on
  2026-11-25. The spike that follows renders the real packs at three shapes and ends in a measured
  bundle number rather than a verdict.

### The architecture caught up with the product (#143)

- **`ARCHITECTURE.md` §2 still listed Stripe and a magic link** as the stack, months after #138
  deleted the checkout and #139 made Google or Apple the only ways in. The rows now say what is
  true; §16 lost its Stripe line and the revenue arithmetic that went with it; §17's "Stripe Plus
  works" is now the free-product line; §18 records #138, #139 and the platform decision, and marks
  0005 as revisited; §19 points at the platform document.

### Two ways in: Google or Apple (#139)

- **The sign-in page offers Google and Apple, and nothing else.** Both were already buildable
  and neither was reachable: `/signin` drew an email field regardless of what the server had
  built. It is now a server component that renders exactly the providers that exist, so the
  page and the server cannot disagree.
- **No password, no magic link.** The email provider is built only under `AUTH_TEST_MODE=1`,
  which is what lets the end-to-end suite hold a real session; in production the route is not
  mounted. A credential that is only half set draws nothing, and with nothing set the page says
  so in words and names the variables instead of offering a button that fails.
- **One account per address, whichever button was used first.** `allowDangerousEmailAccountLinking`
  lets an Apple sign-in attach to a household that started with Google, which is otherwise an
  `OAuthAccountNotLinked` dead end now that there is no password to fall back on.
- **Honest copy.** `/privacy` describes Google or Apple as the sign-in, what is stored (the
  address and an account identifier, no password), and names them as processors.

### Everything is free (#138)

- **The wall is gone, not lowered.** Every week of pregnancy and of the first three years
  is readable, printing is a button, a household can pin as many things as it likes, and
  inviting a partner costs nothing. `Paywall`, `PlanCard`, `PrintGate`, `useWeekGate`,
  `useEntitlements`, `pricing.ts`, the entitlement maths, the three `/api/billing` routes
  and `packages/db/src/stripe.ts` are deleted, and the five ternaries they guarded now
  render their content directly.
- **The `subscriptions` table stays.** It is the record of what somebody once bought, and
  nothing reads it to decide what to show.
- **The copy stopped selling.** `/terms`, `/editorial`, `/privacy`, `/settings` and the
  policy stories no longer mention a price, a plan or a payment processor.
- **A tripwire, not a promise.** `apps/web/src/lib/free.test.ts` fails if a gate, a plan
  check, a price or a billing route returns to the shipped source.
- The end-to-end suite lost `paywall.spec.ts`, `billing.spec.ts` and the `upgrade()` helper
  that drove a real Stripe webhook; the remaining journeys are unchanged and all pass.
  Recorded in [`EVIDENCE.md`](EVIDENCE.md) §68.

### A faint drawing over the dashboard that walks as you scroll (#136)

- **A drawing, not geometry.** A father, mother and toddler walking hand in
  hand, one `1.5px` continuous line at 7% ink, over the dashboard and over
  nothing else. Four procedural versions came before it — hand-plotted points,
  a capsule skeleton, a filled contour, a tapered walking family — and the
  owner's verdict on each was the same complaint in different words: a
  mannequin. No CC0 illustration library has an animatable mother and baby, so
  the drawing is now a picture and only the motion is code.
- **The pictures are masks, not images.** Twenty PNGs under `public/art/`, each
  the ink's own alpha, painted as `mask-image` over a `bg-current` div, so the
  lines take the page's colour in light and dark instead of being a black
  drawing in one of them. 15–32 kB each, 500 kB in total, after a 32-colour
  palette.
- **One pose cannot walk.** As the page scrolled the owner's verdict was that
  "the image is just moving forward as it is", which is exactly right: a single
  drawing cannot swing a leg. So there are now **four poses per drawing**, two
  contacts and two passes, stepped like a flipbook.
- **Five drawings, one per part of the product.** A parent rocking a newborn on
  sign-in and onboarding; a parent with the bump over the week, library and
  shelf; the walking family of three on the dashboard; a toddler chasing a ball
  on updates and history; a parent with a pram on the account, legal and
  settings pages. No drawing at all on `/safety`, `/triage` or `/print`. The
  table is in `raising.ts`, every route is covered by a test, and it matches on
  whole segments so `/read` cannot swallow `/reads`.
- **The whole picture, on every screen.** All twenty poses are composited onto
  one shared 1100×838 stage and masked to `contain` from the centre, so the
  figure is complete on a phone as well as a laptop, and it does not change
  size when a parent changes page. The first version filled the viewport with
  `cover`, which cropped most of the family away on a phone.
- **One mount.** The figure lives in the root layout rather than `AppShell`, so
  sign-in and onboarding — which render without the shell — get the drawing too.
- **Two strides, not twelve, and they dissolve.** The first live verdict was
  "very fast, like people are walking extremely fast". It was not the frame
  count: fewer drawings would have looked identical, only choppier. It was
  cadence, now two full cycles across a page and a half — a pose every 150px.
  The second verdict was "needs to be much more smooth", which is the other
  axis: a hard cut between four drawings is a slide show, so the layers now
  cross-fade over 320 ms while the outgoing pose is still visible. Two masks at
  partial opacity combine as `1 − (1−a)(1−b) ≤ 1`, so the ink never thickens
  past the 7% ceiling.
- **Only the walk is code.** `walkOffset(t)` carries the family 44px forward
  with an eased start and finish, a 4px bob at twice the stride frequency for
  the footfall, and a 0.6° lean about the feet. It starts on the spot and ends
  standing flat, so nothing drifts off a narrow phone, and it eases into place
  over one `requestAnimationFrame` loop — softened to 0.12 per frame so the
  group lags the page and settles instead of snapping — that stops when the gap
  is under 0.002, so an idle page runs no frames at all.
- **It yields to the reader.** `prefers-reduced-motion` holds it at the start of
  the walk before the first paint; `prefers-contrast: more`, and the reading
  setting that does the same, remove it entirely; it is excluded from print, is
  `aria-hidden`, cannot be focused or tapped, and never appears on `/safety` or
  `/triage`.
- **A decoration that wins the largest-paint race is a bug.** The phone budget
  job failed on the first version: Lighthouse named the drawing itself as the
  largest contentful paint at 3.9s on `/week/pregnancy-w28` and 3.8s on
  `/search`, against a 2s ceiling — not because 18kB is heavy, but because the
  biggest thing on the page could not paint until its PNG arrived. With the
  single fixed, `contain`ed layer the same runner on the same routes now paints
  text first, 1508–1552ms across three runs each, and the budget passes.

### The feeding question grows up with the child (#132)

- **The question is asked in the tense of the child's age.** Before the birth it
  is "How do you plan to feed?"; in the first six months, "How are you feeding?";
  from six months, "How is feeding going?"; and from twelve, "What is your child
  eating now?" The answer options follow: "Breastfeeding, and starting solids" at
  eight months, "Table food and milk or water from a cup" at two years. A screen
  that offers a two-year-old's parent "Breastfeeding / Formula / Both" is
  answering a question they finished with a year ago.
- **One new stored value, `cup`, and no new meanings.** Breast, formula, both and
  undecided keep the same values at every age — only their labels move — so the
  one thing a rule reads ("is this parent still breastfeeding?") stays true, and
  a profile saved in pregnancy still means what it meant.
- **A skipped question still hides nothing.** The rule now keys off the answers
  that mean _not_ breastfeeding — formula and cup — instead of keying off formula
  alone, so both, undecided and unanswered all keep the breastfeeding steps. The
  cost of showing a step that does not apply is a wasted tap; the cost of hiding
  one that does is worse.
- **Settings asks the same age-appropriate question.** The fields are rebuilt per
  band rather than held as one static list, so the two screens cannot drift.

### The link check stops calling live pages dead (#134)

- **A socket closed by the far end is not a 404.** `postpartum.net` and
  `cribsforkids.org` hang up on Node's `fetch` with "other side closed", which
  the Links job had been reading as a dead domain — and it had failed every
  Monday on `main` since the fourth of November for four URLs that all answer
  200 in a browser. A socket-level failure is now retried once with `curl`,
  browser user agent first and curl's own second, because the two hosts that
  trip this want opposite things. Only a socket that survives both is reported
  as "could not be checked", which fails `--strict` on the weekly run and not a
  pull request. `pnpm links:check --strict` is green: 299 links, none broken.
- **A 404 from a host that blocks us is not a 404.** With the four above fixed,
  the same job failed on two `fda.gov` pages that answer 200 in a browser, in a
  run where seventy other `fda.gov` URLs answered 403. A 404 or 410 from a host
  already in `BOT_PROTECTED` is now "verify by hand", after one retry; a 404
  from anywhere else still fails. A fake `fda.gov` path and an `example.com`
  path that cannot exist were used as controls and both behaved as intended.

### Nine recalls, filtered by age, and a licence that asks for credit (#130)

- **A recall now knows who it is for.** `ages` on every recall is a signed-month
  window from `-9` to `36` — negative before birth, `-9` being week 4, where the
  guide starts — so a parent who has pinned nothing still hears about the
  formula or the car seat that affects them this month. It is a second, weaker
  claim than "you own this", and the notice says **"Worth knowing at this
  age"** rather than borrowing the language of a match.
- **Nine recalls instead of five, across three agencies.** An NHTSA car-seat
  campaign, an FDA infant-formula recall, a CPSC baby lounger and an FDA food
  pouch join the five CPSC product recalls. Each carries a `category` — sleep,
  feeding, food, travel, play, care, home — and its facts are copied from the
  agency page rather than paraphrased.
- **`/updates` is a page, and it says what it is.** Filtered by age, with
  "Everything we know" for the parent who wants the whole list; and a "Check it
  yourself" section linking the CPSC, FDA, NHTSA and FSIS registers plus a way to
  report an incident. The dashboard gains a "Worth knowing now" card that never
  repeats what is already in the queue below it.
- **The list is polled, not promised.** `getRecallFeed` asks the CPSC and openFDA
  registers for what they published recently, normalizes each record into the
  recall schema, gives it a category and an age window, and merges it behind the
  nine hand-written entries. The page says "checked against the official
  registers" only when a register actually answered; when neither does — or when
  `RECALLS_OFFLINE=1` — it is the nine and it says so. NHTSA publishes no
  pollable list, so car-seat campaigns stay hand-added and the source table says
  which two registers are polled.
- **Relevance is a classifier, and its first version was too generous.** Records
  are ours on words in the title, product and hazard — never the description,
  where "children" is adult allergen boilerplate. An adult bed rail, a bottle of
  minoxidil, a space heater, a ride-on mower, a balloon pump and a "cheese block"
  all matched a word that means two things, so `NOT_OURS` and narrower words
  (`baby bottle`, `infant formula`, `building block`, `glass marble`) now separate
  them. The food rule additionally needs a word for a child eater or the word
  "puree", because "pouch" is how a parent's dinner is sold too.
- **A recall published twice is one recall.** The FDA files the same event as a
  notice and as an enforcement-database row at a different URL with a different
  product string, so `alsoAt` on a curated entry names the second address and
  `sameRecall` collapses the live copy into the hand-written one.
- **The repository had no licence at all.** Under copyright that means all
  rights reserved, so a public repository nobody could legally reuse. It is now
  **Apache 2.0 for the code** (the patent grant MIT lacks, and `NOTICE` must
  travel with copies), **CC BY 4.0 for the guidance** (attribution is the ask;
  share-alike would stop a clinic printing a handout), and **OFL 1.1 for the
  fonts**, with the verbatim texts committed under `LICENSES/`. The name, the
  wordmark and the domain are not licensed. `/license` says all of it in a
  parent's words, and the footer carries the one-line credit.
- **`ageInMonths` is new in `packages/rules`**, not in `packages/content`, so the
  content package never learns about the clock. It rounds up before birth and
  is clamped at zero after it. The record is in [`EVIDENCE.md`](EVIDENCE.md) §63;
  the live feed's is in §64.

### The local setup in the README now works as written (#128)

- **`cp .env.example .env.local && pnpm dev` is enough.** `apps/web/next.config.ts`
  loads the workspace root, because Next only reads env files from the app
  directory and a root `.env.local` was silently ignored — which surfaced as
  `MissingSecret` on every `/api/auth/*` request rather than as a missing file.
- **`pnpm db:seed`, `db:migrate`, `db:status`, `db:rollback` and `db:purge` exist
  at the root** and read `DATABASE_URL` from the same `.env.local`, through
  `--env-file-if-exists` on `tsx`.
- **The database commands explain the in-memory default** instead of failing
  with `DATABASE_URL is not set`: PGlite lives inside the web server process, so
  seeding needs a real Postgres.
- **The README has a "Testing it" section** with the single-file, single-spec and
  full-gate commands, the coverage-threshold trap in `pnpm test <file>`, and the
  Playwright rule about stopping `pnpm dev` first. The record is in
  [`EVIDENCE.md`](EVIDENCE.md) §62.

### One price, paid once: $5 (#126)

- **Plus is $5, charged one time.** The checkout runs Stripe in `mode: "payment"`
  with an inline price, so the button, the checkout and the terms page read the
  same number from one constant and cannot drift apart. No subscription, no
  annual plan, no renewal to forget.
- **The Customer Portal is gone.** A one-time purchase has nothing to manage, so
  `/settings` says "Paid once. Nothing renews, and there is nothing to cancel."
  instead of offering a page that would open empty.
- **The webhook reads a purchase.** A session grants only when its payment has
  cleared; the delayed-method case grants when `async_payment_succeeded`
  arrives; a full refund takes the guide back and a partial one changes
  nothing. Rows written while Plus was monthly still work, so the legacy cancel
  path is still tested.
- **Copy and docs follow the price**: `/terms`, `/editorial`, the policy story,
  `ARCHITECTURE.md`, `README.md`, `PRODUCT_UX.md` and `UX_CRAFT.md`. The record
  is in [`EVIDENCE.md`](EVIDENCE.md) §61.

### A page that reads for whoever is holding the phone (E15)

- **Onboarding starts by asking who is reading.** Four answers — the parent, a
  partner, a grandparent, someone else who loves them — and the flow then asks
  what that person can actually answer. A grandparent gets five screens instead
  of seven: no feeding question, no first-baby question, and a due date offered
  as "when is the baby due" rather than "when are you due". A parent's flow is
  the one it was before.
- **Everyone who is not the parent gets the lens.** `/today` and `/week/<id>`
  stop showing a grandparent the parent's list of jobs and show them the week
  written for their seat: what this week asks of _them_, what it is like to be
  them this week, and the week in full one tap away. Ten weeks are authored for
  the other three roles; the rest fall back to a band, which is a sentence and a
  suggestion rather than a fiction that we wrote about their family.
- **Settings can change the reader in one tap.** A "Reading as" group and a
  humour switch that silences the light line — including the lines we wrote by
  hand, which is the bug the tests caught.
- **The safety layer did not move.** Red flags, phone numbers and everything
  hidden for a loss or a NICU stay read the same four personas deep, because
  they were never personal to begin with.
- **A sweep of four readers across six hard states found two pages with no
  `h1`** — the lens dashboard, where the card that carried the heading was
  replaced by one that did not, and loss mode, where it never had one. Both
  fixed, and the dashboard now asserts exactly one `h1` per reader. The report
  is in [`EVIDENCE.md`](EVIDENCE.md) §59.

### The offline test now waits for the file it was missing (#123)

- **A flake that was a lie in the test, not a bug in the app.** `offline.spec.ts` proved the
  week was saved by reading the `<script src>` tags in the document — but the router fetches
  the week's own chunk while hydrating, so the one file the page cannot open without was
  never waited for. Going offline in that window left the parent on React's error page. The
  check now watches the reload and waits until every same-origin request the page made is in
  a cache, and it names the missing path when it is not.
- **The offline line gets its own wait.** It is client-only, so it appears after hydration,
  which can take longer than the default five seconds on a loaded machine. The heading is
  server-rendered and was there first; the line is the promise, so it is worth waiting for.
- **Reproduced before it was fixed:** two of three `--repeat-each=4` runs failed before,
  zero of five after (180 week-page opens), plus three clean full suites. The report is in
  [`EVIDENCE.md`](EVIDENCE.md) §60.

### A page that is not here, and a request that was not made (bug bash)

- **A dead address is now our page, not Next's.** A mistyped URL, a truncated
  invite link, and a bad week, article, chooser or print id all land on
  `src/app/not-found.tsx`: the shell, one plain sentence, and three ways back —
  this week, search, the library. It is a real 404, marked `noindex`.
- **`/today` no longer asks for a household it cannot have.** `useHousehold()` fetched
  `/api/household` before checking whether anyone was signed in, so a signed-out parent
  got a 401 in the console on a page with nothing wrong with it. It now reads
  `SessionContext` first, as `entitlements.ts` already did.
- **A quiet host no longer fails a pull request.** The `Links` job failed twice on this
  change because one charity's site timed out; `check-links.mjs` treated "did not answer"
  the same as "404". A timeout is now `unchecked` — printed with its reason, not failed on
  a pull request — while `ENOTFOUND` and a refused connection still fail. The weekly run
  passes `--strict`, so a site that stays down for a week still reaches a person.
- **The bug bash that found them is written down.** Four throwaway specs crawled every
  route at 390 and 320 px, walked the keyboard, and tried to break the browser with
  corrupt `localStorage` and hostile search input. Two real findings, both fixed; the
  rest of the report is in [`EVIDENCE.md`](EVIDENCE.md) §58.

### One command that proves the whole thing (#53)

- **`pnpm evidence` runs eleven checks and writes down what happened.** Prettier,
  ESLint, `tsc`, Vitest with coverage floors, pack validation, both generated-artifact
  checks, the build, the bundle budget, Storybook and the full Playwright suite — each
  row with its exit code, its wall time and the tail of its output on failure, in
  `evidence/summary.md`. Nothing is summarised into the word "passed".
- **The two slow checks are opt-in and named.** `--links` and `--lighthouse` are
  minutes long, so the pack's "Not run" section names each one and the flag that turns
  it on rather than letting silence read as a pass.
- **Cached rows say so.** Turbo replays an identical earlier run, which is real for this
  commit but was not produced just now, so those rows read `pass (cached)`.
- **Eleven screenshots, taken by a test.** Onboarding through `/today`, the week card,
  the library, safety, triage, print and offline at 390×844, plus 320×640 with a
  no-sideways-scroll assertion. Skipped unless `EVIDENCE=1`; `evidence/` is gitignored
  and attached to the release pull request, because a committed screenshot rots.

### The policies, and the sentence that is not true yet (#52)

- **Four pages are published and reachable from every screen.** `/privacy`, `/terms`,
  `/editorial` and `/corrections` live in `packages/content/src/policies.ts` as a list,
  so the footer, the pages and the tests read the same four hrefs and a policy cannot
  exist in one place and not the other.
- **Every one of them opens with a draft notice.** The issue's third acceptance
  criterion is "reviewed by counsel"; there is no counsel, so the notice says so in the
  same words and a component test fails if it is removed. It is the only thing standing
  between a launch and a document nobody qualified has read.
- **`/editorial` says the awkward parts.** No clinician has read any of the 85 packs.
  The prose was drafted with AI assistance. The site takes no ads, no affiliate links,
  no formula advertising and runs no third-party tracking. Those are commitments, so
  they are on a page a parent can quote back.
- **`/corrections` is empty, on purpose.** The four correction windows are published
  (could-hurt: same day; clinical fact: two weeks; broken link: two weeks; typo: next
  release) and the log says "Nothing yet." instead of showing an invented example.
- **The footer is outside `<main>` and above the tab bar.** A `<footer>` nested in
  `main` is not a `contentinfo` landmark, and two specs that count list items inside
  `main` started matching the policy links — so `AppShell` wraps `main` and the footer
  in a `div` that carries the tab-bar clearance. `showFooter` is off on `/safety` and
  `/triage`, where its one sentence links to the page you are on. It does not print.
- **`RUNBOOK.md` and `INCIDENT_PLAN.md`.** What to do at 3am, what runs where, deploy
  and rollback, migrations, backups and restore, deleting an account by hand, a
  clinical error, a recall; and separately severity, roles, the first fifteen minutes,
  breach notification with its US state-law caveat, playbooks and a twice-yearly drill.
- **`/api/health`** opens the real database, returns `200` or `503`, and puts nothing
  else in the body.

### Adding a locale is a data change (#46)

- **The locale set is a table, not a type.** `packages/content/src/locales.ts` holds one
  row per locale — label, direction, BCP 47 tag, market, clinical status, enabled — and
  `Locale` is `keyof typeof LOCALES`, so a new row _is_ the new type and anything that
  has to know about every locale fails to compile until it does.
- **No clinical fallback.** `scheduleFor()` used to return the US schedule for any
  locale it did not recognise, which would have handed a UK parent ACOG's appointment
  cadence as though NICE had said it. It now throws, naming the locale and the fix.
  `SCHEDULES` is a `Partial<Record<...>>` so that is representable; the invariant "every
  _enabled_ locale has a reviewed schedule" lives in `locales.test.ts` instead of in a
  comment.
- **`isCovered()` reads the table.** The country gate derived its own US→en-US,
  GB→en-GB map; it now asks which enabled locales serve the country, so the gate and
  the content cannot disagree about what exists.
- **Seven components stopped typing `"en-US"`.** `apps/web/src/lib/i18n.ts` exports one
  `LOCALE`, `LANG`, `DIR` and a memoised `dateFormat()`; every date in the app goes
  through it, `<html lang>`/`dir` and the web manifest come from the same place, and a
  test scans `src/` for a hard-coded tag and fails. `formatDate()` also reads a
  date-only string at noon — `new Date("2026-11-20")` is UTC midnight, which shows a
  parent in California the day before.
- **RTL is plumbed, not promised.** `ar-EG` exists as a disabled, `rtl` row so `dir`
  has something to exercise; it is not shipped content.
- **Deliberately not done:** `next-intl` and `/en-US/...` URL routing. With one shipped
  language they would put a path segment in every link, test and bookmark in exchange
  for nothing. The reasoning and the trigger for revisiting are in `ARCHITECTURE.md` §13.

### The root URL is a signpost (#105)

- **`/` is a server redirect now, not the dashboard.** It was both the front door and
  the doorman: the redirect to `/onboarding` lived in a `useEffect`, so a first visit
  downloaded the dashboard's whole chunk graph in order to be told it did not need it,
  then downloaded onboarding's. `h1#q1` painted at **5,361 ms** on a phone. Now the
  page reads one cookie and calls `redirect()` before any JavaScript — 183 bytes of
  its own module, the shared baseline and nothing else.
- **The dashboard moved to `/today`, unchanged.** `app/page.tsx`'s contents became
  `components/Dashboard.tsx`; `/today` is a server wrapper that only sets the title.
  Every in-app link that pointed at `/` — the "This week" tab, the logo, `JoinButton`,
  the week view's back link, the completion screen, the print checklist — points at
  `/today` directly, so a tap is one client navigation, not a hop through a redirect.
- **The one bit the server needs is a cookie.** `ntt_onboarded` is `"1"` or `"0"` with
  a one-year max-age, rewritten by `persist()` on every state write, in its own `try`
  so a full localStorage still updates it. localStorage stays the source of truth; the
  cookie is a routing hint that cannot drift by more than one page load, and it holds
  nothing that identifies a parent.
- **A missing cookie means onboarding, so `OnboardingFlow` gained a guard.** Clearing
  cookies alone would otherwise re-ask all four questions of a returning parent; the
  flow now bounces them to `/today` once hydrated.
- **The cookie constant could not live in `store.ts`.** Importing it into a server
  component pulled the whole local-first data layer into `/`'s client bundle — 2,555
  gzipped bytes. A two-constant module dropped the page module to 183 bytes.
- **A conditional hook cost 33 tests and gave a misleading error.** `useHydrated() &&
useAppState().onboarded` broke `useSyncExternalStore` with "final argument changed
  size between renders". Destructuring both hooks unconditionally fixed lint and every
  test.
- **Lighthouse cannot measure a redirected URL, so the guard is a bundle check.**
  Adding `/` to the phone gate merged its runs into `/onboarding` and produced a
  meaningless 2,018 ms median from six runs of two different journeys. `pnpm
bundle:check` now holds `/page`'s own module to **1,000 bytes gzipped** — it prints
  183 and fails the build if the page ever starts rendering again.
- **The service worker precaches `/today` instead of `/`,** because a cached 307 is not
  a page. The sign-in and invite pages keep `href="/"`: the person reading them may not
  be onboarded, and the signpost is the right target for a stranger.
- **The change uncovered a cross-origin bug the old assertions had been hiding.** The
  first full end-to-end run was red in ~35 places, all of them a sign-in that landed on
  `localhost:3000/onboarding`. Auth.js resolves the relative `callbackUrl` that
  `api/auth/dev/link` returns against its own base URL — `http://localhost:3000` with
  `AUTH_URL` unset — while the suite ran on `127.0.0.1:3000`, so the browser crossed
  hosts and arrived with no cookies. It was invisible before because the old specs
  waited for `pathname === "/"`, which matched the dashboard on the _other_ host before
  its client-side bounce, while `page.request` carried the cookie and did the real
  work. `baseURL`, the webServer URL and `AUTH_URL` are now the same origin, and
  `.env.example` documents `AUTH_URL` because an unset one behind a proxy is a
  production footgun too.
- **Two harness defects fixed while getting to green.** `helpers.ts` gained
  `forgetEverything()`, because specs that onboard a second person in the same browser
  were being correctly bounced from `/onboarding` to `/today` by the new guard while
  localStorage still remembered the first one. `offline.spec.ts` gained
  `waitForThisPageCached()`, which waits for the current document _and every script it
  loads_ to be in the service-worker cache before going offline — otherwise the test
  could pull the plug between a chunk's fetch and its `cache.put` and then report the
  resulting chunkless page as "a client-side exception has occurred".
- Two end-to-end tests assert the signpost itself, including one with JavaScript
  disabled — the point of a server redirect is that it does not need a script.

### The phone budget, and the number that was lying (#45)

- **Lighthouse's `simulate` throttling was overstating LCP, and the site was mostly
  fine.** Under `simulate`, LCP is the midpoint of an optimistic and a pessimistic
  graph, and the pessimistic one marks every request as render-blocking and returns
  the **slowest request's finish time**. On a page whose largest element is a heading,
  that is the font, not the paint — 2,862 ms reported for a page that painted at
  1,525 ms. A `--save-assets` trace showed one LCP candidate at exactly the same
  microsecond as FCP, which is what settled it.
- **A new phone gate that throttles for real.** `pnpm lighthouse:mobile` audits three
  routes with `throttlingMethod: "devtools"` on a 150 ms / 1638.4 kbps / 4× CPU
  profile, three runs each, asserting **LCP ≤ 2,000 ms** and **CLS ≤ 0.05** by
  **median**. Medians: week card 1,530, onboarding 1,535, search 1,514; CLS 0.000
  everywhere. The desktop config keeps `simulate` — its job is auditing ten URLs, not
  timing one.
- **The font theory was wrong and the fix built on it was reverted.** `display:
"optional"` moved LCP by 223 ms on a theory that predicted a second and a half.
  Newsreader is back on `swap`; with `adjustFontFallback` matched, the swap no longer
  moves any layout, and a first visit that never shows the design face is worse than a
  late swap.
- **Two font files stopped being preloaded** — 52 kB a phone no longer fetches before
  it can paint. Atkinson Hyperlegible is only used with "Easier to tell apart" turned
  on, so its two files are `preload: false`. Four preloads (107 kB) became two.
- **Subsetting was measured and rejected.** Every character the site uses plus the
  usual punctuation took Inter 48,432 → 38,496 and Newsreader 58,152 → 55,332 — 13 kB,
  because the axis data dominates a variable font. Only fifteen non-ASCII characters
  appear anywhere.
- **The week card has its own route budget.** `pnpm bundle:check` now also sums a
  route's own chunks minus `rootMainFiles` and holds `/week/[id]/page` to **90 kB
  gzipped**. It reports 9 chunks, 62,814 gzipped and 212,942 raw.
- **Four static assets were being served with no cache policy.** Icons get a day,
  `/search-index.json` an hour, and `/sw.js` and `/offline.html` `no-cache` — a stale
  service worker is how a fix fails to reach someone. Verified with `curl -I`, not by
  reading the config.
- **`icon-512.png` left the `<head>`.** `manifest.ts` already lists it for the Android
  launcher, which is the only consumer that wants that size.
- **No content images, so nothing to optimise:** four icons, 62,072 bytes, and no
  `<img>` outside a test. Re-encoding rejected with the number recorded rather than
  guessed.
- **`/` is still slow and this does not fix it.** The client-rendered dashboard cannot
  redirect to `/onboarding` until it has hydrated, so the RSC request starts at
  3,767 ms and the heading paints at 5,361 ms. `router.prefetch` was tried, did nothing
  (the bottleneck is upstream), and was reverted rather than left in as a placebo.
  Filed as its own issue with the measured chain.

### The guide, split into indexes (#96)

- The 409 kB chunk that eight routes still loaded is **gone**. `catchUp` split in
  two — a server half that reads the packs, a client half that reads only what is
  done — and `scripts/gen-indexes.mjs` now writes four narrow indexes instead: pack,
  stage, action and rule. One record per line, so a diff shows the pack that changed.
- **`pnpm content:indexes:check`** fails CI when the generated files have drifted,
  the same way the pack registry already works. The generator reads raw JSON, so it
  bypasses Zod's defaults; a test deep-equals every artifact against the parsed
  registry, which is the only reason to trust it.
- **`/week` is a signpost to `/week/<id>`.** The current week is now a URL a parent
  can bookmark, print, or text to a partner — and the server can send one pack
  instead of all of them. This is a product change that happens to save 140 kB.
- **Search is fetched, not imported.** The index is 412 kB raw and 94 kB gzipped, so
  it is written to `apps/web/public/search-index.json` and downloaded only when a
  parent opens `/search`. They wait one round trip; nobody else pays anything. The
  page says "Opening the guide…" rather than showing an empty result list, because
  an empty list is a wrong answer and a wait is not.
- **`ruleEffects` answers from the index now, and the equivalence test found a real
  inconsistency.** `personalizePack` reports nothing when a rule would empty a pack —
  everything is shown, so there is nothing to explain — while `ruleEffects` reported
  the hidden steps anyway. The old test encoded the wrong behaviour and was rewritten
  rather than preserved.
- **The bundle budget ratcheted from 450 kB to 150 kB**, and the exclusion had to
  change with it: the old `framework-*` pattern never matched Next's hashed runtime
  chunks, so the check had been counting 174 kB of React against our own budget. It
  now excludes `buildManifest.rootMainFiles` by name. Largest own chunk: 140,027 B.
- Measured on fresh builds: `/` 261 → 197 kB gzipped, `/search` 270 → 150, `/shelf`
  251 → 177, `/history` 252 → 188, `/safety` 246 → 160, `/email` 255 → 191,
  `/settings` 263 → 199, `/together` 258 → 172. `/week`, `/library`, `/onboarding`,
  `/appointments` and `/triage` moved by less than 500 bytes, which is the check that
  nothing else changed.
- One number got worse and it is written down: Lighthouse's `total-byte-weight` on
  `/search` went 497 → 563 kB, over the 500 kB warning, because Next now prefetches
  the four other tabs whose chunks used to be inside the bundle that was already
  loaded. It is a warning, the performance score is still above 0.9, and turning
  prefetch off would make every tab switch a round trip.
- `engines.node` is now `>=22.18`, because the generator imports a `.ts` module and
  that is the first Node that strips types without a flag.

### The paywall, in four places and nowhere else (#40)

- Four gates, decided one at a time: **the week you are not in**, **printing a
  week**, **a sixth pin**, and **inviting a partner**. The week you are in is
  always free. The rule lives in `useWeekGate` and nowhere else.
- **Red flags are never behind the wall.** A locked week still shows "Call now if"
  below the card — the test opens week 20 as a free household and asserts the
  heading is visible while the steps are not.
- **Nothing is gated while the plan is loading.** Every gate reads
  `!known || entitled`, so a parent who paid never sees a wall for their own week
  on a slow connection. A free parent sees content for a moment instead; that
  error is invisible and self-correcting.
- The sixth pin is refused with a sentence — "Five pins is the free limit." — and a
  **Not now**, not an error. Unpinning still works at the limit, because a parent
  must always be able to free a slot. `entitlements.test.ts` now asserts
  `FREE.pinLimit === 5` so the spelled-out copy cannot drift from the rule.
- A free household loses the invite _form_ and keeps every partner link it already
  had. Access a family already has is not something a downgrade takes away.
- **The wall is rendered, not enforced.** Packs ship in the client bundle and the
  print route is static, so the paywall is a product boundary. With JavaScript off
  the print page prints what the static HTML holds. That is the trade for a week
  that works offline and prints without scripts, and it is written down in
  `EVIDENCE.md` §51 rather than left to be discovered.
- Two journey tests now run on Plus (`changing a setting re-personalizes the week`,
  `search finds a step`), because they open weeks a free household cannot. A third
  e2e assertion was wrong in a way worth keeping: it looked for a "Red flags"
  heading that does not exist — the heading is "Call now if".
- 100% coverage on `week-gate.ts`, `entitlements.ts`, `Paywall.tsx` and
  `PrintGate.tsx`; three new `Paywall` stories; the e2e helpers (`signed`,
  `upgrade`, `address`, `onboard`, `signIn`) are now in one file instead of five.

### Accessibility: the settings that were already written now do something (#44)

- `tokens.css` had `:root[data-contrast="more"]` and `:root[data-motion="reduced"]`
  since the first commit, and **nothing in the app ever set those attributes**.
  The device media queries worked; the in-app overrides were dead CSS. They are
  live now.
- Three settings in `/settings`: **More contrast**, **Less motion**, and
  **Easier to tell apart** (Atkinson Hyperlegible, self-hosted, 11 KB per weight).
  There is no text-size slider, and the copy says why: the browser's zoom is
  better at that than a second, worse zoom.
- The attributes are set by an inline script that runs **before the first paint**,
  not by a React effect. An effect runs after paint, so a parent who needs high
  contrast would see one frame of the low-contrast page on every cold load.
- Zeroing a transition duration does not remove the movement. The route settle is
  a 4px transform, and at `0ms` it still jumps and returns — a flash. It is now
  removed outright under reduced motion.
- `Card` carries `data-surface` so Windows High Contrast Mode can draw a border
  around a sunken card, which is a card only because of its background colour.
- `offline.html` honours the device's contrast and motion settings. Its contrast
  block had to come before the dark-scheme block, or dark mode would have been
  given dark-on-dark text.
- Seven new axe runs (four under the new settings), a keyboard-only test, a
  320px reflow test over seven routes, and a 200%-text test. **The 320px test
  passed** — the five bottom tabs were a guess and the guess was right.
- `A11Y_CHECKLIST.md` records what is automated, what is manual, and what is
  **not done**: no VoiceOver/NVDA pass, no Windows High Contrast Mode
  verification, no user testing with a disabled parent.

### Triage: a parent of a two-year-old can now find the path (#50)

- The tree had 31 paths, so the issue's "20 paths" was already met. It also had
  **no answer for a child past their first birthday** — a parent of a toddler
  who had swallowed a button battery had nowhere to go. That was the real gap.
- 13 nodes and 30 results became **29 nodes and 67 results**, and 31 paths
  became **69**. New branches for pregnancy (preterm contractions, waters
  breaking, severe pain, vomiting, a suspected UTI), after birth (mastitis, a
  caesarean wound, a swollen leg, not being able to pee), the baby (feeding,
  green vomit, dehydration, a bang to the head, jaundice, the cord) and a whole
  new **child** branch (swallowed, breathing, head, fever, skin, burn, rash,
  swelling).
- The three "what is wrong" nodes were already at the schema's six-answer cap,
  so each new branch hangs off an existing "something else" answer. A first
  question with nine answers is a menu, not a question.
- Three results were **not** reused for the child branch, because their bodies
  say "refusing feeds", "older baby" and "in a baby who is feeding and alert".
  Child-specific variants were written instead.
- A new guard test asserts the first question reaches every stage, including a
  child. Removing the `child` answer makes the tree fail to load entirely.
- Two product-level e2e tests walk the child branch by clicking and by deep
  link, and an axe test runs on a child outcome.
- Fixed a pre-existing e2e flake: a bare `for` loop of "Next →" clicks lost hops
  because `click()` resolves before the next page renders. Multi-hop loops now
  await each URL.

### Offline: the guide opens on a train, and says what it is (#42)

- Added a web app manifest, four committed PNG icons (192, 512, a full-bleed
  maskable 512, and a 180 apple-touch icon), and a hand-written service worker
  with no Workbox.
- A navigation is **network-first with no timeout**. The cache is a fallback
  for when the network is gone, never a shortcut for when it is slow — a
  timeout would serve a cached safety page to a parent who is online.
  Content-hashed assets are cache-first; only a 200 is ever cached.
- **A Next.js route cannot be the offline fallback.** Serving `/offline`'s HTML
  for another URL means its JS chunks are missing, and a missing chunk turns
  the page into Next's "Application error" boundary. The fallback is now a
  static `public/offline.html` with no JavaScript and inline CSS.
- The safety page and the triage tree say something different offline: "These
  numbers are always right. Anything added to this page since you last opened
  it is not here." Everywhere else it is one line in `text-ink-faint`.
- Added an install prompt in Settings with no dismissal state and no nag, and
  the Share → Add to Home Screen path for iOS, which has no
  `beforeinstallprompt`.
- Split `OfflineNote` and `InstallPrompt` into a presentational half and a
  stateful half so Storybook can render every state without faking a browser
  global.
- 24 new component tests, 9 offline e2e tests, 4 stories. 1,372 unit tests,
  94 chromium e2e, 91 storybook stories.

### The link library: 251 places to go, and a disclosure on every one (#49)

- Grew the catalogue from 89 entries to **251** across seven files: 104
  authoritative, 53 gear, 28 extra, 27 apps, 14 community, 14 services, 11
  books. Every URL was probed live before it was written down; about 40
  candidates were rejected for 403, 402, 404 or a refused connection.
- Found **six parked domains** that had been recorded as verified, because the
  prober printed 200 and an empty title and the status was read instead of the
  title. `theyesbrain.com`, `shadesofblue.org`, `mush.app`, `emilyoster.com`,
  `spectra-baby.com` and `thinkbaby.com` all answer 200 with a one-line
  `/lander` redirect script. Three were repointed, three were deleted because
  the need was already covered, and three real gaps were filled to keep the
  count at 251: Head Start, Crisis Text Line, and Boot Camp for New Dads.
- The link checker now reads the body of any small 200 and fails on a
  `/lander` redirect, so a parked domain fails locally as well as in CI.
- `themom.co` went down between the probe and the final run and was replaced
  with MOMS Club, which makes the same promise.
- Dropped Reddit entirely. `reddit.com/r/*` serves a "Prove your humanity"
  page and `old.reddit.com` redirects to a login, which the redirect rule
  correctly reads as a move.
- Found three reassigned domains: `aquaphor.com` is now a water-filter
  company, `diono.com` redirects to an Amazon storefront, and
  `fabermazlish.com` redirects to `howtotalkworkshops.com`. The last entry
  now points at the destination.
- Added the affiliate disclosure to `LinkCard`: one sentence in
  `text-ink-faint` when `affiliate` is true, nothing when it is false. No
  banner, no icon, no "AD". The schema already forbids `affiliate: true` on
  anything but a `commercial` type.
- Added `last_checked` to every card as "Checked October 20, 2026", formatted
  with `T12:00:00` so a timezone west of UTC cannot show yesterday.
- Added a "What can you spend?" filter to `/library`, so the three price tiers
  are something a parent can narrow to rather than a label to read.
- Fixed three search regressions the new content exposed. The tie-break is now
  `score desc || title.length asc || title.localeCompare`, because a shorter
  title is a broader page — "Milestones by age" beats eleven "Milestones by N
  months" pages. `aap` needed the acronym in a title, so `aap.org` is its own
  entry. `feeding` now answers with the CDC formula-feeding page, which is a
  better answer for the bare word than the postpartum step was.
- 287 links checked, none broken, none moved. 1,348 unit tests, 85 chromium
  e2e, 87 storybook stories, Lighthouse assertions pass on all seven URLs.

### Toddler months 13–36: the guide no longer ends at the first birthday (#83)

- Wrote 24 packs covering toddler months 13 to 36, one per month. Every month
  from the first birthday to the third now has one, with an essential action,
  red flags, and sources cited to CDC's _Act Early_ milestones and AAP's
  _HealthyChildren_ toddler indexes.
- Found that there were **no toddler packs at all** — not one. A parent whose
  child turned one stayed on `infant-month-12` forever, because
  `findPackForStage` returns the most recent pack at or before the stage and
  month 12 was the most recent pack there was.
- Added a unit test that walks every reachable stage — pregnancy weeks 4–42,
  postpartum weeks 1–12, infant months 3–12, toddler months 13–36 — and fails
  if any of them has no pack. This is the guard that would have caught the gap.
- Added an e2e test that onboards a parent of a two-year-old and asserts the
  week page shows Month 26, not the month-12 pack.
- Rewrote `email.test.ts`'s `no-pack` test. It used a toddler stage as its
  example of a gap, and now that every stage has a pack the reason is
  unreachable from the real corpus. The test passes `packs: []` and asserts the
  guard fires, which is what the branch is actually for.
- Changed the empty-search e2e test's example query from `stroller` to
  `piano lessons`. The toddler packs mention a stroller, so the old query now
  returns three real results. The empty state was never wrong; the corpus
  changed under the test.

### The first year: 21 packs, and one that could never be reached (#48)

- Wrote 21 packs covering postpartum weeks 2–12 and infant months 3–12. Every
  week and month from birth to the first birthday now has one, with an
  essential action, red flags, and sources cited to CDC, AAP and ACOG.
- Deleted `infant-month-2`. It had `stageIndex: 2`, and `computeStage` clamps
  infant to month 3, so no parent could ever land on it — `findPackForStage`
  returned month 3 instead. Its content is covered by postpartum weeks 8 and 9,
  which is where a parent at that age actually is. One article, two recall
  matches, five search expectations and one e2e route list were repointed at
  `pp4-safe-sleep`.
- The issue asked for 14 daily packs. `computeStage` never produces
  `unit: "day"`, so the delivered shape is the shape the stage model has.
- Clinical sign-off is still pending on every pack.

### Pregnancy, week by week: all 39 weeks, and the registry that hid them (#47)

- Wrote the 33 missing pregnancy packs, weeks 4 to 42. Every week now has one
  essential action, at most three core actions, at least one red flag and at
  least one source, in the voice the first six established.
- Added `scripts/gen-registry.mjs` and `pnpm content:registry`. The pack
  registry was a hand-maintained list of nine imports, so 33 validated packs
  were invisible to the app and `/week/[id]` prerendered 9 paths instead of 42.
  It is generated now, and `pnpm content:registry:check` fails in CI if it
  drifts.
- Fixed a search bug: `scoreTerm` used raw substring matching, so "aid" matched
  "paid" and a search for legal aid returned paid-leave actions. Matching is
  now word-prefix.
- Raised `FUZZY_FLOOR` from 0.55 to 0.62. At 0.55, "stroller" fuzzy-matched
  "stronger", so a parent looking for a stroller got Braxton Hicks.
- Retitled the week-20 anatomy action from "Book your anatomy scan" to "Go over
  your anatomy scan results". Week 15 already books it, and at week 20 the scan
  is due.
- Replaced two dead URLs found by `check-links.mjs`: the DOL state paid-leave
  page in `pregnancy-w19`, and the CDC quitline in `pregnancy-w5` (which was in
  an option, not in `sources`).
- Rewrote four e2e tests whose premises the new content invalidated. All four
  were stale, not product bugs.

### The weekly email: three things, and nothing if there is nothing (#33)

- Added `apps/web/src/lib/email.ts`: the `WeeklyEmail` model, `resolve`,
  `weeklyEmailReason`, `buildWeeklyEmail`, `nextSendAt` and
  `sendWeeklyEmail`. **A reason, not a boolean** — ten values, so the preview
  and the job log can both say which promise stopped the send.
- Added `apps/web/src/emails/WeeklyEmail.tsx`, the React Email template:
  hardcoded hex, no images, no tracking pixel, the unsubscribe link visible in
  the body, and the red flag as a 2px clay left border rather than a banner.
- Added `/email`, a preview of exactly what would be sent, and a
  "See what this week's email would say" link from settings. It says in its
  first sentence that nothing is sent yet, because there is no mail server.
- **`null` in five cases, and each one is a promise.** Not onboarded, no
  stage, no pack, the gate said no, and nothing left to do. An email that says
  "you're all done" is a re-engagement drip wearing a friendly face.
- **No re-engagement drips by construction.** There is no function that takes
  a "last seen" date. The email is always about the week the parent is in now.
- **The subject uses `stageLabel(stage)`, not `pack.title`.** A week-30 parent
  reads the week-28 pack; heading that email "Week 28" would be a lie in the
  subject line.
- **8am in the parent's zone, not 8am UTC.** `nextSendAt` does two offset
  passes because the offset at the guessed instant can differ from the offset
  at the real one. At exactly the send hour it rolls to tomorrow: sending
  twice is worse than sending late.
- **The key is `packId:YYYY-MM-DD`**, recorded by the caller after a
  successful send, so a transport that throws leaves the email sendable.
- **Fixed a real bug this found:** the onboarding "assume I am 28 weeks"
  shortcut computed its due date from the UTC date while every other surface
  uses `localDate`. In Los Angeles after 5pm a brand-new parent landed on
  week 27 and read the week-20 pack. Third place that bug has been fixed.
- 36 tests for `email.ts`, 8 for the template, 9 for the preview, all at 100%
  coverage. 7 e2e tests, 2 axe runs, 4 stories.

### Reminders: a date, not a week (#34)

- Added `apps/web/src/lib/reminders.ts`: `localDate`, `addDays`,
  `dueReminders`, `reminderKey`, `unseen` and `wouldPush`. An appointment is
  raised the day before its window opens; a pin is raised on the day the
  parent chose.
- **"Tomorrow" is computed from the local calendar, not from UTC.**
  `toISOString().slice(0, 10)` rolls over at 7pm in New York, which would
  raise the reminder a day early for anyone west of Greenwich. The same bug
  was in `apps/web/src/app/appointments/page.tsx` and is fixed there too.
- Added `apps/web/src/lib/appointments.ts` — `datedAppointments` merges the
  generated schedule with the parent's own appointments, so the dashboard and
  the appointments page cannot disagree about what is coming up.
- Added `Pin.remindOn` with `setPinReminder`, and a "Remind me" control on
  each pin row. A reminder is a property of the pin, so unpinning removes it
  and there is no second list to keep in step.
- Added `reminded` to `AppState` with `markReminded`. The key carries the day
  (`appointment:w28:2026-10-21`), so putting away tomorrow's visit does not
  silence the same visit a week later. `markReminded` is idempotent and does
  not write when every key is already recorded.
- Added `apps/web/src/components/ReminderCard.tsx` — "Coming up", with a
  "Tomorrow" group and a "Today" group, each with its own "Got it". It sits
  above the week card because an appointment tomorrow outranks a step that
  can wait until Sunday.
- **The card is information, not a notification.** It is not gated by quiet
  hours or by the push toggle — a parent who opened the app is asking what is
  coming up. `wouldPush` is the gated question, and it is the first
  production caller of `shouldSend` from #35.
- Added 28 tests for `reminders.ts`, 7 for `appointments.ts`, 8 for
  `ReminderCard.tsx`, 6 for `PinList.tsx`, 3 for `pins.ts` and 17 store
  tests. 6 e2e tests, one axe run with both groups showing, 3 stories.
- See [`EVIDENCE.md`](EVIDENCE.md) §30.

### Notification preferences: one gate every job must call (#35)

- Added `apps/web/src/lib/notifications.ts`: `NotificationPrefs`,
  `DEFAULT_NOTIFICATIONS`, `isQuietHour`, and `shouldSend` — the single
  function a future email or push job must consult. It returns a reason
  (`ok`, `loss`, `paused`, `off`, `quiet-hours`, `not-due`) rather than a
  boolean, so a job that does not send can say why.
- The order of the checks is the order of the promises: loss mode first, then
  the parent's own pause, then the channel, then the hour, then the cadence.
  Quiet hours apply to push only — an email at 3am waits in an inbox, a push
  at 3am wakes someone.
- Added `notifications` to `AppState` with `migrateNotifications` and
  `setNotifications`. A patch merges; a replacement would reset the other
  toggles to their defaults. An unrecognised frequency, an hour outside 0–23
  and a non-boolean toggle all fall back rather than throwing.
- Added `apps/web/src/components/NotificationSettings.tsx` and a "What we send
  you" section on `/settings`. It says plainly that nothing is sent yet: a
  toggle that quietly does nothing is worse than no toggle.
- Added 20 gate tests, 9 store tests, 13 component tests, 5 stories, 5 e2e
  tests and a keyboard test. `notifications.ts` and `NotificationSettings.tsx`
  are both at 100% coverage.

### Recall notices: tell the parent who has the thing (#32)

- Added `packages/content/src/recalls.ts`: the recall schema, `matchRecalls`,
  `recallKey`, and `STRENGTH` — `option` beats `step` beats `keyword`, and one
  notice per recall. A recall that matches nothing is a schema error.
- Added `packages/content/recalls/recalls.json`: five real CPSC recalls, all
  `stop-use`, all citing a page that returns 200 and passes the redirect rule.
  Hand-curated; there is no ingestion job.
- Added `lintRecall`/`lintRecalls` — narrower than the pack lint, because a
  recall is an agency record and holding a CPSC hazard statement to a grade-8
  ceiling would mean rewriting the agency's words.
- Added `apps/web/src/lib/recalls.ts`, `RecallNotice.tsx` and `RecallList.tsx`,
  and a queue on the dashboard between the week card and the pins. The queue
  fills on the dashboard, not on a timer, and a withdrawn recall is dropped
  rather than shown from the snapshot.
- Added 34 content tests, 12 glue tests, 13 store tests, 18 component tests,
  8 stories, 3 e2e tests and an axe test.

### Red-flag surfaces: help is a link before it is a drawer (#31)

- Added `apps/web/src/lib/help.ts`: `HELP_NUMBERS`, the five escalations that
  carry a number, read by both `/safety` and the drawer so the two cannot
  disagree.
- Added `apps/web/src/components/HelpNow.tsx`: `isPlainClick` (exported, pure),
  `HelpDialog` (the numbers, this week's flags, and links to `/safety` and
  `/triage`), and `HelpNow` — a real `<a href="/safety">` that opens the drawer
  on a plain click and leaves a modified click alone.
- Added `apps/web/src/components/CrisisFooter.tsx`, rendered on
  `/read/[slug]` when the article's domain is `mind`.
- Added "Get help now" to the `AppShell` header and to the onboarding header,
  which has no shell. The stage label is now hidden below `sm` so the header
  fits at 320px.
- Added a 35-profile × 9-pack invariant test asserting red flags are never
  hidden or trimmed, plus a test that loss mode is the only case where the
  week's flags are absent.
- Added two axe tests, two journey tests, two no-JS tests, and four stories.
  The keyboard test now tabs until focused rather than counting tabs.

### Triage: three outcomes, and none of them is "you are fine" (#30)

- Added `packages/content/src/triage.ts`: the tree model, `treeIssues`, `walk`,
  `paths`, `walkAnswers`, `nextNode`, `encodePath`/`decodePath`, and the
  `REASSURANCE` ban list. 100% coverage.
- Added `packages/content/triage/triage.json`: 13 nodes, 30 results, 31
  root-to-outcome paths and 15 verified sources, across three roots — me and
  pregnant, me and recently given birth, and the baby.
- Added `packages/content/src/triage-registry.ts`. `loadTriage` parses before it
  validates, so a malformed tree reports its Zod issues instead of throwing
  `tree.nodes is not iterable`.
- Added two lint rules, `reassurance` and `unreviewed`, and `lintTriage` /
  `lintTriages`. The build gate now prints the path count and every result's
  escalation and review date.
- Added `apps/web/src/components/Triage.tsx` and `/triage`, a URL-driven page
  that works with JavaScript disabled. Linked from `/safety`.
- Added 53 content tests, 15 component tests, 6 lint tests, 2 axe tests, 2
  no-JS tests and 3 journey tests. The link check now covers the tree's
  sources: 130 links, none broken, none moved.

### Onboarding: six steps, a detected country, and a draft that resumes (#16)

- Rewrote `OnboardingFlow` from four steps to six: where you are, when, where,
  how you feed, whether it is your first, and the payoff. Three of the six can
  be skipped, and a skipped answer is left out of the profile rather than
  filled with a default.
- Added `apps/web/src/lib/country.ts`: `detectCountry()` reads the IANA time
  zone first and `navigator.language` second, against 36 explicit US zones and
  5 UK zones. `isCovered()` reads `ENABLED_LOCALES`, so the country gate and
  the appointment schedule cannot drift apart.
- Added an onboarding draft under its own key (`ninetothree.onboarding.v1`)
  with a seven-day TTL, cleared by `completeOnboarding` and `resetAll`. A
  half-finished onboarding is not the parent's state and never reaches the
  history export.
- Added the `formula-options` option rule. The `feeding` question previously
  changed nothing: the `formula-feeding` hide rule matched words the content
  did not use. Hiding the step would have removed advice that is true of a
  bottle too, so the rule trims the two lactation-consultant options instead.
- Added `apps/web/src/lib/onboarding.test.ts`, which proves the AC one answer
  at a time at the starting point where it matters, and proves country changes
  the schedule and not the week card.
- Added two e2e tests: onboarding completes in under ninety seconds with every
  answer recorded, and an abandoned onboarding resumes at the right step while
  a stale draft is forgotten.

### Help me choose, for the one step that is a purchase (#29)

- Added `packages/content/src/chooser.ts`: the `Chooser` model (exactly three
  questions, one to four recommendations), `choose()` — scored, tie-breaking on
  clause count then declaration order, returning `undefined` when nothing
  matches — and `chooserIssues()`.
- Added `Action.chooser` and `Action.noChooser`, and wrapped `coreActions` in
  `ActionWithChooser`, which makes a `buy` action with neither a build error.
  Only a `buy` action may carry either field, and not both.
- Added the high chair chooser to `infant-month-6.json`: three questions
  (footprint, budget, whether it should last past three) and four
  recommendations, each with a reason.
- Added `Choice` to the store — `{ optionId, label, at }` — with `chooseOption`,
  `clearChoice` and `chosenOption`. A choice is a snapshot, and it is separate
  from progress: choosing is not doing.
- Added `Chooser` and `ChooserResultView`, and the `/choose/[actionId]` route.
  The step now says "Not sure which? Help me choose", or "You chose X. Change
  it" once a choice is recorded.
- Added a journey test that walks the three questions, reads the answer, uses
  it, and finds it on the step; an axe test on `/choose/m6-highchair`; and
  `/choose/m6-highchair` to the Lighthouse URLs.

### Long reads, with their sources and a review date (#28)

- Added `packages/content/src/articles.ts`: the `Article` schema, `loadArticles`,
  `assertValidArticles`, `articleProse`, `articlesForStage`,
  `articlesForAction` and `articleHref`. An article needs a source, a
  reviewer, a review date and an update date, and its stage range cannot run
  backwards.
- Added six articles in `packages/content/articles/`: the glucose test, the
  rear-facing car seat, safe sleep, formula, starting solids, and postpartum
  mood. Each cites two or three verified sources and points at the step it
  explains.
- Added `lintArticle` and `lintArticles`, with an `unsourced-article` rule: a
  health article must cite a clinical or government source. The lint found one
  real sentence ("cannot guarantee clean water") and it was rewritten.
- Added `/read` and `/read/[slug]`, rendered from Markdown by MDX with no
  components map, plus `SourceBlock`, `RelatedActions` and `ArticleBody`.
- Added a "Long read —" link to a step that has an article, and a link back
  from the article to the step.
- Added print rules for articles, and a test that asserts the print stylesheet
  is still there.
- Extended `scripts/check-links.mjs` to read article sources, with a count
  assertion so a source that stops matching fails the job. 122 links checked,
  none broken, none moved.
- Added `/read/glucose-test` to the Lighthouse URLs. All five audited URLs
  score 1.0/1.0/1.0/1.0.

### Search over the whole guide (#27)

- Added `packages/content/src/search.ts`: `buildIndex`, `parseQuery`,
  `trigrams`, `similarity` and `search`, with a scoring ladder that puts a
  title match above a keyword, a keyword above a body match, and a typo
  above nothing.
- Added a `keywords` field to `Action`, so a pack can declare the word a
  parent types ("ultrasound") when it differs from the word a clinician
  writes ("anatomy scan"). Twenty-seven actions declare keywords.
- Added a 100-query fixture as the acceptance criterion, plus a p95 timing
  assertion. All 100 return their expected result in the top five.
- Added `/search`, a `SearchResults` component, and a Search link in the
  header. The no-results state says "Nothing here for that." and offers the
  library; a test asserts "no results", "oops" and "0 results" never appear.
- Added `/search` to the Lighthouse URLs. All four audited URLs score
  1.0/1.0/1.0/1.0.

### The week card is readable before any script runs (#18)

- Added a `no-js` Playwright project that turns JavaScript off entirely, and
  four tests asserting the week, the library and the safety page render in
  full without it. The week was already server-rendered; nothing proved it.
- Added a keyboard-path test: skip link, then Tab to the first step's Done
  button, then Enter.
- The also-know and red-flag sections are **not** drawers. The issue asked for
  drawers; `UX_CRAFT.md` says a red flag is never collapsed, and a drawer that
  needs a script to open is a drawer a parent on a bad connection cannot open.
  Both sections are plain, always-visible markup.
- The three-action cap was already enforced by the schema
  (`coreActions: z.array(Action).min(1).max(3)`) and already tested.
- Largest Contentful Paint on `/week/pregnancy-w28` is 609 ms, measured by
  Lighthouse in CI.

### Personalisation rules (#22)

- Split the rule table into `HIDE_RULES`, `ADD_RULES`, `ADJUST_RULES` and
  `OPTION_RULES`, unioned in `RULE_IDS`.
- `add` keeps content in content: a rule decides whether a step appears, the
  pack decides what it is, via the new `profileActions` field.
- `adjust` formalises the mind-first reorder that used to be hardcoded.
- Loss mode: a quiet panel instead of a week, no weekly email, nothing
  deleted, and the safety page untouched.
- Fixed `updateProfile` being unable to clear a field. Added `setProfile`.
- Every rule has a fixture, and a test fails when one is added without.
