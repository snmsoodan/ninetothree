import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { Linking } from "react-native";
import { RECALLS } from "@ninetothree/content";
import { EMPTY_STATE, addDays, curatedFeed, localDate } from "@ninetothree/domain";

import { updatesView } from "./updates";
import { makeApp, renderRoute } from "./app-test-utils";
import UpdatesScreen from "../app/updates";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

vi.mock("expo-router", () => ({
  useRouter: () => router,
  useLocalSearchParams: () => ({}),
}));

const today = localDate(new Date());
const LIVE = { recalls: RECALLS.slice(0, 2), sources: [], live: true, fetchedAt: today };

function stateApp() {
  return makeApp((store) => {
    store.completeOnboarding({
      status: "parent",
      birthDate: addDays(today, -90),
      profile: EMPTY_STATE.profile,
    });
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("the updates route", () => {
  it("draws the curated list while loading, then uses the fetched feed", async () => {
    let resolveFetch!: (value: { ok: boolean; json: () => Promise<unknown> }) => void;
    const pending = new Promise<{ ok: boolean; json: () => Promise<unknown> }>((resolve) => {
      resolveFetch = resolve;
    });
    const fetch = vi.spyOn(globalThis, "fetch").mockReturnValue(pending as never);
    const app = stateApp();
    renderRoute(<UpdatesScreen />, app);

    expect(screen.getByText("Checking the registers.")).toBeTruthy();
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(String(fetch.mock.calls[0]?.[0])).toBe("https://ninetothree.com/api/updates");
    expect(fetch.mock.calls[0]?.[1]).toMatchObject({ signal: expect.any(AbortSignal) });

    resolveFetch({ ok: true, json: async () => LIVE });
    await waitFor(() => expect(screen.queryByText("Checking the registers.")).toBeNull());
    expect(screen.getByText("Registers checked today.")).toBeTruthy();
    expect(screen.queryByText(/not answering/i)).toBeNull();
  });

  it("keeps the curated list when the request fails and opens its links", async () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("offline"));
    const app = stateApp();
    const state = app.store.getState();
    const model = updatesView({ state, feed: curatedFeed(), loading: false, today });
    renderRoute(<UpdatesScreen />, app);

    await waitFor(() => expect(screen.getByText(/not answering/i)).toBeTruthy());
    const source = model.searches[0]!;
    fireEvent.click(screen.getByText(`${source.name} · ${source.host}`));
    expect(openURL).toHaveBeenCalledWith(source.url);
    fireEvent.click(screen.getByTestId("updates-check"));
    expect(openURL).toHaveBeenCalledWith(model.searches[0]!.url);
    fireEvent.click(screen.getByTestId("updates-report"));
    expect(openURL).toHaveBeenCalledWith(model.report.url);
  });

  it("aborts the request on unmount without updating state", async () => {
    let resolveFetch!: (value: { ok: boolean; json: () => Promise<unknown> }) => void;
    const pending = new Promise<{ ok: boolean; json: () => Promise<unknown> }>((resolve) => {
      resolveFetch = resolve;
    });
    const fetch = vi.spyOn(globalThis, "fetch").mockReturnValue(pending as never);
    const { unmount } = renderRoute(<UpdatesScreen />, stateApp());
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    const signal = (fetch.mock.calls[0]?.[1] as { signal: AbortSignal }).signal;
    unmount();
    expect(signal.aborted).toBe(true);
    resolveFetch({ ok: true, json: async () => LIVE });
    await pending;
  });
});
