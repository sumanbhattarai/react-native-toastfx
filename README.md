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

### Vibrate with a toast

`onShow` on `<Toast />` runs for every toast, so haptics take one line, for example with [`expo-haptics`](https://docs.expo.dev/versions/latest/sdk/haptics/):

```tsx
import * as Haptics from 'expo-haptics';

<Toast
  onShow={({ type }) => {
    if (type === 'error') {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  }}
/>;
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

## Documentation

- [API reference](./docs/api.md): every method, option, prop and animation setting
- [Using toasts with React Navigation and Expo Router](./docs/navigation.md)
- [Testing with Jest](./docs/testing.md)
- [Upgrading from v1, or switching from another library](./docs/migrating.md)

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

## Contributing

Bug reports and pull requests are welcome. See the [contributing guide](./CONTRIBUTING.md).

## License

MIT © [Suman Bhattarai](https://github.com/sumanbhattarai)
