// Salon, eğitmen ve ders türlerini bu haftaki ve sıradaki dersleriyle kartlarda gösterir.
import { useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { getLessonTypes, getRooms } from '../services/catalog.service.js';
import { getAllSessions } from '../services/session.service.js';
import { getTrainersWithFees, updateTrainerFee } from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import useStudioTime from '../hooks/useStudioTime.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import Avatar from '../components/Avatar.jsx';
import WeekLoad from '../components/WeekLoad.jsx';
import { findNextLesson } from '../nextLesson.js';
import { lessonTone, toneById } from '../lessonTone.js';
import { weekDays } from '../week.js';

// sessionKey, oturumdaki hangi numaranın bu listeye ait olduğunu söyler.
const catalogs = {
  rooms: {
    title: 'Salonlar',
    load: getRooms,
    sessionKey: 'roomId',
    description: 'Hangi salonun ne kadar kullanıldığını görün.',
  },
  trainers: {
    title: 'Eğitmenler',
    load: getTrainersWithFees,
    sessionKey: 'trainerId',
    description: 'Eğitmenlerin derslerini ve saatlik ücretlerini yönetin.',
  },
  lessons: {
    title: 'Ders Türleri',
    load: getLessonTypes,
    sessionKey: 'lessonTypeId',
    description: 'Hangi dersin ne sıklıkta açıldığını görün.',
  },
};

// Bu haftaki ders sayısını ve şu andan sonraki ilk dersi bulur.
function summarize(sessions, now) {
  const today = studioDate();
  const week = weekDays(today);
  const inWeek = sessions.filter(({ date }) => week.includes(date));
  return { week, inWeek, count: inWeek.length, next: findNextLesson(sessions, today, now) };
}

function CatalogCard({ item, kind, sessions, now, saved, editing, onEdit, onCancel, onSaved }) {
  const summary =
    sessions.data &&
    summarize(
      sessions.data.filter((session) => session[catalogs[kind].sessionKey] === item.id),
      now,
    );
  const pending = sessions.error ? 'Alınamadı' : '…';
  const next = summary?.next;
  return (
    <li className={`catalog-card ${kind === 'lessons' ? lessonTone(item.name) : toneById(item.id)}`}>
      <div className="catalog-top">
        {kind === 'trainers' ? (
          <Avatar name={item.name} />
        ) : (
          <span className="catalog-icon">
            <Icon name={kind} size={24} />
          </span>
        )}
        <h2>{item.name}</h2>
        {saved && <span className="badge paid">Kaydedildi</span>}
      </div>
      <dl>
        <div>
          <dt>Bu hafta</dt>
          <dd>
            {summary && <WeekLoad days={summary.week} sessions={summary.inWeek} compact />}
            {summary ? (summary.count ? `${summary.count} ders` : 'Ders yok') : pending}
          </dd>
        </div>
        <div>
          <dt>Sıradaki ders</dt>
          <dd>
            {summary
              ? next
                ? `${dateLabel(next.date)} ${next.time}${kind === 'lessons' ? '' : `, ${next.lesson}`}`
                : 'Planlanmış ders yok'
              : pending}
          </dd>
        </div>
        {kind === 'trainers' && !editing && (
          <div>
            <dt>Saatlik ücret</dt>
            <dd>
              {money(item.hourlyFee)}
              <button
                type="button"
                className="text-button"
                onClick={onEdit}
                aria-label={`${item.name} saatlik ücretini düzenle`}
              >
                Düzenle
              </button>
            </dd>
          </div>
        )}
      </dl>
      {editing && (
        <EditForm
          initial={{ hourlyFee: item.hourlyFee }}
          fields={[{ ...amountField('hourlyFee', 'Saatlik ücret (₺)'), autoFocus: true }]}
          label="Ücreti güncelle"
          onCancel={onCancel}
          onSave={async (values) => {
            await updateTrainerFee(item.id, values.hourlyFee);
            onSaved();
          }}
        />
      )}
    </li>
  );
}

export default function CatalogPage({ kind }) {
  const config = catalogs[kind];
  const items = useResource(config.load);
  const sessions = useResource(getAllSessions);
  const now = useStudioTime();
  const [editingId, setEditingId] = useState(null);
  const [saved, setSaved] = useState(null);
  return (
    <>
      <PageHeading page={kind} title={config.title} description={config.description}>
        <button
          className="button secondary"
          onClick={() => {
            items.reload();
            sessions.reload();
          }}
        >
          <Icon name="refresh" size={17} />
          Yenile
        </button>
        <a className="button secondary" href="#sessions">
          Ders programı
        </a>
      </PageHeading>
      {saved && (
        <p className="success" role="status">
          {saved.name} için saatlik ücret güncellendi.
        </p>
      )}
      <section aria-label={config.title}>
        <Resource resource={items}>
          {(data) => (
            <ul className="catalog-grid">
              {data.map((item) => (
                <CatalogCard
                  key={item.id}
                  item={item}
                  kind={kind}
                  sessions={sessions}
                  now={now}
                  saved={saved?.id === item.id}
                  editing={editingId === item.id}
                  onEdit={() => {
                    setEditingId(item.id);
                    setSaved(null);
                  }}
                  onCancel={() => setEditingId(null)}
                  onSaved={() => {
                    setEditingId(null);
                    setSaved(item);
                    items.reload();
                  }}
                />
              ))}
            </ul>
          )}
        </Resource>
      </section>
    </>
  );
}
