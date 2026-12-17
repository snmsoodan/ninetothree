import { NextResponse } from "next/server";

import { FeedbackRequest, FeedbackResponse } from "@ninetothree/contracts";
import { addFeedback } from "@ninetothree/db";

import { currentUser } from "@/lib/auth/bearer";
import { getDb } from "@/lib/auth/db";
import { ensureScope } from "@/lib/auth/household";

/**
 * Stores one signed-in beta feedback message.
 *
 * It is deliberately a write-only endpoint for the app: the parent sees a
 * "thank you" and their own export, while the beta inbox is read by the
 * operator with `pnpm db:feedback`, not by another account.
 */
export async function POST(request: Request) {
  const session = await currentUser(request);
  const userId = session?.user?.id;
  if (!userId) return NextResponse.json({ error: "signed out" }, { status: 401 });

  const parsed = FeedbackRequest.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid feedback" }, { status: 400 });
  }

  const { sql } = await getDb();
  const scope = await ensureScope(sql, userId);
  const saved = await addFeedback(sql, scope, parsed.data);

  return NextResponse.json(
    FeedbackResponse.parse({ id: saved.id, createdAt: saved.created_at.toISOString() }),
    { status: 201 },
  );
}
