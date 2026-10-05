import { useTranslation } from 'react-i18next';

import { Screen, Text } from '@/components/ui';

/** Placeholder for tabs whose phase has not shipped yet (see docs/PLAN.md). */
export function ComingSoon() {
  const { t } = useTranslation();
  return (
    <Screen edges={[]}>
      <Text muted>{t('common.comingSoon')}</Text>
    </Screen>
  );
}
