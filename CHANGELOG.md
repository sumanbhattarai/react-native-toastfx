# Changelog

## [2.0.1](https://github.com/sumanbhattarai/react-native-toastfx/compare/v2.0.0...v2.0.1) (2026-12-28)

## [2.0.0](https://github.com/sumanbhattarai/react-native-toastfx/compare/v1.1.0...v2.0.0) (2026-12-26)

Redesigned toasts, a new `toast` API, and support for Reanimated 4. See [Migrating from v1](https://github.com/sumanbhattarai/react-native-toastfx/blob/v2.0.0/README.md#migrating-from-v1).

### Breaking changes

- Requires React Native 0.78 or later, `react-native-reanimated` 4 or later, `react-native-worklets` 0.4 or later, and the New Architecture. Reanimated 3 is no longer supported.
- Toasts have a new look, follow light and dark mode, and no longer show a default title. Use `theme="dark"` to stay dark.
- The `exitSpring`, `scaleSpring`, `iconSpring` and `stackShiftDuration` animation keys are removed, along with the progress bar.
- `eventemitter3` is no longer needed. Remove it if nothing else uses it.

### Features

- `toast()`, `toast.success`, `toast.error`, `toast.warning`, `toast.info` and `toast.loading`
- `toast.promise` goes from loading to success or error
- `toast.custom` renders your own component
- Action buttons, such as Undo
- Update a toast in place by `id`, and dismiss one or all with `toast.dismiss`
- Tap or swipe to dismiss, and hold to pause
- Top and bottom positions, set for the app or per toast
- Bottom toasts move above the keyboard
- Toasts above modals, with one `<Toast />` on iOS through the `overlay` prop

### Bug fixes

- Dismissal, layout and shadow bugs
- Stacked toasts slide into place instead of jumping

## [1.1.0](https://github.com/sumanbhattarai/react-native-toastfx/compare/v0.2.3...v1.1.0) (2026-03-06)

### Features

- Add the `animationConfig` prop with presets

## [0.2.3](https://github.com/sumanbhattarai/react-native-toastfx/compare/v0.2.1...v0.2.3) (2026-03-04)

- Documentation updates only. Includes 0.2.2, which was published without a tag.

## [0.2.1](https://github.com/sumanbhattarai/react-native-toastfx/compare/v0.2.0...v0.2.1) (2026-03-04)

- Add a preview to the README

## [0.2.0](https://github.com/sumanbhattarai/react-native-toastfx/releases/tag/v0.2.0) (2026-03-04)

- First release on npm
