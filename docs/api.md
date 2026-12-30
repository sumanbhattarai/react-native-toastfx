# API reference

## `toast`

| Method                                       | Description                                                                                                                                                          |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toast(message, options?)`                   | Shows a plain toast without an icon and returns its id. See [`ToastOptions`](#toastoptions). One object with a `message` works too: `toast({ message, ...options })` |
| `toast.success(message, options?)`           | Same, with an icon                                                                                                                                                   |
| `toast.error(message, options?)`             | Same                                                                                                                                                                 |
| `toast.warning(message, options?)`           | Same                                                                                                                                                                 |
| `toast.info(message, options?)`              | Same                                                                                                                                                                 |
| `toast.loading(message, options?)`           | Same, with a spinner. Stays open until you update or dismiss it                                                                                                      |
| `toast.promise(promise, messages, options?)` | `messages` is `{ loading, success, error }`. `success` and `error` can be functions. `options` are shared by all three                                               |
| `toast.show(options)`                        | Shows a toast by `type`, including [your own types](../README.md#your-own-toast-types). Takes the same options, plus `type` and `props`                              |
| `toast.custom(content, options?)`            | Shows your own component. `content` is an element or `({ id, dismiss }) => element`. See [options](#custom-toast-options)                                            |
| `toast.dismiss(id?)`                         | Dismisses one toast, or all of them without an id                                                                                                                    |

`showSuccess`, `showError`, `showWarning` and `showInfo` are the same functions as `toast.success` and so on.

## `ToastOptions`

| Option                 | Type                                     | Default                               | Description                                                                                           |
| ---------------------- | ---------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `message`              | `string`                                 | required                              | The text, up to 3 lines unless you change `messageNumberOfLines`                                      |
| `title`                | `string`                                 | —                                     | Shown above the message                                                                               |
| `duration`             | `number`                                 | from `<Toast />`, loading: `Infinity` | Auto-dismiss time in ms                                                                               |
| `action`               | `{ label: string; onPress: () => void }` | —                                     | Button on the right. Dismisses the toast after it runs                                                |
| `icon`                 | `ReactNode`                              | by type                               | Replaces the icon. `null` removes it                                                                  |
| `id`                   | `string`                                 | generated                             | Reuse an id to update a visible toast                                                                 |
| `position`             | `'top' \| 'bottom'`                      | from `<Toast />`                      | Where this toast appears                                                                              |
| `offset`               | `number`                                 | from `<Toast />`                      | Distance from the edge while this toast is shown. See [clear a tab bar](../README.md#clear-a-tab-bar) |
| `style`                | `ViewStyle`                              | —                                     | Style for this card, on top of `toastStyle`                                                           |
| `titleStyle`           | `TextStyle`                              | —                                     | Style for the title, on top of `titleStyle` of `<Toast />`                                            |
| `messageStyle`         | `TextStyle`                              | —                                     | Same, for the message                                                                                 |
| `dismissible`          | `boolean`                                | from `<Toast />`                      | Whether a tap or swipe dismisses this toast                                                           |
| `titleNumberOfLines`   | `number`                                 | from `<Toast />`                      | Lines before the title is cut off                                                                     |
| `messageNumberOfLines` | `number`                                 | from `<Toast />`                      | Same, for the message                                                                                 |
| `contentStyle`         | `ViewStyle`                              | —                                     | Style for the row inside the card, on top of `contentStyle` of `<Toast />`                            |
| `trailing`             | `ReactNode`                              | —                                     | Shown after the text, before the action button                                                        |
| `animationConfig`      | [`ToastAnimationConfig`](#animation)     | from `<Toast />`                      | Overrides single keys for this toast                                                                  |
| `onShow`               | `() => void`                             | —                                     | Runs when the toast appears, and again when it is updated                                             |
| `onPress`              | `() => void`                             | —                                     | Runs on tap, before the toast is dismissed                                                            |
| `onDismiss`            | `() => void`                             | —                                     | Runs once when the toast starts to leave, for any reason                                              |

### Custom toast options

`toast.custom` takes `id`, `duration`, `position`, `offset`, `style`, `dismissible`, `animationConfig`, `onShow`, `onPress` and `onDismiss` from above, plus `accessibilityLabel`: the text VoiceOver announces on iOS.

## `<Toast />`

| Prop                   | Type                                          | Default                                                                                  | Description                                                                                            |
| ---------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `position`             | `'top' \| 'bottom'`                           | `'top'`                                                                                  | Where toasts appear                                                                                    |
| `offset`               | `number \| { top?: number; bottom?: number }` | top: `60` on iOS, status bar + `16` on Android. bottom: `50` iOS, `64` Android, `24` web | Distance from the edge. A number applies to `position` only                                            |
| `keyboardOffset`       | `number`                                      | `12`                                                                                     | Gap between bottom toasts and an open keyboard                                                         |
| `avoidKeyboard`        | `boolean`                                     | `true`                                                                                   | Moves bottom toasts above the keyboard. See [above the keyboard](../README.md#stay-above-the-keyboard) |
| `overlay`              | `ComponentType`                               | —                                                                                        | iOS only. Pass `FullWindowOverlay` to [show above modals](../README.md#show-toasts-above-a-modal)      |
| `types`                | `ToastTypes`                                  | —                                                                                        | Your own layouts by name. See [your own toast types](../README.md#your-own-toast-types)                |
| `theme`                | `'system' \| 'light' \| 'dark'`               | `'system'`                                                                               | Follows the device appearance unless set                                                               |
| `duration`             | `number`                                      | `4000`                                                                                   | Auto-dismiss time in ms for toasts that don't set their own. Loading toasts stay open                  |
| `maxToasts`            | `number`                                      | `3`                                                                                      | Toasts kept in the stack. The oldest leaves first                                                      |
| `dismissible`          | `boolean`                                     | `true`                                                                                   | Tap, or swipe sideways or to the edge, to dismiss                                                      |
| `dismissLabel`         | `string`                                      | `'Dismiss'`                                                                              | What screen readers call the action that dismisses a toast. Translate it to match your app             |
| `accentColors`         | `Partial<Record<ToastIconType, string>>`      | —                                                                                        | Icon colors by type                                                                                    |
| `toastStyle`           | `ViewStyle`                                   | —                                                                                        | Style for the card                                                                                     |
| `titleStyle`           | `TextStyle`                                   | —                                                                                        | Style for the title                                                                                    |
| `messageStyle`         | `TextStyle`                                   | —                                                                                        | Style for the message                                                                                  |
| `titleNumberOfLines`   | `number`                                      | `1`                                                                                      | Lines before the title is cut off. `0` for no limit                                                    |
| `messageNumberOfLines` | `number`                                      | `3`                                                                                      | Same, for the message                                                                                  |
| `contentStyle`         | `ViewStyle`                                   | —                                                                                        | Style for the row inside the card, such as padding or gap                                              |
| `animationConfig`      | [`ToastAnimationConfig`](#animation)          | —                                                                                        | Adjusts the motion                                                                                     |

### Callbacks for every toast

`onShow`, `onPress` and `onDismiss` on `<Toast />` run for every toast it shows, after the toast's own callback. They receive `{ id, type, title, message }`:

```tsx
<Toast
  duration={3000}
  onShow={(shown) => analytics.track('toast', { type: shown.type })}
/>
```

## Animation

Toasts slide and fade with no overshoot. Pick a preset or set your own values:

```tsx
import Toast, { TOAST_ANIMATION_PRESETS } from 'react-native-toastfx';

<Toast animationConfig={TOAST_ANIMATION_PRESETS.snappy} />
<Toast animationConfig={{ fadeInDuration: 120 }} />
```

| Preset    | Feel                             |
| --------- | -------------------------------- |
| `default` | Smooth, no overshoot             |
| `snappy`  | Quicker, for fast-moving screens |
| `gentle`  | Slower and softer                |
| `bouncy`  | A small, playful overshoot       |

| Key               | Type               | Default                                      | Description                                                          |
| ----------------- | ------------------ | -------------------------------------------- | -------------------------------------------------------------------- |
| `enter`           | `ToastAnimation`   | spring                                       | Slide-in, and the return after a drag. Used instead of `entrySpring` |
| `exit`            | `ToastAnimation`   | timing                                       | Slide-out                                                            |
| `entrySpring`     | `WithSpringConfig` | `{ damping: 30, stiffness: 240, mass: 0.9 }` | Slide-in, and spring back after a drag                               |
| `stackSpring`     | `WithSpringConfig` | `{ damping: 30, stiffness: 240, mass: 0.9 }` | Movement within the stack                                            |
| `fadeInDuration`  | `number`           | `180`                                        | Fade-in time in ms                                                   |
| `fadeOutDuration` | `number`           | `200`                                        | Fade-out time in ms, and slide-out time without `exit`               |

`enter` and `exit` take a spring or a timing animation:

```tsx
import { Easing } from 'react-native-reanimated'; // not from react-native

<Toast
  animationConfig={{
    enter: { type: 'timing', duration: 250, easing: Easing.out(Easing.cubic) },
    exit: { type: 'timing', duration: 400 },
  }}
/>;
```

The rest of the object goes to `withSpring` or `withTiming`. The fade-out takes as long as a timing `exit`. For a spring, set `fadeOutDuration` to give it more time before the toast is gone.
