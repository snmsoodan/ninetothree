import { act, fireEvent, render, screen } from "@testing-library/react";
import { Text } from "react-native";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  RaisingScrollProvider,
  createRaisingScrollSource,
  useRaisingScrollSource,
  type RaisingScrollState,
} from "./raising-scroll.tsx";
import { Screen } from "./screen.tsx";

class FakeResizeObserver {
  static latest: FakeResizeObserver | null = null;
  private readonly targets = new Set<Element>();

  constructor(private readonly callback: ResizeObserverCallback) {
    FakeResizeObserver.latest = this;
  }

  observe(target: Element) {
    this.targets.add(target);
  }

  unobserve(target: Element) {
    this.targets.delete(target);
  }

  disconnect() {
    this.targets.clear();
  }

  trigger() {
    const entries = [...this.targets].map((target) => ({ target }) as ResizeObserverEntry);
    this.callback(entries, this as unknown as ResizeObserver);
  }
}

const originalResizeObserver = window.ResizeObserver;

beforeAll(() => {
  window.ResizeObserver = FakeResizeObserver as unknown as typeof ResizeObserver;
});

afterAll(() => {
  window.ResizeObserver = originalResizeObserver;
});

describe("createRaisingScrollSource", () => {
  it("starts at rest, sanitises non-finite numbers, and skips duplicate reports", () => {
    const source = createRaisingScrollSource();
    expect(source.read()).toEqual({ y: 0, height: 0 });

    const seen: RaisingScrollState[] = [];
    const stop = source.subscribe(() => seen.push(source.read()));
    source.report(Number.NaN, 800);
    source.report(120, Number.POSITIVE_INFINITY);
    source.report(120, 0);
    expect(seen).toEqual([
      { y: 0, height: 800 },
      { y: 120, height: 0 },
    ]);
    expect(source.read()).toEqual({ y: 120, height: 0 });

    stop();
    source.report(50, 400);
    expect(seen).toHaveLength(2);
    expect(source.read()).toEqual({ y: 50, height: 400 });
  });

  it("notifies a snapshot of listeners even when one removes another", () => {
    const source = createRaisingScrollSource();
    const calls: string[] = [];
    let stopA = () => {};
    let stopB = () => {};
    stopA = source.subscribe(() => {
      calls.push("a");
      stopA();
      stopB();
    });
    stopB = source.subscribe(() => calls.push("b"));
    source.report(10, 10);
    expect(calls).toEqual(["a", "b"]);
    source.report(20, 20);
    expect(calls).toEqual(["a", "b"]);
  });
});

describe("RaisingScrollProvider", () => {
  function Probe() {
    const source = useRaisingScrollSource();
    return <Text testID="probe">{source ? "provided" : "missing"}</Text>;
  }

  it("hands the source down, and returns null outside a provider", () => {
    const source = createRaisingScrollSource();
    const view = render(<Probe />);
    expect(screen.getByTestId("probe").textContent).toBe("missing");

    view.rerender(
      <RaisingScrollProvider source={source}>
        <Probe />
      </RaisingScrollProvider>,
    );
    expect(screen.getByTestId("probe").textContent).toBe("provided");
  });
});

describe("Screen reporting", () => {
  it("reports its measured height and scroll offset into the source", async () => {
    const source = createRaisingScrollSource();
    render(
      <RaisingScrollProvider source={source}>
        <Screen testID="week">body</Screen>
      </RaisingScrollProvider>,
    );

    const frame = screen.getByTestId("week");
    Object.defineProperty(frame, "offsetHeight", { configurable: true, value: 800 });
    await act(async () => {
      FakeResizeObserver.latest!.trigger();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(source.read()).toEqual({ y: 0, height: 800 });

    const scroller = screen.getByTestId("week-scroll");
    scroller.scrollTop = 300;
    act(() => {
      fireEvent.scroll(scroller);
    });
    expect(source.read()).toEqual({ y: 300, height: 800 });
  });

  it("reports layout even when the screen does not scroll", async () => {
    const source = createRaisingScrollSource();
    render(
      <RaisingScrollProvider source={source}>
        <Screen scroll={false} testID="fixed">
          body
        </Screen>
      </RaisingScrollProvider>,
    );
    const frame = screen.getByTestId("fixed");
    Object.defineProperty(frame, "offsetHeight", { configurable: true, value: 640 });
    await act(async () => {
      FakeResizeObserver.latest!.trigger();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(source.read()).toEqual({ y: 0, height: 640 });
  });
});
