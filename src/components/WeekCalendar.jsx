// Bir haftanın derslerini geniş ekranda saat çizelgesi, dar ekranda gün gün liste olarak gösterir.
import Icon from './Icon.jsx';
import useMediaQuery from '../hooks/useMediaQuery.js';
import useStudioTime from '../hooks/useStudioTime.js';
import { dateLabel, studioDate } from '../api.js';
import { lessonTone } from '../lessonTone.js';
import { dayName, dayNumber, visibleHours } from '../week.js';

function SessionButton({ session, onEdit }) {
  return <button type="button" className={`week-session ${lessonTone(session.lesson)}`} onClick={() => onEdit(session)}
    aria-label={`${session.lesson}, ${dateLabel(session.date)} ${session.time}, ${session.room}, ${session.trainer}. Düzenle`}>
    <span className="week-session-time">{session.time}</span>
    <strong>{session.lesson}</strong>
    <span>{session.room}, {session.trainer}</span>
  </button>;
}

function WeekGrid({ days, sessions, onEdit, onCreate }) {
  const today = studioDate();
  const now = useStudioTime();
  return <table className="week-grid">
    <thead><tr>
      <th><span className="sr-only">Saat</span></th>
      {days.map((day) => <th key={day} scope="col" className={day === today ? 'is-today' : ''} aria-current={day === today ? 'date' : undefined}>
        {dayName(day)} <span className="week-day-number">{dayNumber(day)}</span>
      </th>)}
    </tr></thead>
    <tbody>{visibleHours(sessions).map((hour) => {
      const time = `${String(hour).padStart(2, '0')}.00`;
      return <tr key={hour}>
        <th scope="row">{time}</th>
        {days.map((day) => {
          const items = sessions.filter((session) => session.date === day && Number(session.time.slice(0, 2)) === hour);
          return <td key={day} className={day === today ? 'is-today' : ''}>
            {day === today && Number(now.slice(0, 2)) === hour && <span className="week-now" style={{ top: `${(Number(now.slice(3, 5)) / 60) * 100}%` }} aria-hidden="true" />}
            {items.length
            ? items.map((session) => <SessionButton key={session.id} session={session} onEdit={onEdit} />)
            // Klavye kullanıcıları 90 boş kutuyu gezmesin diye sekme sırasında yok; onlar Yeni oturum düğmesini kullanır.
            : <button type="button" tabIndex={-1} className="week-empty" aria-label={`${dateLabel(day)} ${time} için oturum ekle`} onClick={() => onCreate({ date: day, time })}><Icon name="plus" size={16} /></button>}
          </td>;
        })}
      </tr>;
    })}</tbody>
  </table>;
}

function WeekList({ days, sessions, onEdit, onCreate }) {
  const today = studioDate();
  return <div className="week-list">{days.map((day) => {
    const items = sessions.filter((session) => session.date === day);
    return <section key={day} className={day === today ? 'is-today' : ''} aria-label={dateLabel(day)}>
      <h3><span className="week-day-number">{dayNumber(day)}</span> {dayName(day, 'long')}{day === today && ' (bugün)'}</h3>
      <button type="button" className="icon-button" aria-label={`${dateLabel(day)} için oturum ekle`} onClick={() => onCreate({ date: day })}><Icon name="plus" size={18} /></button>
      {items.length ? <div className="week-list-items">{items.map((session) => <SessionButton key={session.id} session={session} onEdit={onEdit} />)}</div> : <p>Ders yok</p>}
    </section>;
  })}</div>;
}

export default function WeekCalendar({ days, sessions, onEdit, onCreate }) {
  const wide = useMediaQuery('(min-width: 1100px)');
  const visible = sessions
    .filter((session) => days.includes(session.date))
    .sort((a, b) => a.time.localeCompare(b.time));
  const View = wide ? WeekGrid : WeekList;
  return <View days={days} sessions={visible} onEdit={onEdit} onCreate={onCreate} />;
}
