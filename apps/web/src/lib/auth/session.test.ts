// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

const mock = vi.hoisted(() => ({
  nextAuthCalls: 0,
  buildConfigCalls: 0,
  auth: vi.fn(),
  handlers: { GET: vi.fn(), POST: vi.fn() },
}));

vi.mock("next-auth", () => ({
  default: () => {
    mock.nextAuthCalls += 1;
    return { auth: mock.auth, handlers: mock.handlers };
  },
}));

vi.mock("./config", () => ({
  buildConfig: async () => {
    mock.buildConfigCalls += 1;
    return {};
  },
}));

import { auth, handlers } from "./session";

describe("session", () => {
  it("builds Auth.js once and reuses it for auth and handlers", async () => {
    const session = { user: { id: "u1" } };
    mock.auth.mockResolvedValue(session);

    expect(await auth()).toEqual(session);
    expect(await handlers()).toBe(mock.handlers);
    expect(await auth()).toEqual(session);

    expect(mock.nextAuthCalls).toBe(1);
    expect(mock.buildConfigCalls).toBe(1);
    expect(mock.auth).toHaveBeenCalledTimes(2);
  });
});
