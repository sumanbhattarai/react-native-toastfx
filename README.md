# react-native-toastfx

Polished toast notifications for React Native and Expo. Promise toasts, action buttons, custom layouts, stacking, swipe to dismiss, and light and dark mode, animated with [Reanimated 4](https://docs.swmansion.com/react-native-reanimated/).

[![npm version](https://img.shields.io/npm/v/react-native-toastfx)](https://www.npmjs.com/package/react-native-toastfx)
[![npm downloads](https://img.shields.io/npm/dm/react-native-toastfx)](https://www.npmjs.com/package/react-native-toastfx)
[![license](https://img.shields.io/npm/l/react-native-toastfx)](./LICENSE)

<img src="./assets/preview.gif" width="300" alt="An iPhone showing a loading toast that turns into a success toast, a toast with an Undo button, a custom toast, and a bottom toast that moves above the keyboard" />

```tsx
toast.success('Profile saved');
```

**[Try it in your browser](https://sumanbhattarai.github.io/react-native-toastfx/)**

## Previews

<table>
  <tr>
    <td align="center"><b><a href="#quick-start">Toast types</a></b><br /><img src="./assets/previews/types.gif" width="250" alt="A plain toast followed by success, info, warning and error toasts" /></td>
    <td align="center"><b><a href="#loading-then-success-or-error">Promise</a></b><br /><img src="./assets/previews/promise.gif" width="250" alt="A loading toast that turns into a success toast" /></td>
    <td align="center"><b><a href="#undo-button">Action button</a></b><br /><img src="./assets/previews/action.gif" width="250" alt="A toast with an Undo button" /></td>
  </tr>
  <tr>
    <td align="center"><b>Stacking</b><br /><img src="./assets/previews/stack.gif" width="250" alt="Three toasts stacked on top of each other" /></td>
    <td align="center"><b><a href="#your-own-layout">Custom layout</a></b><br /><img src="./assets/previews/custom.gif" width="250" alt="A purple invitation toast with an avatar and a Join button" /></td>
    <td align="center"><b><a href="#your-own-toast-types">Your own types</a></b><br /><img src="./assets/previews/own-type.gif" width="250" alt="A toast with a progress bar that fills up" /></td>
  </tr>
  <tr>
    <td align="center"><b><a href="#stay-above-the-keyboard">Keyboard aware</a></b><br /><img src="./assets/previews/keyboard.gif" width="250" alt="A bottom toast that moves above the keyboard and back down" /></td>
    <td align="center"><b><a href="#show-toasts-above-a-modal">Above modals</a></b><br /><img src="./assets/previews/modal.gif" width="250" alt="A toast shown on top of an open modal" /></td>
    <td align="center"><b>Dark mode</b><br /><img src="./assets/previews/dark.gif" width="250" alt="Dark toasts on a dark screen" /></td>
  </tr>
</table>

## Why toastfx

- **Call it from anywhere.** No hooks, context or refs. It works in API clients and stores too.
- **Async built in.** `toast.promise` goes from loading to success or error in one call.
- **Undo and other actions.** Add a button to any toast.
- **Custom layouts.** Render your own component and keep the stacking, gestures and timing.
- **Feels native.** Swipe or tap to dismiss, hold to pause, and a compact stack.
- **Keyboard aware.** Bottom toasts move above the keyboard.
- **Fits your app.** Light and dark mode, top or bottom, your own colors, fonts and icons.
- **Works in modals.** Toasts show above a React Native `Modal` instead of behind it.
- **Accessible.** Announced by screen readers, stays open until they reach the button, and respects the reduced motion setting.
- **Light.** No runtime dependencies, and no native code beyond Reanimated.
- **Everywhere.** iOS, Android and web, with Expo or bare React Native. Fully typed.

## Installation

With Expo:

```sh
npx expo install react-native-toastfx react-native-reanimated react-native-worklets
```

With bare React Native:

```sh
npm install react-native-toastfx react-native-reanimated react-native-worklets
```

Then add the worklets plugin **last** in `babel.config.js`, and rebuild the app. `babel-preset-expo` already does this for you.

```js
module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['react-native-worklets/plugin'],
};
```

## Quick start

Mount `<Toast />` once, after the rest of your app:

```tsx
import Toast from 'react-native-toastfx';

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <YourApp />
      <Toast />
    </View>
  );
}
```

Using React Navigation or Expo Router? Import from `react-native-toastfx/navigation` instead, and toasts follow the safe area and show above iOS modals. See the [navigation guide](./docs/navigation.md).

Show toasts from anywhere:

```tsx
import { toast } from 'react-native-toastfx';

toast('Link copied');
toast.success('Profile saved');
toast.info('New version available');
toast.warning('200 MB left.', { title: 'Storage almost full' });
toast.error('Your card was declined.', { title: 'Payment failed' });
```

## Recipes

### Loading, then success or error

```tsx
toast.promise(uploadPhoto(file), {
  loading: 'Uploading photo…',
  success: (photo) => `${photo.name} uploaded`,
  error: 'Upload failed',
});
```

It returns the promise you passed in, so you can still `await` it. Options for all three toasts go last. A `duration` there applies to the result, not to the loading toast:

```tsx
toast.promise(save(), messages, { position: 'bottom', duration: 2000 });
```

### Undo button

```tsx
toast.info({
  message: 'Conversation archived',
  action: { label: 'Undo', onPress: restoreConversation },
});
```

### Update or dismiss a toast

Every call returns an id. Reuse it to update the toast in place:

```tsx
const id = toast.loading('Connecting…');

toast.success({ id, message: 'Connected' });

toast.dismiss(id); // one toast
toast.dismiss(); // all toasts
```

### Avoid duplicates

Pass your own `id`. A second call updates the visible toast instead of adding another:

```tsx
toast.error({ id: 'offline', message: 'You are offline' });
```

### Keep a toast open

```tsx
toast.warning({ message: 'Update required', duration: Infinity });
```

Add `dismissible: false` so a tap or swipe can't close it either. Close it with `toast.dismiss(id)`.

### Open a screen on tap

```tsx
toast.info({
  message: 'New message from Sam',
  onPress: () => navigation.navigate('Chat'),
});
```

### Your own layout

`toast.custom` puts your component inside the toast card. Pass a function to get `id` and `dismiss`:

```tsx
toast.custom(({ dismiss }) => <InviteToast onJoin={dismiss} />, {
  style: { backgroundColor: '#4f46e5' },
  duration: 8000,
});
```

The card has no padding, so your component fills it. Its background, border and shadow come from `toastStyle` and `style`.

### Clear a tab bar

Give a toast its own distance from the edge, for example on a screen with a tab bar:

```tsx
toast({ message: 'Added to cart', position: 'bottom', offset: 96 });
```

Toasts on the same edge share one stack, so the newest toast with an `offset` moves all of them. They move back when it leaves.

### Your own toast types

For a layout you use in many places, give it a name once and show it from anywhere:

```tsx
import Toast, { toast, type ToastTypes } from 'react-native-toastfx';

const types: ToastTypes = {
  order: ({ props, dismiss }) => (
    <OrderToast id={props.orderId} onClose={dismiss} />
  ),
};

<Toast types={types} />;

toast.show({ type: 'order', props: { orderId: '42' } });
```

Your layout goes inside the toast card, like `toast.custom`. Return a component from it, as above, if you need hooks. It receives `id`, `type`, `title`, `message`, `action`, `icon`, `trailing`, `props` and `dismiss`.

Use an object to style the card too, and a built-in name to replace that layout everywhere:

```tsx
const types: ToastTypes = {
  success: {
    render: ({ message }) => <MySuccessToast text={message} />,
    style: { backgroundColor: '#ecfdf5', borderWidth: 0 },
  },
};
```

If you mount more than one `<Toast />`, such as one inside a modal, pass the same `types` to each.

To have TypeScript check your type names and their `props`, declare them once, for example in `toast.d.ts`:

```ts
import 'react-native-toastfx';

declare module 'react-native-toastfx' {
  interface CustomToastTypes {
    order: { orderId: string };
    offline: undefined; // no props
  }
}
```

### Top and bottom at once

```tsx
toast({ message: 'Link copied', position: 'bottom' });
```

### Show toasts above a modal

A React Native `Modal` covers everything behind it. Mount another `<Toast />` inside, and it takes over while the modal is open. This works on every platform:

```tsx
<Modal visible={isOpen}>
  <CheckoutForm />
  <Toast />
</Modal>
```

On iOS, one `<Toast />` can cover every modal and native sheet instead. `react-native-toastfx/navigation` does this for you. With the main import, pass the overlay from [`react-native-screens`](https://github.com/software-mansion/react-native-screens):

```tsx
import { FullWindowOverlay } from 'react-native-screens';

<Toast overlay={FullWindowOverlay} />;
```

Android ignores `overlay`, so there you still need the `<Toast />` inside the modal.

### Match your brand

```tsx
<Toast
  accentColors={{ success: '#7c3aed' }}
  toastStyle={{ borderRadius: 999, backgroundColor: '#faf5ff' }}
  titleStyle={{ fontFamily: 'Inter-SemiBold' }}
  messageStyle={{ fontFamily: 'Inter-Regular' }}
/>
```

Use your own icon for a single toast, or `null` for none:

```tsx
toast.success({ message: 'Order shipped', icon: <TruckIcon size={22} /> });
```

### Long messages

Titles are cut off after 1 line and messages after 3. Change that for one toast or for all of them, with `0` for no limit:

```tsx
toast.info({ message: longText, messageNumberOfLines: 0 });

<Toast messageNumberOfLines={5} />;
```

### Something on the right

```tsx
toast.info({
  message: 'New message from Sam',
  trailing: <ChevronIcon size={18} />,
  onPress: openChat,
});
```

### Stay above the keyboard

Bottom toasts move above the keyboard by themselves. Change the gap with `keyboardOffset`:

```tsx
<Toast position="bottom" keyboardOffset={24} />
```

If `<Toast />` is inside a view that already moves for the keyboard, such as `KeyboardAvoidingView`, toasts can end up too high. Turn it off there:

```tsx
<Toast position="bottom" avoidKeyboard={false} />
```

### Follow the safe area

The default offsets suit most phones. `react-native-toastfx/navigation` matches the notch and home indicator exactly. With the main import, pass the insets yourself:

```tsx
const insets = useSafeAreaInsets(); // react-native-safe-area-context

<Toast offset={insets.top + 8} />;
<Toast position="bottom" offset={insets.bottom + 8} />;

// when you use both edges
<Toast offset={{ top: insets.top + 8, bottom: insets.bottom + 8 }} />;
```

## API

### `toast`

| Method                                       | Description                                                                                                                                                          |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `toast(message, options?)`                   | Shows a plain toast without an icon and returns its id. See [`ToastOptions`](#toastoptions). One object with a `message` works too: `toast({ message, ...options })` |
| `toast.success(message, options?)`           | Same, with an icon                                                                                                                                                   |
| `toast.error(message, options?)`             | Same                                                                                                                                                                 |
| `toast.warning(message, options?)`           | Same                                                                                                                                                                 |
| `toast.info(message, options?)`              | Same                                                                                                                                                                 |
| `toast.loading(message, options?)`           | Same, with a spinner. Stays open until you update or dismiss it                                                                                                      |
| `toast.promise(promise, messages, options?)` | `messages` is `{ loading, success, error }`. `success` and `error` can be functions. `options` are shared by all three                                               |
| `toast.show(options)`                        | Shows a toast by `type`, including [your own types](#your-own-toast-types). Takes the same options, plus `type` and `props`                                          |
| `toast.custom(content, options?)`            | Shows your own component. `content` is an element or `({ id, dismiss }) => element`. See [options](#custom-toast-options)                                            |
| `toast.dismiss(id?)`                         | Dismisses one toast, or all of them without an id                                                                                                                    |

`showSuccess`, `showError`, `showWarning` and `showInfo` are the same functions as `toast.success` and so on.

### `ToastOptions`

| Option                 | Type                                     | Default                               | Description                                                                               |
| ---------------------- | ---------------------------------------- | ------------------------------------- | ----------------------------------------------------------------------------------------- |
| `message`              | `string`                                 | required                              | The text, up to 3 lines unless you change `messageNumberOfLines`                          |
| `title`                | `string`                                 | —                                     | Shown above the message                                                                   |
| `duration`             | `number`                                 | from `<Toast />`, loading: `Infinity` | Auto-dismiss time in ms                                                                   |
| `action`               | `{ label: string; onPress: () => void }` | —                                     | Button on the right. Dismisses the toast after it runs                                    |
| `icon`                 | `ReactNode`                              | by type                               | Replaces the icon. `null` removes it                                                      |
| `id`                   | `string`                                 | generated                             | Reuse an id to update a visible toast                                                     |
| `position`             | `'top' \| 'bottom'`                      | from `<Toast />`                      | Where this toast appears                                                                  |
| `offset`               | `number`                                 | from `<Toast />`                      | Distance from the edge while this toast is shown. See [clear a tab bar](#clear-a-tab-bar) |
| `style`                | `ViewStyle`                              | —                                     | Style for this card, on top of `toastStyle`                                               |
| `titleStyle`           | `TextStyle`                              | —                                     | Style for the title, on top of `titleStyle` of `<Toast />`                                |
| `messageStyle`         | `TextStyle`                              | —                                     | Same, for the message                                                                     |
| `dismissible`          | `boolean`                                | from `<Toast />`                      | Whether a tap or swipe dismisses this toast                                               |
| `titleNumberOfLines`   | `number`                                 | from `<Toast />`                      | Lines before the title is cut off                                                         |
| `messageNumberOfLines` | `number`                                 | from `<Toast />`                      | Same, for the message                                                                     |
| `contentStyle`         | `ViewStyle`                              | —                                     | Style for the row inside the card, on top of `contentStyle` of `<Toast />`                |
| `trailing`             | `ReactNode`                              | —                                     | Shown after the text, before the action button                                            |
| `animationConfig`      | [`ToastAnimationConfig`](#animation)     | from `<Toast />`                      | Overrides single keys for this toast                                                      |
| `onShow`               | `() => void`                             | —                                     | Runs when the toast appears, and again when it is updated                                 |
| `onPress`              | `() => void`                             | —                                     | Runs on tap, before the toast is dismissed                                                |
| `onDismiss`            | `() => void`                             | —                                     | Runs once when the toast starts to leave, for any reason                                  |

#### Custom toast options

`toast.custom` takes `id`, `duration`, `position`, `offset`, `style`, `dismissible`, `animationConfig`, `onShow`, `onPress` and `onDismiss` from above, plus `accessibilityLabel`: the text VoiceOver announces on iOS.

### `<Toast />`

| Prop                   | Type                                          | Default                                                                                  | Description                                                                                |
| ---------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `position`             | `'top' \| 'bottom'`                           | `'top'`                                                                                  | Where toasts appear                                                                        |
| `offset`               | `number \| { top?: number; bottom?: number }` | top: `60` on iOS, status bar + `16` on Android. bottom: `50` iOS, `64` Android, `24` web | Distance from the edge. A number applies to `position` only                                |
| `keyboardOffset`       | `number`                                      | `12`                                                                                     | Gap between bottom toasts and an open keyboard                                             |
| `avoidKeyboard`        | `boolean`                                     | `true`                                                                                   | Moves bottom toasts above the keyboard. See [above the keyboard](#stay-above-the-keyboard) |
| `overlay`              | `ComponentType`                               | —                                                                                        | iOS only. Pass `FullWindowOverlay` to [show above modals](#show-toasts-above-a-modal)      |
| `types`                | `ToastTypes`                                  | —                                                                                        | Your own layouts by name. See [your own toast types](#your-own-toast-types)                |
| `theme`                | `'system' \| 'light' \| 'dark'`               | `'system'`                                                                               | Follows the device appearance unless set                                                   |
| `duration`             | `number`                                      | `4000`                                                                                   | Auto-dismiss time in ms for toasts that don't set their own. Loading toasts stay open      |
| `maxToasts`            | `number`                                      | `3`                                                                                      | Toasts kept in the stack. The oldest leaves first                                          |
| `dismissible`          | `boolean`                                     | `true`                                                                                   | Tap, or swipe sideways or to the edge, to dismiss                                          |
| `dismissLabel`         | `string`                                      | `'Dismiss'`                                                                              | What screen readers call the action that dismisses a toast. Translate it to match your app |
| `accentColors`         | `Partial<Record<ToastIconType, string>>`      | —                                                                                        | Icon colors by type                                                                        |
| `toastStyle`           | `ViewStyle`                                   | —                                                                                        | Style for the card                                                                         |
| `titleStyle`           | `TextStyle`                                   | —                                                                                        | Style for the title                                                                        |
| `messageStyle`         | `TextStyle`                                   | —                                                                                        | Style for the message                                                                      |
| `titleNumberOfLines`   | `number`                                      | `1`                                                                                      | Lines before the title is cut off. `0` for no limit                                        |
| `messageNumberOfLines` | `number`                                      | `3`                                                                                      | Same, for the message                                                                      |
| `contentStyle`         | `ViewStyle`                                   | —                                                                                        | Style for the row inside the card, such as padding or gap                                  |
| `animationConfig`      | [`ToastAnimationConfig`](#animation)          | —                                                                                        | Adjusts the motion                                                                         |

#### Callbacks for every toast

`onShow`, `onPress` and `onDismiss` on `<Toast />` run for every toast it shows, after the toast's own callback. They receive `{ id, type, title, message }`:

```tsx
<Toast
  duration={3000}
  onShow={(shown) => analytics.track('toast', { type: shown.type })}
/>
```

### Animation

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

## Guides

- [Using toasts with React Navigation and Expo Router](./docs/navigation.md)
- [Testing with Jest](./docs/testing.md)

## Requirements

| Package                   | Version     |
| ------------------------- | ----------- |
| `react-native`            | `>= 0.78.0` |
| `react-native-reanimated` | `>= 4.0.0`  |
| `react-native-worklets`   | `>= 0.4.0`  |

Reanimated 4 needs the New Architecture. Each release supports specific React Native versions, listed in its [compatibility table](https://docs.swmansion.com/react-native-reanimated/docs/guides/compatibility/).

## Troubleshooting

- **Nothing appears.** Check that `<Toast />` is mounted, and that it is the last child of a full-screen view.
- **It appears behind a modal.** Mount a `<Toast />` inside the modal, or use `overlay` on iOS. See [above a modal](#show-toasts-above-a-modal).
- **Worklets or Babel errors.** Make sure `react-native-worklets/plugin` is last, then clear the cache with `npx expo start --clear` or `npx react-native start --reset-cache`.

## Migrating from v1

Existing `showSuccess`, `showError` and `showWarning` calls keep working. What changes:

- **Requirements.** Reanimated 4, `react-native-worklets` and the New Architecture. Reanimated 3 is no longer supported.
- **`eventemitter3`** is no longer needed. Remove it if nothing else uses it.
- **Look.** Toasts follow light and dark mode. v1 was always dark: use `theme="dark"` to keep that.
- **Titles.** A toast without a `title` shows only its message, not "Success", "Error" or "Warning".
- **Gestures.** Toasts can be tapped or swiped away. Use `dismissible={false}` to turn that off.
- **Animation.** `exitSpring`, `scaleSpring`, `iconSpring` and `stackShiftDuration` are gone, along with the progress bar and icon animation. Presets keep their names but are retuned.

## Contributing

Bug reports and pull requests are welcome. See the [contributing guide](./CONTRIBUTING.md).

## License

MIT © [Suman Bhattarai](https://github.com/sumanbhattarai)
