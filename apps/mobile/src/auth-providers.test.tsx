import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const google = vi.hoisted(() => ({
  missing: true,
  request: {} as unknown,
  response: null as { type: string; params: { id_token?: string } } | null,
  promptAsync: vi.fn(async () => ({ type: "success" })),
  config: undefined as Record<string, unknown> | undefined,
  redirect: undefined as Record<string, unknown> | undefined,
}));

const apple = vi.hoisted(() => ({
  signInAsync: vi.fn(async (_options?: unknown) => ({
    identityToken: "apple-token" as string | null,
  })),
}));

vi.mock("expo-auth-session/providers/google", () => ({
  useIdTokenAuthRequest: (config: Record<string, unknown>, redirect: Record<string, unknown>) => {
    if (google.missing) {
      throw new Error(
        "Client Id property `iosClientId` must be defined to use Google auth on this platform.",
      );
    }
    google.config = config;
    google.redirect = redirect;
    return [google.request, google.response, google.promptAsync];
  },
}));

vi.mock("expo-apple-authentication", () => ({
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
  signInAsync: (options?: unknown) => apple.signInAsync(options),
}));

async function load(env: Record<string, string> = {}) {
  vi.stubEnv("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID", env.ios ?? "");
  vi.stubEnv("EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID", env.android ?? "");
  vi.stubEnv("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID", env.web ?? "");
  vi.resetModules();
  return import("./auth-providers");
}

beforeEach(() => {
  google.missing = true;
  google.request = {};
  google.response = null;
  google.config = undefined;
  google.redirect = undefined;
  google.promptAsync.mockReset();
  google.promptAsync.mockResolvedValue({ type: "success" });
  apple.signInAsync.mockReset();
  apple.signInAsync.mockResolvedValue({ identityToken: "apple-token" });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("the provider hooks", () => {
  it("reports Google as unavailable when the build has no client ID", async () => {
    const { useAuthProviders } = await load();
    const { result } = renderHook(() => useAuthProviders());

    await expect(result.current.google()).resolves.toEqual({ state: "unavailable" });
  });

  it("returns Apple's token and distinguishes cancellation from a failed prompt", async () => {
    const { useAuthProviders } = await load();
    const { result } = renderHook(() => useAuthProviders());

    await expect(result.current.apple()).resolves.toEqual({
      state: "token",
      token: "apple-token",
    });

    apple.signInAsync.mockRejectedValueOnce(new Error("ERR_REQUEST_CANCELED"));
    await expect(result.current.apple()).resolves.toEqual({ state: "cancelled" });

    apple.signInAsync.mockRejectedValueOnce(
      Object.assign(new Error("not handled"), { code: "ERR_REQUEST_UNKNOWN" }),
    );
    await expect(result.current.apple()).resolves.toEqual({ state: "unavailable" });

    apple.signInAsync.mockResolvedValueOnce({ identityToken: null });
    await expect(result.current.apple()).resolves.toEqual({ state: "unavailable" });
  });

  it("offers Apple only on iOS and only when the build opts in", async () => {
    const { appleSignInAvailable } = await load();

    expect(appleSignInAvailable("ios", "1")).toBe(true);
    expect(appleSignInAvailable("ios", undefined)).toBe(false);
    expect(appleSignInAvailable("ios", "0")).toBe(false);
    expect(appleSignInAvailable("android", "1")).toBe(false);
  });

  it("reports a provider error instead of calling it a closed sheet", async () => {
    const { appleErrorOutcome } = await load();

    expect(appleErrorOutcome(null)).toEqual({ state: "unavailable" });
    expect(appleErrorOutcome(new Error("ERR_REQUEST_FAILED"))).toEqual({
      state: "unavailable",
    });
    expect(
      appleErrorOutcome(Object.assign(new Error("closed"), { code: "ERR_REQUEST_CANCELED" })),
    ).toEqual({ state: "cancelled" });
  });

  it("maps Google's response types to token, cancellation, or unavailability", async () => {
    const { googleOutcome } = await load();

    expect(googleOutcome("success", "id-token")).toEqual({ state: "token", token: "id-token" });
    expect(googleOutcome("cancel", "id-token")).toEqual({ state: "cancelled" });
    expect(googleOutcome("dismiss", undefined)).toEqual({ state: "cancelled" });
    expect(googleOutcome("error", "id-token")).toEqual({ state: "unavailable" });
    expect(googleOutcome("success", "")).toEqual({ state: "unavailable" });
    expect(googleOutcome("success", undefined)).toEqual({ state: "unavailable" });
  });

  it("uses the reversed iOS client ID scheme for Google on iOS", async () => {
    const { googleRedirectUri } = await load();

    expect(googleRedirectUri("ios", "123-abc.apps.googleusercontent.com")).toBe(
      "com.googleusercontent.apps.123-abc:/oauth2redirect",
    );
    expect(googleRedirectUri("ios", " 123-abc.apps.googleusercontent.com ")).toBe(
      "com.googleusercontent.apps.123-abc:/oauth2redirect",
    );
    expect(googleRedirectUri("ios", "not-a-google-client")).toBeUndefined();
    expect(googleRedirectUri("ios", undefined)).toBeUndefined();
    expect(googleRedirectUri("android", "123-abc.apps.googleusercontent.com")).toBeUndefined();
  });

  it("resolves Google's configured prompt, cancellation, and errors", async () => {
    const { useAuthProviders } = await load({ web: "web-client-id.apps.googleusercontent.com" });
    google.missing = false;
    const { result, rerender } = renderHook(() => useAuthProviders());

    const pending = result.current.google();
    await act(async () => {
      google.response = { type: "success", params: { id_token: "google-token" } };
      rerender();
    });
    await expect(pending).resolves.toEqual({ state: "token", token: "google-token" });
    expect(google.config).toMatchObject({
      webClientId: "web-client-id.apps.googleusercontent.com",
    });
    expect(google.redirect).toEqual({});

    google.response = null;
    rerender();
    const cancelled = result.current.google();
    await act(async () => {
      google.response = { type: "cancel", params: {} };
      rerender();
    });
    await expect(cancelled).resolves.toEqual({ state: "cancelled" });

    google.response = null;
    google.promptAsync.mockRejectedValueOnce(new Error("unavailable"));
    rerender();
    await expect(result.current.google()).resolves.toEqual({ state: "unavailable" });

    google.request = null;
    rerender();
    await expect(result.current.google()).resolves.toEqual({ state: "unavailable" });
  });
});
