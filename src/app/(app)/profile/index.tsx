import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, Text } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { deleteMyAccount, signOut } from '@/features/auth/api';
import { useAuth } from '@/features/auth/auth-provider';
import { useMyProfile } from '@/features/profile/api';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const { session } = useAuth();
  const profile = useMyProfile();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<void>) {
    setError(undefined);
    setBusy(true);
    try {
      await action();
    } catch {
      setError(t('common.genericError'));
      setBusy(false);
    }
  }

  function confirmDelete() {
    Alert.alert(t('profile.deleteConfirmTitle'), t('profile.deleteConfirmBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      { text: t('profile.deleteAccount'), style: 'destructive', onPress: () => run(deleteMyAccount) },
    ]);
  }

  return (
    <Screen edges={[]}>
      {profile.isPending ? (
        <ActivityIndicator />
      ) : profile.data ? (
        <View style={styles.card}>
          <Text variant="subtitle">{profile.data.full_name}</Text>
          <Text muted>{session?.user.email}</Text>
          <Text muted>
            {profile.data.role === 'staff' ? t('profile.roleStaff') : t('profile.roleStudent')}
          </Text>
          <Text>
            {profile.data.rating_count > 0
              ? t('profile.rating', {
                  avg: profile.data.rating_avg.toFixed(1),
                  count: profile.data.rating_count,
                })
              : t('profile.noRating')}
          </Text>
        </View>
      ) : (
        <FormMessage message={t('common.genericError')} />
      )}

      <FormMessage message={error} />
      <View style={styles.actions}>
        <Button
          title={t('profile.signOut')}
          variant="secondary"
          disabled={busy}
          onPress={() => run(signOut)}
        />
        <Button title={t('profile.deleteAccount')} variant="danger" disabled={busy} onPress={confirmDelete} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.xs },
  actions: { marginTop: 'auto', gap: Spacing.sm },
});
