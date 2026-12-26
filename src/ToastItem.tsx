import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  AccessibilityInfo,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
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
import { resolveAnimationConfig } from './animations';
import type { Palette } from './theme';
import { ToastIcon } from './ToastIcon';
import type { ToastEntry, ToastPosition, ToastProps } from './types';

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
const SWIPE_VELOCITY = 0.5;
const INWARD_RESISTANCE = 0.2;

interface ToastItemProps extends Pick<
  ToastProps,
  'toastStyle' | 'titleStyle' | 'messageStyle' | 'animationConfig'
> {
  toast: ToastEntry;
  /** 0 is the front toast */
  stackIndex: number;
  isOverflowing: boolean;
  frontHeight?: number;
  position: ToastPosition;
  palette: Palette;
  accentColor?: string;
  dismissible: boolean;
  onFrontLayout: (height: number) => void;
  onDismiss: (key: number) => void;
  onRemove: (key: number) => void;
}

export const ToastItem = ({
  toast,
  stackIndex,
  isOverflowing,
  frontHeight,
  position,
  palette,
  accentColor,
  dismissible,
  onFrontLayout,
  onDismiss,
  onRemove,
  toastStyle,
  titleStyle,
  messageStyle,
  animationConfig,
}: ToastItemProps) => {
  const { key, revision, type, title, message, action, icon, isLeaving } =
    toast;
  const isFront = stackIndex === 0;
  // points away from the screen edge the toasts are attached to
  const inward = position === 'top' ? 1 : -1;
  // fixed at mount: an inline animationConfig is a new object on every render
  const [animation] = useState(() => resolveAnimationConfig(animationConfig));

  const translateY = useSharedValue(-ENTRY_DISTANCE * inward);
  const opacity = useSharedValue(0);
  const depth = useSharedValue(stackIndex);
  const height = useSharedValue<number | null>(null);
  const [naturalHeight, setNaturalHeight] = useState<number>();

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const startedAt = useRef(0);
  const remaining = useRef(toast.duration);
  const isHeld = useRef(false);
  const isDismissed = useRef(false);

  // the gesture handlers below are created once and read current props from here
  const latest = useRef({ toast, dismissible, inward });
  useEffect(() => {
    latest.current = { toast, dismissible, inward };
  });

  const dismiss = (): void => {
    if (isDismissed.current) return;
    isDismissed.current = true;
    clearTimeout(timer.current);
    onDismiss(key);
  };

  const press = (): void => {
    if (isDismissed.current) return;
    latest.current.toast.onPress?.();
    dismiss();
  };

  const pressAction = (): void => {
    if (isDismissed.current) return;
    action?.onPress();
    dismiss();
  };

  const startCountdown = (): void => {
    clearTimeout(timer.current);
    // setTimeout treats Infinity as 0
    if (!Number.isFinite(remaining.current)) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(dismiss, remaining.current);
  };

  const pauseCountdown = (): void => {
    clearTimeout(timer.current);
    remaining.current = Math.max(
      0,
      remaining.current - (Date.now() - startedAt.current)
    );
  };

  const release = (): void => {
    isHeld.current = false;
    if (isDismissed.current) return;
    translateY.value = withSpring(0, animation.entrySpring);
    startCountdown();
  };

  // Created once: PanResponder keeps the gesture state in its closure, so
  // recreating it on a re-render would drop a drag that is in progress.
  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      // lets a swipe that starts on the action button still move the toast
      onMoveShouldSetPanResponder: (_, { dy }) => Math.abs(dy) > TAP_SLOP,
      onPanResponderGrant: () => {
        isHeld.current = true;
        if (!isDismissed.current) pauseCountdown();
      },
      onPanResponderMove: (_, { dy }) => {
        if (isDismissed.current) return;
        const isOutward = dy * latest.current.inward < 0;
        translateY.value =
          isOutward && latest.current.dismissible ? dy : dy * INWARD_RESISTANCE;
      },
      onPanResponderRelease: (_, { dx, dy, vy }) => {
        const { inward: direction, dismissible: canSwipe } = latest.current;
        const distance = -dy * direction;
        const velocity = -vy * direction;
        const isTap = Math.hypot(dx, dy) < TAP_SLOP;
        const isSwipe =
          canSwipe &&
          (distance > SWIPE_DISTANCE ||
            (distance > TAP_SLOP && velocity > SWIPE_VELOCITY));

        if (isTap) {
          press();
        } else if (isSwipe) {
          dismiss();
        } else {
          release();
        }
      },
      onPanResponderTerminate: release,
    })
  );

  useEffect(() => {
    translateY.value = withSpring(0, animation.entrySpring);
    opacity.value = withTiming(1, { duration: animation.fadeInDuration });
    // mount only: re-running would restart the entry animation
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const label = [type, title, message].filter(Boolean).join(', ');

  useEffect(() => {
    remaining.current = toast.duration;
    startedAt.current = Date.now();
    if (!isHeld.current) startCountdown();
    // accessibilityLiveRegion covers Android and web but does nothing on iOS
    if (Platform.OS === 'ios')
      AccessibilityInfo.announceForAccessibility(label);

    return () => clearTimeout(timer.current);
    // the countdown restarts only when the toast is shown or updated
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revision]);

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

    const timing = {
      duration: animation.fadeOutDuration,
      easing: Easing.out(Easing.quad),
    };
    opacity.value = withTiming(0, timing);
    // toasts behind the front one fade in place instead of sliding through it
    if (isFront) translateY.value = withTiming(-EXIT_DISTANCE * inward, timing);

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
      { translateY: translateY.value + depth.value * STACK_PEEK * inward },
      { scale: 1 - depth.value * STACK_SCALE_STEP },
    ],
  }));

  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(depth.value, [0, 0.8], [1, 0], Extrapolation.CLAMP),
  }));

  const { borderWidth = BORDER_WIDTH, borderRadius = BORDER_RADIUS } =
    StyleSheet.flatten(toastStyle) ?? {};

  const handleContentLayout = ({ nativeEvent }: LayoutChangeEvent): void => {
    setNaturalHeight(nativeEvent.layout.height + 2 * borderWidth);
  };

  const isPressable = dismissible || toast.onPress !== undefined;

  return (
    <AnimatedView
      {...(isPressable && panResponder.panHandlers)}
      testID={`toast-${type}`}
      style={[
        styles.card,
        position === 'top' ? styles.cardTop : styles.cardBottom,
        { backgroundColor: palette.surface, borderColor: palette.border },
        toastStyle,
        isFront && !isLeaving ? styles.interactive : styles.inert,
        cardStyle,
      ]}
    >
      <View style={[styles.clip, { borderRadius }]}>
        <AnimatedView
          onLayout={handleContentLayout}
          style={[styles.content, contentStyle]}
        >
          {/* grouped apart from the button, which a screen reader must reach */}
          <View
            accessible
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
            accessibilityLabel={label}
            accessibilityActions={isPressable ? ACTIVATE : undefined}
            onAccessibilityAction={press}
            style={[styles.body, title ? styles.bodyWithTitle : null]}
          >
            {icon === undefined ? (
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
                  ]}
                  numberOfLines={1}
                >
                  {title}
                </Text>
              ) : null}
              <Text
                style={[
                  styles.message,
                  {
                    color: title ? palette.secondaryText : palette.primaryText,
                  },
                  messageStyle,
                ]}
                numberOfLines={3}
              >
                {message}
              </Text>
            </View>
          </View>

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
        </AnimatedView>
      </View>
    </AnimatedView>
  );
};

const ACTIVATE = [{ name: 'activate' }];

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
