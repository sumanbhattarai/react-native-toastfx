import type { ToastAnimationConfig } from './types';

const DEFAULT_ANIMATION_CONFIG: Required<ToastAnimationConfig> = {
  entrySpring: { damping: 16, stiffness: 180, mass: 0.8 },
  exitSpring: { damping: 18, stiffness: 200 },
  scaleSpring: { damping: 14, stiffness: 200 },
  stackSpring: { damping: 14, stiffness: 180 },
  iconSpring: { damping: 10, stiffness: 200 },
  fadeInDuration: 250,
  fadeOutDuration: 280,
  stackShiftDuration: 300,
};

/** Preset configs — pass directly to `animationConfig` */
export const TOAST_ANIMATION_PRESETS = {
  /** Balanced spring with subtle bounce */
  default: {} as ToastAnimationConfig,
  /** Exaggerated bounce on every spring */
  bouncy: {
    entrySpring: { damping: 6, stiffness: 120, mass: 0.9 },
    scaleSpring: { damping: 6, stiffness: 150 },
    iconSpring: { damping: 4, stiffness: 300 },
    exitSpring: { damping: 12, stiffness: 180 },
  } as ToastAnimationConfig,
  /** Fast, snappy, no bounce */
  snappy: {
    entrySpring: { damping: 30, stiffness: 350 },
    exitSpring: { damping: 30, stiffness: 350 },
    scaleSpring: { damping: 25, stiffness: 300 },
    iconSpring: { damping: 20, stiffness: 400 },
    fadeInDuration: 120,
    fadeOutDuration: 150,
  } as ToastAnimationConfig,
  /** Slow, gentle, minimal bounce */
  gentle: {
    entrySpring: { damping: 22, stiffness: 100, mass: 1.2 },
    exitSpring: { damping: 22, stiffness: 100 },
    scaleSpring: { damping: 20, stiffness: 120 },
    iconSpring: { damping: 18, stiffness: 150 },
    fadeInDuration: 400,
    fadeOutDuration: 400,
    stackShiftDuration: 450,
  } as ToastAnimationConfig,
} as const;

// a plain spread would let explicit `undefined` values wipe out the defaults
export const resolveAnimationConfig = (
  config: ToastAnimationConfig = {}
): Required<ToastAnimationConfig> => ({
  ...DEFAULT_ANIMATION_CONFIG,
  ...Object.fromEntries(
    Object.entries(config).filter(([, value]) => value !== undefined)
  ),
});
