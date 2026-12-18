import { defineConfig } from "vitest/config";

/**
 * Two kinds of test, one runner.
 *
 * The shell's own files are plain logic — which screen a link opens, whether
 * the adapter round-trips — and run in node. The Today model and the screen
 * that draws it need a document and a React renderer, so they run in jsdom
 * against react-native-web, exactly as `@ninetothree/ui-native` does.
 *
 * There is no Xcode licence and no Android SDK on this machine, so no
 * simulator can run. react-native-web gives the same component names and the
 * same props object, which proves structure, roles and tokens; it does not
 * prove pixels. `EVIDENCE.md` §77 says so.
 */
export default defineConfig({
  esbuild: { jsx: "automatic" },
  resolve: {
    alias: [{ find: /^react-native$/, replacement: "react-native-web" }],
  },
  test: {
    globals: true,
    setupFiles: ["./vitest.setup.ts"],
    environmentMatchGlobs: [["src/**/*.test.tsx", "jsdom"]],
    environment: "jsdom",
    server: { deps: { inline: [/@ninetothree\//] } },
    coverage: {
      provider: "v8",
      include: [
        "app/**/*.{ts,tsx}",
        "src/household.ts",
        "src/routes.ts",
        "src/storage.ts",
        "src/boot.ts",
        "src/library.ts",
        "src/library-screen.tsx",
        "src/shelf.ts",
        "src/shelf-screen.tsx",
        "src/search.ts",
        "src/search-screen.tsx",
        "src/safety.ts",
        "src/safety-screen.tsx",
        "src/onboarding-screen.tsx",
        "src/today.ts",
        "src/today-screen.tsx",
        "src/triage.ts",
        "src/triage-screen.tsx",
        "src/week.ts",
        "src/week-screen.tsx",
        "src/together.ts",
        "src/together-screen.tsx",
        "src/appointments.ts",
        "src/appointments-screen.tsx",
        "src/history.ts",
        "src/history-screen.tsx",
        "src/read.ts",
        "src/read-screen.tsx",
        "src/settings.ts",
        "src/settings-screen.tsx",
        "src/updates.ts",
        "src/updates-screen.tsx",
        "src/week-share.ts",
        "src/raising-figure.tsx",
        "src/raising-art.ts",
      ],
      /**
       * Locked to what the suite actually draws. The small number of misses
       * left are defensive arms no shipped content reaches — a pack with no
       * subtitle, an appointment with no note, and fallbacks in `read.ts`,
       * `safety.ts`,
       * `routes.ts` and `week.ts`. `EVIDENCE.md` §77 records the gap.
       */
      thresholds: { statements: 99.95, branches: 97.3, functions: 99.7, lines: 99.95 },
    },
  },
});
