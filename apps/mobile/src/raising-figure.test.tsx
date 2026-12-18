import { act, render, screen } from "@testing-library/react";
import { AccessibilityInfo } from "react-native";
import type * as ReactNative from "react-native";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import {
  RaisingScrollProvider,
  createRaisingScrollSource,
  type RaisingScrollSource,
} from "@ninetothree/ui-native";
import { makeApp, withProviders } from "./app-test-utils";
import type { AppStore } from "./store-context";
import { RaisingFigure } from "./raising-figure";
import { FIGURE_OPACITY, fitStage } from "@ninetothree/tokens/raising";
import { ART, imageSource } from "./raising-art";

const route = vi.hoisted(() => ({ pathname: "/today" }));
const viewport = vi.hoisted(() => ({ width: 440, height: 956 }));

vi.mock("react-native", async (importOriginal) => {
  const actual = (await importOriginal()) as typeof ReactNative;
  return { ...actual, useWindowDimensions: () => viewport };
});

vi.mock("expo-router", () => ({
  usePathname: () => route.pathname,
}));

type Handler = (enabled: boolean) => void;
type InfoKey =
  | "isReduceMotionEnabled"
  | "isHighTextContrastEnabled"
  | "isDarkerSystemColorsEnabled"
  | "addEventListener";

const infoKeys: InfoKey[] = [
  "isReduceMotionEnabled",
  "isHighTextContrastEnabled",
  "isDarkerSystemColorsEnabled",
  "addEventListener",
];
const originalInfo = new Map<InfoKey, PropertyDescriptor | undefined>();

let source: RaisingScrollSource;
let pendingRaf: Array<{ id: number; callback: FrameRequestCallback }>;
let nextRafId: number;
let cancelledRaf: number[];

function installInfo(
  options: {
    reduceMotion?: boolean | (() => Promise<boolean>);
    highTextContrast?: boolean;
    darkerColors?: boolean;
    handlers?: Map<string, Handler>;
    removed?: string[];
    addReturnsUndefined?: boolean;
  } = {},
) {
  const handlers = options.handlers ?? new Map<string, Handler>();
  const removed = options.removed ?? [];
  const info = AccessibilityInfo as unknown as Record<string, unknown>;
  const flag = (value: boolean | (() => Promise<boolean>) | undefined) =>
    typeof value === "function" ? vi.fn(value) : vi.fn(async () => value ?? false);
  info.isReduceMotionEnabled = flag(options.reduceMotion);
  info.isHighTextContrastEnabled = flag(options.highTextContrast);
  info.isDarkerSystemColorsEnabled = flag(options.darkerColors);
  info.addEventListener = vi.fn((event: string, handler: Handler) => {
    handlers.set(event, handler);
    if (options.addReturnsUndefined) return undefined;
    return {
      remove: () => {
        removed.push(event);
      },
    };
  });
  return { handlers, removed };
}

beforeAll(() => {
  for (const key of infoKeys) {
    originalInfo.set(key, Object.getOwnPropertyDescriptor(AccessibilityInfo, key));
  }
});

beforeEach(() => {
  route.pathname = "/today";
  source = createRaisingScrollSource();
  pendingRaf = [];
  nextRafId = 1;
  cancelledRaf = [];
  vi.stubGlobal(
    "requestAnimationFrame",
    vi.fn((callback: FrameRequestCallback) => {
      const id = nextRafId++;
      pendingRaf.push({ id, callback });
      return id;
    }),
  );
  vi.stubGlobal(
    "cancelAnimationFrame",
    vi.fn((id: number) => {
      cancelledRaf.push(id);
      pendingRaf = pendingRaf.filter((entry) => entry.id !== id);
    }),
  );
  installInfo();
});

afterEach(() => {
  for (const key of infoKeys) {
    const descriptor = originalInfo.get(key);
    if (descriptor) Object.defineProperty(AccessibilityInfo, key, descriptor);
    else delete (AccessibilityInfo as unknown as Record<string, unknown>)[key];
  }
  vi.unstubAllGlobals();
});

function tree(app: AppStore, providerSource: RaisingScrollSource | null = source) {
  const figure = <RaisingFigure />;
  return withProviders(
    app,
    providerSource ? (
      <RaisingScrollProvider source={providerSource}>{figure}</RaisingScrollProvider>
    ) : (
      figure
    ),
  );
}

async function mount(
  app: AppStore = makeApp(),
  providerSource: RaisingScrollSource | null = source,
) {
  const view = render(tree(app, providerSource));
  await flush();
  return view;
}

async function flush() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

function frame(index: number): HTMLElement {
  return screen.getByTestId(`raising-figure-frame-${index}`);
}

function frameSrcs(): string[] {
  return [0, 1, 2, 3].map((index) => frame(index).querySelector("img")?.getAttribute("src") ?? "");
}

function step(now: number) {
  const next = pendingRaf.shift();
  if (!next) throw new Error("No animation frame was scheduled");
  act(() => {
    next.callback(now);
  });
}

describe("the bundled walk art", () => {
  it("keeps four frames for every theme and normalises Metro and web sources", () => {
    expect(Object.keys(ART).sort()).toEqual(["expecting", "family", "outing", "play", "welcome"]);
    for (const frames of Object.values(ART)) expect(frames).toHaveLength(4);
    expect(imageSource(7)).toBe(7);
    expect(imageSource("/art/family-1.png")).toEqual({ uri: "/art/family-1.png" });
  });
});

describe("the native raising figure", () => {
  it("draws the four frames for the current route theme and swaps them with the route", async () => {
    const app = makeApp();
    const view = await mount(app);
    expect(screen.getByTestId("raising-figure")).toBeTruthy();
    expect(frameSrcs()).toEqual([
      expect.stringContaining("family-1.png"),
      expect.stringContaining("family-2.png"),
      expect.stringContaining("family-3.png"),
      expect.stringContaining("family-4.png"),
    ]);

    const expected: Array<[string, string]> = [
      ["/week/pregnancy-w28", "expecting"],
      ["/together", "play"],
      ["/signin", "welcome"],
      ["/settings", "outing"],
      ["/today", "family"],
    ];
    for (const [pathname, theme] of expected) {
      route.pathname = pathname;
      view.rerender(tree(app));
      await flush();
      expect(frameSrcs()[0]).toContain(`${theme}-1.png`);
      expect(frameSrcs()[3]).toContain(`${theme}-4.png`);
    }
  });

  it("draws one whole scene centred on a tall phone, never repeated down the page", async () => {
    const stage = fitStage(viewport.width, viewport.height);
    await mount();

    expect(screen.getAllByTestId(/^raising-figure-stage$/)).toHaveLength(1);
    expect(screen.queryAllByTestId(/^raising-figure-row-/)).toHaveLength(0);
    expect(screen.getAllByTestId(/^raising-figure-frame-/)).toHaveLength(4);
    const style = getComputedStyle(screen.getByTestId("raising-figure-stage"));
    expect(style.position).toBe("absolute");
    expect(parseFloat(style.left)).toBeCloseTo(stage.left);
    expect(parseFloat(style.top)).toBeCloseTo(stage.top);
    expect(parseFloat(style.width)).toBeCloseTo(stage.width);
    expect(parseFloat(style.height)).toBeCloseTo(stage.height);
    expect(stage.height).toBeLessThan(viewport.height);
    for (let index = 0; index < 4; index++) {
      const frameStyle = getComputedStyle(frame(index));
      expect(frameStyle.position).toBe("absolute");
      expect(frameStyle.width).toBe("100%");
      expect(frameStyle.height).toBe("100%");
    }
    expect(Number(getComputedStyle(screen.getByTestId("raising-figure-art")).opacity)).toBeCloseTo(
      FIGURE_OPACITY,
    );
  });

  it("shows nothing on safety, triage, print, or outside the scroll provider", async () => {
    for (const pathname of ["/safety", "/triage", "/print"]) {
      route.pathname = pathname;
      const view = await mount();
      expect(screen.queryByTestId("raising-figure")).toBeNull();
      view.unmount();
    }

    route.pathname = "/today";
    const view = render(tree(makeApp(), null));
    await flush();
    expect(screen.queryByTestId("raising-figure")).toBeNull();
    view.unmount();
  });

  it("is scenery: it ignores touches and is hidden from assistive technology", async () => {
    await mount();
    const root = screen.getByTestId("raising-figure");
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(getComputedStyle(root).pointerEvents).toBe("none");
  });

  it("steps aside for high contrast and comes back when the setting clears", async () => {
    const app = makeApp();
    await mount(app);
    expect(screen.getByTestId("raising-figure")).toBeTruthy();

    act(() => {
      app.store.setReading({ contrast: "more" });
    });
    expect(screen.queryByTestId("raising-figure")).toBeNull();

    act(() => {
      app.store.setReading({ contrast: "default" });
    });
    expect(screen.getByTestId("raising-figure")).toBeTruthy();
  });

  it("follows the device high contrast and darker colour settings", async () => {
    const { handlers } = installInfo({ highTextContrast: true });
    await mount();
    expect(screen.queryByTestId("raising-figure")).toBeNull();

    act(() => {
      handlers.get("highTextContrastChanged")?.(false);
    });
    expect(screen.getByTestId("raising-figure")).toBeTruthy();

    act(() => {
      handlers.get("darkerColorsChanged")?.(true);
    });
    expect(screen.queryByTestId("raising-figure")).toBeNull();

    act(() => {
      handlers.get("darkerColorsChanged")?.(false);
    });
    expect(screen.getByTestId("raising-figure")).toBeTruthy();
  });

  it("treats missing or failing device queries as the safe default", async () => {
    installInfo();
    const info = AccessibilityInfo as unknown as Record<string, unknown>;
    delete info.isHighTextContrastEnabled;
    delete info.isDarkerSystemColorsEnabled;
    const first = await mount();
    expect(screen.getByTestId("raising-figure")).toBeTruthy();
    first.unmount();

    installInfo({ reduceMotion: () => Promise.reject(new Error("unsupported")) });
    const second = await mount();
    expect(screen.getByTestId("raising-figure")).toBeTruthy();
    second.unmount();
  });

  it("ignores device answers that arrive after unmount", async () => {
    let resolveReduce: ((value: boolean) => void) | undefined;
    installInfo({
      reduceMotion: () =>
        new Promise<boolean>((resolve) => {
          resolveReduce = resolve;
        }),
    });
    const view = render(tree(makeApp()));
    view.unmount();
    resolveReduce?.(false);
    await flush();
  });

  it("removes every device subscription on unmount, including an absent handle", async () => {
    const handlers = new Map<string, Handler>();
    const removed: string[] = [];
    installInfo({ handlers, removed });
    const view = await mount();
    expect([...handlers.keys()].sort()).toEqual([
      "darkerColorsChanged",
      "highTextContrastChanged",
      "reduceMotionChanged",
    ]);
    view.unmount();
    expect(removed.sort()).toEqual([
      "darkerColorsChanged",
      "highTextContrastChanged",
      "reduceMotionChanged",
    ]);

    installInfo({ addReturnsUndefined: true });
    const second = await mount();
    expect(() => second.unmount()).not.toThrow();
  });

  it("stands still for reduced motion, whether the device or the app asks", async () => {
    installInfo({ reduceMotion: true });
    const view = await mount();
    act(() => {
      source.report(300, 800);
    });
    expect(pendingRaf).toHaveLength(0);
    expect(frame(0).style.opacity).toBe("1");
    expect(frame(3).style.opacity).toBe("0");
    view.unmount();

    const app = makeApp((store) => store.setReading({ motion: "reduced" }));
    const reducedView = await mount(app);
    act(() => {
      source.report(300, 800);
    });
    expect(pendingRaf).toHaveLength(0);
    expect(frame(0).style.opacity).toBe("1");
    reducedView.unmount();
  });

  it("walks with the scroll, eases the frames, snaps at the end, and stops", async () => {
    await mount();

    act(() => {
      source.report(0, 800);
    });
    expect(pendingRaf).toHaveLength(0);

    act(() => {
      source.report(1200, 800);
    });
    expect(pendingRaf).toHaveLength(1);

    step(1000);
    expect(frame(0).style.opacity).toBe("1");
    expect(pendingRaf).toHaveLength(1);

    step(1016);
    act(() => {
      source.report(0, 800);
    });
    act(() => {
      source.report(1200, 800);
    });
    expect(pendingRaf).toHaveLength(1);
    expect(Number(frame(0).style.opacity)).toBeLessThan(1);
    expect(Number(frame(0).style.opacity)).toBeGreaterThan(0.9);
    expect(Number(frame(1).style.opacity)).toBeGreaterThan(0);
    expect(Number(frame(1).style.opacity)).toBeLessThan(0.1);

    let now = 1016;
    for (let i = 0; i < 250 && pendingRaf.length > 0; i++) {
      now += 16;
      step(now);
    }
    expect(pendingRaf).toHaveLength(0);
    expect(Number(frame(0).style.opacity)).toBe(1);
    expect(Number(frame(1).style.opacity)).toBe(0);
    expect(Number(frame(2).style.opacity)).toBe(0);
    expect(Number(frame(3).style.opacity)).toBe(0);
  });

  it("turns around when the parent scrolls back, and cancels a frame in flight on unmount", async () => {
    const view = await mount();
    act(() => {
      source.report(1200, 800);
    });
    let now = 1000;
    step(now);
    now += 16;
    step(now);
    expect(frame(0).style.opacity).not.toBe("1");
    // Move backwards before the walk has finished.
    act(() => {
      source.report(0, 800);
    });
    now += 16;
    step(now);
    expect(pendingRaf.length).toBeGreaterThan(0);
    view.unmount();
    expect(cancelledRaf.length).toBeGreaterThan(0);
    expect(pendingRaf).toHaveLength(0);
  });

  it("stops a running walk when the device asks for less motion and resumes when it clears", async () => {
    const { handlers, removed } = installInfo({ reduceMotion: false });
    await mount();
    act(() => {
      source.report(600, 800);
    });
    expect(pendingRaf).toHaveLength(1);
    step(1000);

    act(() => {
      handlers.get("reduceMotionChanged")?.(true);
    });
    expect(pendingRaf).toHaveLength(0);
    expect(cancelledRaf.length).toBeGreaterThan(0);
    expect(frame(0).style.opacity).toBe("1");

    act(() => {
      handlers.get("reduceMotionChanged")?.(false);
    });
    expect(pendingRaf).toHaveLength(1);
    expect(removed).toEqual([]);
  });
});
