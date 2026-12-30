import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StatusBar, useColorScheme } from 'react-native';
import { registerHost, type ToastEvent } from './store';
import { PALETTES } from './theme';
import { ToastStack } from './ToastStack';
import type { ToastEntry, ToastPosition, ToastProps } from './types';
import { useScreenReader } from './useScreenReader';

const DEFAULT_DURATION = 4000;

const POSITIONS: ToastPosition[] = ['top', 'bottom'];

const DEFAULT_OFFSETS: Record<ToastPosition, number> = {
  top: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight ?? 24) + 16,
  // clears the iOS home indicator and Android's three-button navigation bar
  bottom: Platform.select({ ios: 50, android: 64, default: 24 }),
};

const Toast = ({
  position = 'top',
  offset,
  theme = 'system',
  maxToasts = 3,
  dismissible = true,
  duration = DEFAULT_DURATION,
  onShow,
  onPress,
  onDismiss,
  overlay: Overlay,
  ...stackProps
}: ToastProps) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const lastKey = useRef(0);

  const isScreenReaderOn = useScreenReader();
  const systemScheme = useColorScheme();
  const scheme = theme === 'system' ? systemScheme : theme;
  const palette = scheme === 'dark' ? PALETTES.dark : PALETTES.light;

  useEffect(
    () =>
      registerHost((event: ToastEvent) => {
        if (event.kind === 'dismiss') {
          setToasts((prev) =>
            prev.map((toast) =>
              event.id === undefined || toast.id === event.id
                ? { ...toast, isLeaving: true }
                : toast
            )
          );
          return;
        }

        const key = ++lastKey.current;
        setToasts((prev) => {
          const isVisible = (toast: ToastEntry) =>
            toast.id === event.toast.id && !toast.isLeaving;
          return prev.some(isVisible)
            ? prev.map((toast) =>
                isVisible(toast)
                  ? {
                      ...event.toast,
                      // an update that names no position or offset stays where it is
                      position: event.toast.position ?? toast.position,
                      offset: event.toast.offset ?? toast.offset,
                      key: toast.key,
                      revision: key,
                      isLeaving: false,
                    }
                  : toast
              )
            : [
                ...prev,
                { ...event.toast, key, revision: key, isLeaving: false },
              ];
        });
      }),
    []
  );

  const dismissToast = useCallback((key: number): void => {
    setToasts((prev) =>
      prev.map((toast) =>
        toast.key === key ? { ...toast, isLeaving: true } : toast
      )
    );
  }, []);

  const removeToast = useCallback((key: number): void => {
    setToasts((prev) => prev.filter((toast) => toast.key !== key));
  }, []);

  // Nothing is rendered while idle. This also matters for the overlay: it has to
  // mount after a modal has opened to end up above it.
  if (toasts.length === 0) return null;

  const getOffset = (edge: ToastPosition): number => {
    const custom =
      typeof offset === 'object'
        ? offset[edge]
        : edge === position
          ? offset
          : undefined;
    return custom ?? DEFAULT_OFFSETS[edge];
  };

  const getToastOffset = (edgeToasts: ToastEntry[]): number | undefined => {
    const staying = edgeToasts.filter((toast) => !toast.isLeaving);
    // the last toast keeps its offset while it leaves, so the stack doesn't jump
    return (staying.length > 0 ? staying : edgeToasts).findLast(
      (toast) => toast.offset !== undefined
    )?.offset;
  };

  const stacks = POSITIONS.map((edge) => {
    const edgeToasts = toasts.filter(
      (toast) => (toast.position ?? position) === edge
    );
    return edgeToasts.length > 0 ? (
      <ToastStack
        {...stackProps}
        key={edge}
        toasts={edgeToasts}
        position={edge}
        offset={getToastOffset(edgeToasts) ?? getOffset(edge)}
        maxToasts={maxToasts}
        dismissible={dismissible}
        duration={duration}
        listeners={{ onShow, onPress, onDismiss }}
        palette={palette}
        isScreenReaderOn={isScreenReaderOn}
        onDismiss={dismissToast}
        onRemove={removeToast}
      />
    ) : null;
  });

  return Overlay && Platform.OS === 'ios' ? (
    <Overlay>{stacks}</Overlay>
  ) : (
    <>{stacks}</>
  );
};

export default Toast;
