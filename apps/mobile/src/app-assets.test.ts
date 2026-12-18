import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(__dirname, "..");

function pngHeader(path: string): { width: number; height: number; colorType: number } {
  const bytes = readFileSync(resolve(root, path));
  expect(bytes.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
    colorType: bytes[25]!,
  };
}

describe("the mobile app artwork", () => {
  const { expo } = JSON.parse(readFileSync(resolve(root, "app.json"), "utf8")) as {
    expo: {
      icon?: string;
      ios?: { icon?: string };
      android?: {
        icon?: string;
        adaptiveIcon?: { foregroundImage?: string; backgroundColor?: string };
      };
      plugins?: Array<[string, Record<string, unknown>]>;
    };
  };

  it("points every target at a real 1024px icon", () => {
    expect(expo.icon).toBe("./assets/icon.png");
    expect(expo.ios?.icon).toBe("./assets/icon.png");
    expect(expo.android?.icon).toBe("./assets/icon.png");
    expect(pngHeader(expo.icon!)).toEqual({ width: 1024, height: 1024, colorType: 2 });

    const adaptive = expo.android?.adaptiveIcon;
    expect(adaptive?.backgroundColor).toBe("#9a5238");
    expect(adaptive?.foregroundImage).toBe("./assets/adaptive-icon.png");
    expect(pngHeader(adaptive!.foregroundImage!)).toEqual({
      width: 1024,
      height: 1024,
      colorType: 6,
    });
  });

  it("keeps every background walk frame byte-for-byte in step with the web", () => {
    const webArt = resolve(root, "../web/public/art");
    const mobileArt = resolve(root, "assets/art");
    const webFiles = readdirSync(webArt)
      .filter((name) => name.endsWith(".png"))
      .sort();
    const mobileFiles = readdirSync(mobileArt)
      .filter((name) => name.endsWith(".png"))
      .sort();
    expect(webFiles).toHaveLength(20);
    expect(mobileFiles).toEqual(webFiles);
    for (const file of webFiles) {
      expect(readFileSync(resolve(mobileArt, file))).toEqual(readFileSync(resolve(webArt, file)));
    }
  });

  it("draws the brand mark on the splash in both light and dark mode", () => {
    const splash = expo.plugins?.find(([name]) => name === "expo-splash-screen")?.[1];
    expect(splash?.image).toBe("./assets/splash-icon.png");
    expect(splash?.backgroundColor).toBe("#fbf9f6");
    expect(splash?.dark).toMatchObject({
      image: "./assets/splash-icon.png",
      backgroundColor: "#17140f",
    });
    expect(pngHeader(splash!.image as string)).toEqual({
      width: 1024,
      height: 1024,
      colorType: 6,
    });
  });
});
