import { useEffect, useRef, useState, type ComponentType } from 'react';
import { PanResponder, Platform, StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  LinearTransition,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { resolveAnimationConfig } from './animations';
import type { ToastEntry, ToastProps, ToastType } from './types';

// Animated.View's JSX type is a deeply recursive generic that causes TS2589
// under strict mode when combined with useAnimatedStyle return types.
// This alias accepts any props, permanently cutting off the recursive check.
const AnimatedView = Animated.View as ComponentType<any>;

const HIDDEN_OFFSET = -120;

// lets the last fade-out frame render before the toast unmounts
const UNMOUNT_BUFFER = 40;

const TAP_SLOP = 8;
const SWIPE_DISTANCE = 30;
const SWIPE_VELOCITY = 0.5;
const DOWNWARD_RESISTANCE = 0.2;

const FRONT = { opacity: 1, scale: 1 };
const MIDDLE = { opacity: 0.55, scale: 0.95 };
const BACK = { opacity: 0.25, scale: 0.9 };

const getStackStyle = (stackIndex: number) => {
  if (stackIndex === 0) return FRONT;
  return stackIndex === 1 ? MIDDLE : BACK;
};

const TOAST_THEME: Record<
  ToastType,
  { defaultTitle: string; accent: string; background: string; icon: string }
> = {
  success: {
    defaultTitle: 'Success',
    accent: '#22c55e',
    background: '#0f1a13',
    icon: '✓',
  },
  error: {
    defaultTitle: 'Error',
    accent: '#ef4444',
    background: '#1a0f0f',
    icon: '✕',
  },
  warning: {
    defaultTitle: 'Warning',
    accent: '#f59e0b',
    background: '#1a160a',
    icon: '!',
  },
};

interface ToastItemProps extends Pick<
  ToastProps,
  'titleStyle' | 'messageStyle' | 'animationConfig' | 'dismissible'
> {
  toast: ToastEntry;
  stackIndex: number;
  onHide: (id: number) => void;
}

export const ToastItem = ({
  toast,
  stackIndex,
  onHide,
  titleStyle,
  messageStyle,
  animationConfig,
  dismissible = true,
}: ToastItemProps) => {
  const { accent, background, defaultTitle, icon } = TOAST_THEME[toast.type];
  // fixed at mount: an inline animationConfig is a new object on every render
  const [animation] = useState(() => resolveAnimationConfig(animationConfig));
  const stack = getStackStyle(stackIndex);

  const [layoutTransition] = useState(() =>
    LinearTransition.duration(animation.stackShiftDuration)
  );

  const translateY = useSharedValue(HIDDEN_OFFSET);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.85);
  const progress = useSharedValue(100);
  const iconScale = useSharedValue(0);
  const iconRotate = useSharedValue(-30);
  const stackOpacity = useSharedValue(stack.opacity);
  const stackScale = useSharedValue(stack.scale);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const startedAt = useRef(0);
  const remaining = useRef(toast.duration);
  const isDismissing = useRef(false);

  const dismiss = (): void => {
    if (isDismissing.current) return;
    isDismissing.current = true;
    clearTimeout(timer.current);

    const { exitSpring, fadeOutDuration } = animation;
    translateY.value = withSpring(HIDDEN_OFFSET, exitSpring);
    opacity.value = withTiming(0, { duration: fadeOutDuration });
    scale.value = withTiming(0.88, { duration: fadeOutDuration });
    timer.current = setTimeout(
      () => onHide(toast.id),
      fadeOutDuration + UNMOUNT_BUFFER
    );
  };

  const startCountdown = (): void => {
    startedAt.current = Date.now();
    progress.value = withTiming(0, {
      duration: remaining.current,
      easing: Easing.linear,
    });
    timer.current = setTimeout(dismiss, remaining.current);
  };

  const pauseCountdown = (): void => {
    clearTimeout(timer.current);
    cancelAnimation(progress);
    remaining.current = Math.max(
      0,
      remaining.current - (Date.now() - startedAt.current)
    );
  };

  const release = (): void => {
    if (isDismissing.current) return;
    translateY.value = withSpring(0, animation.entrySpring);
    startCountdown();
  };

  // Created once: PanResponder keeps the gesture state in its closure, so
  // recreating it on a re-render would drop a drag that is in progress.
  const [panResponder] = useState(() =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        if (!isDismissing.current) pauseCountdown();
      },
      onPanResponderMove: (_, { dy }) => {
        if (isDismissing.current) return;
        translateY.value = dy < 0 ? dy : dy * DOWNWARD_RESISTANCE;
      },
      onPanResponderRelease: (_, { dx, dy, vy }) => {
        const isTap = Math.hypot(dx, dy) < TAP_SLOP;
        const isSwipeUp =
          dy < -SWIPE_DISTANCE || (dy < -TAP_SLOP && vy < -SWIPE_VELOCITY);
        if (isTap || isSwipeUp) {
          dismiss();
        } else {
          release();
        }
      },
      onPanResponderTerminate: release,
    })
  );

  useEffect(() => {
    const { iconSpring } = animation;
    // slightly more damping so the icon does not wobble twice; skipped for
    // duration-based springs, which cannot be combined with damping
    const settleSpring =
      iconSpring.damping === undefined
        ? iconSpring
        : { ...iconSpring, damping: iconSpring.damping + 2 };

    translateY.value = withSpring(0, animation.entrySpring);
    opacity.value = withTiming(1, {
      duration: animation.fadeInDuration,
      easing: Easing.out(Easing.quad),
    });
    scale.value = withSpring(1, animation.scaleSpring);
    iconScale.value = withSequence(
      withSpring(1.3, iconSpring),
      withSpring(1, settleSpring)
    );
    iconRotate.value = withSpring(0, iconSpring);
    startCountdown();

    return () => clearTimeout(timer.current);
    // mount only: re-running would restart the entry animation and the countdown
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stackOpacity.value = withTiming(stack.opacity, {
      duration: animation.stackShiftDuration,
    });
    stackScale.value = withSpring(stack.scale, animation.stackSpring);
  }, [stack, animation, stackOpacity, stackScale]);

  const containerStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { scale: scale.value * stackScale.value },
    ],
    opacity: opacity.value * stackOpacity.value,
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value}%`,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: iconScale.value },
      { rotate: `${iconRotate.value}deg` },
    ],
  }));

  return (
    // Layout transitions animate the transform, so they need their own view:
    // on the toast itself they would clash with containerStyle.
    <AnimatedView
      layout={layoutTransition}
      style={stackIndex === 0 ? styles.interactive : styles.inert}
    >
      <AnimatedView
        {...(dismissible && panResponder.panHandlers)}
        style={[
          styles.container,
          { backgroundColor: background },
          containerStyle,
        ]}
      >
        {/* clipping sits on an inner view because iOS clips the shadow otherwise */}
        <View style={styles.clip}>
          <View style={[styles.border, { borderColor: `${accent}55` }]} />

          <View style={styles.card}>
            <View style={[styles.accentBar, { backgroundColor: accent }]} />

            <AnimatedView
              style={[
                styles.iconWrapper,
                { backgroundColor: `${accent}22` },
                iconStyle,
              ]}
            >
              <Text style={[styles.icon, { color: accent }]}>{icon}</Text>
            </AnimatedView>

            <View style={styles.textContent}>
              <Text
                style={[styles.title, { color: accent }, titleStyle]}
                numberOfLines={1}
              >
                {toast.title || defaultTitle}
              </Text>
              <Text style={[styles.message, messageStyle]} numberOfLines={2}>
                {toast.message}
              </Text>
            </View>
          </View>

          <View style={styles.progressTrack}>
            <AnimatedView
              style={[
                styles.progressBar,
                { backgroundColor: accent },
                progressStyle,
              ]}
            />
          </View>
        </View>
      </AnimatedView>
    </AnimatedView>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    borderRadius: 16,
    // on web, selecting text while dragging cancels the gesture
    userSelect: 'none',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.45,
        shadowRadius: 20,
      },
      android: { elevation: 12 },
    }),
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
    borderRadius: 16,
    overflow: 'hidden',
  },
  border: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
    borderWidth: 1,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
  },
  accentBar: {
    width: 3,
    height: 36,
    borderRadius: 99,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 16,
    fontWeight: '700',
  },
  textContent: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  message: {
    fontSize: 14,
    color: '#e2e8f0',
    fontWeight: '400',
    lineHeight: 19,
  },
  progressTrack: {
    height: 3,
    backgroundColor: '#ffffff12',
    width: '100%',
  },
  progressBar: {
    height: '100%',
    borderRadius: 99,
  },
});
