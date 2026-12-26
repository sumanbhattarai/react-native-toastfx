import { act, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';
import Toast, {
  showError,
  showSuccess,
  showWarning,
  TOAST_ANIMATION_PRESETS,
} from '..';
import { resolveAnimationConfig } from '../animations';
import { TOAST_EVENT, toastEmitter } from '../toastEmitter';

const show = (fn: () => void) => act(async () => fn());
const advance = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

it.each([
  [showSuccess, 'Success'],
  [showError, 'Error'],
  [showWarning, 'Warning'],
])('falls back to the type label as title', async (showToast, label) => {
  await render(<Toast />);
  await show(() => showToast({ message: 'Hello' }));

  expect(screen.getByText(label)).toBeTruthy();
  expect(screen.getByText('Hello')).toBeTruthy();
});

it('shows a custom title', async () => {
  await render(<Toast />);
  await show(() => showError({ title: 'Uh oh', message: 'Hello' }));

  expect(screen.getByText('Uh oh')).toBeTruthy();
  expect(screen.queryByText('Error')).toBeNull();
});

it('keeps the three newest toasts, newest first', async () => {
  await render(<Toast />);
  await show(() => {
    for (const n of [1, 2, 3, 4]) showSuccess({ message: `toast ${n}` });
  });

  const messages = screen
    .getAllByText(/^toast \d$/)
    .map((node) => node.props.children);
  expect(messages).toEqual(['toast 4', 'toast 3', 'toast 2']);
});

it('uses the default duration when duration is undefined', async () => {
  await render(<Toast />);
  await show(() => showSuccess({ message: 'Hello', duration: undefined }));

  await advance(3999);
  expect(screen.getByText('Hello')).toBeTruthy();
  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('stays mounted until a slow fade-out has finished', async () => {
  await render(<Toast animationConfig={TOAST_ANIMATION_PRESETS.gentle} />);
  await show(() => showSuccess({ message: 'Hello', duration: 1000 }));

  await advance(1399);
  expect(screen.getByText('Hello')).toBeTruthy();
  await advance(100);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('stops listening and clears its timers on unmount', async () => {
  const { unmount } = await render(<Toast />);
  await show(() => showSuccess({ message: 'Hello', duration: 1000 }));
  const clear = jest.spyOn(globalThis, 'clearTimeout');
  await unmount();

  expect(toastEmitter.listenerCount(TOAST_EVENT)).toBe(0);
  expect(clear.mock.calls.length).toBeGreaterThanOrEqual(2);
  clear.mockRestore();
});

it('applies topOffset', async () => {
  await render(<Toast topOffset={12} />);

  expect(StyleSheet.flatten(screen.toJSON()?.props.style)).toMatchObject({
    top: 12,
  });
});

it('keeps animation defaults for keys set to undefined', () => {
  const config = resolveAnimationConfig({
    fadeInDuration: 80,
    fadeOutDuration: undefined,
  });

  expect(config.fadeInDuration).toBe(80);
  expect(config.fadeOutDuration).toBe(280);
});
