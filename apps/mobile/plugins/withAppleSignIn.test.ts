import { createRequire } from "node:module";
import { afterEach, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

type Mod = (config: Record<string, unknown>) => Promise<{ modResults: Record<string, unknown> }>;
const withAppleSignIn = require("./withAppleSignIn.js") as (config: Record<string, unknown>) => {
  mods?: { ios?: { infoPlist?: Mod; entitlements?: Mod } };
};

afterEach(() => {
  delete process.env.EXPO_PUBLIC_APPLE_SIGN_IN;
});

describe("the Apple sign-in config plugin", () => {
  it("removes the Apple entitlement unless the build is opted in", async () => {
    const config = withAppleSignIn({ name: "Nine to Three", slug: "ninetothree" });
    const entitlements = await config.mods?.ios?.entitlements?.({
      ...config,
      modResults: {
        "com.apple.developer.applesignin": ["Default"],
        "com.apple.developer.associated-domains": ["applinks:ninetothree.com"],
      },
    });

    expect(entitlements?.modResults).toEqual({
      "com.apple.developer.associated-domains": ["applinks:ninetothree.com"],
    });
  });

  it("adds the Apple authentication entitlement when opted in", async () => {
    process.env.EXPO_PUBLIC_APPLE_SIGN_IN = "1";
    const config = withAppleSignIn({ name: "Nine to Three", slug: "ninetothree" });
    const entitlements = await config.mods?.ios?.entitlements?.({
      ...config,
      modResults: {},
    });
    const info = await config.mods?.ios?.infoPlist?.({ ...config, modResults: {} });

    expect(entitlements?.modResults).toEqual({
      "com.apple.developer.applesignin": ["Default"],
    });
    expect(info?.modResults).toEqual({ CFBundleAllowMixedLocalizations: true });
  });
});
