import type { StyleProp, TextStyle } from 'react-native';
import type { WithSpringConfig } from 'react-native-reanimated';

export type ToastType = 'success' | 'warning' | 'error';

export interface ToastOptions {
  /** Falls back to the type label ("Success", "Error", "Warning") */
  title?: string;
  message: string;
  /** Auto-dismiss time in ms (default: 4000) */
  duration?: number;
}

export interface ToastPayload {
  type: ToastType;
  title?: string;
  message: string;
  duration: number;
}

export interface ToastEntry extends ToastPayload {
  id: number;
}

export interface ToastAnimationConfig {
  /** Slide-in from top. Lower damping = bouncier. (default: { damping: 16, stiffness: 180, mass: 0.8 }) */
  entrySpring?: WithSpringConfig;
  /** Slide-out to top on dismiss. (default: { damping: 18, stiffness: 200 }) */
  exitSpring?: WithSpringConfig;
  /** Scale punch on entry. (default: { damping: 14, stiffness: 200 }) */
  scaleSpring?: WithSpringConfig;
  /** Scale shift when toasts stack behind each other. (default: { damping: 14, stiffness: 180 }) */
  stackSpring?: WithSpringConfig;
  /** Icon pop/bounce on entry. (default: { damping: 10, stiffness: 200 }) */
  iconSpring?: WithSpringConfig;
  /** Fade-in duration on entry in ms. (default: 250) */
  fadeInDuration?: number;
  /** Fade-out + scale-out duration on dismiss in ms. (default: 280) */
  fadeOutDuration?: number;
  /** Stack opacity shift duration in ms. (default: 300) */
  stackShiftDuration?: number;
}

export interface ToastProps {
  /** Override style for the title text across all toasts */
  titleStyle?: StyleProp<TextStyle>;
  /** Override style for the message text across all toasts */
  messageStyle?: StyleProp<TextStyle>;
  /**
   * Distance from the top of the parent to the first toast.
   * Defaults to 60 on iOS and the status bar height + 16 on Android.
   *
   * @example
   * <Toast topOffset={useSafeAreaInsets().top + 8} />
   */
  topOffset?: number;
  /** Dismiss the front toast by tapping it or swiping it up. (default: true) */
  dismissible?: boolean;
  /**
   * Full control over spring physics and timing durations.
   * Use `TOAST_ANIMATION_PRESETS` for ready-made options, or build your own.
   *
   * @example
   * <Toast animationConfig={TOAST_ANIMATION_PRESETS.bouncy} />
   * <Toast animationConfig={{ entrySpring: { damping: 6, stiffness: 120 }, fadeInDuration: 150 }} />
   */
  animationConfig?: ToastAnimationConfig;
}
