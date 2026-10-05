import { useQueryClient } from '@tanstack/react-query';
import { router, Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useHeaderHeight } from 'expo-router/react-navigation';
import { useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ActionSheetIOS,
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icon, Icons, Text } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';
import {
  chatKeys,
  markRideRead,
  useMessages,
  useRideContacts,
  useSendMessage,
  type ChatMessage,
} from '@/features/chat/api';
import { Composer } from '@/features/chat/components/composer';
import { MessageBubble } from '@/features/chat/components/message-bubble';
import { setActiveChat } from '@/features/notifications/push';
import { useRide } from '@/features/rides/api';
import { useBlockUser } from '@/features/safety/api';
import { useTheme } from '@/hooks/use-theme';
import { formatDay, formatTime } from '@/lib/format';

export default function ChatScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const headerHeight = useHeaderHeight();
  const queryClient = useQueryClient();
  const { session } = useAuth();
  const me = session?.user.id;
  const { rideId } = useLocalSearchParams<{ rideId: string }>();
  const ride = useRide(rideId);
  const messages = useMessages(rideId);
  const send = useSendMessage(rideId);
  const contacts = useRideContacts(rideId);
  const block = useBlockUser();

  // Read state + banner suppression while this chat is visible.
  useFocusEffect(
    useCallback(() => {
      setActiveChat(rideId);
      return () => setActiveChat(null);
    }, [rideId]),
  );
  const newest = messages.data?.[0]?.id;
  useEffect(() => {
    void markRideRead(rideId).then(() => queryClient.invalidateQueries({ queryKey: chatKeys.unread }));
  }, [rideId, newest, queryClient]);

  const others = (contacts.data ?? []).filter((c) => c.user_id !== me);
  const nameOf = (userId: string) =>
    ride.data?.members.find((m) => m.user_id === userId)?.profile.full_name ?? '';

  function showCallMenu() {
    if (!others.length) return Alert.alert(t('chat.call'), t('chat.noPhones'));
    const options = [
      ...others.map((c) => t('chat.callPerson', { name: nameOf(c.user_id) })),
      t('common.cancel'),
    ];
    const call = (i: number) =>
      others[i] && void Linking.openURL(`tel:${others[i].phone!.replace(/\s/g, '')}`);
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions({ options, cancelButtonIndex: options.length - 1 }, call);
    } else {
      Alert.alert(t('chat.call'), undefined, [
        ...others.map((_, i) => ({ text: options[i], onPress: () => call(i) })),
        { text: t('common.cancel'), style: 'cancel' as const },
      ]);
    }
  }

  function messageActions(message: ChatMessage) {
    const name = message.sender?.full_name ?? nameOf(message.sender_id);
    const report = () =>
      router.push({
        pathname: '/report',
        params: { rideId, userId: message.sender_id, messageId: String(message.id) },
      });
    const blockUser = () =>
      Alert.alert(t('rideDetail.blockConfirmTitle'), t('rideDetail.blockConfirmBody'), [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('rideDetail.block', { name }),
          style: 'destructive',
          onPress: () => block.mutate(message.sender_id),
        },
      ]);
    const options = [t('chat.reportMessage'), t('rideDetail.block', { name }), t('common.cancel')];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, destructiveButtonIndex: 1, cancelButtonIndex: 2 },
        (i) => (i === 0 ? report() : i === 1 ? blockUser() : undefined),
      );
    } else {
      Alert.alert(name, undefined, [
        { text: options[0], onPress: report },
        { text: options[1], style: 'destructive', onPress: blockUser },
        { text: options[2], style: 'cancel' },
      ]);
    }
  }

  const r = ride.data;
  const data = messages.data ?? [];

  return (
    <>
      <Stack.Screen
        options={{
          headerTitle: () =>
            r ? (
              <View style={styles.headerTitle}>
                <Text variant="headline" numberOfLines={1}>
                  {r.origin_name} → {r.destination_name}
                </Text>
                <Text variant="caption" tone="secondary">
                  {formatDay(r.departure_at)} · {formatTime(r.departure_at)}
                </Text>
              </View>
            ) : null,
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('chat.call')}
              hitSlop={12}
              onPress={showCallMenu}>
              <Icon name={Icons.phone} size={20} color={theme.accentText} />
            </Pressable>
          ),
        }}
      />
      <SafeAreaView edges={['bottom']} style={[styles.flex, { backgroundColor: theme.background }]}>
        <KeyboardAvoidingView style={styles.flex} behavior="padding" keyboardVerticalOffset={headerHeight}>
          {messages.isPending ? (
            <ActivityIndicator style={styles.flex} />
          ) : (
            <FlatList
              inverted
              data={data}
              keyExtractor={(m) => String(m.id)}
              contentContainerStyle={styles.list}
              keyboardDismissMode="interactive"
              ListEmptyComponent={
                <Text tone="tertiary" style={styles.empty}>
                  {t('chat.empty')}
                </Text>
              }
              renderItem={({ item, index }) => {
                const older = data[index + 1];
                const newer = data[index - 1];
                const sameAsOlder = older?.kind === 'user' && older.sender_id === item.sender_id;
                const sameAsNewer = newer?.kind === 'user' && newer.sender_id === item.sender_id;
                const isMine = item.sender_id === me;
                return (
                  <MessageBubble
                    message={item}
                    isMine={isMine}
                    showName={!sameAsOlder}
                    showTime={!sameAsNewer}
                    onLongPress={isMine || item.kind !== 'user' ? undefined : () => messageActions(item)}
                  />
                );
              }}
            />
          )}
          <Composer
            disabled={r?.status === 'cancelled' || r?.status === 'expired'}
            onSend={(text) => send.mutate(text)}
          />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  headerTitle: { alignItems: 'center', maxWidth: 240 },
  list: { flexGrow: 1, padding: Spacing.md, gap: Spacing.xs },
  // Inverted list: flip back so the empty hint reads normally and sits at the top.
  empty: { textAlign: 'center', marginTop: Spacing.xl, transform: [{ scaleY: -1 }] },
});
