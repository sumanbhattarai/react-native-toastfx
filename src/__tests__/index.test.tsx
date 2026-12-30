import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { StrictMode, useState } from 'react';
import {
  AccessibilityInfo,
  AppState,
  Keyboard,
  Platform,
  StyleSheet,
  Text,
  View,
  type MeasureInWindowOnSuccessCallback,
} from 'react-native';
import { Easing, getAnimatedStyle } from 'react-native-reanimated';
import Toast, {
  showError,
  showSuccess,
  showWarning,
  toast,
  TOAST_ANIMATION_PRESETS,
  type ToastTypes,
} from '..';
import { resolveAnimationConfig } from '../animations';

declare module '..' {
  interface CustomToastTypes {
    order: { orderId: string };
    offline: undefined;
  }
}

const show = (fn: () => void) => act(async () => fn());
// in steps, so React can re-render between timers as it would in real time
const advance = async (ms: number) => {
  for (let left = ms; left > 0; left -= 20) {
    await act(async () => {
      jest.advanceTimersByTime(Math.min(left, 20));
    });
  }
};

const touch = (x: number, y: number, time: number) => ({
  nativeEvent: { touches: [{}], changedTouches: [{}] },
  touchHistory: {
    numberActiveTouches: 1,
    indexOfSingleActiveTouch: 0,
    mostRecentTimeStamp: time,
    touchBank: [
      {
        touchActive: true,
        startPageX: 0,
        startPageY: 0,
        startTimeStamp: 0,
        currentPageX: x,
        currentPageY: y,
        currentTimeStamp: time,
        previousPageX: 0,
        previousPageY: 0,
        previousTimeStamp: 0,
      },
    ],
  },
});

const grab = () =>
  fireEvent(screen.getByText('Hello'), 'responderGrant', touch(0, 0, 1));

const drag = (x: number, y: number) =>
  fireEvent(screen.getByText('Hello'), 'responderMove', touch(x, y, 1000));
const dragTo = (y: number) => drag(0, y);

const letGo = () =>
  fireEvent(screen.getByText('Hello'), 'responderRelease', touch(0, 0, 1001));

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  // toasts queued without a host live in a module and would leak across tests
  toast.dismiss();
  jest.useRealTimers();
});

it.each([
  [showSuccess, 'success, Hello'],
  [showError, 'error, Hello'],
  [showWarning, 'warning, Hello'],
])(
  'announces the type and message without a title',
  async (showToast, label) => {
    await render(<Toast />);
    await show(() => showToast({ message: 'Hello' }));

    expect(screen.getByLabelText(label)).toBeTruthy();
    expect(screen.getByText('Hello')).toBeTruthy();
  }
);

it('shows a title', async () => {
  await render(<Toast />);
  await show(() => showError({ title: 'Uh oh', message: 'Hello' }));

  expect(screen.getByText('Uh oh')).toBeTruthy();
  expect(screen.getByText('Hello')).toBeTruthy();
});

it('keeps the three newest toasts, newest drawn last', async () => {
  await render(<Toast />);
  await show(() => {
    for (const n of [1, 2, 3, 4]) showSuccess({ message: `toast ${n}` });
  });

  await advance(300);

  const messages = screen
    .getAllByText(/^toast \d$/)
    .map((node) => node.props.children);
  expect(messages).toEqual(['toast 2', 'toast 3', 'toast 4']);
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

  await advance(1299);
  expect(screen.getByText('Hello')).toBeTruthy();
  await advance(100);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('dismisses on tap', async () => {
  await render(<Toast />);
  await show(() => showSuccess({ message: 'Hello' }));
  await grab();
  await letGo();

  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('dismisses on swipe up', async () => {
  await render(<Toast />);
  await show(() => showSuccess({ message: 'Hello' }));
  await grab();
  await dragTo(-50);
  await letGo();

  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('pauses the countdown while held and resumes after a downward drag', async () => {
  await render(<Toast />);
  await show(() => showSuccess({ message: 'Hello', duration: 1000 }));
  await advance(600);
  await grab();
  await dragTo(50);
  await advance(5000);
  expect(screen.getByText('Hello')).toBeTruthy();

  await letGo();
  await advance(390);
  expect(screen.getByText('Hello')).toBeTruthy();
  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('ignores touches when dismissible is false', async () => {
  await render(<Toast dismissible={false} />);
  await show(() => showSuccess({ message: 'Hello' }));
  await grab();
  await letGo();

  await advance(400);
  expect(screen.getByText('Hello')).toBeTruthy();
});

it('clears its timers on unmount', async () => {
  const clear = jest.spyOn(globalThis, 'clearTimeout');
  const { unmount } = await render(<Toast />);
  await show(() => showSuccess({ message: 'Hello', duration: 1000 }));
  clear.mockClear();
  await unmount();

  expect(clear).toHaveBeenCalled();
  clear.mockRestore();
});

it.each([
  ['light', '#ffffff'],
  ['dark', '#1f1f23'],
] as const)('uses the %s theme', async (theme, backgroundColor) => {
  await render(<Toast theme={theme} />);
  await show(() => showSuccess({ message: 'Hello' }));

  const card = screen.getByTestId('toast-success');
  expect(StyleSheet.flatten(card.props.style)).toMatchObject({
    backgroundColor,
  });
});

const getStackStyle = (position: 'top' | 'bottom') =>
  StyleSheet.flatten(screen.getByTestId(`toast-stack-${position}`).props.style);

it('applies a number offset only to the main position', async () => {
  await render(<Toast position="bottom" offset={12} />);
  await show(() => {
    toast('Bottom');
    toast({ message: 'Top', position: 'top' });
  });

  expect(getStackStyle('bottom')).toMatchObject({ bottom: 12 });
  expect(getStackStyle('top').top).not.toBe(12);
});

it('applies an offset per edge', async () => {
  await render(<Toast offset={{ top: 5, bottom: 7 }} />);
  await show(() => {
    toast('Top');
    toast({ message: 'Bottom', position: 'bottom' });
  });

  expect(getStackStyle('top')).toMatchObject({ top: 5 });
  expect(getStackStyle('bottom')).toMatchObject({ bottom: 7 });
});

it('keeps animation defaults for keys set to undefined', () => {
  const config = resolveAnimationConfig({
    fadeInDuration: 80,
    fadeOutDuration: undefined,
  });

  expect(config.fadeInDuration).toBe(80);
  expect(config.fadeOutDuration).toBe(200);
});

it('accepts a plain string and dismisses by id', async () => {
  await render(<Toast />);
  let id = '';
  await show(() => {
    id = toast.info('Hello');
  });
  expect(screen.getByText('Hello')).toBeTruthy();

  await show(() => toast.dismiss(id));
  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('dismisses every toast when called without an id', async () => {
  await render(<Toast />);
  await show(() => {
    toast.info('One');
    toast.loading('Two');
  });
  await show(() => toast.dismiss());

  await advance(400);
  expect(screen.queryByText('One')).toBeNull();
  expect(screen.queryByText('Two')).toBeNull();
});

it('updates a toast in place when the id is reused', async () => {
  await render(<Toast />);
  await show(() => {
    toast.loading({ id: 'save', message: 'Saving' });
  });
  await advance(10000);
  expect(screen.getByText('Saving')).toBeTruthy();

  await show(() => {
    toast.success({ id: 'save', message: 'Saved' });
  });
  expect(screen.queryByText('Saving')).toBeNull();
  expect(screen.getByTestId('toast-success')).toBeTruthy();

  await advance(4400);
  expect(screen.queryByText('Saved')).toBeNull();
});

it('shows the result of a resolved promise', async () => {
  await render(<Toast />);
  let resolve: (value: string) => void = () => {};
  const task = new Promise<string>((r) => {
    resolve = r;
  });
  let returned: Promise<string> | undefined;
  await show(() => {
    returned = toast.promise(task, {
      loading: 'Uploading',
      success: (name) => `${name} uploaded`,
      error: 'Failed',
    });
  });
  expect(returned).toBe(task);
  expect(screen.getByText('Uploading')).toBeTruthy();

  await show(() => resolve('photo'));
  expect(screen.getByText('photo uploaded')).toBeTruthy();
  expect(screen.queryByText('Uploading')).toBeNull();
});

it('shows the reason of a rejected promise', async () => {
  await render(<Toast />);
  await show(() => {
    toast.promise(Promise.reject(new Error('offline')), {
      loading: 'Uploading',
      success: 'Uploaded',
      error: (reason) => ({
        title: 'Upload failed',
        message: (reason as Error).message,
      }),
    });
  });

  expect(screen.getByText('Upload failed')).toBeTruthy();
  expect(screen.getByText('offline')).toBeTruthy();
});

it('takes options as a second argument', async () => {
  const onDismiss = jest.fn();
  await render(<Toast />);
  await show(() => {
    const id = toast.error('Card declined', {
      id: 'payment',
      title: 'Payment failed',
      duration: 1000,
      onDismiss,
    });
    expect(id).toBe('payment');
  });
  expect(
    screen.getByLabelText('error, Payment failed, Card declined')
  ).toBeTruthy();

  await advance(1400);
  expect(screen.queryByText('Card declined')).toBeNull();
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

it('can be passed as a callback that receives more arguments', async () => {
  await render(<Toast />);
  await show(() =>
    ['Name is required', 'Email is invalid'].forEach(toast.error)
  );
  expect(screen.getAllByTestId('toast-error')).toHaveLength(2);
});

it('shares options between the toasts of a promise', async () => {
  await render(<Toast />);
  let resolve: () => void = () => {};
  const task = new Promise<void>((r) => {
    resolve = r;
  });
  await show(() => {
    toast.promise(
      task,
      {
        loading: 'Uploading',
        success: { title: 'Done', message: 'Uploaded' },
        error: 'Failed',
      },
      { position: 'bottom', title: 'Photo', duration: 1000 }
    );
  });
  expect(screen.getByTestId('toast-stack-bottom')).toBeTruthy();
  expect(screen.getByText('Photo')).toBeTruthy();
  await advance(3000);
  expect(screen.getByText('Uploading')).toBeTruthy();

  await show(() => resolve());
  expect(screen.getByText('Done')).toBeTruthy();
  await advance(1400);
  expect(screen.queryByText('Uploaded')).toBeNull();
});

it('closes the loading toast when a message function throws', async () => {
  await render(<Toast />);
  const failure = new Error('no name');
  let surfaced: Promise<unknown> | undefined;
  const task = Promise.resolve('photo');
  const then = task.then.bind(task);
  jest.spyOn(task, 'then').mockImplementation((...args) => {
    const next = then(...args);
    surfaced = next.catch((reason) => reason);
    return next;
  });
  await show(() => {
    toast.promise(task, {
      loading: 'Uploading',
      success: () => {
        throw failure;
      },
      error: 'Failed',
    });
  });

  expect(await surfaced).toBe(failure);
  await advance(400);
  expect(screen.queryByText('Uploading')).toBeNull();
});

it('runs the action once and dismisses', async () => {
  const onPress = jest.fn();
  const onDismiss = jest.fn();
  await render(<Toast />);
  await show(() => {
    toast.info({
      message: 'Archived',
      action: { label: 'Undo', onPress },
      onDismiss,
    });
  });
  const button = screen.getByText('Undo');
  await fireEvent.press(button);
  await fireEvent.press(button);

  await advance(400);
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(onDismiss).toHaveBeenCalledTimes(1);
  expect(screen.queryByText('Archived')).toBeNull();
});

it('calls onPress on tap even when not dismissible', async () => {
  const onPress = jest.fn();
  await render(<Toast dismissible={false} />);
  await show(() => {
    toast.info({ message: 'Hello', onPress });
  });
  await grab();
  await letGo();

  expect(onPress).toHaveBeenCalledTimes(1);
});

it('swipes down to dismiss at the bottom', async () => {
  await render(<Toast position="bottom" />);
  await show(() => {
    toast.info('Hello');
  });
  await grab();
  await dragTo(50);
  await letGo();

  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('shows toasts fired before <Toast /> mounted', async () => {
  toast.info('Early');
  await render(<Toast />);

  expect(screen.getByText('Early')).toBeTruthy();
});

it('uses the most recently mounted host and moves updates to it', async () => {
  const App = ({ isModalOpen }: { isModalOpen: boolean }) => (
    <>
      <Toast theme="light" />
      {isModalOpen ? <Toast theme="dark" /> : null}
    </>
  );
  const { rerender } = await render(<App isModalOpen={false} />);
  await show(() => {
    toast.loading({ id: 'save', message: 'Saving' });
  });
  await rerender(<App isModalOpen />);
  await show(() => {
    toast.success({ id: 'save', message: 'Saved' });
  });

  await advance(400);
  expect(screen.queryByText('Saving')).toBeNull();
  expect(screen.getAllByText('Saved')).toHaveLength(1);
  expect(
    StyleSheet.flatten(screen.getByTestId('toast-success').props.style)
  ).toMatchObject({ backgroundColor: '#1f1f23' });

  await rerender(<App isModalOpen={false} />);
  await show(() => {
    toast.info('Back at the root');
  });
  expect(screen.getByText('Back at the root')).toBeTruthy();
});

it('respects maxToasts', async () => {
  await render(<Toast maxToasts={1} />);
  await show(() => {
    toast.info('One');
    toast.info('Two');
  });

  await advance(400);
  expect(screen.queryByText('One')).toBeNull();
  expect(screen.getByText('Two')).toBeTruthy();
});

it('announces toasts on iOS', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await render(<Toast />);
  await show(() => {
    toast.error({ title: 'Oops', message: 'Hello' });
  });

  expect(announce).toHaveBeenCalledWith('error, Oops, Hello');
});

it('shows a plain toast without a type', async () => {
  await render(<Toast />);
  await show(() => {
    toast('Hello');
  });

  expect(screen.getByTestId('toast-default')).toBeTruthy();
  expect(screen.getByLabelText('Hello')).toBeTruthy();
});

it('keeps separate stacks for top and bottom', async () => {
  await render(<Toast maxToasts={1} />);
  await show(() => {
    toast('Top');
    toast({ message: 'Bottom', position: 'bottom' });
  });

  await advance(400);
  expect(screen.getByText('Top')).toBeTruthy();
  expect(screen.getByText('Bottom')).toBeTruthy();
});

it('keeps the position of an updated toast', async () => {
  await render(<Toast />);
  await show(() => {
    toast.loading({ id: 'save', message: 'Saving', position: 'bottom' });
  });
  await show(() => {
    toast.success({ id: 'save', message: 'Saved' });
  });

  expect(screen.getByTestId('toast-stack-bottom')).toBeTruthy();
  expect(screen.queryByTestId('toast-stack-top')).toBeNull();
});

it.each([-120, 120])('dismisses on a sideways swipe of %d', async (x) => {
  await render(<Toast />);
  await show(() => {
    toast('Hello');
  });
  await grab();
  await drag(x, 10);
  await letGo();

  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('renders custom content that can dismiss itself', async () => {
  await render(<Toast />);
  await show(() => {
    toast.custom(({ dismiss }) => <Text onPress={dismiss}>Custom</Text>, {
      duration: Infinity,
    });
  });
  await advance(10000);
  expect(screen.getByTestId('toast-custom')).toBeTruthy();

  await fireEvent.press(screen.getByText('Custom'));
  await advance(400);
  expect(screen.queryByText('Custom')).toBeNull();
});

it('uses the overlay on iOS only', async () => {
  const Overlay = ({ children }: { children?: React.ReactNode }) => (
    <View testID="overlay">{children}</View>
  );
  const { rerender } = await render(<Toast overlay={Overlay} />);
  // mounted only with a toast, so that it lands above an open modal
  expect(screen.queryByTestId('overlay')).toBeNull();
  await show(() => {
    toast('Hello');
  });
  expect(screen.getByTestId('overlay')).toBeTruthy();

  const os = jest.replaceProperty(Platform, 'OS', 'android');
  await rerender(<Toast overlay={Overlay} />);
  expect(screen.queryByTestId('overlay')).toBeNull();
  expect(screen.getByText('Hello')).toBeTruthy();
  os.restore();
});

it('listens to the keyboard only for bottom toasts', async () => {
  const listen = jest.spyOn(Keyboard, 'addListener');
  await render(<Toast />);
  await show(() => {
    toast('Top');
  });
  expect(listen).not.toHaveBeenCalled();

  await show(() => {
    toast({ message: 'Bottom', position: 'bottom' });
  });
  expect(listen).toHaveBeenCalledWith('keyboardWillShow', expect.any(Function));
  listen.mockRestore();
});

it('uses the duration of <Toast /> unless a toast sets its own', async () => {
  await render(<Toast duration={1000} />);
  await show(() => {
    toast('Default');
    toast({ message: 'Own', duration: 3000 });
    toast.loading('Loading');
  });

  await advance(1400);
  expect(screen.queryByText('Default')).toBeNull();
  expect(screen.getByText('Own')).toBeTruthy();
  await advance(2000);
  expect(screen.queryByText('Own')).toBeNull();
  expect(screen.getByText('Loading')).toBeTruthy();
});

it('runs the callbacks of the toast, then those of <Toast />', async () => {
  // Reanimated uses findHostInstance, which logs an error in StrictMode
  const logError = jest.spyOn(console, 'error').mockImplementation();
  const calls: unknown[] = [];
  const log = (name: string) => (info?: unknown) => calls.push([name, info]);
  await render(
    <StrictMode>
      <Toast
        onShow={log('all shown')}
        onPress={log('all pressed')}
        onDismiss={log('all dismissed')}
      />
    </StrictMode>
  );
  await show(() => {
    toast.info({
      id: 'a',
      message: 'Hello',
      onShow: log('shown'),
      onPress: log('pressed'),
      onDismiss: log('dismissed'),
    });
  });
  await grab();
  await letGo();
  await advance(400);

  const info = { id: 'a', type: 'info', title: undefined, message: 'Hello' };
  expect(calls).toEqual([
    ['shown', undefined],
    ['all shown', info],
    ['pressed', undefined],
    ['all pressed', info],
    ['dismissed', undefined],
    ['all dismissed', info],
  ]);
  logError.mockRestore();
});

it('runs onShow again when a toast is updated', async () => {
  const onShow = jest.fn();
  await render(<Toast onShow={onShow} />);
  await show(() => {
    toast.loading({ id: 'save', message: 'Saving' });
  });
  await show(() => {
    toast.success({ id: 'save', message: 'Saved' });
  });

  expect(onShow.mock.calls.map(([{ type }]) => type)).toEqual([
    'loading',
    'success',
  ]);
});

it('overrides dismissible for a single toast', async () => {
  await render(<Toast />);
  await show(() => {
    toast({ message: 'Hello', dismissible: false });
  });
  await grab();
  await dragTo(-50);
  await letGo();
  await advance(400);
  expect(screen.getByText('Hello')).toBeTruthy();
});

it('allows dismissing a single toast when <Toast /> does not', async () => {
  await render(<Toast dismissible={false} />);
  await show(() => {
    toast({ message: 'Hello', dismissible: true });
  });
  await grab();
  await letGo();
  await advance(400);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('applies text styles of a toast on top of the shared ones', async () => {
  await render(
    <Toast titleStyle={{ color: 'red' }} messageStyle={{ fontSize: 20 }} />
  );
  await show(() => {
    toast({
      title: 'Title',
      message: 'Hello',
      titleStyle: { fontSize: 30 },
      messageStyle: { fontSize: 40 },
    });
  });

  expect(
    StyleSheet.flatten(screen.getByText('Title').props.style)
  ).toMatchObject({ color: 'red', fontSize: 30 });
  expect(
    StyleSheet.flatten(screen.getByText('Hello').props.style)
  ).toMatchObject({ fontSize: 40 });
});

it('merges the animation of a toast over the shared one', async () => {
  expect(
    resolveAnimationConfig(
      { fadeInDuration: 80, fadeOutDuration: 90 },
      { fadeInDuration: undefined, fadeOutDuration: 1000 }
    )
  ).toMatchObject({ fadeInDuration: 80, fadeOutDuration: 1000 });

  await render(<Toast />);
  await show(() => {
    toast({
      message: 'Hello',
      duration: 1000,
      animationConfig: { fadeOutDuration: 1000 },
    });
  });
  await advance(1900);
  expect(screen.getByText('Hello')).toBeTruthy();
  await advance(200);
  expect(screen.queryByText('Hello')).toBeNull();
});

it('limits lines by default, for every toast, or for one', async () => {
  const lines = (text: string) => screen.getByText(text).props.numberOfLines;
  const { rerender } = await render(<Toast />);
  await show(() => {
    toast({ title: 'Title', message: 'Hello' });
    toast({ message: 'Own', messageNumberOfLines: 0 });
  });
  expect([lines('Title'), lines('Hello'), lines('Own')]).toEqual([1, 3, 0]);

  await rerender(<Toast titleNumberOfLines={2} messageNumberOfLines={5} />);
  expect([lines('Title'), lines('Hello'), lines('Own')]).toEqual([2, 5, 0]);
});

it('shows trailing content next to the action button', async () => {
  await render(<Toast />);
  await show(() => {
    toast({
      message: 'Hello',
      trailing: <Text>trailing</Text>,
      action: { label: 'Undo', onPress: () => {} },
    });
  });

  const texts = screen
    .getAllByText(/Hello|trailing|Undo/)
    .map((node) => node.props.children);
  expect(texts).toEqual(['Hello', 'trailing', 'Undo']);
});

it('applies contentStyle to built-in layouts only', async () => {
  await render(<Toast contentStyle={{ paddingVertical: 77 }} />);
  await show(() => {
    toast.custom(<Text>Custom</Text>);
  });
  expect(JSON.stringify(screen.toJSON())).not.toContain('"paddingVertical":77');

  await show(() => {
    toast({ message: 'Hello', contentStyle: { paddingHorizontal: 88 } });
  });
  const tree = JSON.stringify(screen.toJSON());
  expect(tree).toContain('"paddingVertical":77');
  expect(tree).toContain('"paddingHorizontal":88');
});

// Styles set after mount don't show up in props.style. The cast is there because
// the types come from the web version, which takes no arguments.
const readStyle = getAnimatedStyle as unknown as (node: unknown) => object;
const getAnimatedStackStyle = (position: 'top' | 'bottom') =>
  readStyle(screen.getByTestId(`toast-stack-${position}`));

describe('with the keyboard open', () => {
  const SCREEN_HEIGHT = 800;
  const KEYBOARD_TOP = 500;
  const spies: { mockRestore: () => void }[] = [];

  beforeEach(() => {
    spies.push(
      jest
        .spyOn(View.prototype, 'measureInWindow')
        .mockImplementation((...args) =>
          (args[0] as MeasureInWindowOnSuccessCallback)(0, SCREEN_HEIGHT, 1, 0)
        ),
      jest.spyOn(Keyboard, 'metrics').mockReturnValue({
        screenX: 0,
        screenY: KEYBOARD_TOP,
        width: 400,
        height: 300,
      })
    );
  });

  afterEach(() => {
    spies.splice(0).forEach((spy) => spy.mockRestore());
  });

  it.each([
    [undefined, 312],
    [40, 340],
    [0, 300],
  ])('lifts bottom toasts with a gap of %s', async (keyboardOffset, bottom) => {
    await render(<Toast position="bottom" keyboardOffset={keyboardOffset} />);
    await show(() => {
      toast('Hello');
    });
    await advance(400);
    expect(getAnimatedStackStyle('bottom')).toMatchObject({ bottom });
  });

  it('keeps up with the iOS keyboard while it opens and closes', async () => {
    jest.spyOn(Keyboard, 'metrics').mockReturnValue(undefined);
    const listen = jest.spyOn(Keyboard, 'addListener');
    await render(<Toast position="bottom" offset={12} />);
    await show(() => {
      toast({ message: 'Hello', duration: Infinity });
    });
    await advance(400);
    const emit = (name: string) =>
      act(async () => {
        const [, listener] = listen.mock.calls.findLast(
          ([event]) => event === name
        )!;
        const frame = { screenX: 0, width: 400, height: 300 };
        listener({
          duration: 250,
          easing: 'keyboard',
          isEventFromThisApp: true,
          startCoordinates: { ...frame, screenY: SCREEN_HEIGHT },
          endCoordinates: { ...frame, screenY: KEYBOARD_TOP },
        });
      });
    const getBottom = () =>
      (getAnimatedStackStyle('bottom') as { bottom: number }).bottom;

    await emit('keyboardWillShow');
    await advance(100);
    // by now the top of the keyboard is about 163 from the bottom
    expect(getBottom()).toBeGreaterThan(163);
    await advance(600);
    expect(getBottom()).toBe(312);

    await emit('keyboardWillHide');
    await advance(100);
    // and here about 137
    expect(getBottom()).toBeGreaterThan(137);
    expect(getBottom()).toBeLessThan(180);
    await advance(600);
    expect(getBottom()).toBe(12);
    listen.mockRestore();
  });

  it('turns keyboard avoidance off and on', async () => {
    const listen = jest.spyOn(Keyboard, 'addListener');
    const { rerender } = await render(
      <Toast position="bottom" offset={20} avoidKeyboard={false} />
    );
    await show(() => {
      toast({ message: 'Hello', duration: Infinity });
    });
    await advance(400);
    expect(getAnimatedStackStyle('bottom')).toMatchObject({ bottom: 20 });
    expect(listen).not.toHaveBeenCalled();

    await rerender(<Toast position="bottom" offset={20} avoidKeyboard />);
    await advance(400);
    expect(getAnimatedStackStyle('bottom')).toMatchObject({ bottom: 312 });
    listen.mockRestore();
  });
});

describe('when the app goes to the background', () => {
  const listeners = new Set<(state: string) => void>();
  const setAppState = (state: string) =>
    act(async () => listeners.forEach((listener) => listener(state)));

  beforeEach(() => {
    listeners.clear();
    jest
      .spyOn(AppState, 'addEventListener')
      .mockImplementation((_event, listener) => {
        const add = listener as (state: string) => void;
        listeners.add(add);
        return { remove: () => listeners.delete(add) } as ReturnType<
          typeof AppState.addEventListener
        >;
      });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('pauses the countdown until the app is active again', async () => {
    await render(<Toast />);
    await show(() => toast({ message: 'Hello', duration: 1000 }));
    await advance(600);

    await setAppState('inactive');
    await setAppState('background');
    await advance(5000);
    expect(screen.getByText('Hello')).toBeTruthy();

    await setAppState('active');
    await advance(300);
    expect(screen.getByText('Hello')).toBeTruthy();
    await advance(400);
    expect(screen.queryByText('Hello')).toBeNull();
    expect(listeners.size).toBe(0);
  });

  it('keeps counting down while the app is only inactive', async () => {
    await render(<Toast />);
    await show(() => toast({ message: 'Hello', duration: 1000 }));
    await setAppState('inactive');
    await advance(1400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('waits for the finger to lift after coming back', async () => {
    await render(<Toast dismissible={false} />);
    await show(() =>
      toast({ message: 'Hello', duration: 1000, onPress: () => {} })
    );
    await grab();
    await drag(0, 40);
    await setAppState('background');
    await setAppState('active');
    await advance(3000);
    expect(screen.getByText('Hello')).toBeTruthy();

    await letGo();
    await advance(1400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('restarts the countdown when updated in the background', async () => {
    await render(<Toast />);
    await setAppState('background');
    await show(() => toast({ id: 'a', message: 'Hello', duration: 1000 }));
    await setAppState('background');
    await show(() => toast({ id: 'a', message: 'Hello', duration: 2000 }));
    await advance(5000);
    await setAppState('active');
    await advance(1800);
    expect(screen.getByText('Hello')).toBeTruthy();
    await advance(600);
    expect(screen.queryByText('Hello')).toBeNull();
  });
});

describe('with a screen reader', () => {
  const setScreenReader = (isOn: boolean) =>
    jest
      .spyOn(AccessibilityInfo, 'isScreenReaderEnabled')
      .mockResolvedValue(isOn);

  const showUndo = () =>
    show(() =>
      toast.info({
        message: 'Hello',
        action: { label: 'Undo', onPress: () => {} },
      })
    );

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('keeps a toast with an action open until it is used', async () => {
    setScreenReader(true);
    await render(<Toast />);
    await showUndo();
    await advance(20000);
    expect(screen.getByText('Hello')).toBeTruthy();

    await fireEvent.press(screen.getByText('Undo'));
    await advance(400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('still closes toasts without an action', async () => {
    setScreenReader(true);
    await render(<Toast />);
    await show(() => toast('Hello'));
    await advance(4400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('closes a toast with an action when it is off', async () => {
    setScreenReader(false);
    await render(<Toast />);
    await showUndo();
    await advance(4400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('ignores the answer on web, where it is always on', async () => {
    jest.replaceProperty(Platform, 'OS', 'web');
    setScreenReader(true);
    await render(<Toast />);
    await showUndo();
    await advance(4400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('follows the time to take action setting on Android', async () => {
    jest.replaceProperty(Platform, 'OS', 'android');
    jest
      .spyOn(AccessibilityInfo, 'getRecommendedTimeoutMillis')
      .mockResolvedValue(10000);
    await render(<Toast />);
    await show(() => toast('Hello'));
    await advance(9000);
    expect(screen.getByText('Hello')).toBeTruthy();
    await advance(1400);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('dismisses without running onPress', async () => {
    const onPress = jest.fn();
    await render(<Toast dismissLabel="Cerrar" />);
    await show(() => toast({ message: 'Hello', onPress }));
    const card = screen.getByLabelText('Hello');
    expect(card.props.accessibilityActions).toContainEqual({
      name: 'dismiss',
      label: 'Cerrar',
    });
    await fireEvent(card, 'accessibilityAction', {
      nativeEvent: { actionName: 'dismiss' },
    });
    await advance(400);
    expect(screen.queryByText('Hello')).toBeNull();
    expect(onPress).not.toHaveBeenCalled();
  });

  it('offers no way to dismiss when dismissible is false', async () => {
    await render(<Toast dismissible={false} />);
    await show(() => toast('Hello'));
    expect(screen.getByLabelText('Hello').props.accessibilityActions).toEqual(
      []
    );
    expect(
      screen.getByTestId('toast-default').props.onAccessibilityEscape
    ).toBeUndefined();
  });
});

describe('custom types', () => {
  it('shows a registered type with its props', async () => {
    const types: ToastTypes = {
      order: ({ props, message, dismiss }) => (
        <Text onPress={dismiss}>{`${message} ${props.orderId}`}</Text>
      ),
    };
    await render(<Toast types={types} />);
    await show(() => {
      toast.show({ type: 'order', message: 'Order', props: { orderId: '42' } });
    });

    expect(screen.getByTestId('toast-order')).toBeTruthy();
    await fireEvent.press(screen.getByText('Order 42'));
    await advance(400);
    expect(screen.queryByText('Order 42')).toBeNull();
  });

  it('replaces a built-in layout and styles its card', async () => {
    await render(
      <Toast
        toastStyle={{ backgroundColor: 'red', borderRadius: 1 }}
        types={{
          success: {
            render: ({ message }) => <Text>{`My ${message}`}</Text>,
            style: { backgroundColor: 'green' },
          },
        }}
      />
    );
    await show(() => {
      toast.success('Hello');
    });

    expect(screen.getByText('My Hello')).toBeTruthy();
    expect(
      StyleSheet.flatten(screen.getByTestId('toast-success').props.style)
    ).toMatchObject({ backgroundColor: 'green', borderRadius: 1 });
  });

  it('keeps the state of a layout when types is written inline', async () => {
    const Counter = () => {
      const [count, setCount] = useState(0);
      return (
        <Text onPress={() => setCount(count + 1)}>{`count ${count}`}</Text>
      );
    };
    const { rerender } = await render(
      <Toast theme="light" types={{ offline: () => <Counter /> }} />
    );
    await show(() => {
      toast.show({ type: 'offline' });
    });
    await fireEvent.press(screen.getByText('count 0'));
    await rerender(
      <Toast theme="dark" types={{ offline: () => <Counter /> }} />
    );

    expect(screen.getByText('count 1')).toBeTruthy();
  });

  it('shows built-in types by name', async () => {
    await render(<Toast duration={1000} />);
    await show(() => {
      toast.show({ type: 'loading', message: 'Loading' });
      toast.show({ type: 'default', message: 'Plain' });
    });

    await advance(2000);
    expect(screen.getByText('Loading')).toBeTruthy();
    expect(screen.queryByText('Plain')).toBeNull();
  });

  it('warns about a type without a layout', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation();
    await render(<Toast />);
    await show(() => {
      toast.show({ type: 'offline' });
    });

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0]?.[0]).toContain('"offline"');
    expect(screen.getByText('Unknown toast type "offline"')).toBeTruthy();
    warn.mockRestore();
  });
});

describe('offset of a single toast', () => {
  const settle = () => advance(300);

  it('moves the stack until the toast leaves', async () => {
    await render(<Toast offset={10} />);
    await show(() => {
      toast.loading('Staying');
    });
    await settle();
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 10 });

    let id = '';
    await show(() => {
      id = toast({ message: 'Moved', offset: 90 });
    });
    // animated, not a jump
    expect(getAnimatedStackStyle('top')).not.toMatchObject({ top: 90 });
    await settle();
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 90 });

    await show(() => {
      toast('Newer, without an offset');
    });
    await settle();
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 90 });

    await show(() => toast.dismiss(id));
    await settle();
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 10 });
  });

  it('appears in place and stays there while leaving', async () => {
    await render(<Toast offset={10} />);
    await show(() => {
      toast({ message: 'Hello', offset: 90 });
    });
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 90 });

    await show(() => toast.dismiss());
    await advance(150);
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 90 });
  });

  it('is kept when the toast is updated', async () => {
    await render(<Toast offset={10} />);
    await show(() => {
      toast.loading({ id: 'save', message: 'Saving', offset: 90 });
    });
    await show(() => {
      toast.success({ id: 'save', message: 'Saved' });
    });
    await settle();
    expect(getAnimatedStackStyle('top')).toMatchObject({ top: 90 });
  });
});

describe('enter and exit animations', () => {
  const getSlide = () =>
    (
      readStyle(screen.getByTestId('toast-default')) as {
        transform: [unknown, { translateY: number }];
      }
    ).transform[1].translateY;

  it('slides in with a timing animation', async () => {
    await render(
      <Toast
        animationConfig={{
          enter: { type: 'timing', duration: 400, easing: Easing.linear },
        }}
      />
    );
    await show(() => {
      toast('Hello');
    });
    const start = getSlide();
    await advance(200);
    expect(getSlide()).toBeGreaterThan(start * 0.65);
    expect(getSlide()).toBeLessThan(start * 0.35);
    await advance(300);
    expect(getSlide()).toBe(0);
  });

  it('stays mounted until a timing exit has finished', async () => {
    await render(
      <Toast animationConfig={{ exit: { type: 'timing', duration: 600 } }} />
    );
    await show(() => {
      toast('Hello');
    });
    await show(() => toast.dismiss());
    await advance(580);
    expect(screen.getByText('Hello')).toBeTruthy();
    await advance(100);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('removes a toast that exits with a spring', async () => {
    await render(
      <Toast
        animationConfig={{
          exit: { type: 'spring', damping: 5, stiffness: 10 },
          fadeOutDuration: 300,
        }}
      />
    );
    await show(() => {
      toast('Hello');
    });
    await show(() => toast.dismiss());
    await advance(280);
    expect(screen.getByText('Hello')).toBeTruthy();
    await advance(100);
    expect(screen.queryByText('Hello')).toBeNull();
  });

  it('resolves shorthand keys and lets the later config win', () => {
    expect(
      resolveAnimationConfig({ entrySpring: { damping: 16 } }).enter
    ).toEqual({ type: 'spring', damping: 16 });
    expect(
      resolveAnimationConfig(
        { enter: { type: 'timing' }, fadeOutDuration: 100 },
        { entrySpring: { damping: 16 }, exit: { type: 'timing' } }
      )
    ).toMatchObject({
      enter: { type: 'spring', damping: 16 },
      fadeOutDuration: 300,
    });
  });
});
