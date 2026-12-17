import type { SqlClient } from "./migrate";
import { asUser, type Scope } from "./scope";

export interface FeedbackRow {
  id: string;
  user_id: string;
  rating: number | null;
  message: string;
  stage_label: string | null;
  created_at: Date;
}

export interface NewFeedback {
  rating?: number | null;
  message: string;
  stageLabel?: string | null;
}

/**
 * Records one message from the signed-in parent.
 *
 * Self-only by policy: a partner in the same household cannot read it. The
 * caller is authenticated before it gets here; the scope and RLS are what stop
 * a row being written under somebody else's id.
 */
export async function addFeedback(
  db: SqlClient,
  scope: Scope,
  input: NewFeedback,
): Promise<FeedbackRow> {
  return asUser(db, scope.userId, async () => {
    const { rows } = await db.query<FeedbackRow>(
      `insert into feedback (user_id, rating, message, stage_label)
       values ($1, $2, $3, $4)
       returning *`,
      [scope.userId, input.rating ?? null, input.message, input.stageLabel ?? null],
    );
    return rows[0]!;
  });
}

export async function listFeedback(db: SqlClient, scope: Scope): Promise<FeedbackRow[]> {
  return asUser(db, scope.userId, async () => {
    const { rows } = await db.query<FeedbackRow>(
      "select * from feedback where user_id = $1 order by created_at desc",
      [scope.userId],
    );
    return rows;
  });
}
