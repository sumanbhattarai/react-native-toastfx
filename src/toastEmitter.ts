import EventEmitter from 'eventemitter3';
import type { ToastOptions, ToastPayload, ToastType } from './types';

const DEFAULT_DURATION = 4000;

export const TOAST_EVENT = 'toast';

export const toastEmitter = new EventEmitter<{
  [TOAST_EVENT]: (payload: ToastPayload) => void;
}>();

const createShow =
  (type: ToastType) =>
  ({ title, message, duration = DEFAULT_DURATION }: ToastOptions): void => {
    toastEmitter.emit(TOAST_EVENT, { type, title, message, duration });
  };

export const showSuccess = createShow('success');
export const showError = createShow('error');
export const showWarning = createShow('warning');
