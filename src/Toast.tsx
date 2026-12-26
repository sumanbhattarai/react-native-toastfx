import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StatusBar, StyleSheet, View } from 'react-native';
import { ToastItem } from './ToastItem';
import { TOAST_EVENT, toastEmitter } from './toastEmitter';
import type { ToastEntry, ToastPayload, ToastProps } from './types';

const MAX_TOASTS = 3;

const DEFAULT_TOP_OFFSET =
  Platform.OS === 'ios' ? 60 : (StatusBar.currentHeight ?? 24) + 16;

const Toast = ({
  titleStyle,
  messageStyle,
  animationConfig,
  topOffset = DEFAULT_TOP_OFFSET,
  dismissible,
}: ToastProps) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const lastId = useRef(0);

  useEffect(() => {
    const handleToast = (payload: ToastPayload): void => {
      const entry = { ...payload, id: ++lastId.current };
      setToasts((prev) => [entry, ...prev].slice(0, MAX_TOASTS));
    };

    toastEmitter.on(TOAST_EVENT, handleToast);
    return () => {
      toastEmitter.off(TOAST_EVENT, handleToast);
    };
  }, []);

  const removeToast = useCallback((id: number): void => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <View style={[styles.wrapper, { top: topOffset }]}>
      {toasts.map((toast, index) => (
        <ToastItem
          key={toast.id}
          toast={toast}
          stackIndex={index}
          onHide={removeToast}
          titleStyle={titleStyle}
          messageStyle={messageStyle}
          animationConfig={animationConfig}
          dismissible={dismissible}
        />
      ))}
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
    gap: 10,
    pointerEvents: 'box-none',
  },
});

export default Toast;
