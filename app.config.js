module.exports = ({ config }) => ({
  ...config,
  android: {
    ...config.android,
    package: "com.addisbeit.app",
  },
  ios: {
    ...config.ios,
    bundleIdentifier: "com.addisbeit.app",
  },
});