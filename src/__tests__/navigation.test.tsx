import { act, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaInsetsContext } from 'react-native-safe-area-context';
import Toast, { toast } from '../navigation';
import { toast as mainToast } from '..';

jest.mock('react-native-screens', () => {
  const { View: MockView } = jest.requireActual('react-native');
  return {
    FullWindowOverlay: ({ children }: { children: ReactNode }) => (
      <MockView testID="overlay">{children}</MockView>
    ),
  };
});

const insets = { top: 59, bottom: 34, left: 0, right: 0 };
const withInsets = (children: ReactNode) => (
  <SafeAreaInsetsContext.Provider value={insets}>
    {children}
  </SafeAreaInsetsContext.Provider>
);

const show = (position?: 'top' | 'bottom') =>
  act(async () => {
    toast('Hello', { position });
  });

const getOffset = (edge: 'top' | 'bottom') =>
  StyleSheet.flatten(screen.getByTestId(`toast-stack-${edge}`).props.style)[
    edge
  ];

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  toast.dismiss();
  jest.useRealTimers();
});

it('keeps both edges clear of the safe area', async () => {
  await render(withInsets(<Toast />));
  await show();
  await show('bottom');
  expect(getOffset('top')).toBe(67);
  expect(getOffset('bottom')).toBe(42);
});

it('works without a safe area provider', async () => {
  await render(<Toast />);
  await show();
  expect(getOffset('top')).toBeGreaterThanOrEqual(16);
});

it('lets offset override one edge and keeps the other', async () => {
  await render(withInsets(<Toast offset={100} />));
  await show();
  await show('bottom');
  expect(getOffset('top')).toBe(100);
  expect(getOffset('bottom')).toBe(42);
});

it('shows toasts in the overlay unless it is turned off', async () => {
  const view = await render(<Toast />);
  await show();
  expect(screen.getByTestId('overlay')).toBeTruthy();

  await view.rerender(<Toast overlay={null} />);
  expect(screen.queryByTestId('overlay')).toBeNull();
  expect(screen.getByText('Hello')).toBeTruthy();
});

it('accepts another overlay', async () => {
  const Other = ({ children }: { children: ReactNode }) => (
    <View testID="other">{children}</View>
  );
  await render(<Toast overlay={Other} />);
  await show();
  expect(screen.getByTestId('other')).toBeTruthy();
});

it('shares its toasts with the main entry point', () => {
  expect(toast).toBe(mainToast);
});
