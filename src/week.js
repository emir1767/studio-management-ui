// Haftalık takvimin tarih hesaplarını yapar. Hafta pazartesi başlar.
const toDate = (date) => new Date(`${date}T12:00:00Z`);
const format = (options) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...options });

export function addDays(date, count) {
  const result = toDate(date);
  result.setUTCDate(result.getUTCDate() + count);
  return result.toISOString().slice(0, 10);
}

// Verilen günün haftasını yedi tarih olarak döndürür.
export function weekDays(date) {
  // getUTCDay pazara 0 verir; pazartesiyi 0 yapacak şekilde kaydırırız.
  const monday = addDays(date, -((toDate(date).getUTCDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
}

export const weekLabel = (days) => format({ day: 'numeric', month: 'long', year: 'numeric' }).formatRange(toDate(days[0]), toDate(days[6]));
export const dayName = (date, length = 'short') => format({ weekday: length }).format(toDate(date));
export const dayNumber = (date) => toDate(date).getUTCDate();

// Takvim 08.00–20.00 arasını gösterir; daha erken veya geç ders varsa aralık genişler.
export function visibleHours(sessions) {
  const hours = sessions.map((session) => Number(session.time.slice(0, 2)));
  const first = Math.min(8, ...hours);
  const last = Math.max(20, ...hours);
  return Array.from({ length: last - first + 1 }, (_, index) => first + index);
}
