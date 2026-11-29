const LOCALE = 'en-IN';
const currencyFormatters = new Map<string, Intl.NumberFormat>();

export function formatCurrency(amount: number, currency = 'INR'): string {
  let fmt = currencyFormatters.get(currency);
  if (!fmt) {
    try {
      fmt = new Intl.NumberFormat(LOCALE, { style: 'currency', currency, maximumFractionDigits: 2 });
    } catch {
      // Unknown ISO code from a parser — show the raw code instead of crashing.
      fmt = new Intl.NumberFormat(LOCALE, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      return `${currency} ${fmt.format(amount)}`;
    }
    currencyFormatters.set(currency, fmt);
  }
  return fmt.format(amount);
}

/** "YYYY-MM-DD" → local Date at midnight (not UTC, which would shift the day west of GMT). */
export function parseLocalDate(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

export function formatDateShort(ymd: string): string {
  return parseLocalDate(ymd).toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTimeFull(isoOrYmd: string, hasTime: boolean): string {
  const date = hasTime ? new Date(isoOrYmd) : parseLocalDate(isoOrYmd);
  return date.toLocaleString(LOCALE, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(hasTime ? { hour: 'numeric', minute: '2-digit' } : {}),
  });
}

const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });

export function formatRelative(isoInstant: string): string {
  const diffSec = Math.round((new Date(isoInstant).getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 45) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
  return rtf.format(Math.round(diffSec / 86400), 'day');
}
