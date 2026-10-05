import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, FormMessage, Icon, Icons, Screen, Text, TextField } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { requestSignUpCode } from '@/features/auth/api';
import { AuthHeader } from '@/features/auth/components/auth-header';
import { authErrorKey } from '@/features/auth/errors';
import { makeSignUpSchema, validate, type FieldErrors } from '@/features/auth/schemas';
import { useUniversityDomains } from '@/features/universities/api';
import { matchesDomain } from '@/features/universities/domains';
import { useTheme } from '@/hooks/use-theme';
import { useErrorText } from '@/lib/i18n/use-error-text';

type Form = { fullName: string; email: string; consent: boolean };

export default function SignUpScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const errorText = useErrorText();
  const domains = useUniversityDomains();
  const [form, setForm] = useState<Form>({ fullName: '', email: '', consent: false });
  const [errors, setErrors] = useState<FieldErrors<Form>>({});
  const [formError, setFormError] = useState<string>();
  const [submitting, setSubmitting] = useState(false);

  const domainList = domains.data?.map((d) => d.domain) ?? [];

  async function onSubmit() {
    // If domains failed to load, let the database be the judge.
    const schema = makeSignUpSchema((email) => !domains.data || matchesDomain(email, domainList));
    const result = validate(schema, form);
    setErrors(result.errors ?? {});
    setFormError(undefined);
    if (!result.data) return;
    setSubmitting(true);
    try {
      await requestSignUpCode(result.data.email, result.data.fullName);
      router.push({
        pathname: '/verify',
        params: { email: result.data.email, mode: 'signup', name: result.data.fullName },
      });
    } catch (e) {
      setFormError(authErrorKey(e));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen mode="bare">
      <AuthHeader title={t('auth.signUpTitle')} subtitle={t('auth.signUpBody')} />
      <View style={styles.form}>
        <TextField
          label={t('auth.fullName')}
          autoComplete="name"
          textContentType="name"
          autoCapitalize="words"
          value={form.fullName}
          onChangeText={(fullName) => {
            setForm((f) => ({ ...f, fullName }));
            setErrors((e) => ({ ...e, fullName: undefined }));
          }}
          error={errorText(errors.fullName)}
        />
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
          hint={
            domainList.length ? t('auth.supportedDomains', { domains: domainList.join(', ') }) : undefined
          }
        />

        <Pressable
          accessibilityRole="checkbox"
          accessibilityLabel={`${t('auth.consentPrefix')}${t('auth.consentTerms')}${t('auth.consentAnd')}${t('auth.consentPrivacy')}${t('auth.consentSuffix')}`}
          accessibilityState={{ checked: form.consent }}
          onPress={() => {
            setForm((f) => ({ ...f, consent: !f.consent }));
            setErrors((e) => ({ ...e, consent: undefined }));
          }}
          style={styles.consent}>
          <View
            style={[
              styles.checkbox,
              form.consent
                ? { backgroundColor: theme.primary, borderColor: theme.primary }
                : { borderColor: errors.consent ? theme.danger : theme.textTertiary },
            ]}>
            {form.consent ? (
              <Icon name={Icons.checkmark} size={13} color={theme.onPrimary} weight="bold" />
            ) : null}
          </View>
          <Text variant="subhead" tone="secondary" style={styles.consentText}>
            {t('auth.consentPrefix')}
            <Text variant="subhead" tone="accent" weight="600" onPress={() => router.push('/legal/terms')}>
              {t('auth.consentTerms')}
            </Text>
            {t('auth.consentAnd')}
            <Text variant="subhead" tone="accent" weight="600" onPress={() => router.push('/legal/privacy')}>
              {t('auth.consentPrivacy')}
            </Text>
            {t('auth.consentSuffix')}
          </Text>
        </Pressable>
        <FormMessage message={errorText(errors.consent ?? formError)} />

        <Button title={t('auth.sendCode')} loading={submitting} onPress={onSubmit} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.lg },
  consent: { flexDirection: 'row', gap: Spacing.md, alignItems: 'flex-start', paddingVertical: Spacing.xs },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: Radius.sm - 2,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  consentText: { flex: 1 },
});
