import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, RefreshControl, StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  EmptyState,
  FormMessage,
  Icons,
  Screen,
  SegmentedControl,
  Text,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useUnreadCounts } from '@/features/chat/api';
import { useMyRides } from '@/features/rides/api';
import { RideCard } from '@/features/rides/components/ride-card';

export default function TripsScreen() {
  const { t } = useTranslation();
  const [scope, setScope] = useState<'upcoming' | 'past'>('upcoming');
  const rides = useMyRides(scope);
  const unread = useUnreadCounts().data ?? {};

  return (
    <Screen
      refreshControl={<RefreshControl refreshing={rides.isRefetching} onRefresh={() => rides.refetch()} />}>
      <SegmentedControl
        value={scope}
        onChange={setScope}
        options={[
          { value: 'upcoming', label: t('trips.upcoming') },
          { value: 'past', label: t('trips.past') },
        ]}
      />

      {rides.isPending ? (
        <ActivityIndicator style={styles.loading} />
      ) : rides.isError ? (
        <View style={styles.list}>
          <FormMessage message={t('common.genericError')} />
          <Button title={t('common.retry')} variant="secondary" onPress={() => rides.refetch()} />
        </View>
      ) : rides.data.length === 0 ? (
        <EmptyState
          icon={Icons.calendar}
          title={scope === 'upcoming' ? t('trips.emptyUpcomingTitle') : t('trips.emptyPastTitle')}
          body={scope === 'upcoming' ? t('trips.emptyUpcomingBody') : undefined}
        />
      ) : (
        <View style={styles.list}>
          {rides.data.map((ride) => (
            <RideCard
              key={ride.id}
              ride={ride}
              showDate
              footer={
                scope === 'past' ? undefined : (unread[ride.id] ?? 0) > 0 ? (
                  <Badge
                    label={t('chat.openWithUnread', { count: unread[ride.id] })}
                    icon={Icons.chat}
                    tone="accent"
                  />
                ) : ride.isCreator ? (
                  ride.pendingRequests > 0 ? (
                    <Badge label={t('trips.requests', { count: ride.pendingRequests })} tone="accent" />
                  ) : (
                    <Text variant="subhead" tone="secondary" weight="500">
                      {t('trips.organizer')}
                    </Text>
                  )
                ) : (
                  <Text
                    variant="subhead"
                    tone={ride.myStatus === 'accepted' ? 'eco' : 'secondary'}
                    weight="500">
                    {ride.myStatus === 'accepted' ? t('trips.accepted') : t('trips.pending')}
                  </Text>
                )
              }
            />
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: Spacing.xxl },
  list: { gap: Spacing.md },
});
