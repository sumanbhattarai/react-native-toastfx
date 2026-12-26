import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Platform,
  StatusBar,
  StyleSheet,
  useColorScheme,
  View,
} from 'react-native';
import { registerHost, type ToastEvent } from './store';
import { PALETTES } from './theme';
import { ToastItem } from './ToastItem';
import type { ToastEntry, ToastPosition, ToastProps } from './types';

const DEFAULT_OFFSETS: Record<ToastPosition, number> = {
  top: Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight ?? 24) + 16,
  // clears the iOS home indicator and Android's three-button navigation bar
  bottom: Platform.select({ ios: 50, android: 64, default: 24 }),
};

// toasts are kept oldest first, so the newest one is drawn on top
const getStackIndex = (toasts: ToastEntry[], position: number): number =>
  toasts.slice(position + 1).filter((toast) => !toast.isLeaving).length;

const Toast = ({
  position = 'top',
  offset = DEFAULT_OFFSETS[position],
  theme = 'system',
  maxToasts = 3,
  dismissible = true,
  accentColors,
  toastStyle,
  titleStyle,
  messageStyle,
  animationConfig,
}: ToastProps) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const [frontHeight, setFrontHeight] = useState<number>();
  const lastKey = useRef(0);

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

  return (
    <View style={[styles.wrapper, { [position]: offset }]}>
      <View style={[styles.stack, { height: frontHeight }]}>
        {toasts.map((toast, index) => {
          const stackIndex = getStackIndex(toasts, index);
          return (
            <ToastItem
              key={toast.key}
              toast={toast}
              stackIndex={stackIndex}
              isOverflowing={stackIndex >= maxToasts}
              frontHeight={frontHeight}
              position={position}
              palette={palette}
              accentColor={accentColors?.[toast.type]}
              dismissible={dismissible}
              onFrontLayout={setFrontHeight}
              onDismiss={dismissToast}
              onRemove={removeToast}
              toastStyle={toastStyle}
              titleStyle={titleStyle}
              messageStyle={messageStyle}
              animationConfig={animationConfig}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    paddingHorizontal: 16,
    zIndex: 9999,
    pointerEvents: 'box-none',
  },
  stack: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    pointerEvents: 'box-none',
  },
});

export default Toast;
