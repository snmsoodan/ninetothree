import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { Linking } from "react-native";
import { TRIAGE, paths } from "@ninetothree/content";

import { triageModel } from "./triage";
import { renderRoute } from "./app-test-utils";
import TriageScreen from "../app/triage";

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

const ROOT = TRIAGE.nodes.find((node) => node.id === TRIAGE.root)!;
const OUTCOME = paths(TRIAGE)[0]!;
const DIAL_PATH = paths(TRIAGE).find((candidate) => candidate.result.escalation === "call-911")!;

function answerThrough(steps: (typeof OUTCOME)["steps"]) {
  for (const step of steps) {
    fireEvent.click(screen.getByTestId(`answer-${step.answer.id}`));
  }
}

beforeEach(() => {
  router.push.mockReset();
  vi.restoreAllMocks();
});

describe("the triage route", () => {
  it("walks the questions, offers the source, and starts over", () => {
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    renderRoute(<TriageScreen />);
    expect(screen.getByText(ROOT.question)).toBeTruthy();
    answerThrough(OUTCOME.steps);

    const model = triageModel({
      tree: TRIAGE,
      answerIds: OUTCOME.steps.map((step) => step.answer.id),
    });
    expect(screen.getByText(model.heading)).toBeTruthy();
    const source = model.sources!.items[0]!;
    fireEvent.click(screen.getByTestId(`source-${source.id}`));
    expect(openURL).toHaveBeenCalledWith(source.url);

    fireEvent.click(screen.getByTestId("triage-start-over"));
    expect(screen.getByText(ROOT.question)).toBeTruthy();
  });

  it("goes back to an earlier answer by tapping its crumb", () => {
    renderRoute(<TriageScreen />);
    const deeper = paths(TRIAGE).find((candidate) => candidate.steps.length > 1)!;
    answerThrough(deeper.steps);
    const trail = screen.getByLabelText(triageModel({ tree: TRIAGE, answerIds: [] }).trailLabel!);
    const first = deeper.steps[0]!;
    fireEvent.click(within(trail).getByText(first.answer.label));
    const firstStepModel = triageModel({ tree: TRIAGE, answerIds: [first.answer.id] });
    expect(screen.getByText(firstStepModel.heading)).toBeTruthy();
  });

  it("dials the emergency number and opens all flags", async () => {
    const canOpenURL = vi.spyOn(Linking, "canOpenURL").mockResolvedValue(true);
    const openURL = vi.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    renderRoute(<TriageScreen />);
    answerThrough(DIAL_PATH.steps);

    const model = triageModel({
      tree: TRIAGE,
      answerIds: DIAL_PATH.steps.map((step) => step.answer.id),
    });
    fireEvent.click(screen.getByLabelText(`Call ${model.call!.phone}`));
    await waitFor(() => expect(openURL).toHaveBeenCalledWith("tel:911"));
    expect(canOpenURL).toHaveBeenCalledWith("tel:911");

    fireEvent.click(screen.getByTestId("triage-all-flags"));
    expect(router.push).toHaveBeenCalledWith("/safety");
  });
});
