import type { Metadata } from "next";

import { AppShell } from "@/components/AppShell";
import { FeedbackForm } from "@/components/FeedbackForm";

export const metadata: Metadata = {
  title: "Feedback",
  description:
    "Tell us what worked, what was confusing and what was missing during the Nine to Three beta.",
};

export default function FeedbackPage() {
  return (
    <AppShell stage="Feedback">
      <div className="measure">
        <h1 className="font-display text-3xl text-ink">Send us a note</h1>
        <p className="mt-2 text-base text-ink-muted">
          We are testing Nine to Three with a small group of parents. Tell us what helped, what was
          confusing, or what was missing — a sentence is enough.
        </p>
        <div className="mt-6">
          <FeedbackForm />
        </div>
        <p className="mt-4 text-sm text-ink-muted">
          Your note is saved with your account and appears in your data export. We do not use
          analytics or tracking.
        </p>
      </div>
    </AppShell>
  );
}
