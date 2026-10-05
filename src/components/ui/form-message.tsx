import { useTheme } from '@/hooks/use-theme';

import { Text } from './text';

/** Form-level error or success line. Renders nothing without a message. */
export function FormMessage({ message, tone = 'error' }: { message?: string; tone?: 'error' | 'success' }) {
  const theme = useTheme();
  if (!message) return null;
  return (
    <Text accessibilityLiveRegion="polite" style={{ color: tone === 'error' ? theme.danger : theme.success }}>
      {message}
    </Text>
  );
}
