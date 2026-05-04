const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const config = getDefaultConfig(__dirname);

// expo-av was removed from Expo Go in SDK 55.
// Use resolveRequest to hard-redirect it to a safe stub so the app never
// tries to load the missing ExponentAV native module.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === "expo-av" || moduleName.startsWith("expo-av/")) {
    return {
      filePath: path.resolve(__dirname, "src/stubs/expo-av-stub.js"),
      type: "sourceFile",
    };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
