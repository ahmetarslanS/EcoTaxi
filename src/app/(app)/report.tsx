import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, StyleSheet, TextInput } from 'react-native';

import { Button, FormMessage, Icon, Icons, ListRow, ListSection, Screen } from '@/components/ui';
import { Spacing, Type } from '@/constants/theme';
import { REPORT_REASONS, useReport, type ReportReason } from '@/features/safety/api';
import { useTheme } from '@/hooks/use-theme';

export default function ReportScreen() {
  const { t } = useTranslation();
  const theme = useTheme();
  const { rideId, userId, messageId } = useLocalSearchParams<{
    rideId?: string;
    userId?: string;
    messageId?: string;
  }>();
  const report = useReport();
  const [reason, setReason] = useState<ReportReason>();
  const [details, setDetails] = useState('');

  return (
    <Screen
      footer={
        <>
          <FormMessage message={report.error ? t('common.genericError') : undefined} />
          <Button
            title={t('report.submit')}
            disabled={!reason}
            loading={report.isPending}
            onPress={() =>
              reason &&
              report.mutate(
                { reason, details, rideId, userId, messageId: messageId ? Number(messageId) : undefined },
                {
                  onSuccess: () => {
                    router.back();
                    Alert.alert(t('report.thanks'));
                  },
                },
              )
            }
          />
        </>
      }>
      <ListSection header={t('report.reason')}>
        {REPORT_REASONS.map((r) => (
          <ListRow
            key={r}
            title={t(`report.reasons.${r}`)}
            onPress={() => setReason(r)}
            accessory={
              reason === r ? (
                <Icon name={Icons.checkmark} size={16} color={theme.accentText} weight="semibold" />
              ) : (
                <></>
              )
            }
          />
        ))}
      </ListSection>
      <ListSection header={t('report.details')}>
        <TextInput
          accessibilityLabel={t('report.details')}
          value={details}
          onChangeText={setDetails}
          multiline
          maxLength={900}
          style={[styles.details, { color: theme.text }]}
        />
      </ListSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  details: { ...Type.body, minHeight: 100, padding: Spacing.lg, textAlignVertical: 'top' },
});
