// Haftanın hangi gününde kaç ders olduğunu gösterir; her ders kendi renginde bir kutudur ve programa götürür.
import { dateLabel, studioDate } from '../api.js';
import { lessonTone } from '../lessonTone.js';
import { dayName, dayNumber } from '../week.js';

// compact: liste satırlarında kullanılan, yazısız küçük biçim.
export default function WeekLoad({ days, sessions, compact = false }) {
  const today = studioDate();
  const byDay = days.map((day) => sessions
    .filter((session) => session.date === day)
    .sort((a, b) => a.time.localeCompare(b.time)));
  if (compact)
    return <span className="week-dots" aria-hidden="true">
      {days.map((day, index) => <span key={day} title={`${dateLabel(day)}: ${byDay[index].length} ders`}
        className={`${byDay[index].length ? `has-lesson ${lessonTone(byDay[index][0].lesson)}` : ''} ${day === today ? 'is-today' : ''}`} />)}
    </span>;
  return <ol className="week-load">
    {days.map((day, index) => <li key={day} className={day === today ? 'is-today' : ''}>
      <span className="sr-only">{dateLabel(day)}: {byDay[index].length} ders</span>
      <span className="week-load-stack">
        {byDay[index].map((session) => <a key={session.id} href="#sessions" className={lessonTone(session.lesson)}>
          {session.time}<span className="week-load-name">{session.lesson}</span>
        </a>)}
      </span>
      <span className="week-load-day" aria-hidden="true">{dayName(day)}<b>{dayNumber(day)}</b></span>
    </li>)}
  </ol>;
}
