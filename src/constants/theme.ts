import { Platform, type TextStyle } from 'react-native';

/**
 * EcoTaxi design tokens. Rules (see docs/DESIGN.md):
 * - Orange is for primary actions and key accents only; everything else is neutral.
 * - Text on orange fills is ink, not white (white on #EE7D00 fails WCAG contrast).
 * - Orange *text* uses `accentText`, a darker/lighter shade tuned per mode for contrast.
 */
export const Colors = {
  light: {
    primary: '#EE7D00',
    onPrimary: '#1A1205',
    accentText: '#B84A00',
    background: '#F6F5F3',
    surface: '#FFFFFF',
    surfaceMuted: '#EEECE8',
    text: '#1A1A1A',
    textSecondary: '#6B6862',
    textTertiary: '#9A968F',
    separator: '#E4E1DC',
    danger: '#C5221F',
    success: '#1E7F3E',
    eco: '#2F7D4F',
    ecoSurface: '#E7F2EA',
  },
  dark: {
    primary: '#FF8A1F',
    onPrimary: '#1A1205',
    accentText: '#FF9533',
    background: '#000000',
    surface: '#1C1C1E',
    surfaceMuted: '#2C2C2E',
    text: '#F2F2F2',
    textSecondary: '#A1A1A6',
    textTertiary: '#6E6E73',
    separator: '#38383A',
    danger: '#FF6961',
    success: '#4CD07D',
    eco: '#5BC17F',
    ecoSurface: '#14261B',
  },
} as const;

export type ThemeColors = { [K in keyof typeof Colors.light]: string };

/** 4-pt grid. */
export const Spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const Radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

/** iOS-style type ramp on the system font (SF Pro / Roboto). */
export const Type = {
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: '700', letterSpacing: 0.4 },
  title1: { fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: 0.36 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: '600', letterSpacing: -0.26 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: '600', letterSpacing: -0.45 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: '600', letterSpacing: -0.43 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: '400', letterSpacing: -0.43 },
  callout: { fontSize: 16, lineHeight: 21, fontWeight: '400', letterSpacing: -0.31 },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: '400', letterSpacing: -0.23 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: '400', letterSpacing: -0.08 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '400', letterSpacing: 0 },
} as const satisfies Record<string, TextStyle>;

export type TypeVariant = keyof typeof Type;

export const hairline = Platform.select({ ios: 0.5, default: 1 });
