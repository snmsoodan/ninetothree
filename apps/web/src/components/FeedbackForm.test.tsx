import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ status: "authenticated" as string }));

vi.mock("next-auth/react", () => ({
  useSession: () => ({ status: session.status, data: null }),
}));

import { computeStage, stageLabel as formatStage } from "@ninetothree/rules";
import { FeedbackForm } from "./FeedbackForm";
import { __resetForTests, completeOnboarding } from "@/lib/store";

const fetchMock = vi.fn();

beforeEach(() => {
  __resetForTests();
  session.status = "authenticated";
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function json(body: unknown, ok = true, status = 200) {
  return Promise.resolve({ ok, status, json: () => Promise.resolve(body) } as Response);
}

describe("FeedbackForm", () => {
  it("says it is checking while the session loads", () => {
    session.status = "loading";
    render(<FeedbackForm />);
    expect(screen.getByText(/Checking your sign-in/)).toBeInTheDocument();
  });

  it("asks a signed-out visitor to sign in or email instead of showing a dead form", () => {
    session.status = "unauthenticated";
    render(<FeedbackForm />);
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/signin?callbackUrl=/feedback",
    );
    expect(screen.getByRole("link", { name: "hello@ninetothree.com" })).toHaveAttribute(
      "href",
      "mailto:hello@ninetothree.com",
    );
    expect(screen.queryByLabelText("Your note")).not.toBeInTheDocument();
  });

  it("keeps the button off until there is a note, then sends rating, note and stage", async () => {
    fetchMock.mockReturnValue(json({ id: "f1", createdAt: "2026-10-20T00:00:00Z" }));
    render(<FeedbackForm />);

    const submit = screen.getByRole("button", { name: "Send feedback" });
    expect(submit).toBeDisabled();

    await userEvent.selectOptions(screen.getByLabelText(/How useful/), "4");
    await userEvent.type(screen.getByLabelText(/Which part/), "Teething");
    await userEvent.type(screen.getByLabelText("Your note"), "The calm checklist helped.");
    await userEvent.click(submit);

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(fetchMock.mock.calls[0]![0]).toBe("/api/feedback");
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body as string)).toEqual({
      rating: 4,
      message: "The calm checklist helped.",
      stageLabel: "Teething",
    });
    expect(await screen.findByRole("status")).toHaveTextContent(/we read every note/);
  });

  it("attaches the parent's current stage when the stage field is left blank", async () => {
    const due = new Date();
    due.setUTCDate(due.getUTCDate() + 84);
    const dueDate = due.toISOString().slice(0, 10);
    completeOnboarding({ status: "pregnant", dueDate, profile: {} });
    const expected = formatStage(
      computeStage({ status: "pregnant", dueDate }, new Date().toISOString().slice(0, 10)),
    );
    fetchMock.mockReturnValue(json({ id: "f1", createdAt: "2026-10-20T00:00:00Z" }));
    render(<FeedbackForm />);

    await userEvent.type(screen.getByLabelText("Your note"), "Week note");
    await userEvent.click(screen.getByRole("button", { name: "Send feedback" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body as string)).toEqual({
      message: "Week note",
      stageLabel: expected,
    });
  });

  it("omits an unchosen rating and a blank stage when there is no local stage", async () => {
    fetchMock.mockReturnValue(json({ id: "f1", createdAt: "2026-10-20T00:00:00Z" }));
    render(<FeedbackForm />);

    await userEvent.type(screen.getByLabelText("Your note"), "Just a note");
    await userEvent.click(screen.getByRole("button", { name: "Send feedback" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));
    expect(JSON.parse(fetchMock.mock.calls[0]![1].body as string)).toEqual({
      message: "Just a note",
    });
  });

  it("says so when the sign-in ran out and when saving failed", async () => {
    fetchMock.mockReturnValueOnce(json({ error: "signed out" }, false, 401));
    render(<FeedbackForm />);
    await userEvent.type(screen.getByLabelText("Your note"), "Hello");
    await userEvent.click(screen.getByRole("button", { name: "Send feedback" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/sign-in has run out/);

    fetchMock.mockReturnValueOnce(json({ error: "boom" }, false, 500));
    await userEvent.click(screen.getByRole("button", { name: "Send feedback" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/Try again in a moment/);
  });

  it("lets the parent send another after the thank-you", async () => {
    fetchMock.mockReturnValue(json({ id: "f1", createdAt: "2026-10-20T00:00:00Z" }));
    render(<FeedbackForm />);
    await userEvent.type(screen.getByLabelText("Your note"), "First");
    await userEvent.click(screen.getByRole("button", { name: "Send feedback" }));
    await screen.findByRole("status");

    await userEvent.click(screen.getByRole("button", { name: "Send another" }));
    expect(screen.getByLabelText("Your note")).toHaveValue("");
    expect(screen.getByLabelText(/How useful/)).toHaveValue("");
  });
});
