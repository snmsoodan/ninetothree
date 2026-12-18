import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { EMPTY_STATE } from "@ninetothree/domain";
import * as SplashScreen from "expo-splash-screen";

import { renderRoute, makeApp, makeBootedApp } from "./app-test-utils";
import { ONBOARDED_KEY } from "./storage";
import { STACK_SCREENS, TABS } from "./routes";
import AppLayout from "../app/_layout";
import TabsLayout from "../app/(tabs)/_layout";
import IndexScreen from "../app/index";
import WeekTab from "../app/(tabs)/week";
import OnboardingScreen from "../app/onboarding";

const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  back: vi.fn(),
  canGoBack: vi.fn(() => true),
}));

const stackCaptured = vi.hoisted(() => ({
  screenOptions: null as { headerRight?: () => ReactNode } | null,
}));

const tabsCaptured = vi.hoisted(() => ({
  screenOptions: null as { headerRight?: () => ReactNode } | null,
}));

vi.mock("expo-router", async () => {
  const React = await import("react");
  type ScreenProps = {
    name: string;
    options?: { title?: string; href?: unknown; headerShown?: boolean };
  };
  const StackBase = (props: {
    screenOptions?: { headerRight?: () => ReactNode };
    children?: ReactNode;
  }) => {
    stackCaptured.screenOptions = props.screenOptions ?? null;
    return React.createElement(
      "div",
      { "data-testid": "root-stack" },
      props.screenOptions?.headerRight?.(),
      props.children,
    );
  };
  const StackScreen = (props: ScreenProps) =>
    React.createElement("div", {
      "data-testid": `stack-screen-${props.name}`,
      "data-title": props.options?.title ?? "",
      "data-header-shown": String(props.options?.headerShown ?? true),
    });
  const Stack = Object.assign(StackBase, { Screen: StackScreen });

  const TabsBase = (props: {
    screenOptions?: { headerRight?: () => ReactNode };
    children?: ReactNode;
  }) => {
    tabsCaptured.screenOptions = props.screenOptions ?? null;
    return React.createElement(
      "div",
      { "data-testid": "tabs" },
      props.screenOptions?.headerRight?.(),
      props.children,
    );
  };
  const TabsScreen = (props: {
    name: string;
    options?: {
      title?: string;
      href?: unknown;
      tabBarIcon?: (args: { color: string; size: number }) => ReactNode;
    };
  }) =>
    React.createElement(
      "div",
      {
        "data-testid": `tab-${props.name}`,
        "data-title": props.options?.title ?? "",
        "data-hidden": String(props.options?.href === null),
      },
      props.options?.tabBarIcon?.({ color: "#123456", size: 20 }),
    );
  const Tabs = Object.assign(TabsBase, { Screen: TabsScreen });

  const Redirect = ({ href }: { href: string }) =>
    React.createElement("div", { "data-testid": "redirect", "data-href": href });

  return {
    useRouter: () => router,
    usePathname: () => "/today",
    useLocalSearchParams: () => ({}),
    Redirect,
    Stack,
    Tabs,
  };
});

vi.mock("@expo/vector-icons/Feather", async () => {
  const React = await import("react");
  return {
    default: ({ name, size, color }: { name: string; size: number; color: string }) =>
      React.createElement("span", {
        "data-testid": `feather-${name}`,
        "data-size": String(size),
        "data-color": color,
      }),
  };
});

vi.mock("expo-splash-screen", () => ({
  preventAutoHideAsync: vi.fn(async () => true),
  hideAsync: vi.fn(async () => true),
}));

vi.mock("expo-status-bar", () => ({
  StatusBar: () => null,
}));

vi.mock("react-native-safe-area-context", async () => {
  const React = await import("react");
  return {
    SafeAreaProvider: ({ children }: { children?: ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async () => null),
    setItem: vi.fn(async () => undefined),
    removeItem: vi.fn(async () => undefined),
  },
}));

vi.mock("expo-secure-store", () => ({
  getItemAsync: vi.fn(async () => null),
  setItemAsync: vi.fn(async () => undefined),
  deleteItemAsync: vi.fn(async () => undefined),
}));

beforeEach(() => {
  router.push.mockReset();
  router.replace.mockReset();
  router.back.mockReset();
  router.canGoBack.mockReset();
  router.canGoBack.mockReturnValue(true);
  vi.mocked(SplashScreen.hideAsync).mockClear();
  vi.mocked(AsyncStorage.getItem).mockReset();
  vi.mocked(AsyncStorage.getItem).mockResolvedValue(null);
  vi.mocked(AsyncStorage.setItem).mockReset();
  vi.mocked(AsyncStorage.setItem).mockResolvedValue(undefined);
  vi.mocked(AsyncStorage.removeItem).mockReset();
  vi.mocked(AsyncStorage.removeItem).mockResolvedValue(undefined);
  stackCaptured.screenOptions = null;
  tabsCaptured.screenOptions = null;
});

describe("the root layout", () => {
  it("holds the splash while storage is read, then draws every stack screen", async () => {
    render(<AppLayout />);

    expect(screen.getByTestId("boot-splash")).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId("boot-splash")).toBeNull());

    expect(screen.getByTestId("root-stack")).toBeTruthy();
    expect(screen.getByTestId("raising-figure")).toBeTruthy();
    expect(screen.getByTestId("stack-screen-index").getAttribute("data-header-shown")).toBe(
      "false",
    );
    expect(screen.getByTestId("stack-screen-(tabs)").getAttribute("data-header-shown")).toBe(
      "false",
    );
    for (const entry of STACK_SCREENS) {
      const name = entry.path.replace(/^\//, "");
      expect(screen.getByTestId(`stack-screen-${name}`).getAttribute("data-title")).toBe(
        entry.title,
      );
    }
    expect(SplashScreen.hideAsync).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByText("Get help now"));
    expect(router.push).toHaveBeenCalledWith("/safety");
    expect(stackCaptured.screenOptions?.headerRight).toBeTypeOf("function");
  });

  it("stays quiet when storage answers after unmount", async () => {
    let resolveItems: (() => void) | undefined;
    const gate = new Promise<void>((resolve) => {
      resolveItems = resolve;
    });
    vi.mocked(AsyncStorage.getItem).mockImplementation(async () => {
      await gate;
      return null;
    });

    const view = render(<AppLayout />);
    expect(screen.getByTestId("boot-splash")).toBeTruthy();
    view.unmount();
    resolveItems?.();
    await Promise.resolve();
    await Promise.resolve();
    expect(SplashScreen.hideAsync).not.toHaveBeenCalled();
  });
});

describe("the tabs layout", () => {
  it("draws every tab with its icon, leaves week hidden, and wires the help button", () => {
    renderRoute(<TabsLayout />);

    for (const tab of TABS) {
      const drawn = screen.getByTestId(`tab-${tab.name}`);
      expect(drawn.getAttribute("data-title")).toBe(tab.label);
      expect(drawn.getAttribute("data-hidden")).toBe("false");
      expect(screen.getByTestId(`feather-${tab.icon}`).getAttribute("data-color")).toBe("#123456");
    }
    expect(screen.getByTestId("tab-week").getAttribute("data-hidden")).toBe("true");

    fireEvent.click(screen.getByText("Get help now"));
    expect(router.push).toHaveBeenCalledWith("/safety");
  });
});

describe("the index redirect", () => {
  it("sends a new parent to onboarding", async () => {
    const app = await makeBootedApp();
    renderRoute(<IndexScreen />, app);
    expect(screen.getByTestId("redirect").getAttribute("data-href")).toBe("/onboarding");
  });

  it("sends a returning parent to today from the onboarded flag", async () => {
    const app = await makeBootedApp({ [ONBOARDED_KEY]: "1" });
    renderRoute(<IndexScreen />, app);
    expect(screen.getByTestId("redirect").getAttribute("data-href")).toBe("/today");
  });

  it("sends a parent with an onboarded state to today", () => {
    const app = makeApp((store) =>
      store.completeOnboarding({ status: "pregnant", profile: EMPTY_STATE.profile }),
    );
    renderRoute(<IndexScreen />, app);
    expect(screen.getByTestId("redirect").getAttribute("data-href")).toBe("/today");
  });
});

describe("the week tab and onboarding route", () => {
  it("redirects the hidden week tab to today", () => {
    renderRoute(<WeekTab />);
    expect(screen.getByTestId("redirect").getAttribute("data-href")).toBe("/today");
  });

  it("draws the onboarding flow", () => {
    renderRoute(<OnboardingScreen />);
    expect(screen.getByTestId("screen-onboarding")).toBeTruthy();
    expect(screen.getByText("Who is reading?")).toBeTruthy();
  });
});
