import { useContext } from 'react';
import {
  initialWindowMetrics,
  SafeAreaInsetsContext,
} from 'react-native-safe-area-context';
import { FullWindowOverlay } from 'react-native-screens';
import BaseToast from './Toast';
import type { ToastProps } from './types';

export * from './index';

const GAP = 8;
// for edges without an inset, such as on web
const MIN_OFFSET = 16;

export interface NavigationToastProps extends Omit<ToastProps, 'overlay'> {
  /** `FullWindowOverlay` by default. Pass `null` to turn it off. */
  overlay?: ToastProps['overlay'] | null;
}

const Toast = ({
  position = 'top',
  offset,
  overlay = FullWindowOverlay,
  ...props
}: NavigationToastProps) => {
  // useSafeAreaInsets would throw without a provider
  const insets =
    useContext(SafeAreaInsetsContext) ?? initialWindowMetrics?.insets;
  const custom = typeof offset === 'number' ? { [position]: offset } : offset;

  return (
    <BaseToast
      {...props}
      position={position}
      overlay={overlay ?? undefined}
      offset={{
        top: custom?.top ?? Math.max((insets?.top ?? 0) + GAP, MIN_OFFSET),
        bottom:
          custom?.bottom ?? Math.max((insets?.bottom ?? 0) + GAP, MIN_OFFSET),
      }}
    />
  );
};

export default Toast;
