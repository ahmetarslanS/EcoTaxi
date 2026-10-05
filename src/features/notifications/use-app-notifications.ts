import { useQueryClient } from '@tanstack/react-query';
import * as Notifications from 'expo-notifications';
import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/features/auth/auth-provider';
import { supabase } from '@/lib/supabase';

import { registerForPush } from './push';

/**
 * Signed-in side effects: keep the push token and notification language current, open the right
 * screen when a notification is tapped, and refresh ride/unread data when something happens.
 */
export function useAppNotifications() {
  const { session } = useAuth();
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();
  const userId = session?.user.id;
  const lastResponse = Notifications.useLastNotificationResponse();

  useEffect(() => {
    if (!userId) return;
    void registerForPush({ prompt: false }).catch(() => undefined);
    void supabase
      .from('profiles')
      .update({ locale: i18n.language === 'en' ? 'en' : 'tr' })
      .eq('id', userId)
      .then(() => undefined);
  }, [userId, i18n.language]);

  useEffect(() => {
    const url = (lastResponse?.notification.request.content.data as { url?: string } | undefined)?.url;
    if (url && /^\/(ride|chat)\/[0-9a-f-]{36}$/.test(url)) {
      router.push(url as never);
    }
  }, [lastResponse]);

  useEffect(() => {
    if (!userId) return;
    const refresh = () => {
      void queryClient.invalidateQueries({ queryKey: ['rides'] });
      void queryClient.invalidateQueries({ queryKey: ['unread'] });
    };
    const channel = supabase
      .channel(`activity:${userId}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        refresh,
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        () => void queryClient.invalidateQueries({ queryKey: ['unread'] }),
      )
      .subscribe();
    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, queryClient]);
}
