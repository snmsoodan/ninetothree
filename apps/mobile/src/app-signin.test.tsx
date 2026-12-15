import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as SecureStore from "expo-secure-store";
import { ThemeProvider } from "@ninetothree/ui-native";

import { SESSION_KEY } from "./auth";
import { SessionProvider, useSession } from "./session-context";
import SigninScreen from "../app/signin";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

const auth = vi.hoisted(() => ({
  google: vi.fn(),
  apple: vi.fn(),
  appleAvailable: true,
}));

const secure = vi.hoisted(() => ({ stored: null as string | null }));

vi.mock("expo-router", () => ({
  useRouter: () => router,
  useLocalSearchParams: () => ({}),
}));

vi.mock("./auth-providers", () => ({
  useAuthProviders: () => auth,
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

function exchangeResponse(ok = true) {
  return { ok, status: ok ? 200 : 401, json: async () => SESSION };
}

function draw() {
  return render(
    <ThemeProvider>
      <SessionProvider>
        <SigninScreen />
      </SessionProvider>
    </ThemeProvider>,
  );
}

function Gate() {
  const { session } = useSession();
  return session ? <SigninScreen /> : null;
}

beforeEach(() => {
  router.back.mockReset();
  auth.google.mockReset();
  auth.apple.mockReset();
  auth.appleAvailable = true;
  secure.stored = null;
  vi.mocked(SecureStore.setItemAsync).mockClear();
  vi.mocked(SecureStore.deleteItemAsync).mockClear();
  vi.restoreAllMocks();
});

describe("the signin route", () => {
  it("signs in with Google, keeps the session, and signs out", async () => {
    auth.google.mockResolvedValue("id-token");
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(exchangeResponse() as never);
    const view = draw();

    fireEvent.click(screen.getByTestId("sign-in-google"));
    await screen.findByText(/signed in as Sam/);
    expect(auth.google).toHaveBeenCalledTimes(1);
    const [exchangeUrl, exchangeInit] = fetch.mock.calls[0]!;
    expect(String(exchangeUrl)).toBe("https://ninetothree.com/api/auth/native/exchange");
    expect(JSON.parse(String(exchangeInit?.body))).toEqual({
      provider: "google",
      idToken: "id-token",
    });
    expect(SecureStore.setItemAsync).toHaveBeenCalledWith(SESSION_KEY, JSON.stringify(SESSION));

    fireEvent.click(screen.getByTestId("sign-out"));
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
    expect(SecureStore.deleteItemAsync).toHaveBeenCalledWith(SESSION_KEY);
    const [deleteUrl, deleteInit] = fetch.mock.calls[1]!;
    expect(String(deleteUrl)).toBe("https://ninetothree.com/api/auth/native/session");
    expect(deleteInit?.method).toBe("DELETE");
    expect(deleteInit?.headers).toMatchObject({ authorization: "Bearer token-123" });
    await screen.findByTestId("sign-in-google");
    view.unmount();
  });

  it("shows the quiet cancelled line when the provider closes", async () => {
    auth.google.mockResolvedValue(null);
    const fetch = vi.spyOn(globalThis, "fetch");
    const view = draw();
    fireEvent.click(screen.getByTestId("sign-in-google"));
    await screen.findByText("Closed without signing in.");
    expect(fetch).not.toHaveBeenCalled();
    view.unmount();
  });

  it("shows the refusal line when the exchange is refused", async () => {
    auth.google.mockResolvedValue("id-token");
    vi.spyOn(globalThis, "fetch").mockResolvedValue(exchangeResponse(false) as never);
    const view = draw();
    fireEvent.click(screen.getByTestId("sign-in-google"));
    await screen.findByText(/That did not go through/);
    view.unmount();
  });

  it("signs in with Apple when it is available", async () => {
    auth.apple.mockResolvedValue("apple-token");
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(exchangeResponse() as never);
    const view = draw();
    fireEvent.click(screen.getByTestId("sign-in-apple"));
    await screen.findByText(/signed in as Sam/);
    expect(JSON.parse(String(fetch.mock.calls[0]?.[1]?.body))).toEqual({
      provider: "apple",
      idToken: "apple-token",
    });
    view.unmount();
  });

  it("starts signed in when the session was restored before mounting and can leave", async () => {
    secure.stored = JSON.stringify(SESSION);
    vi.spyOn(globalThis, "fetch").mockResolvedValue(exchangeResponse() as never);
    render(
      <ThemeProvider>
        <SessionProvider>
          <Gate />
        </SessionProvider>
      </ThemeProvider>,
    );
    await screen.findByText(/signed in as Sam/);
    fireEvent.click(screen.getByTestId("sign-out"));
    await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  });
});
