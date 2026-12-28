import { toast } from './api';

export { default } from './Toast';
export { toast };
export { TOAST_ANIMATION_PRESETS } from './animations';

export const showSuccess = toast.success;
export const showError = toast.error;
export const showWarning = toast.warning;
export const showInfo = toast.info;

export type {
  CustomToastContent,
  CustomToastHelpers,
  CustomToastOptions,
  ToastAction,
  ToastAnimationConfig,
  ToastIconType,
  ToastInfo,
  ToastInput,
  ToastOptions,
  ToastPosition,
  ToastPromiseMessages,
  ToastProps,
  ToastType,
} from './types';
