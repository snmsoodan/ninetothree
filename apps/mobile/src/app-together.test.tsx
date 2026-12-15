import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Share } from "react-native";
import { ThemeProvider } from "@ninetothree/ui-native";
import { addDays, localDate } from "@ninetothree/domain";

import { StoreProvider } from "./store-context";
import { SessionProvider } from "./session-context";
import { makeApp } from "./app-test-utils";
import TogetherTab, { formatDay } from "../app/(tabs)/together";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

const secure = vi.hoisted(() => ({
  stored: null as string | null,
}));

vi.mock("expo-router", () => ({
  useRouter: () => router,
  useLocalSearchParams: () => ({}),
  Redirect: () => null,
}));

vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(async () => secure.stored),
  setItemAsync: vi.fn(async () => undefined),
  deleteItemAsync: vi.fn(async () => undefined),
}));

const SESSION = {
  token: "token-123",
  expiresAt: "2099-01-01T00:00:00.000Z",
  user: { id: "5f1c9f0e-0000-4000-8000-000000000000", email: "sam@example.com", name: "Sam" },
};

const PAYLOAD = {
  id: "h1",
  role: "parent",
  members: [
    { userId: "u1", role: "parent", email: "sam@example.com", name: "Sam", isYou: true },
    { userId: "u2", role: "partner", email: "robin@example.com", name: "Robin", isYou: false },
  ],
  shared: [
    {
      itemId: "a1",
      title: "Book the scan",
      packTitle: "Week 20",
      stagePackId: "week-20",
      sharedBy: "u1",
      isYours: true,
    },
  ],
  jobs: [
    {
      id: "j1",
      itemId: "a1",
      title: "Book the scan",
      packTitle: "Week 20",
      assignedTo: "u2",
      assignedBy: "u1",
      status: "open",
      doneAt: null,
    },
  ],
  appointments: [
    {
      id: "ap1",
      title: "Midwife",
      kind: "appointment",
      dueAt: "2026-03-02T09:00:00.000Z",
      who: "Sam",
      location: "Clinic",
    },
  ],
  week: {
    id: "week-20",
    title: "Week 20",
    subtitle: null,
    body: "The anatomy scan is this month.",
    mind: null,
    help: [{ id: "h1", title: "Book the scan", type: "book", minutes: 15 }],
  },
};

function response(body: unknown, ok = true, status = ok ? 200 : 500) {
  return { ok, status, json: async () => body };
}

function draw(app = makeApp()) {
  const view = render(
    <ThemeProvider>
      <StoreProvider value={app}>
        <SessionProvider>
          <TogetherTab />
        </SessionProvider>
      </StoreProvider>
    </ThemeProvider>,
  );
  return { app, view };
}

beforeEach(() => {
  router.push.mockReset();
  router.replace.mockReset();
  router.back.mockReset();
  secure.stored = null;
  vi.restoreAllMocks();
});

describe("the together tab", () => {
  it("formatDay formats a day", () => {
    expect(formatDay("2026-03-02T09:00:00.000Z")).toContain("Mar");
  });

  it("offers sign-in when no session is stored", async () => {
    const fetch = vi.spyOn(globalThis, "fetch");
    const { view } = draw();
    await screen.findByText("Sign in to see this.");
    expect(fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("together-sign-in"));
    expect(router.push).toHaveBeenCalledWith("/signin");
    view.unmount();
  });

  it("loads the household, assigns work, updates a job, clears it, shares, and opens settings", async () => {
    secure.stored = JSON.stringify(SESSION);
    const calls: { url: string; init?: RequestInit }[] = [];
    vi.spyOn(globalThis, "fetch").mockImplementation(async (input, init) => {
      const url = String(input);
      calls.push({ url, ...(init ? { init } : {}) });
      if (url.includes("/api/household/together")) return response(PAYLOAD) as never;
      return response({}) as never;
    });
    const share = vi
      .spyOn(Share, "share")
      .mockResolvedValue({ action: "sharedAction", activityType: null } as never);
    const today = localDate(new Date());
    const app = makeApp((store) => {
      store.completeOnboarding({
        status: "pregnant",
        persona: "parent",
        dueDate: addDays(today, 84),
        profile: {
          country: "US",
          feeding: "breast",
          delivery: "undecided",
          work: "undecided",
          support: "partner",
          firstBaby: true,
          hasCar: true,
          mentalHealthHistory: false,
          multiples: false,
          preterm: false,
          budget: "ok",
        },
      });
    });
    const { view } = draw(app);

    await screen.findByTestId("together-jobs");
    const first = calls[0];
    expect(first?.url).toContain("/api/household/together?stage=");
    expect(first?.init?.headers).toMatchObject({ authorization: "Bearer token-123" });

    const before = calls.length;
    fireEvent.click(screen.getByTestId("together-assign-h1"));
    await waitFor(() => expect(calls.length).toBeGreaterThan(before));
    const assign = calls.find((call) => call.url.endsWith("/api/household/jobs"));
    expect(assign?.init?.method).toBe("POST");
    expect(JSON.parse(String(assign?.init?.body))).toEqual({
      itemId: "h1",
      title: "Book the scan",
      assignedTo: "u2",
    });

    const beforeDone = calls.length;
    fireEvent.click(screen.getByTestId("together-done-j1"));
    await waitFor(() => expect(calls.length).toBeGreaterThan(beforeDone));
    const status = calls.find((call) => call.init?.method === "PATCH");
    expect(status?.url).toContain("/api/household/jobs/j1");
    expect(JSON.parse(String(status?.init?.body))).toEqual({ status: "done" });

    const beforeClear = calls.length;
    fireEvent.click(screen.getByTestId("together-clear-j1"));
    await waitFor(() => expect(calls.length).toBeGreaterThan(beforeClear));
    const clear = calls.find((call) => call.init?.method === "DELETE");
    expect(clear?.url).toContain("/api/household/jobs/j1");

    fireEvent.click(screen.getByTestId("together-share-invite"));
    expect(share).toHaveBeenCalledWith({
      message: "Join us on nine to three — https://ninetothree.com",
    });

    fireEvent.click(screen.getByTestId("together-invite-settings"));
    expect(router.push).toHaveBeenCalledWith("/settings");

    view.unmount();
  });

  it("shows a failed read and retries without a stage before onboarding", async () => {
    secure.stored = JSON.stringify(SESSION);
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue(response(PAYLOAD) as never);
    const { view } = draw();

    await screen.findByTestId("together-state-failed");
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(String(fetch.mock.calls[0]?.[0])).toBe("https://ninetothree.com/api/household/together");

    fireEvent.click(screen.getByTestId("together-retry"));
    await screen.findByTestId("together-jobs");
    expect(fetch).toHaveBeenCalledTimes(2);
    view.unmount();
  });
});
