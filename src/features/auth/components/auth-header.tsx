import { StyleSheet, View } from 'react-native';

import { BrandMark } from '@/components/brand/brand-mark';
import { Text } from '@/components/ui';
import { Spacing } from '@/constants/theme';

export function AuthHeader({
  title,
  subtitle,
  showMark,
}: {
  title: string;
  subtitle?: string;
  showMark?: boolean;
}) {
  return (
    <View style={styles.header}>
      {showMark ? <BrandMark /> : null}
      <View style={styles.text}>
        <Text variant="largeTitle" accessibilityRole="header">
          {title}
        </Text>
        {subtitle ? <Text tone="secondary">{subtitle}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { gap: Spacing.xl, marginTop: Spacing.xxl, marginBottom: Spacing.sm },
  text: { gap: Spacing.sm },
});
