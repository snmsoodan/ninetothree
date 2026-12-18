import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Linking, Share } from "react-native";
import { ACTION_INDEX, findIndexedAction } from "@ninetothree/content/action-index";
import { LINKS } from "@ninetothree/content/link-registry";
import { EMPTY_STATE, addDays, localDate } from "@ninetothree/domain";

import { EMPTY_FILTERS, libraryModel } from "./library";
import { makeApp, renderRoute } from "./app-test-utils";
import LibraryTab from "../app/(tabs)/library";
import ShelfTab from "../app/(tabs)/shelf";
import TodayTab from "../app/(tabs)/today";
import SettingsTab from "../app/(tabs)/settings";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

vi.mock("expo-router", () => ({
  useRouter: () => router,
  useLocalSearchParams: () => ({}),
  Redirect: () => null,
}));

beforeEach(() => {
  router.push.mockReset();
  router.replace.mockReset();
  router.back.mockReset();
  vi.restoreAllMocks();
});

const [firstActionId, secondActionId] = Object.keys(ACTION_INDEX);
const firstAction = findIndexedAction(firstActionId!, ACTION_INDEX)!;
const secondAction = findIndexedAction(secondActionId!, ACTION_INDEX)!;

function seedPin(
  store: ReturnType<typeof makeApp>["store"],
  action: { id: string; title: string },
  packId = "pregnancy-w28",
) {
  store.togglePin({
    id: action.id,
    title: action.title,
    packId,
    packTitle: "Week 28",
  });
}

describe("the library tab", () => {
  it("filters the catalogue, opens search, and opens a link", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    renderRoute(<LibraryTab />);

    fireEvent.click(screen.getByTestId("library-open-search"));
    expect(router.push).toHaveBeenCalledWith("/search");

    const initial = libraryModel({ links: LINKS, filters: EMPTY_FILTERS });
    const link = initial.sections[0]?.links[0];
    if (!link) throw new Error("no link");
    fireEvent.click(within(screen.getByTestId(`library-${link.id}`)).getByRole("link"));
    expect(openURL).toHaveBeenCalledWith(link.url);

    fireEvent.click(screen.getByTestId("library-domain-sleep"));
    expect(screen.getByTestId("library-domain-sleep").getAttribute("aria-checked")).toBe("true");
    fireEvent.click(screen.getByTestId("library-cost-free"));
    expect(screen.getByTestId("library-cost-free").getAttribute("aria-checked")).toBe("true");

    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "qzxqzxqzx" } });
    const empty = libraryModel({
      links: LINKS,
      filters: { ...EMPTY_FILTERS, query: "qzxqzxqzx" },
    });
    expect(screen.getByText(empty.emptyHint)).toBeTruthy();
  });
});

describe("the shelf tab", () => {
  it("invites an empty shelf to find something to pin", () => {
    renderRoute(<ShelfTab />);
    fireEvent.click(screen.getByTestId("shelf-empty-cta"));
    expect(router.push).toHaveBeenCalledWith("/today");
  });

  it("moves, unpins, filters, and opens a week and an option", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const linkedAction = Object.keys(ACTION_INDEX)
      .map((id) => findIndexedAction(id, ACTION_INDEX)!)
      .find((item) => item.options.some((option) => option.url));
    const option = linkedAction?.options.find((item) => item.url);
    if (!linkedAction || !option) throw new Error("no linked option");

    const app = makeApp((store) => {
      seedPin(store, firstAction);
      seedPin(store, secondAction);
      if (linkedAction.id !== firstAction.id && linkedAction.id !== secondAction.id) {
        seedPin(store, linkedAction);
      }
    });
    renderRoute(<ShelfTab />, app);

    fireEvent.click(screen.getByTestId(`shelf-down-${firstAction.id}`));
    expect(app.store.getState().pins.map((pin) => pin.id)).toEqual([
      secondAction.id,
      firstAction.id,
      ...(linkedAction.id !== firstAction.id && linkedAction.id !== secondAction.id
        ? [linkedAction.id]
        : []),
    ]);

    fireEvent.click(screen.getByTestId(`shelf-up-${firstAction.id}`));
    expect(app.store.getState().pins.map((pin) => pin.id)).toEqual([
      firstAction.id,
      secondAction.id,
      ...(linkedAction.id !== firstAction.id && linkedAction.id !== secondAction.id
        ? [linkedAction.id]
        : []),
    ]);

    fireEvent.click(screen.getByTestId(`shelf-unpin-${firstAction.id}`));
    expect(app.store.getState().pins.some((pin) => pin.id === firstAction.id)).toBe(false);

    fireEvent.click(screen.getByTestId(`shelf-week-${secondAction.id}`));
    expect(router.push).toHaveBeenCalledWith(`/week/${secondAction.packId}`);

    fireEvent.click(screen.getByTestId(`shelf-option-${option.id}`));
    expect(openURL).toHaveBeenCalledWith(option.url);

    fireEvent.change(screen.getByTestId("shelf-filter"), { target: { value: "zzzz" } });
    expect(screen.getByTestId("shelf-no-match")).toBeTruthy();
    fireEvent.click(screen.getByTestId("shelf-clear"));
    expect(screen.getByTestId("shelf-pins")).toBeTruthy();
  });
});

describe("the today tab", () => {
  it("opens the week, shelf, appointments, shares the week, and unpins", async () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const share = vi.spyOn(Share, "share").mockResolvedValue({
      action: "sharedAction",
      activityType: null,
    } as never);
    const today = localDate(new Date());
    const pinAction = firstAction;
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "pregnant",
        dueDate: addDays(today, 84),
        profile: EMPTY_STATE.profile,
      });
      store.togglePin({
        id: pinAction.id,
        title: pinAction.title,
        packId: "pregnancy-w28",
        packTitle: "Week 28",
      });
    });
    renderRoute(<TodayTab />, app);

    expect(screen.getByTestId("today-week")).toBeTruthy();
    fireEvent.click(within(screen.getByTestId("today-week")).getByText("Open this week"));
    expect(router.push).toHaveBeenCalledWith("/week/pregnancy-w28");

    fireEvent.click(screen.getByTestId("screen-today-more-toggle"));
    const weekLink = screen.getByText(/^Share Week \d+$/);
    fireEvent.click(weekLink);
    expect(share).toHaveBeenCalledWith({ message: expect.stringContaining("— nine to three") });

    fireEvent.click(screen.getByText("See the whole schedule"));
    expect(router.push).toHaveBeenCalledWith("/appointments");

    fireEvent.click(screen.getByText("See what you can pin"));
    expect(router.push).toHaveBeenCalledWith("/shelf");

    const unpin = screen
      .getByTestId("today-pins")
      .querySelector(`[aria-label*="Unpin"], [aria-label*="unpin"]`);
    if (unpin) fireEvent.click(unpin);
    expect(app.store.getState().pins).toHaveLength(0);
    expect(openURL).not.toHaveBeenCalled();

    await waitFor(() => expect(screen.getByTestId("today-progress")).toBeTruthy());
  });

  it("shows a partner the lens and opens the week in full", () => {
    const today = localDate(new Date());
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "pregnant",
        persona: "partner",
        dueDate: addDays(today, 84),
        profile: EMPTY_STATE.profile,
      });
    });
    renderRoute(<TodayTab />, app);

    expect(screen.getByTestId("today-lens")).toBeTruthy();
    fireEvent.click(screen.getByText("Read this week in full"));
    expect(router.push).toHaveBeenCalledWith("/week/pregnancy-w28");
  });

  it("shows updates for an older baby and opens the updates page and a recall source", async () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const today = localDate(new Date());
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "parent",
        birthDate: addDays(today, -180),
        profile: EMPTY_STATE.profile,
      });
    });
    renderRoute(<TodayTab />, app);

    expect(screen.getByTestId("today-week")).toBeTruthy();
    fireEvent.click(screen.getByTestId("screen-today-more-toggle"));
    const updates = screen.queryByTestId("today-updates");
    if (updates) {
      const link = within(updates)
        .getAllByRole("link")
        .concat(within(updates).queryAllByText(/updates/i));
      const more = within(updates).getByText(/All updates|more in Updates/);
      fireEvent.click(more);
      expect(router.push).toHaveBeenCalledWith("/updates");
      if (link[0]) {
        fireEvent.click(link[0]);
        expect(openURL).toHaveBeenCalled();
      }
    }

    const recallLinks = within(screen.getByTestId("today-recalls")).queryAllByRole("link");
    for (const item of recallLinks) fireEvent.click(item);
    if (recallLinks.length > 0) expect(openURL).toHaveBeenCalled();
  });

  it("pauses the weekly guide after a loss and offers safety and settings", () => {
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "pregnant",
        dueDate: addDays(localDate(new Date()), 84),
        profile: { loss: "pregnancy" },
      });
    });
    renderRoute(<TodayTab />, app);

    expect(screen.getByText("The weekly guide is paused.")).toBeTruthy();
    fireEvent.click(screen.getByText("Open the safety page"));
    expect(router.push).toHaveBeenCalledWith("/triage");
    fireEvent.click(screen.getByText("Change this in settings"));
    expect(router.push).toHaveBeenCalledWith("/settings");
  });

  it("puts reminders away when they are acknowledged", () => {
    const today = localDate(new Date());
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "pregnant",
        dueDate: addDays(today, 84),
        profile: EMPTY_STATE.profile,
      });
      store.togglePin({
        id: firstAction.id,
        title: firstAction.title,
        packId: "pregnancy-w28",
        packTitle: "Week 28",
      });
      store.setPinReminder(firstAction.id, today);
    });
    renderRoute(<TodayTab />, app);

    expect(screen.getByTestId("today-reminders")).toBeTruthy();
    fireEvent.click(screen.getByText("Got it"));
    expect(app.store.getState().reminded[`pin:${firstAction.id}:${today}`]).toBeTruthy();
  });
});

describe("the settings tab", () => {
  it("writes dates, readers, profile answers, preferences, and erases after confirmation", () => {
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "pregnant",
        dueDate: "2027-01-15",
        profile: EMPTY_STATE.profile,
      });
    });
    renderRoute(<SettingsTab />, app);

    fireEvent.change(screen.getByLabelText("Due date"), { target: { value: "2027-02-01" } });
    expect(app.store.getState().dueDate).toBe("2027-02-01");

    fireEvent.click(screen.getByRole("radio", { name: "I am the other parent" }));
    expect(app.store.getState().persona).toBe("partner");

    fireEvent.click(screen.getByTestId("settings-humour"));
    expect(app.store.getState().humour).not.toBe(EMPTY_STATE.humour);

    const firstBabyField = screen.getByTestId("settings-field-firstBaby");
    const yes = within(firstBabyField)
      .getAllByRole("checkbox")
      .find((chip) => chip.textContent === "Yes, my first");
    if (!yes) throw new Error("no yes chip");
    fireEvent.click(yes);
    expect(app.store.getState().profile.firstBaby).toBe(true);

    fireEvent.click(screen.getByLabelText("Email"));
    expect(app.store.getState().notifications.email).toBe(true);

    fireEvent.click(screen.getByRole("radio", { name: "Once a month" }));
    expect(app.store.getState().notifications.frequency).toBe("monthly");

    fireEvent.click(screen.getByTestId("settings-motion-motion-reduced"));
    expect(app.store.getState().reading.motion).toBe("reduced");

    fireEvent.click(screen.getByTestId("settings-account"));
    expect(router.push).toHaveBeenCalledWith("/signin");

    fireEvent.click(screen.getByTestId("settings-history"));
    expect(router.push).toHaveBeenCalledWith("/history");

    fireEvent.click(screen.getByTestId("settings-erase"));
    fireEvent.click(screen.getByTestId("erase-keep"));
    expect(app.store.getState().onboarded).toBe(true);

    fireEvent.click(screen.getByTestId("settings-erase"));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(app.store.getState().onboarded).toBe(true);

    fireEvent.click(screen.getByTestId("settings-erase"));
    fireEvent.click(screen.getByTestId("erase-confirm"));
    expect(app.store.getState().onboarded).toBe(false);
    expect(router.replace).toHaveBeenCalledWith("/onboarding");
  });

  it("writes a birth date and switches back to pregnant", () => {
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "parent",
        birthDate: "2026-05-01",
        profile: EMPTY_STATE.profile,
      });
    });
    renderRoute(<SettingsTab />, app);

    fireEvent.change(screen.getByLabelText("Birth date"), { target: { value: "2026-05-10" } });
    expect(app.store.getState().birthDate).toBe("2026-05-10");

    fireEvent.click(screen.getByTestId("settings-status-status-pregnant"));
    expect(app.store.getState().status).toBe("pregnant");
  });
});
