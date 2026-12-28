// Oturum listesini tablonun satırlarına dönüştürür; kendi başına API isteği göndermez.
import { dateLabel } from '../api.js';
import { lessonTone } from '../lessonTone.js';
export default function ScheduleTable({ sessions, showDate = false, onEdit }) {
  return <table className="record-table session-table"><thead><tr>{showDate && <th>Tarih</th>}<th>Saat</th><th>Ders</th><th>Salon</th><th>Eğitmen</th>{onEdit && <th><span className="sr-only">İşlem</span></th>}</tr></thead><tbody>{sessions.map((session) => <tr key={session.id}>{showDate && <td className="nowrap">{dateLabel(session.date)}</td>}<td><span className="time-pill">{session.time}</span></td><td><span className={`lesson-tag ${lessonTone(session.lesson)}`}>{session.lesson}</span></td><td>{session.room}</td><td><span className="trainer-cell"><span className="initial">{session.trainer.slice(0, 1)}</span>{session.trainer}</span></td>{onEdit && <td className="record-actions"><button className="text-button" aria-label={`${session.lesson}, ${session.time} oturumunu düzenle`} onClick={() => onEdit(session)}>Düzenle</button></td>}</tr>)}</tbody></table>;
}
