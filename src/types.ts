import type { ComponentType, ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import type {
  WithSpringConfig,
  WithTimingConfig,
} from 'react-native-reanimated';
import type { CustomToastTypes } from './index';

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
  /** Auto-dismiss time in ms. Use `Infinity` to keep it open. (default: from `<Toast />`, loading: Infinity) */
  duration?: number;
  /** Button on the right, for example "Undo". */
  action?: ToastAction;
  /** Replaces the built-in icon. Pass `null` for no icon. */
  icon?: ReactNode;
  /** Overrides the `position` of `<Toast />` for this toast. */
  position?: ToastPosition;
  /**
   * Distance from the edge for this toast. Toasts on one edge share a stack, so
   * the newest toast with an offset moves all of them until it leaves.
   */
  offset?: number;
  /** Style for this card, on top of `toastStyle`. */
  style?: StyleProp<ViewStyle>;
  /** Overrides `dismissible` of `<Toast />` for this toast. */
  dismissible?: boolean;
  /** Style for the title, on top of `titleStyle` of `<Toast />`. */
  titleStyle?: StyleProp<TextStyle>;
  /** Style for the message, on top of `messageStyle` of `<Toast />`. */
  messageStyle?: StyleProp<TextStyle>;
  /** Overrides `titleNumberOfLines` of `<Toast />` for this toast. */
  titleNumberOfLines?: number;
  /** Overrides `messageNumberOfLines` of `<Toast />` for this toast. */
  messageNumberOfLines?: number;
  /** Style for the row inside the card, on top of `contentStyle` of `<Toast />`. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Shown after the text, before the action button. */
  trailing?: ReactNode;
  /** Overrides keys of `animationConfig` of `<Toast />`. Updating a visible toast doesn't change it. */
  animationConfig?: ToastAnimationConfig;
  /** Runs when the toast appears, and again when it is updated with new options. */
  onShow?: () => void;
  /** Runs when the toast is tapped, before it is dismissed. */
  onPress?: () => void;
  /** Runs once when the toast starts to leave, whatever the reason. */
  onDismiss?: () => void;
}

/** A message, or an object when you need more than a message. */
export type ToastInput = string | ToastOptions;

/** Options next to a message, as in `toast.success('Saved', { duration: 2000 })`. */
export type ToastMessageOptions = Omit<ToastOptions, 'message'>;

export interface ShowToast {
  (message: string, options?: ToastMessageOptions): string;
  (input: ToastInput): string;
}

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
  | 'id'
  | 'duration'
  | 'position'
  | 'offset'
  | 'style'
  | 'dismissible'
  | 'animationConfig'
  | 'onShow'
  | 'onPress'
  | 'onDismiss'
> {
  /** What iOS screen readers announce, since custom content has no message. */
  accessibilityLabel?: string;
}

/** What a layout in `types` receives. */
export interface ToastLayoutParams<Props = undefined> extends Pick<
  ToastOptions,
  'title' | 'action' | 'icon' | 'trailing'
> {
  id: string;
  type: string;
  /** Empty when a custom type was shown without one. */
  message: string;
  /** The `props` passed to `toast.show`. */
  props: Props;
  dismiss: () => void;
}

export type ToastLayout<Props = undefined> = (
  params: ToastLayoutParams<Props>
) => ReactNode;

/** A layout, or an object to style its card as well. */
export type ToastTypeConfig<Props = undefined> =
  | ToastLayout<Props>
  | { render: ToastLayout<Props>; style?: StyleProp<ViewStyle> };

type HasNoCustomTypes = [keyof CustomToastTypes] extends [never] ? true : false;

/** Layouts by type name. Built-in names replace the built-in layout. */
export type ToastTypes = HasNoCustomTypes extends true
  ? // without registered types there is nothing to check props against
    { [type: string]: ToastTypeConfig<any> }
  : { [Type in ToastType]?: ToastTypeConfig } & {
      [Type in keyof CustomToastTypes]?: ToastTypeConfig<
        CustomToastTypes[Type]
      >;
    };

interface CustomTypeOptions extends Omit<ToastOptions, 'message'> {
  message?: string;
  /** What iOS screen readers announce. Falls back to the title and message. */
  accessibilityLabel?: string;
}

type CustomTypeInput = HasNoCustomTypes extends true
  ? CustomTypeOptions & { type: string; props?: any }
  : {
      [Type in keyof CustomToastTypes]: CustomTypeOptions & {
        type: Type;
      } & (undefined extends CustomToastTypes[Type]
          ? { props?: CustomToastTypes[Type] }
          : { props: CustomToastTypes[Type] });
    }[keyof CustomToastTypes];

/** Options for `toast.show`. */
export type ToastShowOptions =
  (ToastOptions & { type: ToastType }) | CustomTypeInput;

export interface ToastPayload extends ToastOptions {
  /** Set for `toast.custom`, and rendered instead of the icon and text. */
  content?: CustomToastContent;
  accessibilityLabel?: string;
  /** Passed to a layout from `types`. */
  props?: unknown;
  id: string;
  /** A built-in type, or a name from `types`. */
  type: string;
}

/** The toast passed to the callbacks on `<Toast />`. */
export type ToastInfo = Pick<ToastPayload, 'id' | 'type' | 'title' | 'message'>;

export interface ToastListeners {
  /** Runs when any toast appears or is updated, after the toast's own `onShow`. */
  onShow?: (toast: ToastInfo) => void;
  /** Runs when any toast is tapped, after the toast's own `onPress`. */
  onPress?: (toast: ToastInfo) => void;
  /** Runs when any toast starts to leave, after the toast's own `onDismiss`. */
  onDismiss?: (toast: ToastInfo) => void;
}

export interface ToastEntry extends ToastPayload {
  /** Unique per card, unlike `id`, which can be reused while an old card is leaving. */
  key: number;
  /** Changes when the toast is updated in place. */
  revision: number;
  isLeaving: boolean;
}

export type ToastAnimation =
  | ({ type: 'spring' } & WithSpringConfig)
  /** `easing` has to come from react-native-reanimated, not react-native. */
  | ({ type: 'timing' } & WithTimingConfig);

export interface ToastAnimationConfig {
  /** Slide-in, and the return after a drag. Used instead of `entrySpring`. */
  enter?: ToastAnimation;
  /**
   * Slide-out. The fade takes as long as a timing animation, or
   * `fadeOutDuration` for a spring, and the toast is removed when it ends.
   */
  exit?: ToastAnimation;
  /** Slide-in. Lower damping = bouncier. (default: { damping: 30, stiffness: 240, mass: 0.9 }) */
  entrySpring?: WithSpringConfig;
  /** Movement of toasts within the stack. (default: { damping: 30, stiffness: 240, mass: 0.9 }) */
  stackSpring?: WithSpringConfig;
  /** Fade-in duration in ms. (default: 180) */
  fadeInDuration?: number;
  /** Fade-out duration in ms, and slide-out duration without `exit`. (default: 200) */
  fadeOutDuration?: number;
}

export interface ToastProps extends ToastListeners {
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
  /** Gap between bottom toasts and an open keyboard. (default: 12) */
  keyboardOffset?: number;
  /** Set to `false` when `<Toast />` is inside a view that already moves for the keyboard. (default: true) */
  avoidKeyboard?: boolean;
  /**
   * Shows toasts above modals and native sheets on iOS. Pass
   * `FullWindowOverlay` from react-native-screens. Ignored on other platforms.
   */
  overlay?: ComponentType<{ children: ReactNode }>;
  /**
   * Your own layouts, shown with `toast.show`. Built-in names replace the
   * built-in layout.
   *
   * @example
   * <Toast types={{ order: ({ props }) => <OrderToast id={props.orderId} /> }} />
   */
  types?: ToastTypes;
  /** Follows the device appearance by default. (default: 'system') */
  theme?: 'system' | 'light' | 'dark';
  /** Auto-dismiss time in ms for toasts that don't set their own. Loading toasts stay open. (default: 4000) */
  duration?: number;
  /** Toasts kept in the stack. The oldest leaves when there are more. (default: 3) */
  maxToasts?: number;
  /** Dismiss the front toast by tapping it, or swiping it sideways or to the edge. (default: true) */
  dismissible?: boolean;
  /** What screen readers call the action that dismisses a toast. Translate it to match your app. (default: 'Dismiss') */
  dismissLabel?: string;
  /** Icon colors, for example to match your brand. */
  accentColors?: Partial<Record<ToastIconType, string>>;
  /** Style for the card, such as backgroundColor or borderRadius. */
  toastStyle?: StyleProp<ViewStyle>;
  /** Style for the row inside the card, such as padding or gap. Not used by `toast.custom`. */
  contentStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  messageStyle?: StyleProp<TextStyle>;
  /** Lines before the title is cut off. Use `0` for no limit. (default: 1) */
  titleNumberOfLines?: number;
  /** Lines before the message is cut off. Use `0` for no limit. (default: 3) */
  messageNumberOfLines?: number;
  /**
   * Use `TOAST_ANIMATION_PRESETS` for ready-made options, or build your own.
   *
   * @example
   * <Toast animationConfig={TOAST_ANIMATION_PRESETS.snappy} />
   */
  animationConfig?: ToastAnimationConfig;
}
