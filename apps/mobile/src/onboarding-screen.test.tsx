import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider, describeLayout, type Layout } from "@ninetothree/ui-native";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DRAFT_KEY } from "@ninetothree/domain";
import { makeApp, makeBootedApp, renderRoute } from "./app-test-utils";
import type { AppStore } from "./store-context";
import { ONBOARDED_KEY } from "./storage";
import { Onboarding, type OnboardingProps } from "./onboarding-screen";

const TODAY = "2026-10-20";

const push = vi.fn();
const replace = vi.fn();
const router = { push, replace };

function draw(
  options: {
    app?: AppStore;
    guessCountry?: OnboardingProps["guessCountry"];
    layout?: Layout;
    testID?: string;
    today?: string;
  } = {},
) {
  const app = options.app ?? makeApp();
  const guessCountry = options.guessCountry ?? (() => "US");
  return renderRoute(
    <Onboarding
      store={app.store}
      router={router}
      today={options.today ?? TODAY}
      guessCountry={guessCountry}
      layout={options.layout}
      testID={options.testID}
    />,
    app,
  );
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function choose(name: string | RegExp) {
  fireEvent.click(screen.getByRole("radio", { name }));
}

function typeDate(value: string) {
  fireEvent.change(screen.getByTestId("onboarding-date"), { target: { value } });
}

function startAs(persona = /^I am the parent/, status: RegExp = /^I am pregnant/) {
  click(persona);
  click(status);
}

function draft(overrides: Record<string, unknown> = {}) {
  return JSON.stringify({
    step: "feeding",
    persona: "parent",
    status: "pregnant",
    date: "2026-12-01",
    country: "US",
    feeding: "",
    firstBaby: "",
    at: new Date().toISOString(),
    ...overrides,
  });
}

beforeEach(() => {
  push.mockClear();
  replace.mockClear();
});

afterEach(cleanup);

function seedDraft(overrides: Record<string, unknown> = {}, extra: Record<string, string> = {}) {
  return makeBootedApp({ [DRAFT_KEY]: draft(overrides), ...extra });
}

describe("Onboarding", () => {
  it("opens by asking who is reading and offers a way to help", () => {
    draw();
    expect(screen.getByTestId("screen-onboarding")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Who is reading?" })).toBeTruthy();
    expect(screen.getByText("Step 1 of 7")).toBeTruthy();
    expect(screen.getByTestId("onboarding-progress").children).toHaveLength(7);
    click("Get help now");
    expect(push).toHaveBeenCalledWith("/safety");
  });

  it("asks where you are right now once it knows the reader", () => {
    draw();
    click(/^I am the parent/);
    expect(screen.getByRole("heading", { name: "Where are you right now?" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^I am pregnant/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^My baby is here/ })).toBeTruthy();
    expect(screen.getByText("Step 2 of 7")).toBeTruthy();
  });

  it("asks a grandparent in their own words and counts their steps", () => {
    draw();
    click(/^I am a grandparent/);
    expect(screen.getByText("Step 2 of 5")).toBeTruthy();
    expect(screen.getByRole("button", { name: /^My grandchild is on the way/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /^My grandchild is here/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^I am pregnant/ })).toBeNull();
  });

  it("resets the status wording when the reader changes", async () => {
    const app = await seedDraft({
      step: "persona",
      persona: "parent",
      status: "parent",
      date: "",
      country: "",
    });
    draw({ app });
    click(/^I am a grandparent/);
    expect(screen.getByRole("button", { name: /^My grandchild is on the way/ })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^My grandchild is here/ })).toBeTruthy();
  });

  it("asks a due date when pregnant and will not continue without one", () => {
    draw();
    startAs();
    expect(screen.getByRole("heading", { name: "When is your due date?" })).toBeTruthy();
    expect(screen.getByTestId("onboarding-continue")).toBeDisabled();
    typeDate("2026-12-01");
    expect(screen.getByTestId("onboarding-continue")).not.toBeDisabled();
    click("Back");
    expect(screen.getByRole("heading", { name: "Where are you right now?" })).toBeTruthy();
  });

  it("survives a date as it is typed and waits for a real one", () => {
    draw();
    startAs();
    typeDate("2");
    expect(screen.getByTestId("onboarding-date")).toHaveValue("2");
    expect(screen.getByTestId("onboarding-date-error")).toBeTruthy();
    expect(screen.getByText("Use a full date in YYYY-MM-DD format.")).toBeTruthy();
    expect(screen.getByTestId("onboarding-continue")).toBeDisabled();

    typeDate("2026-02-31");
    expect(screen.getByTestId("onboarding-continue")).toBeDisabled();

    typeDate("2026-12-01");
    expect(screen.queryByTestId("onboarding-date-error")).toBeNull();
    expect(screen.getByTestId("onboarding-continue")).not.toBeDisabled();
    click("Continue");
    expect(screen.getByRole("heading", { name: "Where are you?" })).toBeTruthy();
  });

  it("asks a birth date when the baby is here and offers no 28-week shortcut", () => {
    draw();
    startAs(/^I am the parent/, /^My baby is here/);
    expect(screen.getByRole("heading", { name: "When was the baby born?" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: /assume I am 28 weeks/ })).toBeNull();
  });

  it("offers a way past not knowing the due date", () => {
    draw();
    startAs();
    click(/assume I am 28 weeks/);
    expect(screen.getByTestId("onboarding-date")).toHaveValue("2027-01-12");
    click("Continue");
    expect(screen.getByText(/We guessed the United States from your device/)).toBeTruthy();
    expect(
      screen.getByRole("radio", { name: "The United States" }).getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("says nothing about a guess when it has none, and says only the US is covered", () => {
    draw({ guessCountry: () => undefined });
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    expect(screen.getByRole("heading", { name: "Where are you?" })).toBeTruthy();
    expect(screen.queryByText(/We guessed/)).toBeNull();
    expect(screen.getByText(/We only cover the United States right now/)).toBeTruthy();
    expect(
      screen.getByRole("radio", { name: "The United States" }).getAttribute("aria-checked"),
    ).toBe("false");
  });

  it("says what happens if you pick somewhere else and goes back to the date", () => {
    draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    choose("Somewhere else");
    expect(screen.getByText(/the numbers in it are US numbers/)).toBeTruthy();
    click("Back");
    expect(screen.getByRole("heading", { name: "When is your due date?" })).toBeTruthy();
  });

  it("asks how you plan to feed during pregnancy and lets you skip it", () => {
    draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    click("Continue");
    expect(screen.getByRole("heading", { name: "How do you plan to feed?" })).toBeTruthy();
    expect(screen.getByText("Step 5 of 7")).toBeTruthy();
    click("Skip");
    expect(screen.getByRole("heading", { name: "Is this your first baby?" })).toBeTruthy();
  });

  it("still asks how you are feeding when the baby is only a few months old", () => {
    draw();
    startAs(/^I am the parent/, /^My baby is here/);
    typeDate("2026-06-20");
    click("Continue");
    click("Continue");
    expect(screen.getByRole("heading", { name: "How are you feeding?" })).toBeTruthy();
    expect(screen.queryByRole("radio", { name: /cup/ })).toBeNull();
  });

  it("asks how feeding is going once solids have started", () => {
    draw();
    startAs(/^I am the parent/, /^My baby is here/);
    typeDate("2026-02-20");
    click("Continue");
    click("Continue");
    expect(screen.getByRole("heading", { name: "How is feeding going?" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Breastfeeding, and starting solids" })).toBeTruthy();
  });

  it("asks a two-year-old's parent what the child is eating and records the cup answer", () => {
    const { app } = draw();
    startAs(/^I am the parent/, /^My baby is here/);
    typeDate("2024-10-20");
    click("Continue");
    click("Continue");
    expect(screen.getByRole("heading", { name: "What is your child eating now?" })).toBeTruthy();
    expect(
      screen.getByRole("radio", { name: "Table food and milk or water from a cup" }),
    ).toBeTruthy();
    expect(screen.queryByRole("radio", { name: "Not decided yet" })).toBeNull();
    choose("Table food and milk or water from a cup");
    click("Continue");
    click("Skip");
    click("Show me");
    expect(app.store.getSnapshot().profile.feeding).toBe("cup");
  });

  it("records the answers and sends the parent to the dashboard", () => {
    const { app } = draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    click("Continue");
    choose("Formula");
    click("Continue");
    choose("No, I have done this before");
    click("Continue");
    expect(screen.getByRole("heading", { name: "That is everything we need." })).toBeTruthy();
    expect(screen.getByTestId("onboarding-starting-at").textContent).toBe("Week 34");
    expect(screen.getByText(/Reading as the parent/)).toBeTruthy();
    expect(screen.queryByText(/You skipped/)).toBeNull();
    click("Show me");

    const state = app.store.getSnapshot();
    expect(state.onboarded).toBe(true);
    expect(state.status).toBe("pregnant");
    expect(state.dueDate).toBe("2026-12-01");
    expect(state.profile).toEqual({ country: "US", feeding: "formula", firstBaby: false });
    expect(push).toHaveBeenCalledWith("/today");
    expect(replace).not.toHaveBeenCalled();
    expect(app.io.io.load(DRAFT_KEY)).toBeNull();
    expect(app.io.io.load(ONBOARDED_KEY)).toBe("1");
  });

  it("records a birth date for a parent and says the starting month", () => {
    const { app } = draw();
    startAs(/^I am the parent/, /^My baby is here/);
    typeDate("2026-01-01");
    click("Continue");
    click("Continue");
    click("Skip");
    click("Skip");
    expect(screen.getByTestId("onboarding-starting-at").textContent).toBe("Month 9");
    expect(screen.getByText(/You skipped 2 questions/)).toBeTruthy();
    click("Show me");

    const state = app.store.getSnapshot();
    expect(state.status).toBe("parent");
    expect(state.birthDate).toBe("2026-01-01");
    expect(state.dueDate).toBeUndefined();
    expect(state.profile).toEqual({ country: "US" });
  });

  it("goes back through the parent's questions without losing answers", () => {
    draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    click("Continue");
    choose("Formula");
    click("Continue");
    choose("Yes, my first");
    click("Continue");
    click("Back");
    expect(screen.getByRole("heading", { name: "Is this your first baby?" })).toBeTruthy();
    click("Back");
    expect(screen.getByRole("radio", { name: "Formula" }).getAttribute("aria-checked")).toBe(
      "true",
    );
    click("Back");
    expect(
      screen.getByRole("radio", { name: "The United States" }).getAttribute("aria-checked"),
    ).toBe("true");
    click("Back");
    expect(screen.getByRole("heading", { name: "When is your due date?" })).toBeTruthy();
    click("Back");
    expect(screen.getByRole("heading", { name: "Where are you right now?" })).toBeTruthy();
    click("Back");
    expect(screen.getByRole("heading", { name: "Who is reading?" })).toBeTruthy();
  });

  it("says one question was skipped when only one was", () => {
    draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    click("Continue");
    click("Skip");
    choose("Yes, my first");
    click("Continue");
    expect(screen.getByText(/You skipped one question/)).toBeTruthy();
  });

  it("does not record a country we do not cover", () => {
    const { app } = draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    choose("Somewhere else");
    click("Continue");
    click("Skip");
    click("Skip");
    expect(
      screen.getByText(/The schedule and the phone numbers you will see are US ones/),
    ).toBeTruthy();
    click("Show me");
    expect(app.store.getSnapshot().profile).toEqual({});
  });

  it("warns that the numbers are US ones for the UK and keeps the country", () => {
    const { app } = draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    choose("The United Kingdom");
    click("Continue");
    click("Skip");
    click("Skip");
    expect(
      screen.getByText(/The schedule and the phone numbers you will see are US ones/),
    ).toBeTruthy();
    click("Show me");
    expect(app.store.getSnapshot().profile).toEqual({ country: "UK" });
  });

  it("does not ask a grandparent how they are feeding and skips parent questions", () => {
    const { app } = draw();
    startAs(/^I am a grandparent/, /^My grandchild is on the way/);
    expect(screen.getByRole("heading", { name: "When is the baby due?" })).toBeTruthy();
    typeDate("2026-12-01");
    click("Continue");
    click("Continue");
    expect(screen.getByRole("heading", { name: "That is everything we need." })).toBeTruthy();
    expect(screen.getByText(/Reading as a grandparent/)).toBeTruthy();
    expect(screen.getByText(/They are at/)).toBeTruthy();
    expect(
      screen.queryByRole("heading", { name: /how .*feeding|what is your child eating/i }),
    ).toBeNull();
    expect(screen.queryByText(/You skipped/)).toBeNull();
    click("Back");
    expect(screen.getByRole("heading", { name: "Where are you?" })).toBeTruthy();
    click("Continue");
    click("Show me");

    const state = app.store.getSnapshot();
    expect(state.persona).toBe("grandparent");
    expect(state.onboarded).toBe(true);
    expect(state.dueDate).toBe("2026-12-01");
    expect(state.profile).toEqual({ country: "US" });
    expect(push).toHaveBeenCalledWith("/today");
  });

  it("says where a partner's week starts without asking them to feed", () => {
    const { app } = draw();
    startAs(/^I am the other parent/, /^Our baby is here/);
    typeDate("2026-06-01");
    click("Continue");
    click("Continue");
    expect(screen.getByText(/They are at/)).toBeTruthy();
    expect(screen.getByText(/Reading as the other parent/)).toBeTruthy();
    expect(screen.getByTestId("onboarding-starting-at").textContent).toBe("Month 4");
    click("Show me");
    expect(app.store.getSnapshot().persona).toBe("partner");
    expect(app.store.getSnapshot().birthDate).toBe("2026-06-01");
  });

  it("resumes a half-finished onboarding where it was left and keeps the answers", async () => {
    const app = await seedDraft({ feeding: "formula" });
    draw({ app });
    expect(screen.getByRole("heading", { name: "How do you plan to feed?" })).toBeTruthy();
    expect(screen.getByText("Step 5 of 7")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Formula" }).getAttribute("aria-checked")).toBe(
      "true",
    );
  });

  it("does not crash on a saved draft whose date never finished", async () => {
    const app = await seedDraft({ step: "ready", date: "2" });
    draw({ app });
    expect(screen.getByTestId("onboarding-starting-at").textContent).toBe("Not set");
    expect(screen.getByTestId("onboarding-show-me")).toBeDisabled();
  });

  it("ignores a draft older than a week", async () => {
    const old = new Date(Date.now() - 8 * 86_400_000).toISOString();
    const app = await seedDraft({ at: old });
    draw({ app });
    expect(screen.getByRole("heading", { name: "Who is reading?" })).toBeTruthy();
  });

  it("ignores a draft it cannot read", async () => {
    const app = await makeBootedApp({ [DRAFT_KEY]: "{not json" });
    draw({ app });
    expect(screen.getByRole("heading", { name: "Who is reading?" })).toBeTruthy();
  });

  it("writes the draft as the parent answers and clears it when finished", () => {
    const { app } = draw();
    startAs();
    typeDate("2026-12-01");
    click("Continue");
    const saved = JSON.parse(app.io.io.load(DRAFT_KEY) ?? "{}") as {
      step: string;
      status: string;
      date: string;
    };
    expect(saved.step).toBe("country");
    expect(saved.status).toBe("pregnant");
    expect(saved.date).toBe("2026-12-01");
    click("Continue");
    click("Skip");
    click("Skip");
    click("Show me");
    expect(app.io.io.load(DRAFT_KEY)).toBeNull();
  });

  it("sends an already onboarded parent straight to the dashboard", () => {
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "parent",
        birthDate: "2026-01-01",
        profile: { country: "US" },
      });
    });
    draw({ app });
    expect(replace).toHaveBeenCalledWith("/today");
    expect(push).not.toHaveBeenCalled();
    expect(app.io.io.load(DRAFT_KEY)).toBeNull();
  });

  it("forwards the layout and a custom test id to the screen", () => {
    const layout = describeLayout(900, { start: 440, end: 460, angle: 180, posture: "open" });
    draw({ layout, testID: "custom-onboarding" });
    expect(screen.getByTestId("custom-onboarding")).toBeTruthy();
    expect(screen.getByTestId("custom-onboarding-pane")).toBeTruthy();
  });
});

describe("Onboarding with a bare renderer", () => {
  it("renders without a store provider", () => {
    const app = makeApp();
    render(
      <ThemeProvider>
        <Onboarding store={app.store} router={router} today={TODAY} guessCountry={() => "US"} />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("screen-onboarding")).toBeTruthy();
  });
});
