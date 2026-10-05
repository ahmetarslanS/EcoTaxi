import { Text } from './text';

/** Form-level error or success line. Renders nothing without a message. */
export function FormMessage({ message, tone = 'error' }: { message?: string; tone?: 'error' | 'success' }) {
  if (!message) return null;
  return (
    <Text variant="subhead" accessibilityLiveRegion="polite" tone={tone === 'error' ? 'danger' : 'eco'}>
      {message}
    </Text>
  );
}
