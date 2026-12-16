import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { Linking } from "react-native";
import { PACK_INDEX } from "@ninetothree/content/pack-index";
import { LINKS } from "@ninetothree/content/link-registry";
import { PACKS } from "@ninetothree/content/registry";
import { guideIndex } from "@ninetothree/domain";

import { safetyModel } from "./safety";
import { searchModel } from "./search";
import { renderRoute } from "./app-test-utils";
import SafetyScreen from "../app/safety";
import SearchScreen from "../app/search";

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

const INDEX = guideIndex(PACKS, LINKS);
const INTERNAL = ["car seat", "sleep", "safety", "vaccine", "feeding"]
  .map((query) => ({
    query,
    model: searchModel({ docs: INDEX, query }),
  }))
  .find(({ model }) => model.rows.length > 0)!;

beforeEach(() => {
  router.push.mockReset();
  vi.restoreAllMocks();
});

describe("the safety route", () => {
  it("starts triage and dials a number through the dialler", async () => {
    const canOpenURL = vi.spyOn(Linking, "canOpenURL").mockResolvedValue(true);
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const model = safetyModel(PACK_INDEX);
    renderRoute(<SafetyScreen />);

    fireEvent.click(screen.getByText(model.cta));
    expect(router.push).toHaveBeenCalledWith("/triage");

    const poison = model.numbers.items.find((number) => number.key === "call-poison-control")!;
    fireEvent.click(screen.getByLabelText(`Call ${poison.phone}`));
    await waitFor(() => expect(openURL).toHaveBeenCalledWith(poison.tel));
    expect(canOpenURL).toHaveBeenCalledWith(poison.tel);
  });

  it("opens the further reading link", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    const model = safetyModel(PACK_INDEX);
    renderRoute(<SafetyScreen />);
    fireEvent.click(screen.getByText(model.more.label));
    expect(openURL).toHaveBeenCalledWith(model.more.url);
  });
});

describe("the search route", () => {
  it("shows the prompt until a query is typed, then opens a result route", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    renderRoute(<SearchScreen />);
    const field = screen.getByLabelText("What are you looking for?");
    expect(screen.queryByTestId("search-results")).toBeNull();

    const row = INTERNAL.model.rows[0]!;
    fireEvent.change(field, { target: { value: INTERNAL.query } });
    fireEvent.click(screen.getByTestId(`search-hit-${row.id}`));
    expect(router.push).toHaveBeenCalledWith(row.href);
    expect(openURL).not.toHaveBeenCalled();
  });
});
