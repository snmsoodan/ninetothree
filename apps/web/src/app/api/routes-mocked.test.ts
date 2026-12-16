// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const { getDb, handlers, guardSignIn, buildVerifier, exchangeNative, getRecallFeed } = vi.hoisted(
  () => ({
    getDb: vi.fn(),
    handlers: vi.fn(),
    guardSignIn: vi.fn(),
    buildVerifier: vi.fn(() => "verifier"),
    exchangeNative: vi.fn(),
    getRecallFeed: vi.fn(),
  }),
);

vi.mock("@/lib/auth/db", () => ({ getDb }));
vi.mock("@/lib/auth/session", () => ({ handlers, auth: vi.fn(async () => null) }));
vi.mock("@/lib/auth/guard", () => ({ guardSignIn }));
vi.mock("@/lib/auth/native", () => ({ buildVerifier, exchangeNative }));
vi.mock("@/lib/recall-feed", () => ({ getRecallFeed }));

import { GET as health } from "./health/route";
import { GET as updates } from "./updates/route";
import { GET as authGet, POST as authPost } from "./auth/[...nextauth]/route";
import { POST as exchange } from "./auth/native/exchange/route";

beforeEach(() => {
  getDb.mockReset();
  handlers.mockReset();
  guardSignIn.mockReset();
  exchangeNative.mockReset();
  getRecallFeed.mockReset();
});

describe("health failures", () => {
  it("returns 503 with no detail when the database is down", async () => {
    getDb.mockRejectedValue(new Error("connection refused"));
    const res = await health();
    expect(res.status).toBe(503);
    expect(await res.json()).toEqual({ ok: false });
  });
});

describe("updates", () => {
  it("serves the feed with a shared cache header", async () => {
    getRecallFeed.mockResolvedValue({ recalls: [], sources: [], live: false, fetchedAt: "" });
    const res = await updates();
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("s-maxage=3600");
    expect(await res.json()).toEqual({ recalls: [], sources: [], live: false, fetchedAt: "" });
    expect(getRecallFeed).toHaveBeenCalledWith({ today: expect.any(String) });
  });
});

describe("auth catch-all route", () => {
  const GET = vi.fn();
  const POST = vi.fn();

  beforeEach(() => {
    handlers.mockResolvedValue({ GET, POST });
    GET.mockReset();
    POST.mockReset();
    GET.mockResolvedValue(new Response("get"));
    POST.mockResolvedValue(new Response("post"));
    getDb.mockResolvedValue({ sql: {} });
  });

  it("delegates GET to Auth.js", async () => {
    const request = new Request("http://localhost/api/auth/session") as never;
    const res = await authGet(request);
    expect(await res.text()).toBe("get");
    expect(GET).toHaveBeenCalledWith(request);
  });

  it("lets POST through when not rate limited", async () => {
    guardSignIn.mockResolvedValue({ blocked: null, email: "a@b.com" });
    const request = new Request("http://localhost/api/auth/signin/email", {
      method: "POST",
    }) as never;
    const res = await authPost(request);
    expect(await res.text()).toBe("post");
    expect(guardSignIn).toHaveBeenCalledWith(request, { sql: {} });
  });

  it("returns the rate-limit response without calling Auth.js", async () => {
    const blocked = new Response("slow down", { status: 429 });
    guardSignIn.mockResolvedValue({ blocked, email: "a@b.com" });
    const request = new Request("http://localhost/api/auth/signin/email", {
      method: "POST",
    }) as never;
    const res = await authPost(request);
    expect(res.status).toBe(429);
    expect(POST).not.toHaveBeenCalled();
  });
});

describe("native token exchange", () => {
  it("hands the request to the native exchange with the real verifier", async () => {
    getDb.mockResolvedValue({ sql: {} });
    exchangeNative.mockResolvedValue(new Response("ok", { status: 200 }));
    const request = new Request("http://localhost/api/auth/native/exchange", { method: "POST" });
    const res = await exchange(request);
    expect(await res.text()).toBe("ok");
    expect(exchangeNative).toHaveBeenCalledWith(request, { sql: {}, verify: "verifier" });
  });
});
