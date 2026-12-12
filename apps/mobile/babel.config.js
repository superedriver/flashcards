module.exports = function (api) {
  const platform = api.caller((caller) => caller?.platform)
  const bundler = api.caller((caller) => caller?.bundler)
  api.cache.using(() => `${platform}:${bundler}`)
  // Only include reanimated/worklets plugin when Metro (native) is bundling.
  // react-native-worklets/plugin (re-exported by reanimated) uses
  // @babel/preset-typescript@7.x which calls assertVersion("^7.0.0-0")
  // and fails under Babel 8 (Expo 58). Worklets are not needed on web.
  const includeWorklets = bundler === 'metro' && platform !== 'web'
  return {
    presets: [
      [
        'babel-preset-expo',
        // Disable auto-detection so babel-preset-expo does not add worklets plugin.
        // We add it explicitly via plugins[] only for native Metro builds.
        { worklets: false, reanimated: false },
      ],
    ],
    plugins: includeWorklets ? ['react-native-reanimated/plugin'] : [],
  }
}
