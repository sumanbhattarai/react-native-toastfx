import { dismiss, show } from './store';
import type {
  CustomToastContent,
  CustomToastOptions,
  ToastInput,
  ToastPromiseMessages,
  ToastShowOptions,
  ToastType,
} from './types';

let lastId = 0;
const createId = (): string => `toast-${++lastId}`;

const createShow =
  (type: ToastType, defaultDuration?: number) =>
  (input: ToastInput): string => {
    const options = typeof input === 'string' ? { message: input } : input;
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

const withId = (input: ToastInput, id: string): ToastInput =>
  typeof input === 'string' ? { message: input, id } : { ...input, id };

const getResult = <V>(
  input: ToastInput | ((value: V) => ToastInput),
  value: V,
  id: string
): ToastInput => {
  if (typeof input !== 'function') return withId(input, id);
  try {
    return withId(input(value), id);
  } catch (reason) {
    // nothing else would close the loading toast
    dismiss(id);
    throw reason;
  }
};

const promise = <T>(
  task: Promise<T>,
  messages: ToastPromiseMessages<T>
): Promise<T> => {
  const id = loading(messages.loading);
  task.then(
    (value) => success(getResult(messages.success, value, id)),
    (reason: unknown) => error(getResult(messages.error, reason, id))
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
