import { z } from "zod";

/**
 * What the beta feedback form sends.
 *
 * Rating and stage are optional: a parent can send a sentence without
 * scoring us, and the form does not always know which stage they are on.
 */
export const FeedbackRequest = z.object({
  rating: z.number().int().min(1).max(5).nullable().optional(),
  message: z.string().trim().min(1).max(4000),
  stageLabel: z.string().trim().min(1).max(80).nullable().optional(),
});
export type FeedbackRequest = z.infer<typeof FeedbackRequest>;

export const FeedbackResponse = z.object({
  id: z.string(),
  createdAt: z.string(),
});
export type FeedbackResponse = z.infer<typeof FeedbackResponse>;
