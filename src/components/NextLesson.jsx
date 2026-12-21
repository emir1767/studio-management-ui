// Sıradaki dersi karşılama alanının içinde, kalan süreyle birlikte gösterir.
import { timeUntil } from '../nextLesson.js';

export default function NextLesson({ session, today, now }) {
  if (!session) return <p className="next-lesson is-empty">Planlanmış ders yok. Eklediğiniz ilk oturum burada görünür.</p>;
  return <section className="next-lesson" aria-label="Sıradaki ders">
    <time dateTime={`${session.date}T${session.time.replace('.', ':')}`}>{session.time}</time>
    <div>
      <h2>{session.lesson}</h2>
      <p>{session.room}, {session.trainer}</p>
    </div>
    <strong className="next-lesson-until">{timeUntil(session, today, now)}</strong>
  </section>;
}
