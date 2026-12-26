import type { ComponentType, ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import type { WithSpringConfig } from 'react-native-reanimated';

export type ToastType =
  'default' | 'success' | 'error' | 'warning' | 'info' | 'loading';

/** Types that come with an icon. */
export type ToastIconType = Exclude<ToastType, 'default'>;

export type ToastPosition = 'top' | 'bottom';

export interface ToastAction {
  label: string;
  /** The toast is dismissed after this runs. */
  onPress: () => void;
}

export interface ToastOptions {
  /** Reuse an id to update a visible toast instead of adding another one. */
  id?: string;
  /** Shown above the message. Leave it out for a single-line toast. */
  title?: string;
  message: string;
  /** Auto-dismiss time in ms. Use `Infinity` to keep it open. (default: 4000, loading: Infinity) */
  duration?: number;
  /** Button on the right, for example "Undo". */
  action?: ToastAction;
  /** Replaces the built-in icon. Pass `null` for no icon. */
  icon?: ReactNode;
  /** Overrides the `position` of `<Toast />` for this toast. */
  position?: ToastPosition;
  /** Style for this card, on top of `toastStyle`. */
  style?: StyleProp<ViewStyle>;
  /** Runs when the toast is tapped, before it is dismissed. */
  onPress?: () => void;
  /** Runs once when the toast starts to leave, whatever the reason. */
  onDismiss?: () => void;
}

/** A message, or an object when you need more than a message. */
export type ToastInput = string | ToastOptions;

export interface ToastPromiseMessages<T> {
  loading: ToastInput;
  success: ToastInput | ((value: T) => ToastInput);
  error: ToastInput | ((error: unknown) => ToastInput);
}

export interface CustomToastHelpers {
  id: string;
  dismiss: () => void;
}

export type CustomToastContent =
  ReactNode | ((helpers: CustomToastHelpers) => ReactNode);

export interface CustomToastOptions extends Pick<
  ToastOptions,
  'id' | 'duration' | 'position' | 'style' | 'onPress' | 'onDismiss'
> {
  /** What iOS screen readers announce, since custom content has no message. */
  accessibilityLabel?: string;
}

export interface ToastPayload extends ToastOptions {
  /** Set for `toast.custom`, and rendered instead of the icon and text. */
  content?: CustomToastContent;
  accessibilityLabel?: string;
  id: string;
  type: ToastType;
  duration: number;
}

export interface ToastEntry extends ToastPayload {
  /** Unique per card, unlike `id`, which can be reused while an old card is leaving. */
  key: number;
  /** Changes when the toast is updated in place. */
  revision: number;
  isLeaving: boolean;
}

export interface ToastAnimationConfig {
  /** Slide-in. Lower damping = bouncier. (default: { damping: 30, stiffness: 240, mass: 0.9 }) */
  entrySpring?: WithSpringConfig;
  /** Movement of toasts within the stack. (default: { damping: 30, stiffness: 240, mass: 0.9 }) */
  stackSpring?: WithSpringConfig;
  /** Fade-in duration in ms. (default: 180) */
  fadeInDuration?: number;
  /** Fade-out and slide-out duration in ms. (default: 200) */
  fadeOutDuration?: number;
}

export interface ToastProps {
  /** (default: 'top') */
  position?: ToastPosition;
  /**
   * Distance from the screen edge. A number applies to `position`; use an object
   * to set both edges.
   *
   * @example
   * <Toast offset={useSafeAreaInsets().top + 8} />
   */
  offset?: number | { top?: number; bottom?: number };
  /**
   * Shows toasts above modals and native sheets on iOS. Pass
   * `FullWindowOverlay` from react-native-screens. Ignored on other platforms.
   */
  overlay?: ComponentType<{ children: ReactNode }>;
  /** Follows the device appearance by default. (default: 'system') */
  theme?: 'system' | 'light' | 'dark';
  /** Toasts kept in the stack. The oldest leaves when there are more. (default: 3) */
  maxToasts?: number;
  /** Dismiss the front toast by tapping it, or swiping it sideways or to the edge. (default: true) */
  dismissible?: boolean;
  /** Icon colors, for example to match your brand. */
  accentColors?: Partial<Record<ToastIconType, string>>;
  /** Style for the card, such as backgroundColor or borderRadius. */
  toastStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  messageStyle?: StyleProp<TextStyle>;
  /**
   * Use `TOAST_ANIMATION_PRESETS` for ready-made options, or build your own.
   *
   * @example
   * <Toast animationConfig={TOAST_ANIMATION_PRESETS.snappy} />
   */
  animationConfig?: ToastAnimationConfig;
}
