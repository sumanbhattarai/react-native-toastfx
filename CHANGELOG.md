# Changelog

## [2.1.0](https://github.com/sumanbhattarai/react-native-toastfx/compare/v2.0.1...v2.1.0) (2026-12-28)

### Features

* **toast:** add reusable custom toast types ([#19](https://github.com/sumanbhattarai/react-native-toastfx/issues/19)) ([8fac563](https://github.com/sumanbhattarai/react-native-toastfx/commit/8fac5632d3e3cc7d725f4a972e7b84a1944e96c8))
* **toast:** choose timing or spring for enter and exit ([#23](https://github.com/sumanbhattarai/react-native-toastfx/issues/23)) ([76366b9](https://github.com/sumanbhattarai/react-native-toastfx/commit/76366b9dc635c7c2c32f99f730a51e8016b8263a))
* **toast:** configure or turn off keyboard avoidance ([#20](https://github.com/sumanbhattarai/react-native-toastfx/issues/20)) ([4d240f6](https://github.com/sumanbhattarai/react-native-toastfx/commit/4d240f6d7df60434aa8ceb6135db1e696550919d))
* **toast:** control line limits and add trailing content ([#22](https://github.com/sumanbhattarai/react-native-toastfx/issues/22)) ([fe454e7](https://github.com/sumanbhattarai/react-native-toastfx/commit/fe454e7211a4b0fe5fe4c1efafdf5c42e299fc82))
* **toast:** override more options for a single toast ([#18](https://github.com/sumanbhattarai/react-native-toastfx/issues/18)) ([0568186](https://github.com/sumanbhattarai/react-native-toastfx/commit/0568186ceab2a7e943398befbdf624004a1f7a46))
* **toast:** set default duration and callbacks on Toast ([#17](https://github.com/sumanbhattarai/react-native-toastfx/issues/17)) ([b6678b6](https://github.com/sumanbhattarai/react-native-toastfx/commit/b6678b624b430264a8a9f806ec0bdaeaccc47021))
* **toast:** set the offset for a single toast ([#21](https://github.com/sumanbhattarai/react-native-toastfx/issues/21)) ([01c6a3a](https://github.com/sumanbhattarai/react-native-toastfx/commit/01c6a3ab731503d678db6ab86a1fdb8c0f9c8801))

### Bug Fixes

* **toast:** keep bottom toasts above the opening keyboard on iOS ([#36](https://github.com/sumanbhattarai/react-native-toastfx/issues/36)) ([c868056](https://github.com/sumanbhattarai/react-native-toastfx/commit/c86805695c3c661d0da56b4b95df9132fb665fe3))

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
