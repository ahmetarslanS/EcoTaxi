import { Link, router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, FormMessage, Screen, Text, TextField } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { requestSignInCode } from '@/features/auth/api';
import { AuthHeader } from '@/features/auth/components/auth-header';
import { authErrorKey } from '@/features/auth/errors';
import { emailSchema, validate } from '@/features/auth/schemas';
import { useErrorText } from '@/lib/i18n/use-error-text';

export default function SignInScreen() {
  const { t } = useTranslation();
  const errorText = useErrorText();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit() {
    const result = validate(emailSchema, { email });
    if (!result.data) return setError(result.errors.email);
    setError(undefined);
    setSubmitting(true);
    try {
      await requestSignInCode(result.data.email);
      router.push({ pathname: '/verify', params: { email: result.data.email, mode: 'signin' } });
    } catch (e) {
      setError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen
      mode="bare"
      footer={
        <View style={styles.footer}>
          <Text tone="secondary">{t('auth.noAccount')}</Text>
          <Link href="/sign-up" asChild>
            <Text tone="accent" weight="600" accessibilityRole="link" suppressHighlighting>
              {t('auth.signUpLink')}
            </Text>
          </Link>
        </View>
      }>
      <AuthHeader showMark title={t('common.appName')} subtitle={t('auth.tagline')} />
      <View style={styles.form}>
        <TextField
          label={t('auth.email')}
          placeholder={t('auth.emailPlaceholder')}
          autoCapitalize="none"
          autoComplete="email"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="username"
          returnKeyType="send"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setError(undefined);
          }}
          onSubmitEditing={onSubmit}
        />
        <FormMessage message={errorText(error)} />
        <Button title={t('auth.sendCode')} loading={submitting} onPress={onSubmit} />
        <Link href={{ pathname: '/sign-in-password', params: { email } }} asChild>
          <Button title={t('auth.usePassword')} variant="plain" />
        </Link>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
  footer: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.xs, paddingVertical: Spacing.sm },
});
