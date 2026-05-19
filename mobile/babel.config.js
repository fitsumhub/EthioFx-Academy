module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    // Must be listed last — required by react-native-reanimated
    plugins: ["react-native-reanimated/plugin"],
  };
};