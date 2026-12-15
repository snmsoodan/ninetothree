import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("expo-auth-session/providers/google", () => ({
  useIdTokenAuthRequest: () => {
    throw new Error(
      "Client Id property `iosClientId` must be defined to use Google auth on this platform.",
    );
  },
}));

vi.mock("expo-apple-authentication", () => ({
  AppleAuthenticationScope: { FULL_NAME: 0, EMAIL: 1 },
  signInAsync: async () => {
    throw new Error("ERR_REQUEST_CANCELED");
  },
}));

describe("the provider hooks", () => {
  it("opens the sign-in screen and closes quietly when Google is not configured", async () => {
    vi.resetModules();
    vi.stubEnv("EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID", "");
    vi.stubEnv("EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID", "");
    vi.stubEnv("EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID", "");
    const { useAuthProviders } = await import("./auth-providers");

    const { result } = renderHook(() => useAuthProviders());

    await expect(result.current.google()).resolves.toBeNull();
    await expect(result.current.apple()).resolves.toBeNull();
  });
});
