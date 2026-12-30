import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  AccessibilityInfo,
  AppState,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type AccessibilityActionEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { animateTo, getExit, resolveAnimationConfig } from './animations';
import { isIconType, type Palette } from './theme';
import { ToastIcon } from './ToastIcon';
import type {
  ToastEntry,
  ToastInfo,
  ToastListeners,
  ToastPosition,
  ToastProps,
  ToastTypeConfig,
} from './types';

// Animated.View's JSX type is a deeply recursive generic that causes TS2589
// under strict mode when combined with useAnimatedStyle return types.
// This alias accepts any props, permanently cutting off the recursive check.
const AnimatedView = Animated.View as ComponentType<any>;

const ENTRY_DISTANCE = 72;
const EXIT_DISTANCE = 96;

// lets the last fade-out frame render before the toast unmounts
const REMOVE_BUFFER = 40;

const BORDER_WIDTH = StyleSheet.hairlineWidth;
const BORDER_RADIUS = 14;

const STACK_PEEK = 9;
const STACK_SCALE_STEP = 0.05;

const TAP_SLOP = 8;
const SWIPE_DISTANCE = 30;
const SIDE_SWIPE_DISTANCE = 80;
const SWIPE_VELOCITY = 0.5;
const RESISTANCE = 0.2;

const getInfo = ({ id, type, title, message }: ToastEntry): ToastInfo => ({
  id,
  type,
  title,
  message,
});

interface ToastItemProps extends Pick<
  ToastProps,
  | 'toastStyle'
  | 'contentStyle'
  | 'titleStyle'
  | 'messageStyle'
  | 'titleNumberOfLines'
  | 'messageNumberOfLines'
  | 'animationConfig'
  | 'dismissLabel'
> {
  toast: ToastEntry;
  /** The app's own layout for this type. */
  config?: ToastTypeConfig<unknown>;
  /** 0 is the front toast */
  stackIndex: number;
  isOverflowing: boolean;
  frontHeight?: number;
  position: ToastPosition;
  palette: Palette;
  isScreenReaderOn: boolean;
  accentColor?: string;
  dismissible: boolean;
  /** Used when the toast has no duration of its own. */
  duration: number;
  listeners: ToastListeners;
  onFrontLayout: (height: number) => void;
  onDismiss: (key: number) => void;
  onRemove: (key: number) => void;
}

export const ToastItem = ({
  toast,
  config,
  stackIndex,
  isOverflowing,
  frontHeight,
  position,
  palette,
  isScreenReaderOn,
  accentColor,
  dismissible: defaultDismissible,
  duration: defaultDuration,
  listeners,
  onFrontLayout,
  onDismiss,
  onRemove,
  toastStyle,
  contentStyle: sharedContentStyle,
  titleStyle,
  messageStyle,
  titleNumberOfLines = 1,
  messageNumberOfLines = 3,
  animationConfig,
  dismissLabel = 'Dismiss',
}: ToastItemProps) => {
  const { key, revision, type, title, action, icon, isLeaving, content } =
    toast;
  const layout = typeof config === 'function' ? { render: config } : config;
  const isCustom = content !== undefined || layout !== undefined;
  const isUnknown = !isCustom && type !== 'default' && !isIconType(type);
  const message =
    toast.message || !isUnknown || !__DEV__
      ? toast.message
      : `Unknown toast type "${type}"`;
  const duration = toast.duration ?? defaultDuration;
  const dismissible = toast.dismissible ?? defaultDismissible;
  const { width: windowWidth } = useWindowDimensions();
  const isFront = stackIndex === 0;
  // points away from the screen edge the toasts are attached to
  const inward = position === 'top' ? 1 : -1;
  // fixed at mount: an inline animationConfig is a new object on every render
  const [animation] = useState(() =>
    resolveAnimationConfig(animationConfig, toast.animationConfig)
  );

  const translateY = useSharedValue(-ENTRY_DISTANCE * inward);
  const translateX = useSharedValue(0);
  const opacity = useSharedValue(0);
  const depth = useSharedValue(stackIndex);
  const height = useSharedValue<number | null>(null);
  const [naturalHeight, setNaturalHeight] = useState<number>();

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // undefined while the countdown is paused
  const startedAt = useRef<number>(undefined);
  const remaining = useRef(duration);
  const swipeAxis = useRef<'x' | 'y' | null>(null);
  // -1 or 1 when the toast was swiped off to that side
  const exitSide = useRef(0);
  const isHeld = useRef(false);
  const isInBackground = useRef(AppState.currentState === 'background');
  const isDismissed = useRef(false);
  const shownRevision = useRef<number>(undefined);

  // reaching a button with a screen reader can take longer than any duration
  const waitsForAction = isScreenReaderOn && action !== undefined;

  // the gesture handlers below are created once and read current props from here
  const latest = useRef({
    toast,
    dismissible,
    inward,
    listeners,
    waitsForAction,
  });
  useEffect(() => {
    latest.current = { toast, dismissible, inward, listeners, waitsForAction };
  });

  const dismiss = (): void => {
    if (isDismissed.current) return;
    isDismissed.current = true;
    clearTimeout(timer.current);
    onDismiss(key);
  };

  const press = (): void => {
    if (isDismissed.current) return;
    const { toast: current, listeners: shared } = latest.current;
    current.onPress?.();
    shared.onPress?.(getInfo(current));
    dismiss();
  };

  const pressAction = (): void => {
    if (isDismissed.current) return;
    action?.onPress();
    dismiss();
  };

  const startCountdown = (): void => {
    clearTimeout(timer.current);
    if (
      isDismissed.current ||
      isHeld.current ||
      isInBackground.current ||
      latest.current.waitsForAction
    ) {
      return;
    }
    // setTimeout treats Infinity as 0
    if (!Number.isFinite(remaining.current)) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(dismiss, remaining.current);
  };

  const pauseCountdown = (): void => {
    clearTimeout(timer.current);
    if (startedAt.current === undefined) return;
    remaining.current = Math.max(
      0,
      remaining.current - (Date.now() - startedAt.current)
    );
    startedAt.current = undefined;
  };

  const release = (): void => {
    isHeld.current = false;
    if (isDismissed.current) return;
    translateX.value = animateTo(0, animation.enter);
    translateY.value = animateTo(0, animation.enter);
    startCountdown();
  };

  // Created once: PanResponder keeps the gesture state in its closure, so
  // recreating it on a re-render would drop a drag that is in progress.
  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // lets a swipe that starts on the action button still move the toast
      onMoveShouldSetPanResponder: (_, { dx, dy }) =>
        Math.hypot(dx, dy) > TAP_SLOP,
      onPanResponderGrant: () => {
        isHeld.current = true;
        swipeAxis.current = null;
        if (!isDismissed.current) pauseCountdown();
      },
      onPanResponderMove: (_, { dx, dy }) => {
        if (isDismissed.current) return;
        const { inward: direction, dismissible: canSwipe } = latest.current;

        // locked to one axis so a swipe never drags the card diagonally
        if (swipeAxis.current === null && Math.hypot(dx, dy) > TAP_SLOP) {
          swipeAxis.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        }
        if (swipeAxis.current === 'x') {
          translateX.value = canSwipe ? dx : dx * RESISTANCE;
        } else if (swipeAxis.current === 'y') {
          const isOutward = dy * direction < 0;
          translateY.value = isOutward && canSwipe ? dy : dy * RESISTANCE;
        }
      },
      onPanResponderRelease: (_, { dx, dy, vx, vy }) => {
        if (swipeAxis.current === null) {
          press();
          return;
        }

        const { inward: direction, dismissible: canSwipe } = latest.current;
        const isSideways = swipeAxis.current === 'x';
        const side = Math.sign(dx);
        const distance = isSideways ? Math.abs(dx) : -dy * direction;
        const velocity = isSideways ? vx * side : -vy * direction;
        const isSwipe =
          distance > (isSideways ? SIDE_SWIPE_DISTANCE : SWIPE_DISTANCE) ||
          (distance > TAP_SLOP && velocity > SWIPE_VELOCITY);

        if (canSwipe && isSwipe) {
          exitSide.current = isSideways ? side : 0;
          dismiss();
        } else {
          release();
        }
      },
      onPanResponderTerminate: release,
    })
  );

  useEffect(() => {
    translateY.value = animateTo(0, animation.enter);
    opacity.value = withTiming(1, { duration: animation.fadeInDuration });
    // mount only: re-running would restart the entry animation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label =
    toast.accessibilityLabel ??
    [isIconType(type) ? type : null, title, message].filter(Boolean).join(', ');

  useEffect(() => {
    remaining.current = duration;
    startedAt.current = undefined;
    startCountdown();

    let isCurrent = true;
    // Android's "time to take action" setting
    if (Platform.OS === 'android' && Number.isFinite(duration)) {
      AccessibilityInfo.getRecommendedTimeoutMillis(duration).then(
        (recommended) => {
          if (!isCurrent || recommended <= duration) return;
          pauseCountdown();
          remaining.current += recommended - duration;
          startCountdown();
        }
      );
    }

    // accessibilityLiveRegion covers Android and web but does nothing on iOS
    if (Platform.OS === 'ios' && label) {
      AccessibilityInfo.announceForAccessibility(label);
    }
    // StrictMode runs this effect twice on mount
    if (shownRevision.current !== revision) {
      shownRevision.current = revision;
      toast.onShow?.();
      listeners.onShow?.(getInfo(toast));
    }

    return () => {
      isCurrent = false;
      clearTimeout(timer.current);
    };
    // the countdown restarts only when the toast is shown or updated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]);

  useEffect(() => {
    pauseCountdown();
    startCountdown();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waitsForAction]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      // iOS is briefly 'inactive' for things like Control Center, with the toast
      // still in view
      if (state === 'inactive') return;
      isInBackground.current = state === 'background';
      if (isInBackground.current) pauseCountdown();
      else startCountdown();
    });
    return () => subscription.remove();
    // the countdown functions only use refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (__DEV__ && isUnknown) {
      // eslint-disable-next-line no-console
      console.warn(
        `[react-native-toastfx] No layout for toast type "${type}". Add it to the \`types\` prop of every <Toast />, including the ones inside modals.`
      );
    }
  }, [isUnknown, type]);

  useEffect(() => {
    if (isOverflowing) dismiss();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOverflowing]);

  useEffect(() => {
    depth.value = withSpring(stackIndex, animation.stackSpring);
  }, [stackIndex, animation, depth]);

  useEffect(() => {
    if (isFront && !isLeaving && naturalHeight) onFrontLayout(naturalHeight);
  }, [isFront, isLeaving, naturalHeight, onFrontLayout]);

  // cards behind take the front card's height, otherwise a taller one sticks out
  const targetHeight = isFront ? naturalHeight : frontHeight;
  useEffect(() => {
    if (!targetHeight) return;
    height.value =
      height.value === null
        ? targetHeight
        : withSpring(targetHeight, animation.stackSpring);
  }, [targetHeight, animation, height]);

  useEffect(() => {
    if (!isLeaving) return;
    isDismissed.current = true;
    clearTimeout(timer.current);
    toast.onDismiss?.();
    listeners.onDismiss?.(getInfo(toast));

    const exit = getExit(animation);
    opacity.value = withTiming(0, {
      duration: animation.fadeOutDuration,
      easing: Easing.out(Easing.quad),
    });
    // toasts behind the front one fade in place instead of sliding through it
    if (exitSide.current !== 0) {
      translateX.value = animateTo(exitSide.current * windowWidth, exit);
    } else if (isFront) {
      translateY.value = animateTo(-EXIT_DISTANCE * inward, exit);
    }

    const removeTimer = setTimeout(
      () => onRemove(key),
      animation.fadeOutDuration + REMOVE_BUFFER
    );
    return () => clearTimeout(removeTimer);
    // a toast arriving mid-exit changes isFront and must not restart the exit
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLeaving]);

  const cardStyle = useAnimatedStyle(() => ({
    ...(height.value === null ? {} : { height: height.value }),
    opacity: opacity.value,
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value + depth.value * STACK_PEEK * inward },
      { scale: 1 - depth.value * STACK_SCALE_STEP },
    ],
  }));

  const fadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(depth.value, [0, 0.8], [1, 0], Extrapolation.CLAMP),
  }));

  const { borderWidth = BORDER_WIDTH, borderRadius = BORDER_RADIUS } =
    StyleSheet.flatten([toastStyle, layout?.style, toast.style]) ?? {};

  const handleContentLayout = ({ nativeEvent }: LayoutChangeEvent): void => {
    setNaturalHeight(nativeEvent.layout.height + 2 * borderWidth);
  };

  const isPressable =
    dismissible ||
    toast.onPress !== undefined ||
    listeners.onPress !== undefined;

  const handleAccessibilityAction = ({
    nativeEvent,
  }: AccessibilityActionEvent): void => {
    if (nativeEvent.actionName === 'dismiss') dismiss();
    else press();
  };

  return (
    <AnimatedView
      onAccessibilityEscape={dismissible ? dismiss : undefined}
      {...(isPressable && panResponder.panHandlers)}
      testID={content !== undefined ? 'toast-custom' : `toast-${type}`}
      style={[
        styles.card,
        position === 'top' ? styles.cardTop : styles.cardBottom,
        { backgroundColor: palette.surface, borderColor: palette.border },
        toastStyle,
        layout?.style,
        toast.style,
        isFront && !isLeaving ? styles.interactive : styles.inert,
        cardStyle,
      ]}
    >
      <View style={[styles.clip, { borderRadius }]}>
        <AnimatedView
          onLayout={handleContentLayout}
          style={[
            isCustom
              ? null
              : [styles.content, sharedContentStyle, toast.contentStyle],
            fadeStyle,
          ]}
        >
          {isCustom ? (
            <View style={styles.custom} accessibilityLiveRegion="polite">
              {content === undefined && layout
                ? layout.render({
                    id: toast.id,
                    type,
                    title,
                    message,
                    action,
                    icon,
                    trailing: toast.trailing,
                    props: toast.props,
                    dismiss,
                  })
                : typeof content === 'function'
                  ? content({ id: toast.id, dismiss })
                  : content}
            </View>
          ) : (
            <>
              {/* grouped apart from the button, which a screen reader must reach */}
              <View
                accessible
                accessibilityRole="alert"
                accessibilityLiveRegion="polite"
                accessibilityLabel={label}
                accessibilityActions={[
                  ...(isPressable ? [{ name: 'activate' }] : []),
                  ...(dismissible
                    ? [{ name: 'dismiss', label: dismissLabel }]
                    : []),
                ]}
                onAccessibilityAction={handleAccessibilityAction}
                style={[styles.body, title ? styles.bodyWithTitle : null]}
              >
                {icon === undefined && isIconType(type) ? (
                  <ToastIcon
                    type={type}
                    color={accentColor ?? palette.accent[type]}
                  />
                ) : (
                  icon
                )}
                <View style={styles.text}>
                  {title ? (
                    <Text
                      style={[
                        styles.title,
                        { color: palette.primaryText },
                        titleStyle,
                        toast.titleStyle,
                      ]}
                      numberOfLines={
                        toast.titleNumberOfLines ?? titleNumberOfLines
                      }
                    >
                      {title}
                    </Text>
                  ) : null}
                  <Text
                    style={[
                      styles.message,
                      {
                        color: title
                          ? palette.secondaryText
                          : palette.primaryText,
                      },
                      messageStyle,
                      toast.messageStyle,
                    ]}
                    numberOfLines={
                      toast.messageNumberOfLines ?? messageNumberOfLines
                    }
                  >
                    {message}
                  </Text>
                </View>
              </View>

              {toast.trailing}

              {action ? (
                <Pressable
                  onPress={pressAction}
                  accessibilityRole="button"
                  hitSlop={8}
                  style={({ pressed }) => [
                    styles.action,
                    { backgroundColor: palette.button },
                    pressed && styles.actionPressed,
                  ]}
                >
                  <Text
                    style={[styles.actionLabel, { color: palette.primaryText }]}
                    numberOfLines={1}
                  >
                    {action.label}
                  </Text>
                </Pressable>
              ) : null}
            </>
          )}
        </AnimatedView>
      </View>
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderRadius: BORDER_RADIUS,
    borderWidth: BORDER_WIDTH,
    boxShadow:
      '0px 1px 2px rgba(0, 0, 0, 0.06), 0px 6px 20px rgba(0, 0, 0, 0.10)',
    // on web, selecting text while dragging cancels the gesture
    userSelect: 'none',
  },
  // scaling from the inner edge keeps the visible strip of each card even
  cardTop: {
    top: 0,
    transformOrigin: '50% 100%',
  },
  cardBottom: {
    bottom: 0,
    transformOrigin: '50% 0%',
  },
  // not 'box-none': animated views write styles inline on web, where it is
  // invalid CSS and would leave a previous 'none' in place
  interactive: {
    pointerEvents: 'auto',
  },
  inert: {
    pointerEvents: 'none',
  },
  clip: {
    flexShrink: 1,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 52,
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 12,
  },
  custom: {
    width: '100%',
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  // lines the icon up with the title instead of the middle of the card
  bodyWithTitle: {
    alignItems: 'flex-start',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 15,
    lineHeight: 20,
    fontWeight: '600',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
  },
  action: {
    maxWidth: 120,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  actionPressed: {
    opacity: 0.6,
  },
  actionLabel: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '600',
  },
});
