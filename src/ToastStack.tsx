import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';
import {
  Keyboard,
  Platform,
  StyleSheet,
  View,
  type KeyboardEvent,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { isIconType, type Palette } from './theme';
import { ToastItem } from './ToastItem';
import type {
  ToastEntry,
  ToastListeners,
  ToastPosition,
  ToastProps,
  ToastTypeConfig,
  ToastTypes,
} from './types';

const MOVE_DURATION = 250;

// iOS moves the keyboard with the closing spring, whatever duration it reports.
// The toast starts a frame or two after the keyboard, so it needs a faster
// spring on the way up or the keyboard covers it.
const IOS_KEYBOARD_OPENING = { mass: 1, stiffness: 800, damping: 57 };
const IOS_KEYBOARD_CLOSING = { mass: 1, stiffness: 333, damping: 37 };

type Move = (to: number) => number;

const moveIn =
  (duration = MOVE_DURATION): Move =>
  (to) =>
    withTiming(to, { duration });

const moveWithSpring =
  (spring: typeof IOS_KEYBOARD_OPENING): Move =>
  (to) =>
    withSpring(to, { ...spring, overshootClamping: true });

interface ToastStackProps extends Pick<
  ToastProps,
  | 'types'
  | 'accentColors'
  | 'keyboardOffset'
  | 'avoidKeyboard'
  | 'toastStyle'
  | 'contentStyle'
  | 'titleStyle'
  | 'messageStyle'
  | 'titleNumberOfLines'
  | 'messageNumberOfLines'
  | 'animationConfig'
  | 'dismissLabel'
> {
  toasts: ToastEntry[];
  position: ToastPosition;
  offset: number;
  maxToasts: number;
  dismissible: boolean;
  duration: number;
  listeners: ToastListeners;
  palette: Palette;
  isScreenReaderOn: boolean;
  onDismiss: (key: number) => void;
  onRemove: (key: number) => void;
}

// the public type depends on which types the app has registered
const getTypeConfig = (
  types: ToastTypes | undefined,
  type: string
): ToastTypeConfig<unknown> | undefined =>
  (types as Record<string, ToastTypeConfig<unknown>> | undefined)?.[type];

// toasts are kept oldest first, so the newest one is drawn on top
const getStackIndex = (toasts: ToastEntry[], index: number): number =>
  toasts.slice(index + 1).filter((toast) => !toast.isLeaving).length;

export const ToastStack = ({
  toasts,
  position,
  offset,
  maxToasts,
  types,
  accentColors,
  keyboardOffset = 12,
  avoidKeyboard = true,
  ...itemProps
}: ToastStackProps) => {
  const [frontHeight, setFrontHeight] = useState<number>();
  const isAvoiding = position === 'bottom' && avoidKeyboard;

  const anchor = useRef<ComponentRef<typeof View>>(null);
  // react-native-web has no Keyboard.metrics
  const keyboardTop = useRef(Keyboard.metrics?.()?.screenY);
  const inset = useSharedValue(offset);
  const [initialOffset] = useState(offset);
  const isPlaced = useRef(false);

  const updateInset = useCallback(
    (move: Move): void => {
      const top = keyboardTop.current;
      if (!isAvoiding || top === undefined) {
        inset.value = move(offset);
        return;
      }
      // Measured rather than using the keyboard height: Android may already have
      // resized the parent, and the parent may not reach the screen edge.
      const liftAbove = (y: number): void => {
        inset.value = move(Math.max(offset, y - top + keyboardOffset));
      };
      if (Platform.OS === 'android') {
        // measureInWindow leaves out the status bar here, depending on the app's
        // edge-to-edge setting, while the keyboard position always includes it
        anchor.current?.measure((_x, _y, _width, _height, _pageX, pageY) =>
          liftAbove(pageY)
        );
      } else {
        anchor.current?.measureInWindow((_x, y) => liftAbove(y));
      }
    },
    [inset, isAvoiding, keyboardOffset, offset]
  );

  // the keyboard may have opened or closed while nothing was listening
  useEffect(() => {
    keyboardTop.current = isAvoiding
      ? Keyboard.metrics?.()?.screenY
      : undefined;
  }, [isAvoiding]);

  useEffect(() => {
    updateInset(moveIn(isPlaced.current ? undefined : 0));
    isPlaced.current = true;
    if (!isAvoiding) return;

    const isIOS = Platform.OS === 'ios';
    const handleShow = (event: KeyboardEvent): void => {
      keyboardTop.current = event.endCoordinates.screenY;
      updateInset(isIOS ? moveWithSpring(IOS_KEYBOARD_OPENING) : moveIn());
    };
    const handleHide = (): void => {
      keyboardTop.current = undefined;
      updateInset(isIOS ? moveWithSpring(IOS_KEYBOARD_CLOSING) : moveIn());
    };
    // Android only reports the keyboard once it has finished moving
    const subscriptions = [
      Keyboard.addListener(
        isIOS ? 'keyboardWillShow' : 'keyboardDidShow',
        handleShow
      ),
      Keyboard.addListener(
        isIOS ? 'keyboardWillHide' : 'keyboardDidHide',
        handleHide
      ),
    ];
    return () => subscriptions.forEach((subscription) => subscription.remove());
  }, [isAvoiding, updateInset]);

  const insetStyle = useAnimatedStyle(() =>
    position === 'bottom' ? { bottom: inset.value } : { top: inset.value }
  );

  return (
    <>
      {isAvoiding ? (
        <View
          ref={anchor}
          collapsable={false}
          onLayout={() => updateInset(moveIn(0))}
          style={styles.anchor}
        />
      ) : null}
      <Animated.View
        style={[styles.wrapper, { [position]: initialOffset }, insetStyle]}
        pointerEvents="box-none"
        testID={`toast-stack-${position}`}
      >
        <View style={[styles.stack, { height: frontHeight }]}>
          {toasts.map((toast, index) => {
            const stackIndex = getStackIndex(toasts, index);
            return (
              <ToastItem
                {...itemProps}
                key={toast.key}
                toast={toast}
                config={getTypeConfig(types, toast.type)}
                position={position}
                stackIndex={stackIndex}
                isOverflowing={stackIndex >= maxToasts}
                frontHeight={frontHeight}
                onFrontLayout={setFrontHeight}
                accentColor={
                  isIconType(toast.type)
                    ? accentColors?.[toast.type]
                    : undefined
                }
              />
            );
          })}
        </View>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  anchor: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 1,
    height: 0,
    pointerEvents: 'none',
  },
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    zIndex: 9999,
    // Android draws elevated siblings, such as buttons and headers, on top of
    // zIndex. There is no background here, so this adds no shadow.
    elevation: 9999,
  },
  stack: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    pointerEvents: 'box-none',
  },
});
