import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, type IconName } from './icon';
import { Text } from './text';

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: IconName;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  const theme = useTheme();
  return (
    <View style={styles.container}>
      <Icon name={icon} size={40} color={theme.textTertiary} />
      <View style={styles.text}>
        <Text variant="title3" style={styles.center}>
          {title}
        </Text>
        {body ? (
          <Text tone="secondary" style={styles.center}>
            {body}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.xxl * 1.5,
    paddingHorizontal: Spacing.xl,
  },
  text: { gap: Spacing.xs, alignItems: 'center' },
  center: { textAlign: 'center' },
});
