// Sıradaki dersi bulur ve başlamasına ne kadar kaldığını yazar.
import { dateLabel } from './api.js';
import { addDays } from './week.js';

export function findNextLesson(sessions, today, now) {
  return sessions
    .filter(({ date, time }) => date > today || (date === today && time > now))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`))[0];
}

const toMinutes = (time) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export function timeUntil({ date, time }, today, now) {
  if (date === addDays(today, 1)) return 'Yarın';
  if (date !== today) return dateLabel(date);
  const minutes = toMinutes(time) - toMinutes(now);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return `${[hours && `${hours} sa`, rest && `${rest} dk`].filter(Boolean).join(' ')} sonra`;
}
