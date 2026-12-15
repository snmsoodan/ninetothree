/**
 * Every inbound URL passes through `parseIncomingUrl()`, so the phone refuses
 * a link it does not recognise instead of guessing a screen. Expo Router also
 * resolves the same paths directly; this is the belt for the links that arrive
 * as `ninetothree://` or through an unverified universal-link association.
 */
import { parseIncomingUrl } from "../src/routes";

export function redirectSystemPath({ path }: { path: string; initial: boolean }): string {
  const trimmed = path.trim();
  // A cold launch with no link arrives as `ninetothree:///` (or `/` in tests).
  // That is the front door, not a request for Today: `/` runs the boot gate so
  // a new parent lands on onboarding instead of Today's loading state.
  if (!trimmed) return "/";
  const target = parseIncomingUrl(trimmed);
  if (target === null) return "/today";
  if (target === "/today" && !/\/today\/?$/i.test(trimmed.split(/[?#]/)[0] ?? "")) return "/";
  return target;
}
