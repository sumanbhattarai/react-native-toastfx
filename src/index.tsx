import { toast } from './api';

export { default } from './Toast';
export { toast };
export { TOAST_ANIMATION_PRESETS } from './animations';

export const showSuccess = toast.success;
export const showError = toast.error;
export const showWarning = toast.warning;
export const showInfo = toast.info;

/**
 * Add your own types here to have `toast.show` and `types` check their props.
 *
 * @example
 * declare module 'react-native-toastfx' {
 *   interface CustomToastTypes {
 *     order: { orderId: string };
 *   }
 * }
 */
// declared here because an interface that is only re-exported can't be extended
export interface CustomToastTypes {}

export type {
  CustomToastContent,
  CustomToastHelpers,
  CustomToastOptions,
  ToastAction,
  ToastAnimation,
  ToastAnimationConfig,
  ToastIconType,
  ToastInfo,
  ToastInput,
  ToastLayout,
  ToastLayoutParams,
  ToastMessageOptions,
  ToastOptions,
  ToastPosition,
  ToastPromiseMessages,
  ToastProps,
  ToastShowOptions,
  ToastType,
  ToastTypeConfig,
  ToastTypes,
} from './types';
