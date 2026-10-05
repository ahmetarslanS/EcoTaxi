import { Link, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, Text, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { signIn } from '@/features/auth/api';
import { authErrorKey } from '@/features/auth/errors';
import { signInSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

type Form = { email: string; password: string };

export default function SignInScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const [form, setForm] = useState<Form>({ email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Form>>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    const result = validate(signInSchema, form);
    setErrors(result.errors ?? {});
    setFormError(undefined);
    if (!result.data) return;

    setSubmitting(true);
    try {
      await signIn(result.data.email, result.data.password);
      // The root navigator switches to the app once the session arrives.
    } catch (e) {
      const key = authErrorKey(e);
      if (key === 'auth.errors.emailNotConfirmed') {
        router.push({ pathname: '/verify-email', params: { email: result.data.email } });
      } else {
        setFormError(key);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title">{t('common.appName')}</Text>
        <Text muted>{t('auth.tagline')}</Text>
      </View>

      <TextField
        label={t('auth.email')}
        placeholder={t('auth.emailPlaceholder')}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="username"
        value={form.email}
        onChangeText={(email) => setForm((f) => ({ ...f, email }))}
        error={errorText(errors.email)}
      />
      <TextField
        label={t('auth.password')}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        value={form.password}
        onChangeText={(password) => setForm((f) => ({ ...f, password }))}
        error={errorText(errors.password)}
        onSubmitEditing={onSubmit}
      />
      <FormMessage message={errorText(formError)} />

      <Button title={t('auth.signIn')} loading={submitting} onPress={onSubmit} />

      <View style={styles.links}>
        <Link href="/forgot-password">
          <Text variant="link">{t('auth.forgotPassword')}</Text>
        </Link>
        <Link href="/sign-up">
          <Text variant="link">{t('auth.noAccount')}</Text>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.lg, gap: Spacing.xs },
  links: { gap: Spacing.md, alignItems: 'center', marginTop: Spacing.sm },
});
