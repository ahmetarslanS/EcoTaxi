import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Avatar, Badge, Icon, Icons, Text } from '@/components/ui';
import { hairline, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDay, formatNumber, formatTime } from '@/lib/format';

import { perPersonFare, seatsLeft, type RideStatus, type RideType } from '../api';
import { RouteTimeline } from './route-timeline';

export type RideCardData = {
  id: string;
  type: RideType;
  origin_name: string;
  destination_name: string;
  departure_at: string;
  capacity: number;
  seats_taken: number;
  estimated_fare: number | null;
  women_only: boolean;
  status: RideStatus;
  series_id: string | null;
  creator: { id: string; full_name: string; rating_avg: number; rating_count: number };
};

export function RideCard({
  ride,
  showDate,
  footer,
}: {
  ride: RideCardData;
  showDate?: boolean;
  /** Replaces the seats line, e.g. "Onay bekliyor" in My rides. */
  footer?: React.ReactNode;
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const left = seatsLeft(ride);
  const perPerson = perPersonFare(ride.estimated_fare, ride.capacity);
  const isActive = ride.status === 'open' || ride.status === 'full';

  const a11yLabel = [
    formatDay(ride.departure_at),
    formatTime(ride.departure_at),
    `${ride.origin_name} → ${ride.destination_name}`,
    ride.creator.full_name,
    left > 0 ? t('ride.seatsLeft', { count: left }) : t('ride.status.full'),
  ].join(', ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={a11yLabel}
      onPress={() => router.push({ pathname: '/ride/[id]', params: { id: ride.id } })}
      style={({ pressed }) => [styles.card, { backgroundColor: theme.surface, opacity: pressed ? 0.7 : 1 }]}>
      {showDate ? (
        <Text variant="footnote" tone="secondary" weight="600">
          {formatDay(ride.departure_at)}
        </Text>
      ) : null}
      <View style={styles.top}>
        <View style={styles.route}>
          <RouteTimeline
            departureAt={ride.departure_at}
            originName={ride.origin_name}
            destinationName={ride.destination_name}
          />
        </View>
        <View style={styles.price}>
          {ride.type === 'carpool' ? (
            <Text variant="headline" tone="eco">
              {t('ride.free')}
            </Text>
          ) : perPerson != null ? (
            <>
              <Text variant="headline" tabular>
                ~{formatNumber(perPerson)} ₺
              </Text>
              <Text variant="caption" tone="tertiary">
                {t('ride.perPersonShort')}
              </Text>
            </>
          ) : null}
        </View>
      </View>

      {ride.women_only || ride.type === 'carpool' || ride.series_id ? (
        <View style={styles.badges}>
          {ride.type === 'carpool' ? <Badge label={t('ride.carpool')} icon={Icons.car} /> : null}
          {ride.women_only ? (
            <Badge label={t('ride.womenOnly')} icon={Icons.womenOnly} tone="accent" />
          ) : null}
          {ride.series_id ? <Badge label={t('ride.recurring')} icon={Icons.repeat} /> : null}
        </View>
      ) : null}

      <View style={[styles.divider, { backgroundColor: theme.separator }]} />

      <View style={styles.bottom}>
        <Avatar name={ride.creator.full_name} id={ride.creator.id} size={28} />
        <View style={styles.person}>
          <Text variant="subhead" weight="500" numberOfLines={1}>
            {ride.creator.full_name}
          </Text>
          {ride.creator.rating_count > 0 ? (
            <View style={styles.rating}>
              <Icon name={Icons.star} size={11} color={theme.textSecondary} />
              <Text variant="footnote" tone="secondary" tabular>
                {formatNumber(ride.creator.rating_avg, 1)}
              </Text>
            </View>
          ) : null}
        </View>
        {footer ??
          (isActive ? (
            <Text variant="subhead" tone={left > 0 ? 'secondary' : 'tertiary'} weight="500">
              {left > 0 ? t('ride.seatsLeft', { count: left }) : t('ride.status.full')}
            </Text>
          ) : (
            <Text variant="subhead" tone="tertiary" weight="500">
              {t(`ride.status.${ride.status}`)}
            </Text>
          ))}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, padding: Spacing.lg, gap: Spacing.md },
  top: { flexDirection: 'row', gap: Spacing.md },
  route: { flex: 1 },
  price: { alignItems: 'flex-end' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.xs },
  divider: { height: hairline },
  bottom: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  person: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 2 },
});
