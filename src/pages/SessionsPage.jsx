// Ders programını haftalık takvim veya liste olarak gösterir; oturum ekler, düzenler ve siler.
import { useCallback, useState } from 'react';
import { dateLabel, studioDate } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import {
  createSession,
  deleteSession,
  getSessionById,
  getSessions,
  updateSession,
} from '../services/session.service.js';
import { getTrainers } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm from '../components/EditForm.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import WeekCalendar from '../components/WeekCalendar.jsx';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { addDays, weekDays, weekLabel } from '../week.js';

function SessionForm({ session, rooms, onSaved, onCancel, onDeleted }) {
  const lessons = useResource(getLessonTypes);
  const trainers = useResource(getTrainers);
  const [removing, setRemoving] = useState(false);
  const initial = {
    date: session.date || studioDate(),
    time: session.time?.replace('.', ':') || '19:00',
    lessonTypeId: session.lessonTypeId || '',
    roomId: session.roomId || '',
    trainerId: session.trainerId || '',
  };
  return (
    <section className="panel form-panel">
      <div className="form-title">
        <h2>{session.id ? 'Oturumu düzenle' : 'Yeni oturum'}</h2>
        {session.id && (
          <button type="button" className="button danger-outline" onClick={() => setRemoving(true)}>
            <Icon name="trash" size={16} />
            Oturumu sil
          </button>
        )}
      </div>
      <Resource resource={lessons} empty="Oturum eklemek için kayıtlı bir ders türü gerekiyor.">
        {(lessonOptions) => (
          <Resource resource={trainers} empty="Oturum eklemek için kayıtlı bir eğitmen gerekiyor.">
            {(trainerOptions) => (
              <EditForm
                initial={initial}
                fields={[
                  {
                    name: 'date',
                    label: 'Tarih',
                    type: 'date',
                    required: true,
                    min: '0001-01-02',
                    max: '9999-12-31',
                  },
                  { name: 'time', label: 'Saat', type: 'time', required: true, step: 60 },
                  {
                    name: 'lessonTypeId',
                    label: 'Ders türü',
                    type: 'select',
                    required: true,
                    options: lessonOptions,
                  },
                  {
                    name: 'roomId',
                    label: 'Salon',
                    type: 'select',
                    required: true,
                    options: rooms,
                  },
                  {
                    name: 'trainerId',
                    label: 'Eğitmen',
                    type: 'select',
                    required: true,
                    options: trainerOptions,
                  },
                ]}
                label={session.id ? 'Oturumu güncelle' : 'Oturumu ekle'}
                onCancel={onCancel}
                onSave={async (values) => {
                  const saved = await (session.id
                    ? updateSession(session.id, values)
                    : createSession(values));
                  onSaved(saved);
                }}
              />
            )}
          </Resource>
        )}
      </Resource>
      {removing && (
        <ConfirmDialog
          title="Oturum silinsin mi?"
          confirmLabel="Oturumu sil"
          onClose={() => setRemoving(false)}
          onConfirm={async () => {
            await deleteSession(session.id);
            onDeleted(session);
          }}
        >
          <p>
            <strong>{session.lesson}</strong>, {dateLabel(session.date)} {session.time}, {session.room}. Bu işlem geri alınamaz.
          </p>
        </ConfirmDialog>
      )}
    </section>
  );
}
// Düzenlemeden önce seçilen oturumun ayrıntıları alınır.
function ExistingSession({ id, ...props }) {
  const loadSession = useCallback((options) => getSessionById(id, options), [id]);
  const detail = useResource(loadSession);
  return (
    <Resource resource={detail}>{(data) => <SessionForm session={data} {...props} />}</Resource>
  );
}
export default function SessionsPage({ startCreating = false }) {
  const [view, setView] = useState('week');
  const [date, setDate] = useState(studioDate());
  const [roomId, setRoomId] = useState('');
  const [editing, setEditing] = useState(startCreating ? {} : null);
  const [notice, setNotice] = useState('');
  const isWeek = view === 'week';
  // Listede tarih temizlenmişse takvim bugünün haftasını gösterir.
  const days = weekDays(date || studioDate());
  const rooms = useResource(getRooms);
  // API tek tarih filtreliyor. Takvim tarihsiz ister, haftayı ekranda ayırır.
  const requestDate = isWeek ? '' : date;
  const loadSessions = useCallback(
    (options) => getSessions({ date: requestDate, roomId }, options),
    [requestDate, roomId],
  );
  const sessions = useResource(loadSessions);

  function openForm(session) {
    setEditing(session);
    setNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function onSaved(saved) {
    setDate(saved.date);
    setRoomId('');
    setEditing(null);
    setNotice(`Oturum kaydedildi: ${saved.lesson}, ${dateLabel(saved.date)} ${saved.time}.`);
    sessions.reload();
  }
  function onDeleted(removed) {
    setEditing(null);
    setNotice(`Oturum silindi: ${removed.lesson}, ${dateLabel(removed.date)} ${removed.time}.`);
    sessions.reload();
  }

  return (
    <>
      <PageHeading
        page="sessions"
        title="Ders Programı"
        description="Oturumları planlayın, haftaya ve salona göre görüntüleyin."
      >
        <button className="button secondary" onClick={sessions.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <button className="button primary" onClick={() => openForm({ date })}>
          <Icon name="plus" size={18} />
          Yeni oturum
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource
        resource={rooms}
        empty="Henüz salon bulunmuyor. Oturum oluşturmak için salon gerekiyor."
      >
        {(roomOptions) => (
          <>
            {editing &&
              (editing.id ? (
                <ExistingSession
                  key={editing.id}
                  id={editing.id}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onDeleted={onDeleted}
                  onCancel={() => setEditing(null)}
                />
              ) : (
                <SessionForm
                  key={`new:${editing.date}:${editing.time}`}
                  session={{ roomId, ...editing }}
                  rooms={roomOptions}
                  onSaved={onSaved}
                  onCancel={() => setEditing(null)}
                />
              ))}
            <section className="panel" aria-labelledby="schedule-title">
              <div className="schedule-bar">
                <h2 id="schedule-title" aria-live="polite">
                  {isWeek ? weekLabel(days) : 'Planlanan dersler'}
                </h2>
                {isWeek && (
                  <div className="week-nav">
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Önceki hafta"
                      onClick={() => setDate(addDays(days[0], -7))}
                    >
                      <Icon name="previous" size={18} />
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => setDate(studioDate())}
                    >
                      Bugün
                    </button>
                    <button
                      type="button"
                      className="icon-button"
                      aria-label="Sonraki hafta"
                      onClick={() => setDate(addDays(days[0], 7))}
                    >
                      <Icon name="next" size={18} />
                    </button>
                  </div>
                )}
                <div className="view-switch" role="group" aria-label="Görünüm">
                  <button type="button" aria-pressed={isWeek} onClick={() => setView('week')}>
                    Hafta
                  </button>
                  <button type="button" aria-pressed={!isWeek} onClick={() => setView('list')}>
                    Liste
                  </button>
                </div>
                <div className="schedule-filters">
                  {!isWeek && (
                    <input
                      type="date"
                      aria-label="Tarih filtresi"
                      value={date}
                      min="0001-01-02"
                      max="9999-12-31"
                      onChange={(e) => setDate(e.target.value)}
                    />
                  )}
                  <select
                    aria-label="Salon filtresi"
                    value={roomId}
                    onChange={(e) => setRoomId(e.target.value)}
                  >
                    <option value="">Tüm salonlar</option>
                    {roomOptions.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.name}
                      </option>
                    ))}
                  </select>
                  {!isWeek && (date || roomId) && (
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => {
                        setDate('');
                        setRoomId('');
                      }}
                    >
                      Filtreleri temizle
                    </button>
                  )}
                </div>
              </div>
              <Resource
                resource={sessions}
                empty={
                  isWeek
                    ? null
                    : 'Seçilen filtrelere uygun ders bulunmuyor. Farklı bir tarih seçebilir veya filtreleri temizleyebilirsiniz.'
                }
              >
                {(data) =>
                  isWeek ? (
                    <WeekCalendar
                      days={days}
                      sessions={data}
                      onEdit={openForm}
                      onCreate={openForm}
                    />
                  ) : (
                    <ScheduleTable sessions={data} showDate onEdit={openForm} />
                  )
                }
              </Resource>
            </section>
          </>
        )}
      </Resource>
    </>
  );
}
