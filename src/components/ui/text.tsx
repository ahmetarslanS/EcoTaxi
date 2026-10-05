import { StyleSheet, Text as RNText, type TextProps as RNTextProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Variant = 'title' | 'subtitle' | 'body' | 'caption' | 'link';

export type TextProps = RNTextProps & { variant?: Variant; muted?: boolean };

export function Text({ variant = 'body', muted, style, ...rest }: TextProps) {
  const theme = useTheme();
  const color = variant === 'link' ? theme.primary : muted ? theme.textSecondary : theme.text;
  return <RNText style={[styles[variant], { color }, style]} {...rest} />;
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16 },
  caption: { fontSize: 13 },
  link: { fontSize: 15, fontWeight: '600' },
});
