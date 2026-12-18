/**
 * The walking illustration behind every screen, matching the web.
 *
 * The same four-frame walk cycle per theme, tinted with the page ink at four
 * per cent, easing along as the screen scrolls. A tall phone stacks whole
 * scenes from the top so the drawing fills the viewport without cropping any
 * of it; a wide screen fits one. It is scenery: hidden from assistive
 * technology, never intercepts a touch, stands still when the parent asks for
 * less motion, and disappears for high contrast or print-like pages.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AccessibilityInfo, Animated, StyleSheet, View, useWindowDimensions } from "react-native";
import { usePathname } from "expo-router";
import { useRaisingScrollSource, useTheme } from "@ninetothree/ui-native";
import {
  ART_HEIGHT,
  ART_WIDTH,
  FIGURE_OPACITY,
  FRAME_FADE_MS,
  FRAMES,
  raiseProgress,
  raiseSpan,
  themeForPath,
  walkFrame,
  walkOffset,
} from "@ninetothree/tokens/raising";
import { ART } from "./raising-art";
import { useAppStore } from "./store-context";

interface SystemReading {
  reduceMotion: boolean;
  highTextContrast: boolean;
  darkerColors: boolean;
}

type FlagQuery = (() => Promise<boolean>) | undefined;

const systemQueries = AccessibilityInfo as unknown as {
  isReduceMotionEnabled?: () => Promise<boolean>;
  isHighTextContrastEnabled?: () => Promise<boolean>;
  isDarkerSystemColorsEnabled?: () => Promise<boolean>;
};

async function readFlag(ask: FlagQuery): Promise<boolean> {
  if (typeof ask !== "function") return false;
  try {
    return (await ask.call(AccessibilityInfo)) === true;
  } catch {
    return false;
  }
}

function useSystemReading(): SystemReading {
  const [system, setSystem] = useState<SystemReading>({
    reduceMotion: true,
    highTextContrast: false,
    darkerColors: false,
  });

  useEffect(() => {
    let alive = true;
    const update = (key: keyof SystemReading, next: boolean) => {
      if (!alive) return;
      setSystem((previous) => (previous[key] === next ? previous : { ...previous, [key]: next }));
    };

    void Promise.all([
      readFlag(systemQueries.isReduceMotionEnabled),
      readFlag(systemQueries.isHighTextContrastEnabled),
      readFlag(systemQueries.isDarkerSystemColorsEnabled),
    ]).then(([reduceMotion, highTextContrast, darkerColors]) => {
      update("reduceMotion", reduceMotion);
      update("highTextContrast", highTextContrast);
      update("darkerColors", darkerColors);
    });

    const subscriptions: Array<{ remove(): void } | undefined> = [];
    const listen = (event: string, key: keyof SystemReading) => {
      subscriptions.push(
        AccessibilityInfo.addEventListener(event as never, (enabled: boolean) => {
          update(key, enabled === true);
        }),
      );
    };
    listen("reduceMotionChanged", "reduceMotion");
    listen("highTextContrastChanged", "highTextContrast");
    listen("darkerColorsChanged", "darkerColors");

    return () => {
      alive = false;
      for (const subscription of subscriptions) subscription?.remove();
    };
  }, []);

  return system;
}

const fill = { position: "absolute" as const, top: 0, right: 0, bottom: 0, left: 0 };

const styles = StyleSheet.create({
  overlay: { ...fill, zIndex: 20 },
  art: { ...fill, opacity: FIGURE_OPACITY },
  // Each row is an explicit stage the size of the screen wide, keeping the
  // drawings' own proportions. Image.ios.js would otherwise fall back to the
  // bitmap's intrinsic 1100×838 points and crop the scene on a phone.
  frame: { ...fill, width: "100%", height: "100%" },
});

export function RaisingFigure() {
  const pathname = usePathname();
  const themeName = themeForPath(pathname);
  const theme = useTheme();
  const source = useRaisingScrollSource();
  const window = useWindowDimensions();
  const { store } = useAppStore();
  const reading = useSyncExternalStore(store.subscribe, store.getSnapshot).reading;
  const system = useSystemReading();
  const reduceMotion = system.reduceMotion || reading.motion === "reduced";
  const hidden = reading.contrast === "more" || system.highTextContrast || system.darkerColors;

  const translateX = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const layers = useRef(
    Array.from({ length: FRAMES }, (_, index) => new Animated.Value(index === 0 ? 1 : 0)),
  ).current;

  useEffect(() => {
    if (!themeName || !source || hidden) return;

    const frames = layers;
    frames.forEach((layer, index) => layer.setValue(index === 0 ? 1 : 0));
    translateX.setValue(0);
    translateY.setValue(0);
    sway.setValue(0);
    if (reduceMotion) return;

    let current = 0;
    let target = 0;
    let animation: number | null = null;
    let lastTick: number | null = null;
    const fade: number[] = frames.map((_, index) => (index === 0 ? 1 : 0));

    const applyWalk = (t: number) => {
      const offset = walkOffset(t);
      translateX.setValue(offset.x);
      translateY.setValue(offset.y);
      sway.setValue(offset.sway);
    };

    const tick = (now: number) => {
      animation = null;
      const elapsed = lastTick === null ? 0 : Math.min(64, Math.max(0, now - lastTick));
      lastTick = now;

      const delta = target - current;
      let busy = false;
      if (Math.abs(delta) >= 0.002) {
        current += delta * 0.12;
        busy = true;
      } else if (current !== target) {
        current = target;
        busy = true;
      }
      if (busy) applyWalk(current);

      const pose = walkFrame(current);
      for (let index = 0; index < frames.length; index++) {
        const goal = index === pose ? 1 : 0;
        const from = fade[index]!;
        if (from === goal) continue;
        busy = true;
        if (elapsed > 0) {
          const change = elapsed / FRAME_FADE_MS;
          const next = goal > from ? Math.min(goal, from + change) : Math.max(goal, from - change);
          fade[index] = next;
          frames[index]!.setValue(next);
        }
      }

      if (busy) animation = requestAnimationFrame(tick);
    };

    const read = () => {
      const state = source.read();
      target = raiseProgress(state.y, raiseSpan(state.height));
      if (target !== current && animation === null) {
        lastTick = null;
        animation = requestAnimationFrame(tick);
      }
    };

    const unsubscribe = source.subscribe(read);
    read();
    return () => {
      unsubscribe();
      if (animation !== null) {
        cancelAnimationFrame(animation);
        animation = null;
      }
    };
  }, [themeName, source, hidden, reduceMotion, layers, translateX, translateY, sway]);

  if (hidden || !themeName || !source) return null;
  const art = ART[themeName];
  const rowHeight = Math.max(1, (window.width * ART_HEIGHT) / ART_WIDTH);
  const rows = Math.max(1, Math.ceil(window.height / rowHeight));

  return (
    <View
      pointerEvents="none"
      accessible={false}
      aria-hidden
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID="raising-figure"
      style={styles.overlay}
    >
      <Animated.View
        testID="raising-figure-art"
        style={[
          styles.art,
          {
            transformOrigin: "50% 100%",
            transform: [
              { translateX },
              { translateY },
              { rotate: sway.interpolate({ inputRange: [-1, 1], outputRange: ["-1deg", "1deg"] }) },
            ],
          },
        ]}
      >
        {Array.from({ length: rows }, (_, row) => (
          <View
            key={`${themeName}-row-${row}`}
            testID={`raising-figure-row-${row}`}
            style={{
              position: "absolute",
              left: 0,
              top: row * rowHeight,
              width: window.width,
              height: rowHeight,
            }}
          >
            {art.map((image, index) => (
              <Animated.Image
                key={`${themeName}-${index}`}
                testID={`raising-figure-frame-${row}-${index}`}
                source={image}
                resizeMode="contain"
                tintColor={theme.color.ink}
                style={[styles.frame, { opacity: layers[index] }]}
              />
            ))}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}
