import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, SegmentedControl, Text, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { useMyProfile, useUpdateProfile, type Gender } from '@/features/profile/api';
import { dbErrorKey } from '@/lib/db-errors';
import { useErrorText } from '@/lib/i18n/use-error-text';

const PHONE = /^\+?[0-9 ]{10,16}$/;

export default function EditProfileScreen() {
  const profile = useMyProfile();
  if (!profile.data) return <ActivityIndicator style={styles.loading} />;
  return <EditProfileForm profile={profile.data} />;
}

type MyProfile = NonNullable<ReturnType<typeof useMyProfile>['data']>;

function EditProfileForm({ profile }: { profile: MyProfile }) {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const update = useUpdateProfile();
  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [gender, setGender] = useState<Gender | null>(profile.gender);
  const [errors, setErrors] = useState<{ fullName?: string; phone?: string }>({});
  const genderLocked = profile.gender === 'female' || profile.gender === 'male';

  function save() {
    const next = {
      fullName: fullName.trim().length < 2 ? 'auth.errors.nameRequired' : undefined,
      phone: phone.trim() && !PHONE.test(phone.trim()) ? 'editProfile.phoneInvalid' : undefined,
    };
    setErrors(next);
    if (next.fullName || next.phone) return;
    update.mutate(
      {
        full_name: fullName.trim(),
        phone: phone.trim() || null,
        ...(genderLocked || !gender ? {} : { gender }),
      },
      { onSuccess: () => router.back() },
    );
  }

  return (
    <Screen
      footer={
        <>
          <FormMessage message={update.error ? errorText(dbErrorKey(update.error)) : undefined} />
          <Button title={t('common.save')} loading={update.isPending} onPress={save} />
        </>
      }>
      <TextField
        label={t('editProfile.fullName')}
        value={fullName}
        onChangeText={setFullName}
        autoComplete="name"
        error={errorText(errors.fullName)}
      />
      <TextField
        label={t('editProfile.phone')}
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
        placeholder="+90 5XX XXX XX XX"
        hint={t('editProfile.phoneHint')}
        error={errorText(errors.phone)}
      />
      <View style={styles.group}>
        <Text variant="footnote" tone="secondary" weight="500">
          {t('editProfile.gender')}
        </Text>
        <View pointerEvents={genderLocked ? 'none' : 'auto'} style={genderLocked && styles.locked}>
          <SegmentedControl
            value={gender ?? 'unset'}
            onChange={(value) => setGender(value === 'unset' ? null : value)}
            options={[
              { value: 'female', label: t('editProfile.female') },
              { value: 'male', label: t('editProfile.male') },
              { value: 'undisclosed', label: t('editProfile.undisclosed') },
            ]}
          />
        </View>
        <Text variant="footnote" tone="tertiary">
          {t('editProfile.genderHint')}
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  loading: { marginTop: Spacing.xxl },
  group: { gap: Spacing.sm },
  locked: { opacity: 0.5 },
});
