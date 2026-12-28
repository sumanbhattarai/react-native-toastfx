import {
  Easing,
  withSpring,
  withTiming,
  type WithSpringConfig,
} from 'react-native-reanimated';
import type { ToastAnimation, ToastAnimationConfig } from './types';

interface ResolvedAnimationConfig {
  enter: ToastAnimation;
  exit?: ToastAnimation;
  stackSpring: WithSpringConfig;
  fadeInDuration: number;
  fadeOutDuration: number;
}

// what withTiming uses when it gets no duration
const TIMING_DURATION = 300;

const DEFAULT_ANIMATION_CONFIG: ResolvedAnimationConfig = {
  enter: { type: 'spring', damping: 30, stiffness: 240, mass: 0.9 },
  stackSpring: { damping: 30, stiffness: 240, mass: 0.9 },
  fadeInDuration: 180,
  fadeOutDuration: 200,
};

/** Preset configs — pass directly to `animationConfig` */
export const TOAST_ANIMATION_PRESETS = {
  /** Smooth slide with no overshoot */
  default: {} as ToastAnimationConfig,
  /** Quicker, for dense or fast-moving screens */
  snappy: {
    entrySpring: { damping: 40, stiffness: 420, mass: 0.9 },
    stackSpring: { damping: 40, stiffness: 420, mass: 0.9 },
    fadeInDuration: 120,
    fadeOutDuration: 140,
  } as ToastAnimationConfig,
  /** Slower and softer */
  gentle: {
    entrySpring: { damping: 26, stiffness: 140, mass: 1.1 },
    stackSpring: { damping: 26, stiffness: 140, mass: 1.1 },
    fadeInDuration: 280,
    fadeOutDuration: 300,
  } as ToastAnimationConfig,
  /** A small, playful overshoot */
  bouncy: {
    entrySpring: { damping: 16, stiffness: 220, mass: 0.9 },
    stackSpring: { damping: 20, stiffness: 220, mass: 0.9 },
  } as ToastAnimationConfig,
} as const;

const normalize = ({
  entrySpring,
  enter = entrySpring && { type: 'spring', ...entrySpring },
  exit,
  fadeOutDuration = exit?.type === 'timing'
    ? (exit.duration ?? TIMING_DURATION)
    : undefined,
  ...rest
}: ToastAnimationConfig): Partial<ResolvedAnimationConfig> => ({
  ...rest,
  enter,
  exit,
  fadeOutDuration,
});

/** Later configs win, key by key. */
export const resolveAnimationConfig = (
  ...configs: (ToastAnimationConfig | undefined)[]
): ResolvedAnimationConfig => ({
  ...DEFAULT_ANIMATION_CONFIG,
  // a plain spread would let explicit `undefined` values wipe out the defaults
  ...Object.fromEntries(
    configs
      .flatMap((config) => Object.entries(normalize(config ?? {})))
      .filter(([, value]) => value !== undefined)
  ),
});

export const animateTo = (value: number, animation: ToastAnimation): number =>
  animation.type === 'timing'
    ? withTiming(value, animation)
    : withSpring(value, animation);

export const getExit = ({
  exit,
  fadeOutDuration,
}: ResolvedAnimationConfig): ToastAnimation =>
  exit ?? {
    type: 'timing',
    duration: fadeOutDuration,
    easing: Easing.out(Easing.quad),
  };
