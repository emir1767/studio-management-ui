// Bütün üyelerin kayıtlı olduğu ders türlerini tek listede gösterir.
import { useState } from 'react';
import { getLessonsForMembers } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { Resource } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import { lessonTone } from '../lessonTone.js';

const NONE = 'Kaydı olmayan';
const hasLesson = ({ lessons }, name) =>
  name === NONE ? lessons.length === 0 : lessons.some((lesson) => lesson.name === name);

export default function LessonsOverview() {
  const resource = useResource(getLessonsForMembers);
  const [filter, setFilter] = useState('');
  return (
    <section className="panel" aria-label="Üyelerin ders kayıtları">
      <Resource resource={resource} empty="Ders kaydı için önce Üyeler ekranından üye ekleyin.">
        {(rows) => {
          const names = [...new Set(rows.flatMap(({ lessons }) => lessons.map((lesson) => lesson.name)))];
          if (rows.some(({ lessons }) => lessons.length === 0)) names.push(NONE);
          const visible = filter ? rows.filter((row) => hasLesson(row, filter)) : rows;
          return (
            <>
              <div className="room-filter lesson-filter" role="group" aria-label="Ders türüne göre filtrele">
                <button type="button" aria-pressed={!filter} onClick={() => setFilter('')}>
                  Tümü ({rows.length})
                </button>
                {names.map((name) => (
                  <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
                    {name} ({rows.filter((row) => hasLesson(row, name)).length})
                  </button>
                ))}
              </div>
              <table className="record-table lesson-table">
                <thead>
                  <tr><th>Üye</th><th>Kayıtlı dersler</th><th>İşlemler</th></tr>
                </thead>
                <tbody>
                  {visible.map(({ member, lessons }) => (
                    <tr key={member.id}>
                      <td className="member-name"><Avatar name={member.name} />{member.name}</td>
                      <td>
                        {lessons.length ? (
                          <span className="lesson-tags">
                            {lessons.map((lesson) => (
                              <span key={lesson.id} className={`lesson-tag ${lessonTone(lesson.name)}`}>{lesson.name}</span>
                            ))}
                          </span>
                        ) : (
                          <span className="muted">Kayıt yok</span>
                        )}
                      </td>
                      <td className="record-actions">
                        <a className="text-button" href={`#registrations/${member.id}`} aria-label={`${member.name} ders kayıtlarını düzenle`}>
                          Düzenle
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          );
        }}
      </Resource>
    </section>
  );
}
