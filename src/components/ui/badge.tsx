import { StyleSheet, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { Icon, type IconName } from './icon';
import { Text } from './text';

type Tone = 'neutral' | 'eco' | 'accent';

export function Badge({ label, icon, tone = 'neutral' }: { label: string; icon?: IconName; tone?: Tone }) {
  const theme = useTheme();
  const colors = {
    neutral: { bg: theme.surfaceMuted, fg: theme.textSecondary },
    eco: { bg: theme.ecoSurface, fg: theme.eco },
    accent: { bg: theme.surfaceMuted, fg: theme.accentText },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      {icon ? <Icon name={icon} size={11} color={colors.fg} weight="semibold" /> : null}
      <Text variant="caption" weight="600" style={{ color: colors.fg }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
});
