import type { ToastAnimationConfig } from './types';

const DEFAULT_ANIMATION_CONFIG: Required<ToastAnimationConfig> = {
  entrySpring: { damping: 30, stiffness: 240, mass: 0.9 },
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

// a plain spread would let explicit `undefined` values wipe out the defaults
export const resolveAnimationConfig = (
  ...configs: (ToastAnimationConfig | undefined)[]
): Required<ToastAnimationConfig> => ({
  ...DEFAULT_ANIMATION_CONFIG,
  ...Object.fromEntries(
    configs
      .flatMap((config) => Object.entries(config ?? {}))
      .filter(([, value]) => value !== undefined)
  ),
});
