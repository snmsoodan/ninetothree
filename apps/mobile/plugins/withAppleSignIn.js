const { withEntitlementsPlist, withInfoPlist } = require("expo/config-plugins");

module.exports = function withAppleSignIn(config) {
  if (process.env.EXPO_PUBLIC_APPLE_SIGN_IN !== "1") {
    return withEntitlementsPlist(config, (config) => {
      delete config.modResults["com.apple.developer.applesignin"];
      return config;
    });
  }
  config = withInfoPlist(config, (config) => {
    config.modResults.CFBundleAllowMixedLocalizations =
      config.modResults.CFBundleAllowMixedLocalizations ?? true;
    return config;
  });
  return withEntitlementsPlist(config, (config) => {
    config.modResults["com.apple.developer.applesignin"] = ["Default"];
    return config;
  });
};
