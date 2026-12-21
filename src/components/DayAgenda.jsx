// Bir günün oturumlarını saat sırasıyla gösterir; başlayanları ve sıradaki dersi belirtir.
import { lessonTone } from '../lessonTone.js';

export default function DayAgenda({ sessions, now, nextTime }) {
  return <ol className="agenda">
    {sessions.map((session) => {
      const started = session.time <= now;
      const next = session.time === nextTime;
      return <li key={session.id} className={`agenda-item ${started ? 'is-started' : ''} ${next ? 'is-next' : ''}`}>
        <time dateTime={session.time.replace('.', ':')}>{session.time}</time>
        <div className={`agenda-lesson ${lessonTone(session.lesson)}`}>
          <div>
            <strong>{session.lesson}</strong>
            <span className="agenda-detail">{session.room}, {session.trainer}</span>
          </div>
          {(started || next) && <span className="agenda-status">{next ? 'Sıradaki' : 'Başladı'}</span>}
        </div>
      </li>;
    })}
  </ol>;
}
