import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button, Screen, Text } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { getLegalDoc } from '@/content/legal';

export default function LegalScreen() {
  const { t, i18n } = useTranslation();
  const { doc } = useLocalSearchParams<{ doc: string }>();
  const content = getLegalDoc(doc === 'privacy' ? 'privacy' : 'terms', i18n.language);

  return (
    <>
      <Stack.Screen
        options={{
          title: content.title,
          headerRight: () => (
            <Button title={t('common.done')} variant="plain" size="small" onPress={() => router.back()} />
          ),
        }}
      />
      <Screen>
        <Text variant="footnote" tone="tertiary">
          {t('legal.draftNotice')} · {content.updated}
        </Text>
        {content.sections.map((section) => (
          <View key={section.heading} style={styles.section}>
            <Text variant="headline" accessibilityRole="header">
              {section.heading}
            </Text>
            <Text variant="callout" tone="secondary">
              {section.body}
            </Text>
          </View>
        ))}
      </Screen>
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.sm },
});
