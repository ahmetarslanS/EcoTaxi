import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActionSheetIOS, Alert, Platform, Pressable } from 'react-native';

import { Icon, Icons } from '@/components/ui';
import { useBlockUser } from '@/features/safety/api';
import { useTheme } from '@/hooks/use-theme';

/** Header "…" menu on someone else's ride: report the ride, block its organiser. */
export function RideActionsMenu({
  rideId,
  organizer,
}: {
  rideId: string;
  organizer: { id: string; full_name: string };
}) {
  const { t } = useTranslation();
  const theme = useTheme();
  const block = useBlockUser();

  const report = () => router.push({ pathname: '/report', params: { rideId, userId: organizer.id } });
  const confirmBlock = () =>
    Alert.alert(t('rideDetail.blockConfirmTitle'), t('rideDetail.blockConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('rideDetail.block', { name: organizer.full_name }),
        style: 'destructive',
        onPress: () =>
          block.mutate(organizer.id, {
            onSuccess: () => {
              Alert.alert(t('rideDetail.blocked'));
              router.back();
            },
          }),
      },
    ]);

  const open = () => {
    const options = [
      t('rideDetail.report'),
      t('rideDetail.block', { name: organizer.full_name }),
      t('common.cancel'),
    ];
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { options, destructiveButtonIndex: 1, cancelButtonIndex: 2 },
        (i) => (i === 0 ? report() : i === 1 ? confirmBlock() : undefined),
      );
    } else {
      Alert.alert('', undefined, [
        { text: options[0], onPress: report },
        { text: options[1], style: 'destructive', onPress: confirmBlock },
        { text: options[2], style: 'cancel' },
      ]);
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('rideDetail.report')}
      hitSlop={12}
      onPress={open}>
      <Icon name={Icons.more} size={22} color={theme.accentText} />
    </Pressable>
  );
}
