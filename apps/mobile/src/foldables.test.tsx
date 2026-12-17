import { cleanup, render } from "@testing-library/react";
import type { ReactElement } from "react";
import { describe, expect, it } from "vitest";
import { ARTICLES } from "@ninetothree/content/article-registry";
import { LINKS } from "@ninetothree/content/link-registry";
import { PACK_INDEX } from "@ninetothree/content/pack-index";
import { PACKS } from "@ninetothree/content/registry";
import { TRIAGE } from "@ninetothree/content";
import { EMPTY_STATE, curatedFeed, guideIndex, type AppState } from "@ninetothree/domain";
import {
  ThemeProvider,
  columnsFor,
  crossesHinge,
  describeLayout,
  layoutModeFor,
  type Hinge,
  type Layout,
} from "@ninetothree/ui-native";
import { Today, type TodayHandlers } from "./today-screen";
import { todayModel } from "./today";
import { Week, type WeekHandlers } from "./week-screen";
import { weekModel } from "./week";
import { Library, libraryColumns, type LibraryHandlers } from "./library-screen";
import { EMPTY_FILTERS, libraryModel } from "./library";
import { Triage, type TriageHandlers } from "./triage-screen";
import { triageModel } from "./triage";
import { Appointments, type AppointmentsHandlers } from "./appointments-screen";
import { appointmentsView } from "./appointments";
import { History, type HistoryHandlers } from "./history-screen";
import { historyView } from "./history";
import { ReadArticle, ReadIndex, type ReadHandlers } from "./read-screen";
import { readArticleView, readIndexView } from "./read";
import { Safety, type SafetyHandlers } from "./safety-screen";
import { safetyModel } from "./safety";
import { Search, type SearchHandlers } from "./search-screen";
import { searchModel } from "./search";
import { Settings, type SettingsHandlers } from "./settings-screen";
import { settingsModel } from "./settings";
import { Shelf, type ShelfHandlers } from "./shelf-screen";
import { shelfView } from "./shelf";
import { Together, type TogetherHandlers } from "./together-screen";
import { togetherView } from "./together";
import { Updates, type UpdatesHandlers } from "./updates-screen";
import { updatesView } from "./updates";
import { AuthScreen } from "./auth-screen";
import { Onboarding } from "./onboarding-screen";
import { makeApp } from "./app-test-utils";

/**
 * Every mobile screen on the same five widths.
 *
 * A foldable is only a different window until something lands on the crease,
 * so this matrix draws every screen - Today through Updates, auth and the
 * onboarding flow - at 320, 390, 700, 900 and 1100 dp, with a reported crease
 * wherever one would fit, and asserts that every pressable thing is inside one
 * half. Pixels and the physical hinge are still out of reach on this machine;
 * EVIDENCE §85 and §96 say what this does not prove.
 */
const WIDTHS = [320, 390, 700, 900, 1100] as const;
const TODAY = "2026-10-20";
const NOW = new Date(2026, 9, 20, 9, 30);

/** A crease ten either side of the middle, which is where a book reports one. */
function hingeAt(width: number): Hinge | null {
  if (width < 600) return null;
  const middle = Math.round(width / 2);
  return { start: middle - 10, end: middle + 10, angle: 180, posture: "open" };
}

function layoutAt(width: number): Layout {
  return describeLayout(width, hingeAt(width));
}

function spies<T>(): T {
  return new Proxy({}, { get: () => () => undefined }) as T;
}

function pack(id: string) {
  const found = PACKS.find((candidate) => candidate.id === id);
  if (!found) throw new Error(`no pack ${id}`);
  return found;
}

const STATE = { ...EMPTY_STATE, onboarded: true, dueDate: "2026-06-15" };
const ONBOARDED: AppState = {
  ...EMPTY_STATE,
  onboarded: true,
  status: "parent",
  birthDate: "2026-07-20",
};
const EXPECTING: AppState = {
  ...EMPTY_STATE,
  onboarded: true,
  status: "pregnant",
  dueDate: "2026-12-01",
};

function today() {
  return todayModel({ state: STATE, today: TODAY, now: NOW, recalls: [] });
}

function week() {
  return weekModel({
    pack: pack("pregnancy-w28"),
    state: STATE,
    today: TODAY,
    packs: PACKS,
    articles: ARTICLES,
  });
}

function library() {
  return libraryModel({ links: LINKS, filters: EMPTY_FILTERS });
}

function triage() {
  return triageModel({ tree: TRIAGE, answerIds: [] });
}

function assertNothingAcrossTheCrease(container: HTMLElement, testID: string, layout: Layout) {
  if (!layout.hinge) return;
  const wrapper =
    container.querySelector(`[data-testid="${testID}-panes"]`) ??
    container.querySelector(`[data-testid="${testID}-pane"]`);
  expect(wrapper, `${testID} should keep a creased window in one half`).toBeTruthy();
  for (const button of Array.from(wrapper!.querySelectorAll('[role="button"]'))) {
    expect(wrapper!.contains(button)).toBe(true);
  }
  for (const pane of layout.panes) {
    expect(crossesHinge(pane, layout.hinge)).toBe(false);
  }
}

describe("the foldable matrix", () => {
  it.each(WIDTHS)("draws %i dp as the mode and columns the rest of the app expects", (width) => {
    const layout = layoutAt(width);
    const mode = layoutModeFor(width);
    expect(layout.mode).toBe(mode);
    expect(layout.columns).toBe(columnsFor(mode));
    expect(libraryColumns(mode)).toBe(width >= 900 ? 3 : width >= 700 ? 2 : 1);
    // A reported crease is two panes even at a width that would otherwise be one.
    if (layout.hinge) expect(layout.panesAcross).toBe(2);
  });

  it.each(WIDTHS)("keeps every mobile screen inside one half at %i dp", (width) => {
    const layout = layoutAt(width);
    const draw = (element: ReactElement, testID: string) => {
      const view = render(<ThemeProvider>{element}</ThemeProvider>);
      assertNothingAcrossTheCrease(view.container, testID, layout);
      cleanup();
    };
    const day = (iso: string) => iso.slice(0, 10);

    draw(
      <Today model={today()} handlers={spies<TodayHandlers>()} layout={layout} />,
      "screen-today",
    );
    draw(<Week model={week()} handlers={spies<WeekHandlers>()} layout={layout} />, "screen-week");
    draw(
      <Library model={library()} handlers={spies<LibraryHandlers>()} layout={layout} />,
      "screen-library",
    );
    draw(
      <Triage model={triage()} handlers={spies<TriageHandlers>()} layout={layout} />,
      "screen-triage",
    );
    draw(
      <Appointments
        model={appointmentsView(EXPECTING, TODAY, NOW)}
        handlers={spies<AppointmentsHandlers>()}
        layout={layout}
      />,
      "screen-appointments",
    );
    draw(
      <History
        model={historyView(ONBOARDED)}
        handlers={spies<HistoryHandlers>()}
        layout={layout}
      />,
      "screen-history",
    );
    draw(
      <ReadIndex model={readIndexView()} handlers={spies<ReadHandlers>()} layout={layout} />,
      "screen-read-index",
    );
    draw(
      <ReadArticle
        model={readArticleView(ARTICLES[0]!.id)}
        handlers={spies<ReadHandlers>()}
        layout={layout}
      />,
      "screen-read-article",
    );
    draw(
      <Safety model={safetyModel(PACK_INDEX)} handlers={spies<SafetyHandlers>()} layout={layout} />,
      "screen-safety",
    );
    draw(
      <Search
        model={searchModel({ docs: guideIndex(PACKS, LINKS), query: "" })}
        handlers={spies<SearchHandlers>()}
        layout={layout}
      />,
      "screen-search",
    );
    draw(
      <Settings
        model={settingsModel(ONBOARDED, TODAY)}
        handlers={spies<SettingsHandlers>()}
        layout={layout}
      />,
      "screen-settings",
    );
    draw(
      <Shelf
        model={shelfView({ pins: [], query: "", doneCount: 0 })}
        handlers={spies<ShelfHandlers>()}
        layout={layout}
      />,
      "screen-shelf",
    );
    draw(
      <Together
        model={togetherView({ state: "signed-out", formatDay: day })}
        handlers={spies<TogetherHandlers>()}
        layout={layout}
      />,
      "screen-together",
    );
    draw(
      <Updates
        model={updatesView({ state: ONBOARDED, feed: curatedFeed(), loading: false, today: TODAY })}
        handlers={spies<UpdatesHandlers>()}
        layout={layout}
      />,
      "screen-updates",
    );
    draw(
      <AuthScreen
        session={null}
        phase="signed-out"
        appleAvailable
        onGoogle={() => undefined}
        onApple={() => undefined}
        onSignOut={() => undefined}
        layout={layout}
      />,
      "screen-signin",
    );
    draw(
      <Onboarding
        store={makeApp().store}
        router={{ push: () => undefined, replace: () => undefined }}
        today={TODAY}
        guessCountry={() => "US"}
        layout={layout}
      />,
      "screen-onboarding",
    );
  });
});
