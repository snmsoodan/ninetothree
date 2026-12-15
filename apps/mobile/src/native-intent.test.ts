import { describe, expect, it } from "vitest";
import { redirectSystemPath } from "../app/+native-intent";

describe("redirectSystemPath", () => {
  it("sends a cold launch to the boot gate, not straight to Today", () => {
    expect(redirectSystemPath({ path: "ninetothree:///", initial: true })).toBe("/");
    expect(redirectSystemPath({ path: "/", initial: true })).toBe("/");
    expect(redirectSystemPath({ path: "", initial: true })).toBe("/");
  });

  it("sends the website front door to the boot gate as well", () => {
    expect(redirectSystemPath({ path: "https://ninetothree.com", initial: true })).toBe("/");
    expect(redirectSystemPath({ path: "https://ninetothree.com/", initial: false })).toBe("/");
  });

  it("still opens an explicit Today link", () => {
    expect(redirectSystemPath({ path: "/today", initial: false })).toBe("/today");
    expect(redirectSystemPath({ path: "ninetothree://today", initial: false })).toBe("/today");
  });

  it("still opens a known deep link", () => {
    expect(redirectSystemPath({ path: "/week/pregnancy-w28", initial: false })).toBe(
      "/week/pregnancy-w28",
    );
  });

  it("falls back to today for a link it does not recognise", () => {
    expect(redirectSystemPath({ path: "/pricing", initial: false })).toBe("/today");
  });
});
