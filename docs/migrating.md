# Migrating

- [From react-native-toast-message](#from-react-native-toast-message)
- [From v1 of react-native-toastfx](#from-v1-of-react-native-toastfx)

## From react-native-toast-message

### Before you start

You need the New Architecture, React Native 0.78 or later, and [Reanimated 4](https://docs.swmansion.com/react-native-reanimated/). See [installation](../README.md#installation).

Both libraries mount one component at the root and are called from anywhere, so you can switch one call at a time.

### Showing a toast

```tsx
// before
Toast.show({
  type: 'error',
  text1: 'Payment failed',
  text2: 'Your card was declined.',
  visibilityTime: 6000,
});

// after
toast.error('Your card was declined.', {
  title: 'Payment failed',
  duration: 6000,
});
```

`message` is the main text and `title` is optional. A toast that only had `text1` becomes `toast.success('Profile saved')`.

### Options and props

| Before                            | After                                                                            |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `Toast.show({ type })`            | `toast.success`, `toast.error`, `toast.info`, or `toast.show({ type })`          |
| No `type`                         | `toast.success`. `toast()` is a plain toast without an icon                      |
| `text1`                           | `title`, or `message` when it is the only text                                   |
| `text2`                           | `message`                                                                        |
| `visibilityTime`                  | `duration`                                                                       |
| `autoHide: false`                 | `duration: Infinity`                                                             |
| `position`                        | `position`                                                                       |
| `topOffset`                       | `offset`, or `offset={{ top }}` on `<Toast />`                                   |
| `bottomOffset`                    | `offset`, or `offset={{ bottom }}` on `<Toast />`                                |
| `keyboardOffset`, `avoidKeyboard` | The same, on `<Toast />` only                                                    |
| `swipeable`                       | `dismissible`. It also covers dismissing with a tap                              |
| `onShow`, `onPress`               | The same                                                                         |
| `onHide`                          | `onDismiss`. It runs when the toast starts to leave                              |
| `animationConfig`                 | [`animationConfig`](./api.md#animation), with springs and easing from Reanimated |
| `props`                           | `props`, with `toast.show`                                                       |
| `config` on `<Toast />`           | [`types`](../README.md#your-own-toast-types) on `<Toast />`                      |
| `Toast.hide()`                    | `toast.dismiss()`, or `toast.dismiss(id)` for one toast                          |

### Custom layouts

Move `config` to `types`, and rename `text1` and `text2`. Layouts are drawn inside the toast card, so clear its style if yours has its own background:

```tsx
// before
const config = {
  order: ({ text1, props }) => <OrderToast title={text1} id={props.id} />,
};

<Toast config={config} />;

// after
const types: ToastTypes = {
  order: {
    render: ({ title, props }) => <OrderToast title={title} id={props.id} />,
    style: {
      backgroundColor: 'transparent',
      borderWidth: 0,
      boxShadow: 'none',
    },
  },
};

<Toast types={types} />;
```

There is no `BaseToast` to extend. To restyle the built-in toasts, use:

| Before                                     | After                                                 |
| ------------------------------------------ | ----------------------------------------------------- |
| `style`                                    | `toastStyle` on `<Toast />`, or `style` for one toast |
| `contentContainerStyle`                    | `contentStyle`                                        |
| `text1Style`, `text2Style`                 | `titleStyle`, `messageStyle`                          |
| `text1NumberOfLines`, `text2NumberOfLines` | `titleNumberOfLines`, `messageNumberOfLines`          |
| `renderLeadingIcon`                        | `icon`                                                |
| `renderTrailingIcon`                       | `trailing`                                            |

### What behaves differently

- **Several toasts can show at once.** Use `<Toast maxToasts={1} />` to show only the newest.
- **A tap dismisses the toast**, after `onPress`. Use `dismissible={false}` to turn that off for toasts without `onPress`.
- **Toasts follow light and dark mode.** Use `theme="light"` to always use the light colors.
- **Text wraps.** Messages take up to 3 lines instead of 1.

### Not supported

- The old architecture, and React Native below 0.78.
- Calling `show` or `hide` on a ref. Use `toast` instead.
- `keyboardOffset` and `avoidKeyboard` for a single toast.
- Your own `testID`. Cards have one based on their type, such as `toast-success`.

## From v1 of react-native-toastfx

Existing `showSuccess`, `showError` and `showWarning` calls keep working. What changes:

- **Requirements.** Reanimated 4, `react-native-worklets` and the New Architecture. Reanimated 3 is no longer supported.
- **`eventemitter3`** is no longer needed. Remove it if nothing else uses it.
- **Look.** Toasts follow light and dark mode. v1 was always dark: use `theme="dark"` to keep that.
- **Titles.** A toast without a `title` shows only its message, not "Success", "Error" or "Warning".
- **Gestures.** Toasts can be tapped or swiped away. Use `dismissible={false}` to turn that off.
- **Animation.** `exitSpring`, `scaleSpring`, `iconSpring` and `stackShiftDuration` are gone, along with the progress bar and icon animation. Presets keep their names but are retuned.
