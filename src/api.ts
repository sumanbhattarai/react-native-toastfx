import { dismiss, show } from './store';
import type {
  ShowToast,
  CustomToastContent,
  CustomToastOptions,
  ToastInput,
  ToastMessageOptions,
  ToastOptions,
  ToastPromiseMessages,
  ToastShowOptions,
  ToastType,
} from './types';

let lastId = 0;
const createId = (): string => `toast-${++lastId}`;

const toOptions = (
  input: ToastInput,
  shared?: ToastMessageOptions
): ToastOptions => ({
  ...shared,
  ...(typeof input === 'string' ? { message: input } : input),
});

const createShow =
  (type: ToastType, defaultDuration?: number): ShowToast =>
  (input: ToastInput, shared?: ToastMessageOptions): string => {
    const options = toOptions(input, shared);
    const id = options.id ?? createId();
    show({
      ...options,
      id,
      type,
      duration: options.duration ?? defaultDuration,
    });
    return id;
  };

const success = createShow('success');
const error = createShow('error');
const loading = createShow('loading', Infinity);

const getResult = <V>(
  input: ToastInput | ((value: V) => ToastInput),
  value: V,
  id: string
): ToastInput => {
  if (typeof input !== 'function') return input;
  try {
    return input(value);
  } catch (reason) {
    // nothing else would close the loading toast
    dismiss(id);
    throw reason;
  }
};

const promise = <T>(
  task: Promise<T>,
  messages: ToastPromiseMessages<T>,
  options?: ToastMessageOptions
): Promise<T> => {
  const id = loading(
    // a shared duration is for the result: the loading toast waits for it
    toOptions(messages.loading, { ...options, duration: undefined })
  );
  const withId = (input: ToastInput): ToastOptions => ({
    ...toOptions(input, options),
    id,
  });
  task.then(
    (value) => success(withId(getResult(messages.success, value, id))),
    (reason: unknown) => error(withId(getResult(messages.error, reason, id)))
  );
  return task;
};

const custom = (
  content: CustomToastContent,
  options: CustomToastOptions = {}
): string => {
  const id = options.id ?? createId();
  show({
    ...options,
    id,
    type: 'default',
    message: '',
    content,
  });
  return id;
};

const showType = (options: ToastShowOptions): string => {
  const id = options.id ?? createId();
  show({
    ...options,
    id,
    message: options.message ?? '',
    duration:
      options.duration ?? (options.type === 'loading' ? Infinity : undefined),
  });
  return id;
};

/** Call it directly for a plain toast without an icon. */
export const toast = Object.assign(createShow('default'), {
  success,
  error,
  warning: createShow('warning'),
  info: createShow('info'),
  /** Shows a toast by type name, including the ones from `types` on `<Toast />`. */
  show: showType,
  /** Shows your own component inside the toast card. */
  custom,
  /** Stays open until you dismiss it or show another toast with the same id. */
  loading,
  /** Shows a loading toast that turns into a success or error toast. */
  promise,
  /** Dismisses one toast, or all of them when called without an id. */
  dismiss,
});
