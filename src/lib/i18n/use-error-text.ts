import type { ParseKeys } from 'i18next';
import { useTranslation } from 'react-i18next';

import { OTP_LENGTH } from '@/config/app';

/** Translates an i18n key produced at runtime (validation / API error mapping). */
export function useErrorText() {
  const { t } = useTranslation();
  // Shared interpolation values used by validation messages (e.g. code length).
  return (key: string | undefined) => (key ? t(key as ParseKeys, { length: OTP_LENGTH }) : undefined);
}
