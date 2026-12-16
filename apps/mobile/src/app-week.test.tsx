import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Linking, Share } from "react-native";
import { ARTICLES } from "@ninetothree/content/article-registry";
import { PACKS } from "@ninetothree/content/registry";
import { EMPTY_STATE, SKIP_REASONS, addDays, localDate } from "@ninetothree/domain";

import { weekModel } from "./week";
import { weekHtml, weekShareTitle } from "./week-share";
import { makeApp, renderRoute } from "./app-test-utils";
import WeekScreen from "../app/week/[id]";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

const params = vi.hoisted(() => ({ value: {} as { id?: string } }));

const platform = vi.hoisted(() => ({
  printToFileAsync: vi.fn(),
  isAvailableAsync: vi.fn(),
  shareAsync: vi.fn(),
}));

vi.mock("expo-router", () => ({
  useRouter: () => router,
  useLocalSearchParams: () => params.value,
}));

vi.mock("expo-print", () => ({
  printToFileAsync: platform.printToFileAsync,
}));

vi.mock("expo-sharing", () => ({
  isAvailableAsync: platform.isAvailableAsync,
  shareAsync: platform.shareAsync,
}));

function modelFor(app: ReturnType<typeof makeApp>, id = params.value.id ?? "pregnancy-w28") {
  const pack = PACKS.find((candidate) => candidate.id === id);
  return weekModel({
    pack,
    state: app.store.getState(),
    today: localDate(new Date()),
    packs: PACKS,
    articles: ARTICLES,
  });
}

function sharedResult() {
  return { action: "sharedAction", activityType: null } as never;
}

beforeEach(() => {
  vi.restoreAllMocks();
  params.value = { id: "pregnancy-w28" };
  router.push.mockReset();
  router.replace.mockReset();
  router.back.mockReset();
  router.canGoBack.mockReset();
  router.canGoBack.mockReturnValue(true);
  platform.printToFileAsync.mockReset();
  platform.isAvailableAsync.mockReset();
  platform.shareAsync.mockReset();
});

describe("the week route", () => {
  it("answers an unknown pack with the not-here shell", () => {
    params.value = { id: "not-a-pack" };
    renderRoute(<WeekScreen />, makeApp());
    expect(screen.getByTestId("screen-week-missing")).toBeTruthy();
    expect(screen.getByText("There is no week here")).toBeTruthy();
  });

  it("routes back, records done, undo, skip with and without a reason, later and set-aside", () => {
    const today = localDate(new Date());
    const app = makeApp((store) => {
      store.snooze(
        { id: "other-pack-action", title: "Other", packId: "other-pack", packTitle: "Other" },
        addDays(today, 2),
      );
    });
    renderRoute(<WeekScreen />, app);
    const model = modelFor(app);
    const first = model.steps[0]!;

    fireEvent.click(screen.getByText(model.backLabel));
    expect(router.back).toHaveBeenCalledTimes(1);
    router.canGoBack.mockReturnValue(false);
    fireEvent.click(screen.getByText(model.backLabel));
    expect(router.replace).toHaveBeenCalledWith("/today");

    let card = screen.getByTestId(`screen-week-step-${first.id}`);
    fireEvent.click(within(card).getByRole("button", { name: `Pin ${first.title}` }));
    expect(app.store.getState().pins.map((pin) => pin.id)).toContain(first.id);

    fireEvent.click(within(card).getByText("Done"));
    expect(app.store.getState().progress[first.id]?.status).toBe("done");
    fireEvent.click(within(screen.getByTestId(`screen-week-step-${first.id}`)).getByText("Undo"));
    expect(app.store.getState().progress[first.id]).toBeUndefined();

    card = screen.getByTestId(`screen-week-step-${first.id}`);
    fireEvent.click(within(card).getByText("Skip"));
    let sheet = screen.getByTestId("screen-week-skip-sheet");
    const answer = SKIP_REASONS[1]!;
    fireEvent.click(within(sheet).getByText(answer.label));
    fireEvent.click(within(sheet).getByText("Skip it"));
    expect(app.store.getState().progress[first.id]).toMatchObject({
      status: "skipped",
      reason: answer.value,
    });

    fireEvent.click(within(screen.getByTestId(`screen-week-step-${first.id}`)).getByText("Undo"));
    card = screen.getByTestId(`screen-week-step-${first.id}`);
    fireEvent.click(within(card).getByText("Skip"));
    sheet = screen.getByTestId("screen-week-skip-sheet");
    fireEvent.click(within(sheet).getByText("Skip it"));
    expect(app.store.getState().progress[first.id]?.status).toBe("skipped");
    expect(app.store.getState().progress[first.id]?.reason).toBeUndefined();

    fireEvent.click(within(screen.getByTestId(`screen-week-step-${first.id}`)).getByText("Undo"));
    card = screen.getByTestId(`screen-week-step-${first.id}`);
    fireEvent.click(within(card).getByText("Later"));
    const later = screen.getByTestId("screen-week-later-sheet");
    fireEvent.click(within(later).getByText("In a few days"));
    fireEvent.click(within(later).getByText("Set it aside"));
    expect(app.store.getState().snoozed[first.id]?.until).toBe(addDays(today, 3));

    const after = modelFor(app);
    expect(after.setAside).toBeTruthy();
    fireEvent.click(
      within(screen.getByTestId("screen-week-steps")).getByText(after.setAside!.action),
    );
    expect(app.store.getState().snoozed[first.id]).toBeUndefined();
    expect(app.store.getState().snoozed["other-pack-action"]).toBeTruthy();
  });

  it("opens a step's long read, external sources, emergency call and options", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const model = modelFor(app);

    const withRead = model.steps.find((step) => step.readMore);
    expect(withRead?.readMore).toBeTruthy();
    const card = screen.getByTestId(`screen-week-step-${withRead!.id}`);
    fireEvent.click(within(card).getByText(withRead!.title));
    fireEvent.click(within(card).getByText(withRead!.readMore!.title));
    expect(router.push).toHaveBeenCalledWith(withRead!.readMore!.href);

    const source = model.sources.items[0]!;
    fireEvent.click(
      within(screen.getByTestId("screen-week-sources")).getAllByText(source.title)[0]!,
    );
    expect(openURL).toHaveBeenCalledWith(source.url);

    const emergency = model.redFlags.items.find((flag) => flag.phone);
    expect(emergency?.phone).toBeTruthy();
    fireEvent.click(
      within(screen.getByTestId("screen-week-flags")).getByText(
        `${emergency!.callLabel} — ${emergency!.phone}`,
      ),
    );
    expect(openURL).toHaveBeenCalledWith(`tel:${emergency!.phone}`);
  });

  it("records the option chosen on a plain step option", () => {
    params.value = { id: "infant-month-6" };
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const model = modelFor(app, "infant-month-6");
    const step = model.steps.find((candidate) => candidate.options.some((option) => !option.url));
    expect(step).toBeTruthy();
    const plain = step!.options.find((option) => !option.url)!;
    const card = screen.getByTestId(`screen-week-step-${step!.id}`);
    fireEvent.click(within(card).getByText(step!.title));
    fireEvent.click(within(card).getByText(plain.label));
    expect(app.store.getState().choices[step!.id]).toMatchObject({
      optionId: plain.id,
      label: plain.label,
    });
  });

  it("sends hidden and paused notices to settings and safety", () => {
    params.value = { id: "pregnancy-w16" };
    const hiddenApp = makeApp((store) => {
      store.setProfile({ ...EMPTY_STATE.profile, hasCar: false });
    });
    const first = renderRoute(<WeekScreen />, hiddenApp);
    const hiddenModel = modelFor(hiddenApp, "pregnancy-w16");
    expect(hiddenModel.hidden).toBeTruthy();
    fireEvent.click(
      within(screen.getByTestId("screen-week-steps")).getByText(hiddenModel.hidden!.action),
    );
    expect(router.push).toHaveBeenCalledWith("/settings");
    first.unmount();

    router.push.mockReset();
    const quietApp = makeApp((store) => {
      store.setProfile({ ...EMPTY_STATE.profile, loss: "pregnancy" });
    });
    renderRoute(<WeekScreen />, quietApp);
    const quietModel = modelFor(quietApp);
    expect(quietModel.quiet).toBeTruthy();
    fireEvent.click(screen.getByText(quietModel.quiet!.primary));
    expect(router.push).toHaveBeenCalledWith("/triage");
    fireEvent.click(screen.getByText(quietModel.quiet!.secondary));
    expect(router.push).toHaveBeenCalledWith("/settings");
  });

  it("completes, looks ahead, goes to the dashboard and reopens the week", () => {
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const model = modelFor(app);
    const completion = model.completion!;
    const card = screen.getByTestId("screen-week-ending");
    fireEvent.click(within(card).getAllByText(completion.doneLabel).at(-1) as HTMLElement);
    fireEvent.click(within(card).getByText(completion.confirmLabel));
    expect(app.store.getState().completed[model.packId]).toBeTruthy();

    expect(model.nav.nextId).toBeTruthy();
    fireEvent.click(within(card).getByText(completion.lookAheadLabel));
    expect(router.push).toHaveBeenCalledWith(`/week/${model.nav.nextId}`);
    fireEvent.click(within(card).getByText(completion.dashboardLabel));
    expect(router.push).toHaveBeenCalledWith("/today");
    fireEvent.click(within(card).getByText(completion.reopenLabel));
    expect(app.store.getState().completed[model.packId]).toBeUndefined();
  });

  it("opens a catch-up step's week and marks the catch-up step done", () => {
    params.value = { id: "postpartum-week-6" };
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const model = modelFor(app, "postpartum-week-6");
    expect(model.catchUp?.items.length).toBeGreaterThan(0);
    const item = model.catchUp!.items[0]!;
    const card = screen.getByTestId("screen-week-catchup");
    fireEvent.click(within(card).getByText(model.catchUp!.toggle));
    const [open] = within(card)
      .getAllByText(/^Open /)
      .map((node) => node.closest("button") as HTMLElement);
    fireEvent.click(open);
    expect(router.push).toHaveBeenCalledWith(`/week/${item.packId}`);
    fireEvent.click(within(card).getAllByText("Done")[0]!);
    expect(app.store.getState().progress[item.actionId]?.status).toBe("done");
  });

  it("prints a PDF and shares it when sharing is available", async () => {
    platform.printToFileAsync.mockResolvedValue({ uri: "file:///week.pdf" });
    platform.isAvailableAsync.mockResolvedValue(true);
    platform.shareAsync.mockResolvedValue(undefined);
    const share = vi.spyOn(Share, "share").mockResolvedValue(sharedResult());
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const model = modelFor(app);

    fireEvent.click(screen.getByText("Share"));
    await waitFor(() =>
      expect(platform.shareAsync).toHaveBeenCalledWith("file:///week.pdf", {
        mimeType: "application/pdf",
        dialogTitle: weekShareTitle(model),
        UTI: "com.adobe.pdf",
      }),
    );
    expect(platform.printToFileAsync).toHaveBeenCalledWith({
      html: weekHtml(model, { today: localDate(new Date()) }),
    });
    expect(share).not.toHaveBeenCalled();
  });

  it("shares the week as text when the sharing sheet is unavailable", async () => {
    platform.printToFileAsync.mockResolvedValue({ uri: "file:///week.pdf" });
    platform.isAvailableAsync.mockResolvedValue(false);
    const share = vi.spyOn(Share, "share").mockResolvedValue(sharedResult());
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const title = weekShareTitle(modelFor(app));

    fireEvent.click(screen.getByText("Share"));
    await waitFor(() => expect(share).toHaveBeenCalledWith({ title, message: title }));
    expect(platform.shareAsync).not.toHaveBeenCalled();
  });

  it("falls back to sharing text when printing fails", async () => {
    platform.printToFileAsync.mockRejectedValue(new Error("no print sheet"));
    const share = vi.spyOn(Share, "share").mockResolvedValue(sharedResult());
    const app = makeApp();
    renderRoute(<WeekScreen />, app);
    const title = weekShareTitle(modelFor(app));

    fireEvent.click(screen.getByText("Share"));
    await waitFor(() => expect(share).toHaveBeenCalledWith({ title, message: title }));
  });
});
