import i18n from '@/lib/i18n';

function locale() {
  return i18n.language === 'en' ? 'en-GB' : 'tr-TR';
}

export function formatTime(date: Date | string) {
  return new Intl.DateTimeFormat(locale(), { hour: '2-digit', minute: '2-digit' }).format(new Date(date));
}

/** "Bugün", "Yarın" or "Çar 8 Eki". */
export function formatDay(date: Date | string, now = new Date()) {
  const d = new Date(date);
  const diff = Math.round((startOfDay(d).getTime() - startOfDay(now).getTime()) / 86_400_000);
  if (diff === 0) return i18n.t('common.today');
  if (diff === 1) return i18n.t('common.tomorrow');
  return new Intl.DateTimeFormat(locale(), { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
}

export function formatShortDate(date: Date | string) {
  return new Intl.DateTimeFormat(locale(), { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(date),
  );
}

export function formatNumber(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat(locale(), { maximumFractionDigits }).format(value);
}

/** Monday-first short weekday names, index 0 = ISO weekday 1. */
export function weekdayNames() {
  const monday = new Date(2024, 0, 1); // a Monday
  const fmt = new Intl.DateTimeFormat(locale(), { weekday: 'short' });
  return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(monday.getTime() + i * 86_400_000)));
}

export function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date: Date, days: number) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Local calendar date as YYYY-MM-DD (not UTC). */
export function toISODate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
