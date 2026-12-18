/**
 * Where the page under the reading surface is scrolled to.
 *
 * The illustration is drawn once in the root layout, above every screen, so
 * it cannot listen to one screen's `ScrollView` itself. `Screen` reports its
 * scroll offset and measured height into this tiny shared source, and the
 * figure subscribes to it. A source rather than React state keeps scroll
 * frames out of the screen tree: reporting never triggers a render.
 */
import { createContext, useContext, type ReactNode } from "react";

export interface RaisingScrollState {
  readonly y: number;
  readonly height: number;
}

export interface RaisingScrollSource {
  /** The latest offset and viewport height reported by the visible screen. */
  read(): RaisingScrollState;
  report(y: number, height: number): void;
  subscribe(listener: () => void): () => void;
}

const finite = (value: number): number => (Number.isFinite(value) ? value : 0);

export function createRaisingScrollSource(): RaisingScrollSource {
  let current: RaisingScrollState = { y: 0, height: 0 };
  const listeners = new Set<() => void>();
  return {
    read: () => current,
    report(y, height) {
      const next = { y: finite(y), height: finite(height) };
      if (next.y === current.y && next.height === current.height) return;
      current = next;
      for (const listener of [...listeners]) listener();
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

const RaisingScrollContext = createContext<RaisingScrollSource | null>(null);

export function RaisingScrollProvider({
  source,
  children,
}: {
  source: RaisingScrollSource;
  children: ReactNode;
}) {
  return <RaisingScrollContext.Provider value={source}>{children}</RaisingScrollContext.Provider>;
}

/** Null when there is no provider — a screen rendered alone has no figure. */
export function useRaisingScrollSource(): RaisingScrollSource | null {
  return useContext(RaisingScrollContext);
}
