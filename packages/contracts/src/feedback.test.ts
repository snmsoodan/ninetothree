import { describe, expect, it } from "vitest";

import { FeedbackRequest } from "./feedback";

describe("FeedbackRequest", () => {
  it("accepts a message alone", () => {
    expect(FeedbackRequest.parse({ message: "  Thanks  " }).message).toBe("Thanks");
  });

  it("accepts a rating and a stage", () => {
    expect(
      FeedbackRequest.parse({ rating: 4, message: "Good", stageLabel: "Pregnancy week 20" }),
    ).toEqual({ rating: 4, message: "Good", stageLabel: "Pregnancy week 20" });
  });

  it("rejects an empty or over-long message", () => {
    expect(() => FeedbackRequest.parse({ message: "   " })).toThrow();
    expect(() => FeedbackRequest.parse({ message: "x".repeat(4001) })).toThrow();
  });

  it("rejects a rating outside one to five or a stage over eighty characters", () => {
    expect(() => FeedbackRequest.parse({ rating: 0, message: "Good" })).toThrow();
    expect(() => FeedbackRequest.parse({ rating: 6, message: "Good" })).toThrow();
    expect(() => FeedbackRequest.parse({ rating: 4.5, message: "Good" })).toThrow();
    expect(() => FeedbackRequest.parse({ message: "Good", stageLabel: "x".repeat(81) })).toThrow();
  });
});
