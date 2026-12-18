import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@ninetothree/ui-native";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AuthScreen } from "./auth-screen";

const SESSION = {
  token: "abc123",
  expiresAt: "2030-01-01T00:00:00.000Z",
  user: { id: "5f1c9f0e-0000-4000-8000-000000000000", email: "sam@example.com", name: "Sam" },
};

afterEach(cleanup);

function draw(overrides: Partial<React.ComponentProps<typeof AuthScreen>> = {}) {
  const handlers = { onGoogle: vi.fn(), onApple: vi.fn(), onSignOut: vi.fn() };
  render(
    <ThemeProvider>
      <AuthScreen session={null} phase="signed-out" appleAvailable {...handlers} {...overrides} />
    </ThemeProvider>,
  );
  return handlers;
}

describe("the sign-in card", () => {
  it("offers Google and Apple when both providers can run", () => {
    const handlers = draw();
    fireEvent.click(screen.getByTestId("sign-in-google"));
    fireEvent.click(screen.getByTestId("sign-in-apple"));
    expect(handlers.onGoogle).toHaveBeenCalledOnce();
    expect(handlers.onApple).toHaveBeenCalledOnce();
  });

  it("hides Apple and keeps the copy accurate where the provider cannot run", () => {
    draw({ appleAvailable: false });
    expect(screen.queryByTestId("sign-in-apple")).toBeNull();
    expect(screen.getByText(/No password to remember\./)).toBeTruthy();
    expect(screen.queryByText(/third option/)).toBeNull();
  });

  it("says nothing about a closed prompt beyond that it closed", () => {
    draw({ phase: "cancelled" });
    expect(screen.getByText("Closed without signing in.")).toBeTruthy();
    expect(screen.queryByText(/error|failed/i)).toBeNull();
  });

  it("offers a quiet sentence, not a diagnosis, after a refusal", () => {
    draw({ phase: "refused" });
    expect(screen.getByText(/That did not go through/)).toBeTruthy();
  });

  it.each([
    ["google-unavailable", /Google sign-in isn.t available in this build/],
    ["apple-unavailable", /Sign in with Apple isn.t available in this build/],
    ["unconfigured", /sign-in server isn.t set up yet/],
    ["unreachable", /Couldn.t reach the sign-in server/],
  ] as const)("explains %s instead of reporting a cancellation", (phase, text) => {
    draw({ phase });
    expect(screen.getByText(text)).toBeTruthy();
    expect(screen.queryByText("Closed without signing in.")).toBeNull();
  });

  it("disables both providers while one is working", () => {
    draw({ phase: "working" });
    expect(screen.getByTestId("sign-in-google").getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByText("Opening the provider…")).toBeTruthy();
  });

  it("names the account, offers a way back, and offers sign-out when signed in", () => {
    const onDone = vi.fn();
    const handlers = draw({ session: SESSION, phase: "signed-in", onDone });
    expect(screen.getByText(/signed in as Sam/)).toBeTruthy();
    fireEvent.click(screen.getByTestId("sign-in-done"));
    expect(onDone).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByTestId("sign-out"));
    expect(handlers.onSignOut).toHaveBeenCalledOnce();
  });
});
