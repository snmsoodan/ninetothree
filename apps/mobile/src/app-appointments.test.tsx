import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { Share } from "react-native";
import { EMPTY_STATE, addDays, localDate } from "@ninetothree/domain";

import { makeApp, renderRoute } from "./app-test-utils";
import AppointmentsScreen from "../app/appointments";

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

function app() {
  return makeApp((store) => {
    store.completeOnboarding({
      status: "pregnant",
      dueDate: addDays(today, 45),
      profile: EMPTY_STATE.profile,
    });
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
});

describe("the appointments route", () => {
  it("adds, edits and deletes a typed appointment in the store", () => {
    const instance = app();
    renderRoute(<AppointmentsScreen />, instance);

    fireEvent.click(screen.getByTestId("add-appointment"));
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByTestId("draft-label")).toBeNull();

    fireEvent.click(screen.getByTestId("add-appointment"));
    fireEvent.change(screen.getByTestId("draft-label"), { target: { value: " Growth scan " } });
    fireEvent.change(screen.getByTestId("draft-date"), { target: { value: addDays(today, 4) } });
    fireEvent.change(screen.getByTestId("draft-who"), { target: { value: "Dr Okafor" } });
    fireEvent.change(screen.getByTestId("draft-note"), { target: { value: "Bring the folder" } });
    fireEvent.click(screen.getByTestId("save-appointment"));

    const saved = instance.store
      .getState()
      .appointments.find((entry) => entry.label === "Growth scan");
    expect(saved).toMatchObject({
      label: "Growth scan",
      date: addDays(today, 4),
      who: "Dr Okafor",
      note: "Bring the folder",
    });

    const id = saved!.id;
    fireEvent.click(screen.getByTestId(`edit-${id}`));
    fireEvent.change(screen.getByTestId("draft-label"), {
      target: { value: "Growth scan updated" },
    });
    fireEvent.click(screen.getByTestId("save-appointment"));
    expect(instance.store.getState().appointments.find((entry) => entry.id === id)?.label).toBe(
      "Growth scan updated",
    );

    fireEvent.click(screen.getByTestId(`delete-${id}`));
    expect(instance.store.getState().appointments.some((entry) => entry.id === id)).toBe(false);
  });

  it("shares the calendar as text through the platform share sheet", () => {
    const share = vi.spyOn(Share, "share").mockResolvedValue({
      action: "sharedAction",
      activityType: null,
    } as never);
    renderRoute(<AppointmentsScreen />, app());

    fireEvent.click(screen.getByTestId("share-calendar"));
    expect(share).toHaveBeenCalledWith({
      title: "nine-to-three-appointments.ics",
      message: expect.stringContaining("BEGIN:VCALENDAR"),
    });
  });
});
