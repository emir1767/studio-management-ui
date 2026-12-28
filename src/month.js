// Aidat dönemlerinin (2026-12 biçimi) hesaplarını yapar.
const toDate = (period) => new Date(`${period}-01T12:00:00Z`);

export function addMonths(period, count) {
  const date = toDate(period);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

export const monthLabel = (period) => new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(toDate(period));

// Verilen ayla biten, istenen uzunluktaki ayları eskiden yeniye sıralar.
export const monthsUntil = (period, count) => Array.from({ length: count }, (_, index) => addMonths(period, index - count + 1));

export const periodRangeLabel = (periods) => new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).formatRange(toDate(periods[0]), toDate(periods.at(-1)));
