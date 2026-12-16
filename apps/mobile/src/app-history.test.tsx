import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { Share } from "react-native";
import { ACTION_INDEX } from "@ninetothree/content/action-index";
import { PACK_INDEX } from "@ninetothree/content/pack-index";

import { makeApp, renderRoute } from "./app-test-utils";
import HistoryScreen from "../app/history";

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

const [firstId, secondId] = Object.keys(ACTION_INDEX);
const first = ACTION_INDEX[firstId!]!;
const second = ACTION_INDEX[secondId!]!;
const pack = PACK_INDEX.find((candidate) => candidate.id === first.packId)!;
const firstSnapshot = {
  id: first.id,
  title: first.title,
  packId: first.packId,
  packTitle: first.packTitle,
};

beforeEach(() => {
  router.push.mockReset();
  vi.restoreAllMocks();
});

describe("the history route", () => {
  it("shows the empty state until a step is recorded", () => {
    renderRoute(<HistoryScreen />, makeApp());
    expect(screen.getByTestId("history-empty")).toBeTruthy();
    expect(screen.queryByTestId("share-history")).toBeNull();
  });

  it("shares the CSV, opens weeks from rows and pins, and keeps skipped reasons", () => {
    const share = vi.spyOn(Share, "share").mockResolvedValue({
      action: "sharedAction",
      activityType: null,
    } as never);
    const app = makeApp((store) => {
      store.markDone(firstSnapshot, "2026-10-20T09:00:00.000Z");
      store.markSkipped(
        { id: second.id, title: second.title, packId: second.packId, packTitle: second.packTitle },
        "Too tender",
        "2026-10-19T09:00:00.000Z",
      );
      store.togglePin(firstSnapshot, "2026-10-20T09:00:00.000Z");
    });
    renderRoute(<HistoryScreen />, app);

    expect(screen.getByText("You said: Too tender")).toBeTruthy();

    fireEvent.click(screen.getByTestId("share-history"));
    expect(share).toHaveBeenCalledWith({
      title: "nine-to-three-history.csv",
      message: expect.stringContaining("kind,week,item,status,date,note"),
    });

    fireEvent.click(screen.getByTestId(`open-${first.id}`));
    expect(router.push).toHaveBeenCalledWith(`/week/${pack.id}`);

    router.push.mockReset();
    fireEvent.click(screen.getByTestId(`pin-${first.id}`));
    expect(router.push).toHaveBeenCalledWith(`/week/${first.packId}`);
  });
});
