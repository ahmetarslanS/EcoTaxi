import { Platform } from 'react-native';

/** Brand orange taken from the original EcoTaxi mockups. */
const brand = {
  primary: '#EE7D00',
  primaryPressed: '#C96900',
  onPrimary: '#FFFFFF',
} as const;

export const Colors = {
  light: {
    ...brand,
    text: '#11181C',
    textSecondary: '#60646C',
    background: '#FFFFFF',
    surface: '#F2F3F5',
    border: '#D9DBE0',
    danger: '#D93025',
    success: '#1E8E3E',
  },
  dark: {
    ...brand,
    text: '#ECEDEE',
    textSecondary: '#B0B4BA',
    background: '#0E0F10',
    surface: '#1C1D1F',
    border: '#2E3135',
    danger: '#F28B82',
    success: '#81C995',
  },
} as const;

export type ThemeColors = { [K in keyof typeof Colors.light]: string };

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  pill: 999,
} as const;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', rounded: 'normal', mono: 'monospace' },
});
