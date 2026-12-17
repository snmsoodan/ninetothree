const { withInfoPlist } = require("expo/config-plugins");

const SUFFIX = ".apps.googleusercontent.com";

function reversedClientIdScheme(clientId) {
  const trimmed = typeof clientId === "string" ? clientId.trim() : "";
  if (!trimmed.endsWith(SUFFIX)) return null;
  return `com.googleusercontent.apps.${trimmed.slice(0, -SUFFIX.length)}`;
}

module.exports = function withGoogleIosScheme(config) {
  return withInfoPlist(config, (config) => {
    const scheme = reversedClientIdScheme(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID);
    if (!scheme) return config;
    const types = config.modResults.CFBundleURLTypes ?? [];
    const present = types.some((type) => (type.CFBundleURLSchemes ?? []).includes(scheme));
    if (!present) {
      config.modResults.CFBundleURLTypes = [
        ...types,
        { CFBundleURLName: "Google Sign-In", CFBundleURLSchemes: [scheme] },
      ];
    }
    return config;
  });
};

module.exports.reversedClientIdScheme = reversedClientIdScheme;
