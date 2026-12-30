# Using toasts with navigation

Import from `react-native-toastfx/navigation`, and mount `<Toast />` once, after your navigator. It then stays on screen while screens change, and you can call `toast` from anywhere.

It is the same `<Toast />`, set up for these libraries:

- Toasts keep clear of the notch, status bar and home indicator.
- On iOS, they show above modals and sheets.

Your own `offset` and `overlay` still win. Use `overlay={null}` to turn the overlay off.

It needs `react-native-screens` and `react-native-safe-area-context`, which React Navigation and Expo Router already use. In an app without them, import from `react-native-toastfx`.

## React Navigation

```tsx
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toastfx/navigation';

export default function App() {
  return (
    <>
      <NavigationContainer>
        <RootStack />
      </NavigationContainer>
      <Toast />
    </>
  );
}
```

## Expo Router

Put it in the root layout, `app/_layout.tsx`:

```tsx
import { Stack } from 'expo-router';
import Toast from 'react-native-toastfx/navigation';

export default function RootLayout() {
  return (
    <>
      <Stack />
      <Toast />
    </>
  );
}
```

## Modal screens

On iOS, toasts show above screens presented as a modal or sheet. On Android, those screens are part of the same window, so toasts show above them too.

React Native's own `Modal` needs a `<Toast />` inside it on Android. See [show toasts above a modal](../README.md#show-toasts-above-a-modal).

## Tab bars

`<Toast />` sits outside the navigator, so it doesn't know about your tab bar. Give bottom toasts more room on the screens that have one:

```tsx
toast({ message: 'Added to cart', position: 'bottom', offset: 96 });
```

## Open a screen on tap

```tsx
import { router } from 'expo-router';

toast.info({
  message: 'New message from Sam',
  onPress: () => router.push('/chat'),
});
```

With React Navigation, use a [navigation ref](https://reactnavigation.org/docs/navigating-without-navigation-prop/) when you call `toast` outside a screen.
