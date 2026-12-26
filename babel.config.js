module.exports = (api) => ({
  // test only: consumers run this plugin themselves, so lib must stay untransformed
  plugins: api.env('test') ? ['react-native-worklets/plugin'] : [],
  overrides: [
    {
      exclude: /\/node_modules\//,
      presets: ['module:react-native-builder-bob/babel-preset'],
    },
    {
      include: /\/node_modules\//,
      presets: ['module:@react-native/babel-preset'],
    },
  ],
});
