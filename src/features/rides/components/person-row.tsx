import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Avatar, Icon, Icons, Text } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { roleLabel } from '@/features/profile/role-label';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber } from '@/lib/format';

export type Person = {
  id: string;
  full_name: string;
  role: string;
  rating_avg: number;
  rating_count: number;
};

export function PersonRow({
  person,
  isMe,
  accessory,
}: {
  person: Person;
  isMe?: boolean;
  accessory?: ReactNode;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const role = roleLabel(person.role);
  return (
    <View style={styles.row}>
      <Avatar name={person.full_name} id={person.id} size={40} />
      <View style={styles.text}>
        <Text weight="500" numberOfLines={1}>
          {person.full_name}
          {isMe ? <Text tone="tertiary">{`  ${t('ride.you')}`}</Text> : null}
        </Text>
        <View style={styles.meta}>
          <Text variant="footnote" tone="secondary">
            {role}
          </Text>
          <Text variant="footnote" tone="tertiary">
            ·
          </Text>
          {person.rating_count > 0 ? (
            <View style={styles.rating}>
              <Icon name={Icons.star} size={11} color={theme.textSecondary} />
              <Text variant="footnote" tone="secondary" tabular>
                {formatNumber(person.rating_avg, 1)} ({person.rating_count})
              </Text>
            </View>
          ) : (
            <Text variant="footnote" tone="secondary">
              {t('ride.newMember')}
            </Text>
          )}
        </View>
      </View>
      {accessory}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  text: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
