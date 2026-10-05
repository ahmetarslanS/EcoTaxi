import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, Text, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { resendSignUpCode, verifySignUpCode } from '@/features/auth/api';
import { authErrorKey } from '@/features/auth/errors';
import { validate, verifySchema } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

export default function VerifyEmailScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onVerify() {
    const result = validate(verifySchema, { email, code });
    setInfo(undefined);
    if (!result.data) {
      setError(result.errors.code ?? result.errors.email);
      return;
    }
    setError(undefined);
    setSubmitting(true);
    try {
      await verifySignUpCode(result.data.email, result.data.code);
      // Session arrives -> root navigator shows the app.
    } catch (e) {
      setError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  async function onResend() {
    setError(undefined);
    try {
      await resendSignUpCode(email);
      setInfo(t('auth.codeResent'));
    } catch (e) {
      setError(authErrorKey(e));
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text variant="title">{t('auth.verifyTitle')}</Text>
        <Text muted>{t('auth.verifyBody', { email })}</Text>
      </View>

      <TextField
        label={t('auth.code')}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        value={code}
        onChangeText={setCode}
        onSubmitEditing={onVerify}
      />
      <FormMessage message={errorText(error)} />
      <FormMessage message={info} tone="success" />

      <Button title={t('auth.verify')} loading={submitting} onPress={onVerify} />
      <Button title={t('auth.resendCode')} variant="ghost" onPress={onResend} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginTop: Spacing.xl, marginBottom: Spacing.lg, gap: Spacing.xs },
});
