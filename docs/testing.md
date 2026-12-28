# Testing with Jest

## Setup

Toasts are animated with Reanimated, so [set it up for Jest](https://docs.swmansion.com/react-native-reanimated/docs/guides/testing/) first.

Recent versions come with a Jest resolver. Without it, tests can fail to start.

The library is published as ES modules, so Jest has to transform it too. Add it to the packages that `transformIgnorePatterns` lets through:

```js
resolver: 'react-native-reanimated/jest/resolver.js',
transformIgnorePatterns: [
  'node_modules/(?!((jest-)?react-native|@react-native(-community)?|react-native-toastfx|react-native-reanimated|react-native-worklets)/)',
],
```

If your project already has a pattern, such as the one for `jest-expo`, add `react-native-toastfx` to it instead of replacing it.

## Check that a toast is shown

Render `<Toast />` with your screen, and look for the text:

```tsx
import { act, render, screen } from '@testing-library/react-native';
import Toast, { toast } from 'react-native-toastfx';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  toast.dismiss();
  jest.useRealTimers();
});

it('confirms that the profile is saved', async () => {
  await render(<Toast />);
  await act(async () => {
    toast.success('Profile saved');
  });

  expect(screen.getByText('Profile saved')).toBeTruthy();
});
```

Call `toast.dismiss()` after each test. Toasts shown without a `<Toast />` wait for one to mount, so they would otherwise appear in the next test.

Each card has a `testID` with its type, such as `toast-success`, `toast-default`, or `toast-custom` for `toast.custom`.

## Check without rendering toasts

To test only that your code asks for a toast, spy on the method:

```tsx
const success = jest.spyOn(toast, 'success');

saveProfile();

expect(success).toHaveBeenCalledWith('Profile saved');
```
