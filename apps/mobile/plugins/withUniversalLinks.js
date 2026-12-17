const { withEntitlementsPlist } = require("expo/config-plugins");

module.exports = function withUniversalLinks(config) {
  const domain = process.env.EXPO_PUBLIC_UNIVERSAL_LINKS_DOMAIN;
  if (!domain) return config;
  return withEntitlementsPlist(config, (config) => {
    config.modResults["com.apple.developer.associated-domains"] = [`applinks:${domain}`];
    return config;
  });
};
