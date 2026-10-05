import type { ParseKeys } from 'i18next';
import { useTranslation } from 'react-i18next';

/** Translates an i18n key produced at runtime (validation / API error mapping). */
export function useErrorText() {
  const { t } = useTranslation();
  return (key: string | undefined) => (key ? t(key as ParseKeys) : undefined);
}
