import { Stack } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { useAppNotifications } from '@/features/notifications/use-app-notifications';

export default function AppLayout() {
  const { t } = useTranslation();
  useAppNotifications();
  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="ride/[id]"
        options={{ title: t('rideDetail.title'), headerBackButtonDisplayMode: 'minimal' }}
      />
      <Stack.Screen
        name="chat/[rideId]"
        options={{ title: t('chat.title'), headerBackButtonDisplayMode: 'minimal' }}
      />
      <Stack.Screen
        name="edit-profile"
        options={{
          title: t('editProfile.title'),
          presentation: 'formSheet',
          sheetAllowedDetents: [0.75, 1],
          sheetGrabberVisible: true,
        }}
      />
      <Stack.Screen
        name="report"
        options={{
          title: t('report.title'),
          presentation: 'formSheet',
          sheetAllowedDetents: [0.8, 1],
          sheetGrabberVisible: true,
        }}
      />
    </Stack>
  );
}
