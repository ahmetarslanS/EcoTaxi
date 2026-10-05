import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Linking, RefreshControl, StyleSheet, View } from 'react-native';

import { Avatar, FormMessage, Icon, Icons, ListRow, ListSection, Screen, Text } from '@/components/ui';
import { SUPPORT_EMAIL } from '@/config/app';
import { Radius, Spacing } from '@/constants/theme';
import { deleteMyAccount, signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/auth-provider';
import { useMyImpact, useMyProfile } from '@/features/profile/api';
import { roleLabel } from '@/features/profile/role-label';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber } from '@/lib/format';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { session } = useAuth();
  const profile = useMyProfile();
  const impact = useMyImpact();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setError(undefined);
    setBusy(true);
    try {
      await action();
    } catch {
      setError(t('common.genericError'));
      setBusy(false);
    }
  }

  const p = profile.data;
  const stats = [
    {
      value: formatNumber(Number(impact.data?.co2_saved_kg ?? 0), 1),
      label: t('profile.co2'),
      icon: Icons.leaf,
      eco: true,
    },
    {
      value: formatNumber(Number(impact.data?.money_saved ?? 0)),
      label: t('profile.money'),
      icon: Icons.lira,
    },
    {
      value: formatNumber(Number(impact.data?.rides_shared ?? 0)),
      label: t('profile.rides'),
      icon: Icons.people,
    },
  ];

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={profile.isRefetching || impact.isRefetching}
          onRefresh={() => {
            void profile.refetch();
            void impact.refetch();
          }}
        />
      }>
      {p ? (
        <View style={styles.identity}>
          <Avatar name={p.full_name} id={p.id} size={64} />
          <View style={styles.identityText}>
            <Text variant="title2">{p.full_name}</Text>
            <Text variant="subhead" tone="secondary">
              {roleLabel(p.role)}
              {p.university ? ` · ${p.university.short_name}` : ''}
            </Text>
            <View style={styles.rating}>
              {p.rating_count > 0 ? <Icon name={Icons.star} size={12} color={theme.textSecondary} /> : null}
              <Text variant="footnote" tone="secondary" tabular>
                {p.rating_count > 0
                  ? t('profile.rating', { avg: formatNumber(p.rating_avg, 1), count: p.rating_count })
                  : t('profile.noRating')}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text variant="footnote" tone="secondary" weight="500">
            {t('profile.impactTitle')}
          </Text>
          <Text
            variant="footnote"
            tone="accent"
            weight="600"
            accessibilityRole="button"
            onPress={() => Alert.alert(t('profile.impactHow'), t('profile.impactExplain'))}>
            {t('profile.impactHow')}
          </Text>
        </View>
        <View style={styles.stats}>
          {stats.map((s) => (
            <View
              key={s.label}
              accessible
              accessibilityLabel={`${s.value} ${s.label}`}
              style={[styles.stat, { backgroundColor: s.eco ? theme.ecoSurface : theme.surface }]}>
              <Icon name={s.icon} size={16} color={s.eco ? theme.eco : theme.textSecondary} />
              <Text variant="title2" tabular style={s.eco ? { color: theme.eco } : undefined}>
                {s.value}
              </Text>
              <Text variant="caption" tone="secondary" numberOfLines={2}>
                {s.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      <ListSection header={t('profile.account')}>
        <ListRow
          title={t('profile.personalInfo')}
          icon={Icons.person}
          onPress={() => router.push('/edit-profile')}
        />
        <ListRow title={session?.user.email ?? ''} icon={Icons.envelope} />
      </ListSection>

      <ListSection header={t('profile.support')}>
        <ListRow title={t('profile.terms')} icon={Icons.doc} onPress={() => router.push('/legal/terms')} />
        <ListRow
          title={t('profile.privacy')}
          icon={Icons.lock}
          onPress={() => router.push('/legal/privacy')}
        />
        <ListRow
          title={t('profile.contact')}
          icon={Icons.envelope}
          value={SUPPORT_EMAIL}
          onPress={() => void Linking.openURL(`mailto:${SUPPORT_EMAIL}`)}
        />
      </ListSection>

      <FormMessage message={error} />
      <ListSection>
        <ListRow
          title={t('profile.signOut')}
          icon={Icons.signOut}
          disabled={busy}
          onPress={() => run(signOut)}
        />
        <ListRow
          title={t('profile.deleteAccount')}
          icon={Icons.trash}
          destructive
          disabled={busy}
          onPress={() =>
            Alert.alert(t('profile.deleteConfirmTitle'), t('profile.deleteConfirmBody'), [
              { text: t('common.cancel'), style: 'cancel' },
              { text: t('profile.deleteAccount'), style: 'destructive', onPress: () => run(deleteMyAccount) },
            ])
          }
        />
      </ListSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, paddingHorizontal: Spacing.xs },
  identityText: { flex: 1, gap: 2 },
  rating: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs, marginTop: 2 },
  section: { gap: Spacing.sm },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: Spacing.lg },
  stats: { flexDirection: 'row', gap: Spacing.sm },
  stat: { flex: 1, borderRadius: Radius.md, padding: Spacing.md, gap: Spacing.xs },
});
