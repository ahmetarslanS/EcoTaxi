import { Link, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, Text, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { signUp } from '@/features/auth/api';
import { authErrorKey } from '@/features/auth/errors';
import { signUpSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

type Form = { fullName: string; email: string; password: string };

export default function SignUpScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const [form, setForm] = useState<Form>({ fullName: '', email: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Form>>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    const result = validate(signUpSchema, form);
    setErrors(result.errors ?? {});
    setFormError(undefined);
    if (!result.data) return;

    setSubmitting(true);
    try {
      await signUp(result.data.fullName, result.data.email, result.data.password);
      router.replace({ pathname: '/verify-email', params: { email: result.data.email } });
    } catch (e) {
      setFormError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title">{t('auth.signUp')}</Text>
        <Text muted>{t('auth.tagline')}</Text>
      </View>

      <TextField
        label={t('auth.fullName')}
        autoComplete="name"
        textContentType="name"
        value={form.fullName}
        onChangeText={(fullName) => setForm((f) => ({ ...f, fullName }))}
        error={errorText(errors.fullName)}
      />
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
        placeholder={t('auth.passwordPlaceholder')}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        value={form.password}
        onChangeText={(password) => setForm((f) => ({ ...f, password }))}
        error={errorText(errors.password)}
        onSubmitEditing={onSubmit}
      />
      <FormMessage message={errorText(formError)} />

      <Button title={t('auth.signUp')} loading={submitting} onPress={onSubmit} />

      <View style={styles.links}>
        <Link href="/sign-in" replace>
          <Text variant="link">{t('auth.haveAccount')}</Text>
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.lg, gap: Spacing.xs },
  links: { alignItems: 'center', marginTop: Spacing.sm },
});
