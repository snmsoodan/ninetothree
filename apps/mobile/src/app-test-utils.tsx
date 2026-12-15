import type { ReactElement, ReactNode } from "react";
import { render } from "@testing-library/react";
import { createStore, type Store } from "@ninetothree/domain";
import { ThemeProvider } from "@ninetothree/ui-native";

import { StoreProvider, type AppStore } from "./store-context";
import { bufferedIO, type AsyncKeyValue } from "./storage";

export function memoryKeyValue(seed: Record<string, string> = {}): AsyncKeyValue & {
  readonly data: Map<string, string>;
} {
  const data = new Map(Object.entries(seed));
  return {
    data,
    async getItem(key) {
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      data.set(key, value);
    },
    async removeItem(key) {
      data.delete(key);
    },
  };
}

/** A real store over an in-memory adapter, synchronously usable in route tests. */
export function makeApp(mutate?: (store: Store) => void): AppStore {
  const io = bufferedIO(memoryKeyValue());
  const store = createStore(io.io);
  store.hydrate();
  mutate?.(store);
  return { store, io };
}

/** A real store whose buffered adapter has loaded the seeded keys. */
export async function makeBootedApp(
  seed: Record<string, string> = {},
  mutate?: (store: Store) => void,
): Promise<AppStore> {
  const io = bufferedIO(memoryKeyValue(seed));
  await io.hydrate();
  const store = createStore(io.io);
  store.hydrate();
  mutate?.(store);
  return { store, io };
}

export function withProviders(app: AppStore, children: ReactNode): ReactElement {
  return (
    <ThemeProvider>
      <StoreProvider value={app}>{children}</StoreProvider>
    </ThemeProvider>
  );
}

export function renderRoute(route: ReactElement, app: AppStore = makeApp()) {
  return {
    ...render(withProviders(app, route)),
    app,
  };
}
