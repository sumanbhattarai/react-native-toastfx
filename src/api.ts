import { dismiss, show } from './store';
import type {
  CustomToastContent,
  CustomToastOptions,
  ToastInput,
  ToastPromiseMessages,
  ToastType,
} from './types';

const DEFAULT_DURATION = 4000;

let lastId = 0;
const createId = (): string => `toast-${++lastId}`;

const createShow =
  (type: ToastType, defaultDuration = DEFAULT_DURATION) =>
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

const promise = <T>(
  task: Promise<T>,
  messages: ToastPromiseMessages<T>
): Promise<T> => {
  const id = loading(messages.loading);
  task.then(
    (value) => {
      const { success: input } = messages;
      success(withId(typeof input === 'function' ? input(value) : input, id));
    },
    (reason: unknown) => {
      const { error: input } = messages;
      error(withId(typeof input === 'function' ? input(reason) : input, id));
    }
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
    duration: options.duration ?? DEFAULT_DURATION,
  });
  return id;
};

/** Call it directly for a plain toast without an icon. */
export const toast = Object.assign(createShow('default'), {
  success,
  error,
  warning: createShow('warning'),
  info: createShow('info'),
  /** Shows your own component inside the toast card. */
  custom,
  /** Stays open until you dismiss it or show another toast with the same id. */
  loading,
  /** Shows a loading toast that turns into a success or error toast. */
  promise,
  /** Dismisses one toast, or all of them when called without an id. */
  dismiss,
});
