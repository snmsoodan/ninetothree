import { createRequire } from "node:module";
import { afterEach, describe, expect, it } from "vitest";

const require = createRequire(import.meta.url);

type Mod = (config: Record<string, unknown>) => Promise<{ modResults: Record<string, unknown> }>;
const withUniversalLinks = require("./withUniversalLinks.js") as (
  config: Record<string, unknown>,
) => { mods?: { ios?: { entitlements?: Mod } } };

afterEach(() => {
  delete process.env.EXPO_PUBLIC_UNIVERSAL_LINKS_DOMAIN;
});

describe("the universal links config plugin", () => {
  it("adds no entitlement until a domain is configured", () => {
    const config = { name: "Nine to Three", slug: "ninetothree" };
    expect(withUniversalLinks(config)).toBe(config);
  });

  it("adds the associated domains entitlement for the configured domain", async () => {
    process.env.EXPO_PUBLIC_UNIVERSAL_LINKS_DOMAIN = "ninetothree.com";
    const config = withUniversalLinks({ name: "Nine to Three", slug: "ninetothree" });
    const entitlements = await config.mods?.ios?.entitlements?.({
      ...config,
      modResults: {},
    });

    expect(entitlements?.modResults).toEqual({
      "com.apple.developer.associated-domains": ["applinks:ninetothree.com"],
    });
  });
});
