/**
 * The two providers, as promises.
 *
 * `useIdTokenAuthRequest` is a hook, so the promise that the sign-in screen
 * wants is parked here rather than in the screen: Google's redirect comes back
 * as a render, and a resolver held in a ref is the smallest bridge between the
 * two shapes. Apple's sheet is already a promise.
 */
import { useCallback, useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as AppleAuthentication from "expo-apple-authentication";
import * as Google from "expo-auth-session/providers/google";

import type { ProviderOutcome, Providers } from "./auth";

type ProviderPrompt = () => Promise<ProviderOutcome>;

/**
 * The client ID this build uses. Expo inlines `EXPO_PUBLIC_*` at bundle time,
 * so the choice below never changes between renders.
 */
const googleClientId = Platform.select({
  ios: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  android: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
  default: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
})?.trim();

const GOOGLE_CLIENT_SUFFIX = ".apps.googleusercontent.com";
const APPLE_CANCELLED = "ERR_REQUEST_CANCELED";

/**
 * A native iOS Google client expects its reversed client ID as the custom
 * redirect scheme. The generic app scheme does not match a Google iOS client.
 */
export function googleRedirectUri(
  platform: string,
  iosClientId: string | undefined,
): string | undefined {
  const trimmed = iosClientId?.trim();
  if (platform !== "ios" || !trimmed || !trimmed.endsWith(GOOGLE_CLIENT_SUFFIX)) return undefined;
  return `com.googleusercontent.apps.${trimmed.slice(0, -GOOGLE_CLIENT_SUFFIX.length)}:/oauth2redirect`;
}

export function googleOutcome(type: string, idToken: string | undefined): ProviderOutcome {
  if (type === "cancel" || type === "dismiss") return { state: "cancelled" };
  if (type === "success" && idToken) return { state: "token", token: idToken };
  return { state: "unavailable" };
}

export function appleSignInAvailable(platform: string, enabled: string | undefined): boolean {
  return platform === "ios" && enabled === "1";
}

export function appleErrorOutcome(error: unknown): ProviderOutcome {
  const code =
    error !== null && typeof error === "object" && "code" in error ? String(error.code) : undefined;
  const message = error instanceof Error ? error.message : "";
  if (code === APPLE_CANCELLED || message.includes(APPLE_CANCELLED)) return { state: "cancelled" };
  return { state: "unavailable" };
}

function useConfiguredGoogle(): ProviderPrompt {
  const pending = useRef<((outcome: ProviderOutcome) => void) | null>(null);
  const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
  const redirectUri = googleRedirectUri(Platform.OS, iosClientId);
  const [request, response, promptAsync] = Google.useIdTokenAuthRequest(
    {
      iosClientId,
      androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    },
    redirectUri ? { native: redirectUri } : {},
  );

  useEffect(() => {
    if (!response || !pending.current) return;
    const settle = pending.current;
    pending.current = null;
    const idToken = response.type === "success" ? response.params.id_token : undefined;
    settle(googleOutcome(response.type, idToken));
  }, [response]);

  return useCallback((): Promise<ProviderOutcome> => {
    return new Promise((resolve) => {
      if (!request) {
        resolve({ state: "unavailable" });
        return;
      }
      pending.current = resolve;
      void promptAsync().catch(() => {
        pending.current = null;
        resolve({ state: "unavailable" });
      });
    });
  }, [request, promptAsync]);
}

/**
 * A build with no Google client ID still opens its sign-in screen: the button
 * reports that the provider is unavailable instead of taking the screen down.
 * `expo-auth-session` throws while rendering when the current platform's ID is
 * absent, so a missing ID swaps the whole hook once per bundle rather than
 * passing a placeholder to the real one.
 */
function useMissingGoogle(): ProviderPrompt {
  return useCallback(async (): Promise<ProviderOutcome> => ({ state: "unavailable" }), []);
}

const useGoogle = googleClientId ? useConfiguredGoogle : useMissingGoogle;

export function useAuthProviders(): Providers & { appleAvailable: boolean } {
  const google = useGoogle();
  const apple = useCallback(async (): Promise<ProviderOutcome> => {
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      return credential.identityToken
        ? { state: "token", token: credential.identityToken }
        : { state: "unavailable" };
    } catch (error) {
      return appleErrorOutcome(error);
    }
  }, []);

  return {
    google,
    apple,
    appleAvailable: appleSignInAvailable(Platform.OS, process.env.EXPO_PUBLIC_APPLE_SIGN_IN),
  };
}
