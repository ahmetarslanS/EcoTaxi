import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { signInWithPassword } from '@/features/auth/api';
import { AuthHeader } from '@/features/auth/components/auth-header';
import { authErrorKey } from '@/features/auth/errors';
import { passwordSignInSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

type Form = { email: string; password: string };

export default function PasswordSignInScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const params = useLocalSearchParams<{ email?: string }>();
  const [form, setForm] = useState<Form>({ email: params.email ?? '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Form>>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    const result = validate(passwordSignInSchema, form);
    setErrors(result.errors ?? {});
    setFormError(undefined);
    if (!result.data) return;
    setSubmitting(true);
    try {
      await signInWithPassword(result.data.email, result.data.password);
    } catch (e) {
      setFormError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen mode="bare">
      <AuthHeader title={t('auth.signIn')} />
      <View style={styles.form}>
        <TextField
          label={t('auth.email')}
          placeholder={t('auth.emailPlaceholder')}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="username"
          value={form.email}
          onChangeText={(email) => {
            setForm((f) => ({ ...f, email }));
            setErrors((e) => ({ ...e, email: undefined }));
          }}
          error={errorText(errors.email)}
        />
        <TextField
          label={t('auth.password')}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          value={form.password}
          onChangeText={(password) => {
            setForm((f) => ({ ...f, password }));
            setErrors((e) => ({ ...e, password: undefined }));
          }}
          error={errorText(errors.password)}
          onSubmitEditing={onSubmit}
        />
        <FormMessage message={errorText(formError)} />
        <Button title={t('auth.signIn')} loading={submitting} onPress={onSubmit} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
});
