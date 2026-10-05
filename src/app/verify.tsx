import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View, type TextInput } from 'react-native';

import { Button, FormMessage, Screen, Text, TextField } from '@/components/ui';
import { OTP_LENGTH } from '@/config/app';
import { Spacing } from '@/constants/theme';
import { requestSignInCode, requestSignUpCode, verifyEmailCode } from '@/features/auth/api';
import { AuthHeader } from '@/features/auth/components/auth-header';
import { authErrorKey } from '@/features/auth/errors';
import { codeField } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

const RESEND_SECONDS = 60;

export default function VerifyScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const {
    email = '',
    mode = 'signin',
    name = '',
  } = useLocalSearchParams<{
    email: string;
    mode?: 'signin' | 'signup';
    name?: string;
  }>();
  const inputRef = useRef<TextInput>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [submitting, setSubmitting] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function verify(value: string) {
    const parsed = codeField.safeParse(value);
    if (!parsed.success) return setError('auth.errors.codeInvalid');
    setError(undefined);
    setInfo(undefined);
    setSubmitting(true);
    try {
      await verifyEmailCode(email, parsed.data);
      // Session arrives -> the root navigator swaps to the app.
    } catch (e) {
      setError(authErrorKey(e));
      setCode('');
      inputRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  }

  async function resend() {
    setError(undefined);
    try {
      await (mode === 'signup' ? requestSignUpCode(email, name) : requestSignInCode(email));
      setInfo(t('auth.codeResent'));
      setCooldown(RESEND_SECONDS);
    } catch (e) {
      setError(authErrorKey(e));
    }
  }

  return (
    <Screen mode="bare">
      <AuthHeader
        title={t('auth.verifyTitle')}
        subtitle={t('auth.verifyBody', { email, length: OTP_LENGTH })}
      />
      <View style={styles.form}>
        <TextField
          ref={inputRef}
          label={t('auth.code')}
          autoFocus
          keyboardType="number-pad"
          autoComplete="one-time-code"
          textContentType="oneTimeCode"
          maxLength={OTP_LENGTH}
          value={code}
          onChangeText={(value) => {
            const digits = value.replace(/\D/g, '');
            setCode(digits);
            if (digits.length === OTP_LENGTH) void verify(digits);
          }}
          style={styles.codeInput}
          hint={t('auth.checkSpam')}
        />
        <FormMessage message={errorText(error)} />
        <FormMessage message={info} tone="success" />
        <Button title={t('auth.verify')} loading={submitting} onPress={() => verify(code)} />
        {cooldown > 0 ? (
          <Text variant="subhead" tone="tertiary" tabular style={styles.center}>
            {t('auth.resendIn', { seconds: cooldown })}
          </Text>
        ) : (
          <Button title={t('auth.resend')} variant="plain" onPress={resend} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
  codeInput: {
    fontSize: 28,
    lineHeight: 34,
    letterSpacing: 10,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  center: { textAlign: 'center' },
});
