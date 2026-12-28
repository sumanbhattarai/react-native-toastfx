# Using toasts with navigation

Mount `<Toast />` once, after your navigator. It then stays on screen while screens change, and you can call `toast` from anywhere.

## React Navigation

```tsx
import { NavigationContainer } from '@react-navigation/native';
import Toast from 'react-native-toastfx';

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
import Toast from 'react-native-toastfx';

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

On iOS, screens presented as a modal or sheet cover the rest of the app, toasts included. Both libraries above use `react-native-screens`, so pass its overlay to show toasts on top:

```tsx
import { FullWindowOverlay } from 'react-native-screens';

<Toast overlay={FullWindowOverlay} />;
```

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
