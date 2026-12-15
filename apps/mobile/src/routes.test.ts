import { describe, expect, it } from "vitest";
import { PACK_INDEX } from "@ninetothree/content/pack-index";
import {
  HOST,
  STACK_SCREENS,
  TABS,
  appUrl,
  isPackId,
  parseIncomingUrl,
  readHref,
  tabForPath,
  webUrl,
  weekHref,
} from "./routes";

describe("the tab table", () => {
  it("has five tabs, and none of them is the week", () => {
    expect(TABS.map((tab) => tab.name)).toEqual([
      "today",
      "library",
      "shelf",
      "together",
      "settings",
    ]);
    expect(TABS.map((tab) => tab.href)).toEqual([
      "/today",
      "/library",
      "/shelf",
      "/together",
      "/settings",
    ]);
  });

  it("has one tab lit for every path it claims", () => {
    for (const tab of TABS) {
      expect(tabForPath(tab.href)).toBe(tab.name);
      for (const also of tab.also) expect(tabForPath(also)).toBe(tab.name);
    }
  });

  it("keeps This week lit on a week page, including a messy one", () => {
    expect(tabForPath("/week/pregnancy-w28")).toBe("today");
    // The week's own tab list is the one that has to match on a prefix boundary,
    // so a path that merely starts with the same letters is not the same tab.
    expect(tabForPath("/weekly")).toBeNull();
    expect(tabForPath("/read/sleep")).toBe("library");
  });

  it("leaves a stack screen with no tab", () => {
    for (const path of [
      "/triage",
      "/safety",
      "/updates",
      "/appointments",
      "/history",
      "/onboarding",
    ]) {
      expect(tabForPath(path)).toBeNull();
    }
  });

  it("keeps a tab lit on its own sub-pages", () => {
    expect(tabForPath("/settings/quiet-hours")).toBe("settings");
    expect(tabForPath("/shelf/appointments")).toBe("shelf");
  });

  it("ignores a query and a hash when deciding the tab", () => {
    expect(tabForPath("/week/pregnancy-w28?from=share#today")).toBe("today");
  });
});

describe("the link builders", () => {
  it("builds the same path the web serves", () => {
    expect(weekHref("pregnancy-w28")).toBe("/week/pregnancy-w28");
    expect(readHref("sleep")).toBe("/read/sleep");
    expect(webUrl(weekHref("pregnancy-w28"))).toBe(`https://${HOST}/week/pregnancy-w28`);
    expect(appUrl(weekHref("pregnancy-w28"))).toBe("ninetothree://week/pregnancy-w28");
  });

  it("has a stack screen for the two pages a worried parent reaches", () => {
    const paths = STACK_SCREENS.map((screen) => screen.path);
    expect(paths).toContain("/triage");
    expect(paths).toContain("/safety");
  });

  it("names every stack screen with a leading slash, as the router does", () => {
    for (const screen of STACK_SCREENS) expect(screen.path.startsWith("/")).toBe(true);
  });
});

describe("parseIncomingUrl", () => {
  it("opens the routes the app has", () => {
    const expected: Array<[string, string]> = [
      ["ninetothree://week/pregnancy-w28", "/week/pregnancy-w28"],
      ["ninetothree:///week/pregnancy-w28", "/week/pregnancy-w28"],
      ["https://ninetothree.com/week/pregnancy-w28", "/week/pregnancy-w28"],
      ["https://www.ninetothree.com/week/pregnancy-w28?utm=message", "/week/pregnancy-w28"],
      ["http://ninetothree.com/today", "/today"],
      ["/library", "/library"],
      ["ninetothree://search", "/search"],
      ["https://ninetothree.com/search?q=car+seat", "/search"],
      ["/read/sleep-and-feeding", "/read/sleep-and-feeding"],
    ];
    for (const [raw, path] of expected) expect(parseIncomingUrl(raw)).toBe(path);
  });

  it("collapses a doubled slash and a trailing one", () => {
    expect(parseIncomingUrl("https://ninetothree.com//week/pregnancy-w12/")).toBe(
      "/week/pregnancy-w12",
    );
    expect(parseIncomingUrl("ninetothree:////shelf")).toBe("/shelf");
  });

  it("accepts every route the router declares", () => {
    for (const path of [
      "/today",
      "/week",
      "/library",
      "/search",
      "/read",
      "/shelf",
      "/together",
      "/settings",
    ]) {
      expect(parseIncomingUrl(path)).toBe(path);
    }
    for (const path of [
      "/updates",
      "/triage",
      "/safety",
      "/appointments",
      "/history",
      "/onboarding",
      "/signin",
    ]) {
      expect(parseIncomingUrl(path)).toBe(path);
    }
  });

  it("refuses a host that is not ours", () => {
    expect(parseIncomingUrl("https://ninetothree.example/week/pregnancy-w28")).toBeNull();
    expect(parseIncomingUrl("https://evil.test/ninetothree.com/week/pregnancy-w28")).toBeNull();
  });

  it("refuses a scheme that is not ours", () => {
    expect(parseIncomingUrl("javascript://alert(1)")).toBeNull();
    expect(parseIncomingUrl("file:///etc/passwd")).toBeNull();
  });

  it("accepts a bare https origin as the app's front door", () => {
    expect(parseIncomingUrl("https://ninetothree.com")).toBe("/today");
    expect(parseIncomingUrl("https://www.ninetothree.com")).toBe("/today");
    expect(parseIncomingUrl("https://ninetothree.com:443/week/pregnancy-w28")).toBe(
      "/week/pregnancy-w28",
    );
  });

  it("normalises only what a browser would, and nothing else", () => {
    expect(parseIncomingUrl("//week/pregnancy-w28")).toBe("/week/pregnancy-w28");
    expect(parseIncomingUrl("/settings/")).toBe("/settings");
    expect(parseIncomingUrl("week/24")).toBeNull();
  });

  it("refuses a path it does not have, rather than guessing", () => {
    for (const raw of [
      "",
      "   ",
      "https://ninetothree.com/privacy",
      "ninetothree://pricing",
      "/week/24",
      "/week/pregnancy-w3",
      "/week/pregnancy-w43",
      "/week/1234",
      "/week/abc",
      "/read/Sleep",
      "/read/../settings",
      "settings",
    ]) {
      expect(parseIncomingUrl(raw)).toBeNull();
    }
  });

  it("opens every pack the product has, and only those", () => {
    for (const pack of PACK_INDEX) {
      expect(parseIncomingUrl(`/week/${pack.id}`)).toBe(`/week/${pack.id}`);
      expect(isPackId(pack.id)).toBe(true);
      expect(isPackId([pack.id, "other"])).toBe(true);
    }
    for (const raw of ["pregnancy-w3", "pregnancy-w43", "not-a-pack", "", undefined]) {
      expect(isPackId(raw)).toBe(false);
    }
  });
});
