import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, Text, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { resetPassword, sendPasswordResetCode } from '@/features/auth/api';
import { authErrorKey } from '@/features/auth/errors';
import { resetPasswordSchema, signInSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

type Form = { email: string; code: string; password: string };

export default function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const [step, setStep] = useState<'email' | 'reset'>('email');
  const [form, setForm] = useState<Form>({ email: '', code: '', password: '' });
  const [errors, setErrors] = useState<FieldErrors<Form>>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSendCode() {
    const result = validate(signInSchema.pick({ email: true }), form);
    setErrors(result.errors ?? {});
    setFormError(undefined);
    if (!result.data) return;

    setSubmitting(true);
    try {
      await sendPasswordResetCode(result.data.email);
      setStep('reset');
    } catch (e) {
      setFormError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  async function onReset() {
    const result = validate(resetPasswordSchema, form);
    setErrors(result.errors ?? {});
    setFormError(undefined);
    if (!result.data) return;

    setSubmitting(true);
    try {
      await resetPassword(result.data.email, result.data.code, result.data.password);
      // Successful recovery signs the user in; the root navigator takes over.
    } catch (e) {
      setFormError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title">{t('auth.resetTitle')}</Text>
        {step === 'reset' ? <Text muted>{t('auth.resetBody')}</Text> : null}
      </View>

      <TextField
        label={t('auth.email')}
        placeholder={t('auth.emailPlaceholder')}
        autoCapitalize="none"
        keyboardType="email-address"
        editable={step === 'email'}
        value={form.email}
        onChangeText={(email) => setForm((f) => ({ ...f, email }))}
        error={errorText(errors.email)}
      />

      {step === 'reset' ? (
        <>
          <TextField
            label={t('auth.code')}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={6}
            value={form.code}
            onChangeText={(code) => setForm((f) => ({ ...f, code }))}
            error={errorText(errors.code)}
          />
          <TextField
            label={t('auth.newPassword')}
            placeholder={t('auth.passwordPlaceholder')}
            secureTextEntry
            autoComplete="new-password"
            textContentType="newPassword"
            value={form.password}
            onChangeText={(password) => setForm((f) => ({ ...f, password }))}
            error={errorText(errors.password)}
          />
        </>
      ) : null}

      <FormMessage message={errorText(formError)} />

      {step === 'email' ? (
        <Button title={t('auth.sendCode')} loading={submitting} onPress={onSendCode} />
      ) : (
        <Button title={t('auth.resetPassword')} loading={submitting} onPress={onReset} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.lg, gap: Spacing.xs },
});
