import type { ToastIconType } from './types';

export interface Palette {
  surface: string;
  border: string;
  primaryText: string;
  secondaryText: string;
  button: string;
  accent: Record<ToastIconType, string>;
}

export const PALETTES: Record<'light' | 'dark', Palette> = {
  light: {
    surface: '#ffffff',
    border: 'rgba(15, 23, 42, 0.08)',
    primaryText: '#0f172a',
    secondaryText: '#475569',
    button: 'rgba(15, 23, 42, 0.06)',
    accent: {
      success: '#16a34a',
      error: '#dc2626',
      warning: '#d97706',
      info: '#2563eb',
      loading: '#64748b',
    },
  },
  dark: {
    surface: '#1f1f23',
    border: 'rgba(255, 255, 255, 0.1)',
    primaryText: '#f8fafc',
    secondaryText: '#a8b0bd',
    button: 'rgba(255, 255, 255, 0.12)',
    accent: {
      success: '#22a855',
      error: '#e5484d',
      warning: '#e08a0b',
      info: '#3b82f6',
      loading: '#a8b0bd',
    },
  },
};

export const isIconType = (type: string): type is ToastIconType =>
  Object.hasOwn(PALETTES.light.accent, type);
