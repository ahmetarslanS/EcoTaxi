import { Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { Type, type TypeVariant } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'danger' | 'eco' | 'onPrimary';

export type TextProps = RNTextProps & {
  variant?: TypeVariant;
  tone?: Tone;
  /** Fixed-width digits for times, prices and counters. */
  tabular?: boolean;
  weight?: '400' | '500' | '600' | '700';
};

export function Text({ variant = 'body', tone = 'primary', tabular, weight, style, ...rest }: TextProps) {
  const theme = useTheme();
  const color = {
    primary: theme.text,
    secondary: theme.textSecondary,
    tertiary: theme.textTertiary,
    accent: theme.accentText,
    danger: theme.danger,
    eco: theme.eco,
    onPrimary: theme.onPrimary,
  }[tone];
  return (
    <RNText
      style={[
        Type[variant],
        { color },
        weight && { fontWeight: weight },
        tabular && { fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...rest}
    />
  );
}
