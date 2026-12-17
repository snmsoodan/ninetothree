import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import { exportAccount } from "./account";
import { addFeedback, listFeedback } from "./feedback";
import { migrateUp } from "./migrate";
import { scopeFor, type Scope } from "./scope";
import { createTestDb } from "./testing";

let db: Awaited<ReturnType<typeof createTestDb>>;

beforeAll(async () => {
  db = await createTestDb();
});

beforeEach(async () => {
  await db.exec("drop schema public cascade; create schema public;");
  await migrateUp(db);
});

afterAll(async () => {
  await db.close();
});

async function seed(email: string, household = "Home"): Promise<Scope> {
  const { rows } = await db.query<{ id: string }>(
    "insert into users (email) values ($1) returning id",
    [email],
  );
  const userId = rows[0]!.id;
  const hh = await db.query<{ id: string }>(
    "insert into households (name) values ($1) returning id",
    [household],
  );
  await db.query(
    "insert into household_members (household_id, user_id, role) values ($1,$2,'parent')",
    [hh.rows[0]!.id, userId],
  );
  return scopeFor(db, userId);
}

describe("feedback", () => {
  it("stores a message with no rating or stage", async () => {
    const sam = await seed("sam@example.com");

    const row = await addFeedback(db, sam, { message: "The night section helped." });

    expect(row.user_id).toBe(sam.userId);
    expect(row.rating).toBeNull();
    expect(row.stage_label).toBeNull();
    expect(row.message).toBe("The night section helped.");
    expect(row.created_at).toBeInstanceOf(Date);
  });

  it("stores a rating and stage and lists only the writer's rows", async () => {
    const sam = await seed("sam@example.com");
    await seed("nan@example.com");

    await addFeedback(db, sam, { rating: 5, message: "Loved it", stageLabel: "Pregnancy week 12" });
    const samRows = await listFeedback(db, sam);
    expect(samRows).toHaveLength(1);
    expect(samRows[0]).toMatchObject({ rating: 5, stage_label: "Pregnancy week 12" });
  });

  it("cannot read a partner's feedback in the same household", async () => {
    const sam = await seed("sam@example.com");
    const { rows } = await db.query<{ id: string }>(
      "insert into users (email) values ('nan@example.com') returning id",
    );
    await db.query(
      "insert into household_members (household_id, user_id, role) values ($1,$2,'partner')",
      [sam.householdId, rows[0]!.id],
    );
    const nan = await scopeFor(db, rows[0]!.id);
    await addFeedback(db, nan, { message: "Nan's private note" });

    await expect(listFeedback(db, sam)).resolves.toEqual([]);
    const exported = await exportAccount(db, sam);
    expect(exported.feedback).toEqual([]);
  });

  it("is part of the account export and its CSV", async () => {
    const sam = await seed("sam@example.com");
    await addFeedback(db, sam, { rating: 4, message: "Clear, thank you", stageLabel: "Newborn" });

    const exported = await exportAccount(db, sam);
    expect(exported.feedback).toHaveLength(1);
    expect(exported.feedback[0]).toMatchObject({ rating: 4, message: "Clear, thank you" });

    const { accountCsv } = await import("./account");
    expect(accountCsv(exported)).toContain("Feedback,");
    expect(accountCsv(exported)).toContain("Clear, thank you");
  });
});
