import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, RefreshControl, StyleSheet, View } from 'react-native';

import {
  Button,
  EmptyState,
  FormMessage,
  Icon,
  Icons,
  Screen,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { useCampusImpact } from '@/features/profile/api';
import { useRideFeed, type RideDirection } from '@/features/rides/api';
import { DayStrip } from '@/features/rides/components/day-strip';
import { RideCard } from '@/features/rides/components/ride-card';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber, startOfDay } from '@/lib/format';

export default function ExploreScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const [direction, setDirection] = useState<RideDirection>('to_campus');
  const [day, setDay] = useState(() => startOfDay(new Date()));
  const feed = useRideFeed(direction, day);
  const impact = useCampusImpact();

  const co2 = Number(impact.data?.co2_saved_kg ?? 0);

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={feed.isRefetching}
          onRefresh={() => {
            void feed.refetch();
            void impact.refetch();
          }}
        />
      }>
      <View style={styles.filters}>
        <SegmentedControl
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'to_campus', label: t('explore.toCampus') },
            { value: 'from_campus', label: t('explore.fromCampus') },
          ]}
        />
        <DayStrip selected={day} onSelect={setDay} />
      </View>

      {co2 >= 1 ? (
        <View style={[styles.impact, { backgroundColor: theme.ecoSurface }]}>
          <Icon name={Icons.leaf} size={16} color={theme.eco} />
          <Text variant="footnote" style={[styles.flex, { color: theme.eco }]}>
            {t('explore.campusImpact', { kg: formatNumber(co2) })}
          </Text>
        </View>
      ) : null}

      {feed.isPending ? (
        <ActivityIndicator style={styles.loading} />
      ) : feed.isError ? (
        <View style={styles.list}>
          <FormMessage message={t('common.genericError')} />
          <Button title={t('common.retry')} variant="secondary" onPress={() => feed.refetch()} />
        </View>
      ) : feed.data.length === 0 ? (
        <EmptyState
          icon={Icons.route}
          title={t('explore.emptyTitle')}
          body={t('explore.emptyBody')}
          action={
            <Button
              title={t('explore.createRide')}
              icon={Icons.plus}
              onPress={() => router.navigate('/create')}
            />
          }
        />
      ) : (
        <View style={styles.list}>
          {feed.data.map((ride) => (
            <RideCard key={ride.id} ride={ride} />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { gap: Spacing.md },
  impact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  flex: { flex: 1 },
  list: { gap: Spacing.md },
  loading: { marginTop: Spacing.xxl },
});
