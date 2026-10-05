import { tr } from '@/lib/i18n/tr';

type DbErrorCode = keyof typeof tr.dbErrors;

/** Maps an error raised by our SQL (e.g. `raise exception 'RIDE_FULL'`) to an i18n key. */
export function dbErrorKey(error: unknown): string {
  const message = error instanceof Error ? error.message : (error as { message?: string } | null)?.message;
  if (message) {
    const code = Object.keys(tr.dbErrors).find((c) => message.includes(c)) as DbErrorCode | undefined;
    if (code) return `dbErrors.${code}`;
  }
  return 'common.genericError';
}
