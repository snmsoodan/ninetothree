"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { computeStage, stageLabel as formatStage } from "@ninetothree/rules";
import { Button, Card, CardBody, TextLink } from "@ninetothree/ui";
import { getSnapshot, stageInput } from "@/lib/store";

const FIELD =
  "mt-2 w-full rounded-md border border-line-strong bg-paper-raised px-4 py-3 text-base text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay";

const RATINGS = [
  { value: "", label: "No score, just a note" },
  { value: "5", label: "5 — Really useful" },
  { value: "4", label: "4 — Useful" },
  { value: "3", label: "3 — Sometimes useful" },
  { value: "2", label: "2 — Not very useful" },
  { value: "1", label: "1 — Not useful yet" },
];

/**
 * The beta feedback form.
 *
 * Signed-out visitors get a link to sign in instead of a form that would be
 * rejected. The parent's current stage is attached automatically when they
 * leave the stage field blank, and they can override it if they are writing
 * about a different week.
 */
export function FeedbackForm() {
  const { status } = useSession();
  const [rating, setRating] = useState("");
  const [message, setMessage] = useState("");
  const [stageLabel, setStageLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  if (status === "loading") {
    return <p className="text-base text-ink-muted">Checking your sign-in…</p>;
  }

  if (status !== "authenticated") {
    return (
      <Card tone="raised">
        <CardBody>
          <p className="text-base text-ink">
            Feedback is saved to your account so we can read it and reply.{" "}
            <TextLink href="/signin?callbackUrl=/feedback">Sign in</TextLink> to send us a note.
          </p>
          <p className="mt-3 text-sm text-ink-muted">
            Not ready for an account? Write to{" "}
            <TextLink href="mailto:hello@ninetothree.com">hello@ninetothree.com</TextLink>.
          </p>
        </CardBody>
      </Card>
    );
  }

  if (sent) {
    return (
      <Card tone="raised">
        <CardBody>
          <div role="status">
            <h2 className="font-display text-2xl text-ink">Thank you — we read every note.</h2>
            <p className="mt-2 text-base text-ink-muted">
              Yours is in the beta inbox. If you asked a question, we will reply to the email on
              your account.
            </p>
          </div>
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              setSent(false);
              setRating("");
              setMessage("");
              setStageLabel("");
            }}
          >
            Send another
          </Button>
        </CardBody>
      </Card>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setProblem(null);
    const input = stageInput(getSnapshot());
    const currentStage = input
      ? formatStage(computeStage(input, new Date().toISOString().slice(0, 10)))
      : "";
    const stage = stageLabel.trim() || currentStage;
    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...(rating ? { rating: Number(rating) } : {}),
        message,
        ...(stage ? { stageLabel: stage } : {}),
      }),
    });
    setBusy(false);
    if (!response.ok) {
      setProblem(
        response.status === 401
          ? "Your sign-in has run out. Sign in again and resend your note."
          : "We could not save that just now. Try again in a moment.",
      );
      return;
    }
    setSent(true);
  }

  return (
    <Card tone="raised">
      <CardBody>
        <form onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="feedback-rating" className="text-sm font-medium text-ink-muted">
              How useful has Nine to Three been? (optional)
            </label>
            <select
              id="feedback-rating"
              value={rating}
              onChange={(event) => setRating(event.target.value)}
              className={FIELD}
            >
              {RATINGS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="feedback-stage" className="text-sm font-medium text-ink-muted">
              Which part are you writing about? (optional)
            </label>
            <input
              id="feedback-stage"
              type="text"
              maxLength={80}
              placeholder="Leave blank to use your current week, or name another"
              value={stageLabel}
              onChange={(event) => setStageLabel(event.target.value)}
              className={FIELD}
            />
            <p className="mt-2 text-sm text-ink-muted">
              Leave blank and we will attach the stage the guide is showing you today.
            </p>
          </div>

          <div>
            <label htmlFor="feedback-message" className="text-sm font-medium text-ink-muted">
              Your note
            </label>
            <textarea
              id="feedback-message"
              required
              rows={6}
              maxLength={4000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className={FIELD}
              aria-describedby="feedback-message-hint"
            />
            <p id="feedback-message-hint" className="mt-2 text-sm text-ink-muted">
              What worked, what was confusing, what was missing? Please do not include medical or
              financial details you would not want stored.
            </p>
          </div>

          {problem ? (
            <p role="alert" className="text-sm text-clay-strong">
              {problem}
            </p>
          ) : null}

          <Button type="submit" disabled={busy || message.trim().length === 0}>
            {busy ? "Sending…" : "Send feedback"}
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}
