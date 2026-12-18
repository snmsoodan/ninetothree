"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { lensFor } from "@ninetothree/content/core";
import { ACTION_INDEX } from "@ninetothree/content/action-index";
import { PACK_INDEX, findPackAtOrBefore, nextPackIndex } from "@ninetothree/content/pack-index";
import { findPersonaViews } from "@ninetothree/content/persona-index";
import { computeStage, stageLabel } from "@ninetothree/rules";
import { AppShell } from "@/components/AppShell";
import { AppointmentList } from "@/components/AppointmentList";
import { PinList, type PinItem } from "@/components/PinList";
import { RecallList } from "@/components/RecallList";
import { UpdatesCard } from "@/components/UpdatesCard";
import { ReminderCard } from "@/components/ReminderCard";
import { ProgressLine } from "@/components/ProgressLine";
import { ShareCard } from "@/components/ShareCard";
import { WeekSummaryCard } from "@/components/WeekSummaryCard";
import { PersonaLensCard } from "@/components/PersonaLensCard";
import { QuietWeek } from "@/components/QuietWeek";
import { datedAppointments } from "@/lib/appointments";
import { useHousehold } from "@/lib/household";
import { TogetherCard } from "@/components/TogetherCard";
import { YourJobsCard } from "@/components/YourJobsCard";
import { resolvePins } from "@/lib/pins";
import { dueReminders, localDate, reminderKey, unseen } from "@/lib/reminders";
import { syncNotices, updatesFor } from "@/lib/recalls";
import { useRecallFeed } from "@/lib/use-recall-feed";
import {
  dismissNotice,
  markReminded,
  recordNotices,
  removePin,
  setPinReminder,
  stageInput,
  useAppState,
  useHydrated,
  visibleNotices,
} from "@/lib/store";
import { weekProgress } from "@/lib/week";

/**
 * The dashboard, which lives at `/today`.
 *
 * `/` is a signpost in front of this, not this page itself. That split is the
 * whole point: while `/` *was* the dashboard, a first visit had to download the
 * dashboard's JavaScript before the redirect to onboarding could even run, and
 * the two chunk waterfalls in series cost 5.3 seconds before the first question
 * painted. A signpost ships almost nothing, so the redirect is immediate.
 */
export function Dashboard() {
  const state = useAppState();
  const ready = useHydrated();
  const router = useRouter();
  const input = stageInput(state);
  const [now] = useState(() => new Date());

  useEffect(() => {
    if (ready && !state.onboarded) router.replace("/onboarding");
  }, [ready, state.onboarded, router]);

  // Curated recalls are in the first paint; the live ones arrive a moment
  // later. Nothing on this page waits for the network.
  const { recalls } = useRecallFeed();

  const { household, share } = useHousehold();
  const sharedIds = useMemo(() => household?.sharedItemIds ?? [], [household]);
  const people = household?.members.length ?? 0;
  const jobsForYou = useMemo(() => household?.jobsForYou ?? [], [household]);
  const together = people > 1;

  const pins = useMemo<PinItem[]>(
    () =>
      resolvePins(state.pins, ACTION_INDEX).map((pin) => ({
        ...pin,
        shared: sharedIds.includes(pin.id),
      })),
    [state.pins, sharedIds],
  );
  const notices = useMemo(() => visibleNotices(state), [state]);

  // Reminders are about a date, so they are computed from the local calendar
  // rather than from the stage. A parent whose visit is tomorrow should see it
  // whatever week the guide thinks they are in.
  const reminders = useMemo(() => {
    const due = dueReminders(
      { appointments: datedAppointments(state, localDate(now)), pins: state.pins },
      now,
    );
    return {
      today: unseen(due.today, state.reminded),
      tomorrow: unseen(due.tomorrow, state.reminded),
    };
  }, [state, now]);

  // The queue is filled on the dashboard, not on a timer: a recall is
  // something a parent looks at, not something that interrupts them.
  useEffect(() => {
    if (ready) syncNotices(state, recalls, recordNotices);
  }, [ready, state, recalls]);

  const { weeksDone, actionsDone } = useMemo(() => {
    const settled = new Set(
      Object.entries(state.progress)
        .filter(([, entry]) => entry.status === "done" || entry.status === "skipped")
        .map(([id]) => id),
    );
    const weeks = PACK_INDEX.filter(
      (pack) => pack.coreActionIds.length > 0 && pack.coreActionIds.every((id) => settled.has(id)),
    ).length;
    return { weeksDone: weeks, actionsDone: settled.size };
  }, [state.progress]);

  if (!ready || !input) {
    return (
      <AppShell>
        <p className="text-base text-ink-muted">One moment.</p>
      </AppShell>
    );
  }

  const today = new Date().toISOString().slice(0, 10);
  const stage = computeStage(input, today);
  const updates = updatesFor(state, recalls, today);
  const pack = findPackAtOrBefore(stage.kind, stage.index);
  const label = stageLabel(stage);

  if (!pack) {
    return (
      <AppShell stage={label}>
        <h1 className="font-display text-3xl text-ink">Nothing for this week yet</h1>
        <p className="mt-2 text-base text-ink-muted">
          We are still writing this one. Your last guide is still on your shelf.
        </p>
      </AppShell>
    );
  }

  const progress = weekProgress(pack, state);
  const ahead = nextPackIndex(pack);
  const quiet = state.profile.loss !== undefined;

  // The lens needs the week's prose for this reader, which the pack index
  // deliberately does not carry — and which the full registry would charge the
  // dashboard 400 kB to parse. `persona-index.ts` is that one paragraph and its
  // two steps, for the ten weeks that were written for someone else.
  const lens = lensFor({ ...pack, personas: findPersonaViews(pack.id) }, state.persona, {
    enabled: state.humour && !quiet,
  });

  const pinList = (
    <PinList
      pins={pins}
      onUnpin={removePin}
      onRemind={setPinReminder}
      onShare={
        together
          ? (id, shared) => {
              const pin = pins.find((candidate) => candidate.id === id);
              if (pin) void share(pin, shared);
            }
          : undefined
      }
    />
  );

  // Same split as the phone's Today: a card earns its place on the page by
  // having something in it. Empty states and the quieter jobs live one tap
  // away behind one disclosure, so the week stays the loudest thing here.
  return (
    <AppShell stage={label}>
      <div className="space-y-8">
        <ReminderCard
          today={reminders.today}
          tomorrow={reminders.tomorrow}
          onDismiss={(items) => markReminded(items.map(reminderKey))}
        />
        {quiet ? (
          <QuietWeek />
        ) : state.persona === "parent" ? (
          <WeekSummaryCard
            pack={pack}
            progress={progress}
            stage={label}
            href={`/week/${pack.id}`}
            nextHref={ahead ? `/week/${ahead.id}` : undefined}
          />
        ) : (
          <PersonaLensCard
            lens={lens}
            packId={pack.id}
            packTitle={pack.title}
            today={today}
            href={`/week/${pack.id}`}
            level={1}
          />
        )}
        {notices.length > 0 ? (
          <RecallList notices={notices} recalls={recalls} onDismiss={dismissNotice} />
        ) : null}
        {pins.length > 0 ? pinList : null}
        {together ? <TogetherCard people={people} /> : null}
        {pack.appointments.length > 0 ? (
          <AppointmentList appointments={pack.appointments} unit={pack.stageUnit} />
        ) : null}
        <details className="group rounded-lg border border-line bg-paper-raised">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-lg px-5 py-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-clay [&::-webkit-details-marker]:hidden">
            <span>
              <span className="block text-base text-ink">More for this week</span>
              <span className="block text-sm text-ink-muted">
                Updates, your jobs, sharing and what you&rsquo;ve finished.
              </span>
            </span>
            <span aria-hidden="true" className="text-sm text-ink-muted group-open:hidden">
              Show
            </span>
            <span aria-hidden="true" className="hidden text-sm text-ink-muted group-open:inline">
              Hide
            </span>
          </summary>
          <div className="space-y-8 px-5 pb-6 pt-4">
            {notices.length === 0 ? (
              <RecallList notices={notices} recalls={recalls} onDismiss={dismissNotice} />
            ) : null}
            <UpdatesCard updates={updates} />
            {pins.length === 0 ? pinList : null}
            <YourJobsCard jobs={jobsForYou} />
            {pack.appointments.length === 0 ? (
              <AppointmentList appointments={pack.appointments} unit={pack.stageUnit} />
            ) : null}
            <ShareCard stage={label} />
            <ProgressLine weeksDone={weeksDone} actionsDone={actionsDone} />
          </div>
        </details>
      </div>
    </AppShell>
  );
}
