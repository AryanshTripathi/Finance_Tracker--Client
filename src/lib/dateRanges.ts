import { parseLocalDate } from './format';

export type DateRangeKey = 'this-month' | 'last-month' | 'last-7' | 'last-30' | 'all';

export const DEFAULT_DATE_RANGE: DateRangeKey = 'this-month';

export function toYmd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Inclusive local-date bounds for a preset. `all` has no bounds. */
export function resolveRange(key: DateRangeKey, now = new Date()): { from?: string; to?: string } {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  switch (key) {
    case 'this-month':
      return { from: toYmd(new Date(today.getFullYear(), today.getMonth(), 1)), to: toYmd(today) };
    case 'last-month':
      return {
        from: toYmd(new Date(today.getFullYear(), today.getMonth() - 1, 1)),
        to: toYmd(new Date(today.getFullYear(), today.getMonth(), 0)),
      };
    case 'last-7':
      return { from: toYmd(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 6)), to: toYmd(today) };
    case 'last-30':
      return { from: toYmd(new Date(today.getFullYear(), today.getMonth(), today.getDate() - 29)), to: toYmd(today) };
    case 'all':
      return {};
  }
}

export function currentMonthLabel(now = new Date()): string {
  return now.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
}

export function dateRangeOptions(now = new Date()): { value: DateRangeKey; label: string }[] {
  return [
    { value: 'this-month', label: `This month (${now.toLocaleDateString('en-IN', { month: 'short' })})` },
    { value: 'last-month', label: 'Last month' },
    { value: 'last-7', label: 'Last 7 days' },
    { value: 'last-30', label: 'Last 30 days' },
    { value: 'all', label: 'All time' },
  ];
}

export function isDateRangeKey(v: string | null): v is DateRangeKey {
  return v === 'this-month' || v === 'last-month' || v === 'last-7' || v === 'last-30' || v === 'all';
}

/** Inclusive local-date range → [start of `from`, start of the day after `to`) as UTC ISO instants. */
export function localDateRangeToInstants(from: string, to: string): { from: string; to: string } {
  const end = parseLocalDate(to);
  end.setDate(end.getDate() + 1);
  return { from: parseLocalDate(from).toISOString(), to: end.toISOString() };
}
