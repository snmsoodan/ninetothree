import type { StageKind, StageUnit } from "@ninetothree/content";

/**
 * Where a parent is, right now.
 *
 * Everything in the product hangs off this one calculation, so it is
 * pure, tested, and has no dependency on the clock — the caller passes
 * "today" in. That makes it reproducible in tests and in the weekly email
 * job, which runs at a different time than the page render.
 */

export const GESTATION_DAYS = 280;
export const DAY_MS = 86_400_000;

/** The average month, used only to turn "days until the due date" into months. */
const DAYS_PER_MONTH = 30.44;

export interface Stage {
  kind: StageKind;
  index: number;
  unit: StageUnit;
  /** Whole days into the stage. Negative before it starts. */
  dayInStage: number;
  /** 0–1 through the current stage. Used for the quiet progress line. */
  progress: number;
}

export type StageInput =
  { status: "pregnant"; dueDate: string } | { status: "parent"; birthDate: string };

/**
 * Whether `value` is a real calendar date written as YYYY-MM-DD.
 *
 * Text fields receive one character at a time, and a date like "2026-02-31"
 * is not a date even though it has the right shape. Both are refused before
 * they reach a stage calculation.
 */
export function isIsoDate(value: string): boolean {
  return parseIsoDate(value) !== null;
}

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const year = Number(value.slice(0, 4));
  const month = Number(value.slice(5, 7));
  const day = Number(value.slice(8, 10));
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.toISOString().slice(0, 10) === value ? date : null;
}

function toUtcDate(iso: string): Date {
  const date = parseIsoDate(iso);
  if (!date) throw new Error(`Invalid date: ${iso}`);
  return date;
}

function daysBetween(from: Date, to: Date): number {
  return Math.floor((to.getTime() - from.getTime()) / DAY_MS);
}

/**
 * Gestational age in days, from the due date. A due date is 280 days
 * after the last menstrual period, so this is exact rather than an
 * estimate of the estimate.
 */
export function gestationalDays(dueDate: string, today: string): number {
  return GESTATION_DAYS - daysBetween(toUtcDate(today), toUtcDate(dueDate));
}

/**
 * The stage a parent is in.
 *
 * Pregnancy is weekly from week 4. After birth it is weekly for the first
 * twelve weeks, then monthly. The boundaries are inclusive at the start
 * and exclusive at the end, so there is never a day with no stage.
 */
export function computeStage(input: StageInput, today: string): Stage {
  if (input.status === "pregnant") {
    const days = gestationalDays(input.dueDate, today);
    const rawWeek = Math.floor(days / 7);
    // Clamp: before week 4 there is nothing useful to say, and after
    // week 42 the baby is late and the answer is "call your OB".
    const week = Math.min(42, Math.max(4, rawWeek));
    const dayInStage = days - week * 7;
    return {
      kind: "pregnancy",
      index: week,
      unit: "week",
      dayInStage,
      progress: Math.min(1, Math.max(0, dayInStage / 7)),
    };
  }

  const days = daysBetween(toUtcDate(input.birthDate), toUtcDate(today));
  const safeDays = Math.max(0, days);

  if (safeDays < 7) {
    return {
      kind: "postpartum",
      index: 1,
      unit: "week",
      dayInStage: safeDays,
      progress: safeDays / 7,
    };
  }

  if (safeDays < 84) {
    const week = Math.floor(safeDays / 7) + 1;
    const dayInStage = safeDays % 7;
    return {
      kind: "postpartum",
      index: week,
      unit: "week",
      dayInStage,
      progress: dayInStage / 7,
    };
  }

  // Months are calendar months, not 30-day blocks, because that is what
  // every pediatric schedule and every parent means by "six months".
  const birth = toUtcDate(input.birthDate);
  const now = toUtcDate(today);
  let months =
    (now.getUTCFullYear() - birth.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - birth.getUTCMonth());
  if (now.getUTCDate() < birth.getUTCDate()) months -= 1;
  const month = Math.max(3, months);

  const monthStart = new Date(
    Date.UTC(birth.getUTCFullYear(), birth.getUTCMonth() + month, birth.getUTCDate()),
  );
  const monthEnd = new Date(
    Date.UTC(birth.getUTCFullYear(), birth.getUTCMonth() + month + 1, birth.getUTCDate()),
  );
  const span = daysBetween(monthStart, monthEnd);
  const dayInStage = daysBetween(monthStart, now);

  return {
    kind: month <= 12 ? "infant" : "toddler",
    index: month,
    unit: "month",
    dayInStage,
    // span is 28–31 for any real date; the guard is here so a bad input
    // can never produce NaN in the progress bar.
    /* v8 ignore next */
    progress: span > 0 ? Math.min(1, Math.max(0, dayInStage / span)) : 0,
  };
}

/** Human label for a stage. Used in the header and the email subject. */
export function stageLabel(stage: Stage): string {
  if (stage.kind === "pregnancy") return `Week ${stage.index}`;
  if (stage.kind === "postpartum") return `Week ${stage.index}`;
  if (stage.kind === "infant") return `Month ${stage.index}`;
  return `Month ${stage.index}`;
}

/** Days until the due date. Negative once it has passed. */
export function daysUntilDue(dueDate: string, today: string): number {
  return daysBetween(toUtcDate(today), toUtcDate(dueDate));
}

/** Age in days since birth. */
export function ageInDays(birthDate: string, today: string): number {
  return daysBetween(toUtcDate(birthDate), toUtcDate(today));
}

/**
 * Age in months, signed, with pregnancy negative.
 *
 * Zero is the due date and birth date alike, so one number can answer both
 * "is this cot worth buying yet" and "does this apply to a six-month-old".
 * Before birth the months are rounded up, because "two months to go" should
 * read as -2 rather than -1 for the whole of the second month. After birth
 * they are calendar months, matching `computeStage` and every paediatric
 * schedule, and never negative: a baby born early is not minus anything.
 */
export function ageInMonths(input: StageInput, today: string): number {
  if (input.status === "pregnant") {
    const days = daysUntilDue(input.dueDate, today);
    return days <= 0 ? 0 : -Math.ceil(days / DAYS_PER_MONTH);
  }

  const birth = toUtcDate(input.birthDate);
  const now = toUtcDate(today);
  let months =
    (now.getUTCFullYear() - birth.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - birth.getUTCMonth());
  if (now.getUTCDate() < birth.getUTCDate()) months -= 1;
  return Math.max(0, months);
}
