import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, RefreshControl, StyleSheet, View } from 'react-native';

import {
  Badge,
  Button,
  EmptyState,
  FormMessage,
  Icons,
  ListRow,
  ListSection,
  Screen,
  Text,
} from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import { useUnreadCounts } from '@/features/chat/api';
import { askForPushInContext } from '@/features/notifications/primer';
import {
  perPersonFare,
  useCancelRide,
  useLeaveRide,
  useRequestToJoin,
  useRespondToRequest,
  useRide,
  useStopSeries,
  type RideDetail,
} from '@/features/rides/api';
import { PersonRow } from '@/features/rides/components/person-row';
import { RideActionsMenu } from '@/features/rides/components/ride-actions-menu';
import { RouteTimeline } from '@/features/rides/components/route-timeline';
import { formatDay, formatNumber } from '@/lib/format';
import { dbErrorKey } from '@/lib/db-errors';
import { useErrorText } from '@/lib/i18n/use-error-text';

export default function RideDetailScreen() {
  const { t } = useTranslation();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ride = useRide(id);

  if (ride.isPending) return <ActivityIndicator style={styles.loading} />;
  if (!ride.data) {
    return (
      <Screen>
        <EmptyState icon={Icons.route} title={t('common.genericError')} />
      </Screen>
    );
  }
  return (
    <RideDetailContent ride={ride.data} refreshing={ride.isRefetching} onRefresh={() => ride.refetch()} />
  );
}

function RideDetailContent({
  ride,
  refreshing,
  onRefresh,
}: {
  ride: RideDetail;
  refreshing: boolean;
  onRefresh: () => void;
}) {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const { session } = useAuth();
  const me = session?.user.id;

  const join = useRequestToJoin();
  const leave = useLeaveRide();
  const respond = useRespondToRequest();
  const cancel = useCancelRide();
  const stopSeries = useStopSeries();
  const unread = useUnreadCounts().data?.[ride.id] ?? 0;
  const mutationError = [join, leave, respond, cancel, stopSeries].find((m) => m.error)?.error;

  const isCreator = ride.creator_id === me;
  const myMembership = ride.members.find((m) => m.user_id === me);
  const accepted = ride.members.filter((m) => m.status === 'accepted' && !m.is_creator);
  const pending = ride.members.filter((m) => m.status === 'pending');
  const isActive = ride.status === 'open' || ride.status === 'full';
  const perPerson = perPersonFare(ride.estimated_fare, ride.capacity);

  const confirm = (title: string, body: string, action: string, onConfirm: () => void) =>
    Alert.alert(title, body, [
      { text: t('common.cancel'), style: 'cancel' },
      { text: action, style: 'destructive', onPress: onConfirm },
    ]);

  const footer = (() => {
    if (!isActive) return null;
    if (isCreator) {
      return (
        <>
          <Button
            title={t('rideDetail.cancelRide')}
            variant="destructive"
            loading={cancel.isPending}
            onPress={() =>
              confirm(
                t('rideDetail.cancelConfirmTitle'),
                t('rideDetail.cancelConfirmBody'),
                t('rideDetail.cancelRide'),
                () => cancel.mutate(ride.id),
              )
            }
          />
          {ride.series_id ? (
            <Button
              title={t('rideDetail.stopSeries')}
              variant="plain"
              loading={stopSeries.isPending}
              onPress={() =>
                confirm(
                  t('rideDetail.stopSeries'),
                  t('rideDetail.stopSeriesConfirmBody'),
                  t('rideDetail.stopSeries'),
                  () => stopSeries.mutate(ride.series_id!),
                )
              }
            />
          ) : null}
        </>
      );
    }
    switch (myMembership?.status) {
      case 'pending':
        return (
          <>
            <Text variant="subhead" tone="secondary" style={styles.center}>
              {t('rideDetail.requested')}
            </Text>
            <Button
              title={t('rideDetail.withdraw')}
              variant="secondary"
              loading={leave.isPending}
              onPress={() => leave.mutate(ride.id)}
            />
          </>
        );
      case 'accepted':
        return (
          <>
            <Text variant="subhead" tone="eco" weight="600" style={styles.center}>
              {t('rideDetail.accepted')}
            </Text>
            <Button
              title={t('rideDetail.leave')}
              variant="destructive"
              loading={leave.isPending}
              onPress={() =>
                confirm(
                  t('rideDetail.leaveConfirmTitle'),
                  t('rideDetail.leaveConfirmBody'),
                  t('rideDetail.leave'),
                  () => leave.mutate(ride.id),
                )
              }
            />
          </>
        );
      case 'rejected':
        return (
          <Text variant="subhead" tone="secondary" style={styles.center}>
            {t('rideDetail.rejected')}
          </Text>
        );
      default:
        return (
          <Button
            title={t('rideDetail.join')}
            disabled={ride.status !== 'open'}
            loading={join.isPending}
            onPress={() =>
              join.mutate(
                { rideId: ride.id, rejoin: myMembership?.status === 'left' },
                { onSuccess: () => void askForPushInContext() },
              )
            }
          />
        );
    }
  })();

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: isCreator
            ? undefined
            : () => <RideActionsMenu rideId={ride.id} organizer={ride.creator} />,
        }}
      />
      <Screen
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        footer={
          footer || mutationError ? (
            <>
              <FormMessage message={mutationError ? errorText(dbErrorKey(mutationError)) : undefined} />
              {footer}
            </>
          ) : undefined
        }>
        <View style={styles.hero}>
          <Text variant="subhead" tone="secondary" weight="600">
            {formatDay(ride.departure_at)}
            {isActive ? '' : ` · ${t(`ride.status.${ride.status}`)}`}
          </Text>
          <RouteTimeline
            large
            departureAt={ride.departure_at}
            originName={ride.origin_name}
            destinationName={ride.destination_name}
          />
          {ride.women_only || ride.series_id ? (
            <View style={styles.badges}>
              {ride.women_only ? (
                <Badge label={t('ride.womenOnly')} icon={Icons.womenOnly} tone="accent" />
              ) : null}
              {ride.series_id ? <Badge label={t('ride.recurring')} icon={Icons.repeat} /> : null}
            </View>
          ) : null}
        </View>

        <ListSection footer={ride.type === 'carpool' ? t('rideDetail.carpoolNoFare') : undefined}>
          <ListRow
            title={t('rideDetail.type')}
            icon={ride.type === 'carpool' ? Icons.car : Icons.taxi}
            value={ride.type === 'carpool' ? t('ride.carpool') : t('ride.taxiShare')}
          />
          <ListRow
            title={t('rideDetail.seats')}
            icon={Icons.people}
            value={t('rideDetail.seatsValue', { taken: ride.seats_taken, capacity: ride.capacity })}
          />
          {ride.type === 'carpool' ? (
            <ListRow title={t('rideDetail.fare')} icon={Icons.lira} value={t('ride.free')} />
          ) : ride.estimated_fare != null && perPerson != null ? (
            <ListRow
              title={t('rideDetail.fare')}
              icon={Icons.lira}
              subtitle={t('rideDetail.fareValue', {
                total: formatNumber(ride.estimated_fare),
                perPerson: formatNumber(perPerson),
              })}
            />
          ) : null}
        </ListSection>

        {ride.notes ? (
          <ListSection header={t('rideDetail.notes')}>
            <Text style={styles.notes}>{ride.notes}</Text>
          </ListSection>
        ) : null}

        <ListSection header={t('rideDetail.organizer')}>
          <PersonRow person={ride.creator} isMe={isCreator} />
        </ListSection>

        {accepted.length ? (
          <ListSection header={t('rideDetail.members')}>
            {accepted.map((m) => (
              <PersonRow key={m.user_id} person={m.profile} isMe={m.user_id === me} />
            ))}
          </ListSection>
        ) : null}

        {isCreator && pending.length && isActive ? (
          <ListSection header={t('rideDetail.requests')}>
            {pending.map((m) => (
              <PersonRow
                key={m.user_id}
                person={m.profile}
                accessory={
                  <View style={styles.requestActions}>
                    <Button
                      size="small"
                      variant="secondary"
                      title={t('rideDetail.reject')}
                      disabled={respond.isPending}
                      onPress={() => respond.mutate({ rideId: ride.id, userId: m.user_id, accept: false })}
                    />
                    <Button
                      size="small"
                      title={t('rideDetail.accept')}
                      disabled={respond.isPending || ride.status === 'full'}
                      onPress={() => respond.mutate({ rideId: ride.id, userId: m.user_id, accept: true })}
                    />
                  </View>
                }
              />
            ))}
          </ListSection>
        ) : null}

        {(isCreator || myMembership?.status === 'accepted') && ride.status !== 'expired' ? (
          <Button
            title={unread > 0 ? t('chat.openWithUnread', { count: unread }) : t('chat.open')}
            icon={Icons.chat}
            variant="secondary"
            onPress={() => router.push({ pathname: '/chat/[rideId]', params: { rideId: ride.id } })}
          />
        ) : null}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: Spacing.xxl },
  hero: { gap: Spacing.lg, paddingHorizontal: Spacing.xs },
  badges: { flexDirection: 'row', gap: Spacing.xs },
  notes: { padding: Spacing.lg },
  requestActions: { flexDirection: 'row', gap: Spacing.sm },
  center: { textAlign: 'center' },
});
