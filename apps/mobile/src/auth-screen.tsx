/**
 * The sign-in card, drawn twice in the app's life: once on `/signin`, and once
 * as the account row in Settings. Two buttons and one quiet sentence — a
 * provider's refusal is not something a parent can act on, and an ordinary
 * cancellation deserves no copy at all.
 */
import { View } from "react-native";

import { Body, Button, Card, CardBody, Heading, Screen, type Layout } from "@ninetothree/ui-native";
import type { Session } from "./auth";

export type AuthPhase =
  | "signed-out"
  | "working"
  | "refused"
  | "cancelled"
  | "signed-in"
  | "google-unavailable"
  | "apple-unavailable"
  | "unconfigured"
  | "unreachable";

export interface AuthScreenProps {
  session: Session | null;
  phase: AuthPhase;
  /** Apple's own button only exists on iOS; a drawn one would promise a flow that cannot run. */
  appleAvailable: boolean;
  onGoogle: () => void;
  onApple: () => void;
  onSignOut: () => void;
  onDone?: () => void;
  layout?: Layout;
  testID?: string;
}

export function AuthScreen({
  session,
  phase,
  appleAvailable,
  onGoogle,
  onApple,
  onSignOut,
  onDone,
  layout,
  testID = "screen-signin",
}: AuthScreenProps) {
  const working = phase === "working";
  const notice =
    phase === "refused"
      ? "That did not go through. Nothing changed; try again when you like."
      : phase === "cancelled"
        ? "Closed without signing in."
        : phase === "google-unavailable"
          ? "Google sign-in isn't available in this build. It needs Google client IDs before it can open."
          : phase === "apple-unavailable"
            ? "Sign in with Apple isn't available in this build. It needs Sign in with Apple enabled when the app is built."
            : phase === "unconfigured"
              ? "The sign-in server isn't set up yet. Nothing changed; try again once it is."
              : phase === "unreachable"
                ? "Couldn't reach the sign-in server. Check your connection and try again."
                : null;

  if (session) {
    const who = session.user.name || session.user.email || "this device";
    return (
      <Screen layout={layout} testID={testID}>
        <View style={{ gap: 4 }}>
          <Heading level={1}>Signed in</Heading>
          <Body
            muted
          >{`This device is signed in as ${who}. Your shelf, pins and household follow you here.`}</Body>
        </View>
        {onDone ? (
          <Button block onPress={onDone} testID="sign-in-done">
            Back to the app
          </Button>
        ) : null}
        <Button variant="secondary" block onPress={onSignOut} testID="sign-out">
          Sign out
        </Button>
        <Body muted>
          Signing out removes the credential from this device only. Your answers stay in the
          account.
        </Body>
      </Screen>
    );
  }

  return (
    <Screen layout={layout} testID={testID}>
      <View style={{ gap: 4 }}>
        <Heading level={1}>Sign in</Heading>
        <Body
          muted
        >{`So the shelf you keep on the phone is the shelf you keep in the browser. ${appleAvailable ? "No password, no third option to decide between." : "No password to remember."}`}</Body>
      </View>

      <Card tone="raised">
        <CardBody>
          <Button block disabled={working} onPress={onGoogle} testID="sign-in-google">
            Continue with Google
          </Button>
          {appleAvailable ? (
            <Button
              variant="secondary"
              block
              disabled={working}
              onPress={onApple}
              testID="sign-in-apple"
            >
              Continue with Apple
            </Button>
          ) : null}
          {working ? <Body muted>Opening the provider…</Body> : null}
          {notice ? <Body muted>{notice}</Body> : null}
        </CardBody>
      </Card>

      <Body muted>
        You can use the whole guide without an account. Dates, pins and appointments live on this
        device until you sign in, and signing in is what lets them travel.
      </Body>
    </Screen>
  );
}
