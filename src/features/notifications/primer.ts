import { Alert } from 'react-native';

import i18n from '@/lib/i18n';

import { getPushStatus, registerForPush } from './push';

/**
 * Asks for notification permission in context (after creating/joining a ride), with our own
 * explanation first so a "no" doesn't burn the one-time OS prompt.
 */
export async function askForPushInContext() {
  if ((await getPushStatus()) !== 'undetermined') return;
  Alert.alert(i18n.t('notifications.primerTitle'), i18n.t('notifications.primerBody'), [
    { text: i18n.t('notifications.later'), style: 'cancel' },
    {
      text: i18n.t('notifications.allow'),
      onPress: () => void registerForPush({ prompt: true }).catch(() => undefined),
    },
  ]);
}
