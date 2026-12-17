// @vitest-environment node
import { beforeAll, describe, expect, it, vi } from "vitest";

import type * as EmailModule from "@/lib/auth/email";

import { resetApiDb, signInAs } from "@/api-test-helpers";
import { PACKS } from "@ninetothree/content/registry";

vi.mock("@/lib/auth/session", () => ({ auth: vi.fn(async () => null) }));
vi.mock("@/lib/auth/email", async (importOriginal) => {
  const actual = await importOriginal<typeof EmailModule>();
  return { ...actual, createMailer: () => vi.fn(async () => {}) };
});

import { GET as health } from "./health/route";
import {
  GET as accountGet,
  POST as accountDelete,
  DELETE as accountCancel,
} from "./account/delete/route";
import { GET as exportRoute } from "./account/export/route";
import { GET as devicesGet, POST as devicesPost, DELETE as devicesDelete } from "./devices/route";
import { POST as feedbackPost } from "./feedback/route";
import { GET as householdGet } from "./household/route";
import { GET as togetherGet } from "./household/together/route";
import { POST as pinsPost } from "./household/pins/route";
import { DELETE as membershipDelete } from "./household/membership/route";
import { GET as invitesGet, POST as invitesPost } from "./household/invites/route";
import { DELETE as inviteRevoke } from "./household/invites/[id]/route";
import { POST as acceptInvite } from "./household/invites/accept/route";
import { GET as jobsGet, POST as jobsPost } from "./household/jobs/route";
import { PATCH as jobPatch, DELETE as jobDelete } from "./household/jobs/[id]/route";
import { DELETE as nativeSignOut } from "./auth/native/session/route";
import { GET as devLink } from "./auth/dev/link/route";

const params = <T extends Record<string, string>>(value: T) => ({ params: Promise.resolve(value) });

beforeAll(async () => {
  await resetApiDb();
});

describe("route auth gates", () => {
  it("answers signed out on every protected handler", async () => {
    const req = () => new Request("http://localhost/api/x", { method: "POST" });
    const calls: Array<() => Promise<Response>> = [
      () => accountGet(req()),
      () => accountDelete(req()),
      () => accountCancel(req()),
      () => exportRoute(req()),
      () => devicesGet(req()),
      () => devicesPost(req()),
      () => devicesDelete(req()),
      () => feedbackPost(req()),
      () => householdGet(req()),
      () => togetherGet(req()),
      () => pinsPost(req()),
      () => membershipDelete(req()),
      () => invitesGet(req()),
      () => invitesPost(req()),
      () => inviteRevoke(req(), params({ id: "x" })),
      () => acceptInvite(req()),
      () => jobsGet(req()),
      () => jobsPost(req()),
      () => jobPatch(req(), params({ id: "x" })),
      () => jobDelete(req(), params({ id: "x" })),
    ];
    for (const call of calls) {
      expect((await call()).status).toBe(401);
    }
  });
});

describe("health", () => {
  it("probes the database", async () => {
    const res = await health();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});

describe("account", () => {
  it("export in json and csv, and refuses an unknown format", async () => {
    const me = await signInAs();
    const bad = await exportRoute(me.request("/api/account/export?format=xml"));
    expect(bad.status).toBe(400);

    const json = await exportRoute(me.request("/api/account/export"));
    expect(json.status).toBe(200);
    expect(json.headers.get("content-disposition")).toContain(".json");
    expect((await json.json()).user.email).toBe(me.email);

    const csv = await exportRoute(me.request("/api/account/export?format=csv"));
    expect(csv.status).toBe(200);
    expect(csv.headers.get("content-disposition")).toContain(".csv");
    expect(await csv.text()).toContain("section,id,title");
  });

  it("requests, shows and cancels deletion", async () => {
    const me = await signInAs();
    expect(await (await accountGet(me.request("/api/account/delete"))).json()).toEqual({
      deletion: null,
    });

    const created = await accountDelete(me.request("/api/account/delete", { method: "POST" }));
    expect(created.status).toBe(200);
    const { deletion } = await created.json();
    expect(deletion.purgeAfter).toBeTruthy();

    expect((await accountGet(me.request("/api/account/delete"))).status).toBe(401);
    expect(
      (await accountCancel(me.request("/api/account/delete", { method: "DELETE" }))).status,
    ).toBe(401);

    const other = await signInAs();
    expect(
      await (
        await accountCancel(other.request("/api/account/delete", { method: "DELETE" }))
      ).json(),
    ).toEqual({
      cancelled: false,
    });
  });
});

describe("devices", () => {
  it("registers, lists and removes a device", async () => {
    const me = await signInAs();
    expect(await (await devicesGet(me.request("/api/devices"))).json()).toEqual({ devices: [] });

    const bad = await devicesPost(
      me.request("/api/devices", {
        method: "POST",
        body: JSON.stringify({ token: "", platform: "web" }),
      }),
    );
    expect(bad.status).toBe(400);

    const registered = await devicesPost(
      me.request("/api/devices", {
        method: "POST",
        body: JSON.stringify({ token: "push-token", platform: "ios" }),
      }),
    );
    expect(registered.status).toBe(200);

    expect(await (await devicesGet(me.request("/api/devices"))).json()).toEqual({
      devices: [{ token: "push-token", platform: "ios" }],
    });

    const badRemove = await devicesDelete(
      me.request("/api/devices", { method: "DELETE", body: JSON.stringify({}) }),
    );
    expect(badRemove.status).toBe(400);

    const removed = await devicesDelete(
      me.request("/api/devices", {
        method: "DELETE",
        body: JSON.stringify({ token: "push-token" }),
      }),
    );
    expect(await removed.json()).toEqual({ removed: true });
    expect(
      await (
        await devicesDelete(
          me.request("/api/devices", {
            method: "DELETE",
            body: JSON.stringify({ token: "push-token" }),
          }),
        )
      ).json(),
    ).toEqual({ removed: false });
  });
});

describe("household", () => {
  it("returns a solo household with an empty shared surface", async () => {
    const me = await signInAs();
    const res = await householdGet(me.request("/api/household"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.role).toBe("parent");
    expect(body.members).toHaveLength(1);
    expect(body.members[0]).toMatchObject({ email: me.email, isYou: true });
    expect(body.sharedItemIds).toEqual([]);
    expect(body.jobsForYou).toEqual([]);
  });

  it("returns the week lines for a real pack, and null for an unknown stage", async () => {
    const me = await signInAs();
    const empty = await togetherGet(me.request("/api/household/together"));
    expect((await empty.json()).week).toBeNull();

    const missing = await togetherGet(me.request("/api/household/together?stage=nope"));
    expect((await missing.json()).week).toBeNull();

    const pack = PACKS[0]!;
    const withWeek = await togetherGet(me.request(`/api/household/together?stage=${pack.id}`));
    expect(withWeek.status).toBe(200);
    const body = await withWeek.json();
    expect(body.week.id).toBe(pack.id);
    expect(body.week.help.length).toBeGreaterThan(0);
    expect(
      body.week.help.every((a: { type: string }) => ["do", "book", "buy"].includes(a.type)),
    ).toBe(true);
  });

  it("shares, unshares and validates pins", async () => {
    const me = await signInAs();
    expect(
      (await pinsPost(me.request("/api/household/pins", { method: "POST", body: "{}" }))).status,
    ).toBe(400);

    const shared = await pinsPost(
      me.request("/api/household/pins", {
        method: "POST",
        body: JSON.stringify({
          itemId: "item-1",
          title: "Vitamin D",
          packId: PACKS[0]!.id,
          packTitle: "Week 1",
        }),
      }),
    );
    expect(await shared.json()).toEqual({ shared: true });
    expect(await (await togetherGet(me.request("/api/household/together"))).json()).toMatchObject({
      shared: [{ itemId: "item-1", title: "Vitamin D", packTitle: "Week 1" }],
    });
    const listed = await householdGet(me.request("/api/household"));
    expect((await listed.json()).sharedItemIds).toEqual(["item-1"]);

    const unshared = await pinsPost(
      me.request("/api/household/pins", {
        method: "POST",
        body: JSON.stringify({ itemId: "item-1", title: "Vitamin D", shared: false }),
      }),
    );
    expect(await unshared.json()).toEqual({ shared: false });
  });

  it("invites a partner, accepts as them, scopes permissions, and leaves", async () => {
    const parent = await signInAs();
    const partner = await signInAs();

    expect(await (await invitesGet(parent.request("/api/household/invites"))).json()).toEqual({
      invites: [],
    });

    expect(
      (
        await invitesPost(
          parent.request("/api/household/invites", {
            method: "POST",
            body: JSON.stringify({ role: "alien" }),
          }),
        )
      ).status,
    ).toBe(400);

    const createdRes = await invitesPost(
      parent.request("/api/household/invites", {
        method: "POST",
        body: JSON.stringify({ role: "partner" }),
      }),
    );
    expect(createdRes.status).toBe(200);
    const created = await createdRes.json();
    expect(created.url).toMatch(/^\/join\//);

    const listed = await (await invitesGet(parent.request("/api/household/invites"))).json();
    expect(listed.invites).toHaveLength(1);

    expect(
      (
        await acceptInvite(
          partner.request("/api/household/invites/accept", { method: "POST", body: "{}" }),
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await acceptInvite(
          partner.request("/api/household/invites/accept", {
            method: "POST",
            body: JSON.stringify({ token: "not-a-token" }),
          }),
        )
      ).status,
    ).toBe(404);

    const token = created.url.split("/join/")[1];
    const joined = await acceptInvite(
      partner.request("/api/household/invites/accept", {
        method: "POST",
        body: JSON.stringify({ token }),
      }),
    );
    expect(joined.status).toBe(200);
    expect((await joined.json()).householdId).toBeTruthy();

    const again = await householdGet(partner.request("/api/household"));
    expect((await again.json()).role).toBe("partner");

    expect(
      (
        await invitesPost(
          partner.request("/api/household/invites", {
            method: "POST",
            body: JSON.stringify({ role: "partner" }),
          }),
        )
      ).status,
    ).toBe(403);
    expect(
      (
        await inviteRevoke(
          partner.request("/api/household/invites/00000000-0000-0000-0000-000000000000", {
            method: "DELETE",
          }),
          params({ id: "00000000-0000-0000-0000-000000000000" }),
        )
      ).status,
    ).toBe(403);

    expect(
      await (
        await inviteRevoke(
          parent.request("/api/household/invites/00000000-0000-0000-0000-000000000000", {
            method: "DELETE",
          }),
          params({ id: "00000000-0000-0000-0000-000000000000" }),
        )
      ).json(),
    ).toEqual({ revoked: false });
    const secondRes = await invitesPost(
      parent.request("/api/household/invites", {
        method: "POST",
        body: JSON.stringify({ role: "carer" }),
      }),
    );
    const second = await secondRes.json();
    expect(
      await (
        await inviteRevoke(
          parent.request(`/api/household/invites/${second.id}`, { method: "DELETE" }),
          params({ id: second.id }),
        )
      ).json(),
    ).toEqual({ revoked: true });

    const left = await membershipDelete(
      partner.request("/api/household/membership", { method: "DELETE" }),
    );
    expect(await left.json()).toEqual({ left: true });
    const solo = await membershipDelete(
      parent.request("/api/household/membership", { method: "DELETE" }),
    );
    expect(await solo.json()).toEqual({ left: true });
  });

  it("assigns, updates and removes jobs, and rejects bad input or strangers", async () => {
    const me = await signInAs();

    expect((await jobsGet(me.request("/api/household/jobs"))).status).toBe(200);
    expect((await jobsGet(me.request("/api/household/jobs"))).status).toBe(200);

    expect(
      (await jobsPost(me.request("/api/household/jobs", { method: "POST", body: "{}" }))).status,
    ).toBe(400);

    const strangerJob = await jobsPost(
      me.request("/api/household/jobs", {
        method: "POST",
        body: JSON.stringify({ itemId: "i1", title: "Book scan", assignedTo: "not-a-uuid" }),
      }),
    );
    expect(strangerJob.status).toBe(400);

    const createdRes = await jobsPost(
      me.request("/api/household/jobs", {
        method: "POST",
        body: JSON.stringify({
          itemId: "i1",
          title: "Book scan",
          assignedTo: me.userId,
          packId: PACKS[0]!.id,
          packTitle: "Week 1",
        }),
      }),
    );
    expect(createdRes.status).toBe(200);
    const { job } = await createdRes.json();
    expect(job.title).toBe("Book scan");

    expect(
      (
        await jobPatch(
          me.request(`/api/household/jobs/${job.id}`, {
            method: "PATCH",
            body: JSON.stringify({ status: "nope" }),
          }),
          params({ id: job.id }),
        )
      ).status,
    ).toBe(400);
    expect(
      (
        await jobPatch(
          me.request("/api/household/jobs/00000000-0000-0000-0000-000000000000", {
            method: "PATCH",
            body: JSON.stringify({ status: "done" }),
          }),
          params({ id: "00000000-0000-0000-0000-000000000000" }),
        )
      ).status,
    ).toBe(404);

    const done = await jobPatch(
      me.request(`/api/household/jobs/${job.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "done" }),
      }),
      params({ id: job.id }),
    );
    expect((await done.json()).job.status).toBe("done");

    expect(
      (
        await jobDelete(
          me.request("/api/household/jobs/00000000-0000-0000-0000-000000000000", {
            method: "DELETE",
          }),
          params({ id: "00000000-0000-0000-0000-000000000000" }),
        )
      ).status,
    ).toBe(404);
    expect(
      await (
        await jobDelete(
          me.request(`/api/household/jobs/${job.id}`, { method: "DELETE" }),
          params({ id: job.id }),
        )
      ).json(),
    ).toEqual({ removed: true });
  });
});

describe("auth helper routes", () => {
  it("native sign-out deletes the bearer session and is idempotent", async () => {
    const me = await signInAs();
    expect(
      (
        await nativeSignOut(
          new Request("http://localhost/api/auth/native/session", { method: "DELETE" }),
        )
      ).status,
    ).toBe(204);
    expect(
      (await nativeSignOut(me.request("/api/auth/native/session", { method: "DELETE" }))).status,
    ).toBe(204);
    expect((await householdGet(me.request("/api/household"))).status).toBe(401);
  });

  it("dev link is closed unless test mode is on, then mints live and expired links", async () => {
    const previous = { mode: process.env.AUTH_TEST_MODE, secret: process.env.AUTH_SECRET };
    delete process.env.AUTH_TEST_MODE;
    try {
      expect(
        (await devLink(new Request("http://localhost/api/auth/dev/link?email=a@b.com"))).status,
      ).toBe(404);
      process.env.AUTH_TEST_MODE = "1";
      process.env.AUTH_SECRET = "test-secret";
      expect((await devLink(new Request("http://localhost/api/auth/dev/link"))).status).toBe(400);
      const ok = await devLink(new Request("http://localhost/api/auth/dev/link?email=a@b.com"));
      expect(ok.status).toBe(200);
      const body = await ok.json();
      expect(body.url).toContain("/api/auth/callback/email?");
      const expired = await devLink(
        new Request("http://localhost/api/auth/dev/link?email=a@b.com&expire=1"),
      );
      const expiredBody = await expired.json();
      expect(new Date(expiredBody.expires).getTime()).toBeLessThan(Date.now());
    } finally {
      if (previous.mode === undefined) delete process.env.AUTH_TEST_MODE;
      else process.env.AUTH_TEST_MODE = previous.mode;
      if (previous.secret === undefined) delete process.env.AUTH_SECRET;
      else process.env.AUTH_SECRET = previous.secret;
    }
  });
});

describe("feedback", () => {
  it("stores a message, accepts a rating, and rejects bad input or a stranger", async () => {
    const me = await signInAs();

    const bad = await feedbackPost(
      me.request("/api/feedback", {
        method: "POST",
        body: JSON.stringify({ rating: 6, message: "" }),
      }),
    );
    expect(bad.status).toBe(400);

    const broken = await feedbackPost(
      me.request("/api/feedback", { method: "POST", body: "not json" }),
    );
    expect(broken.status).toBe(400);

    const saved = await feedbackPost(
      me.request("/api/feedback", {
        method: "POST",
        body: JSON.stringify({
          rating: 5,
          message: "The week 12 list was exactly what I needed.",
          stageLabel: "Pregnancy week 12",
        }),
      }),
    );
    expect(saved.status).toBe(201);
    const body = await saved.json();
    expect(body.id).toBeTruthy();
    expect(body.createdAt).toBeTruthy();

    const minimal = await feedbackPost(
      me.request("/api/feedback", {
        method: "POST",
        body: JSON.stringify({ message: "Just a note" }),
      }),
    );
    expect(minimal.status).toBe(201);
  });
});
