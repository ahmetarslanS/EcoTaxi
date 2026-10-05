import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

/** Ride whose chat is on screen; its message notifications are not shown as banners. */
let activeChatRideId: string | null = null;
export function setActiveChat(rideId: string | null) {
  activeChatRideId = rideId;
}

Notifications.setNotificationHandler({
  handleNotification: async (notification) => {
    const data = notification.request.content.data as { rideId?: string; url?: string };
    const inThisChat =
      !!activeChatRideId && data.rideId === activeChatRideId && data.url?.startsWith('/chat/');
    return {
      shouldShowBanner: !inThisChat,
      shouldShowList: !inThisChat,
      shouldPlaySound: !inThisChat,
      shouldSetBadge: false,
    };
  },
});

let currentToken: string | null = null;

// Dev-only handle for scripted push tests over the Metro debugger. Stripped from release builds.
if (__DEV__) (globalThis as { __push?: unknown }).__push = { Notifications, projectId: () => projectId() };

export type PushStatus = 'granted' | 'denied' | 'undetermined' | 'unsupported';

function projectId(): string | undefined {
  return Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
}

export async function getPushStatus(): Promise<PushStatus> {
  if (!Device.isDevice && Platform.OS === 'ios') return 'unsupported'; // iOS simulators can't receive remote push
  const { status } = await Notifications.getPermissionsAsync();
  return status;
}

/**
 * Registers this device's Expo push token for the signed-in user.
 * `prompt: false` only registers when permission was already granted (safe at app start);
 * `prompt: true` asks the OS — call it right after a meaningful action (create/join a ride).
 */
export async function registerForPush({ prompt }: { prompt: boolean }): Promise<PushStatus> {
  let status = await getPushStatus();
  if (status === 'unsupported') return status;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'EcoTaxi',
      importance: Notifications.AndroidImportance.HIGH,
      lightColor: '#EE7D00',
    });
  }
  if (status !== 'granted' && prompt) {
    status = (await Notifications.requestPermissionsAsync()).status;
  }
  if (status !== 'granted') return status;

  const id = projectId();
  if (!id) {
    // No EAS project yet (see docs/PLAN.md, Faz 4): local notifications work, remote push can't be addressed.
    if (__DEV__) console.info('[push] no EAS projectId; skipping token registration');
    return status;
  }
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId: id });
  if (token !== currentToken) {
    const { error } = await supabase.rpc('register_push_token', { p_token: token, p_platform: Platform.OS });
    if (error) throw error;
    currentToken = token;
  }
  return status;
}

/** Call before signing out so the next account on this device doesn't get our notifications. */
export async function unregisterPush() {
  if (!currentToken) return;
  await supabase.from('push_tokens').delete().eq('token', currentToken);
  currentToken = null;
}
