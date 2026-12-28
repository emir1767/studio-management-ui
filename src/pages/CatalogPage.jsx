// Salon, eğitmen ve ders türlerini kartlarda gösterir; ekleme, düzenleme ve silme işlemlerini yönetir.
import { useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import {
  createLessonType,
  createRoom,
  deleteLessonType,
  deleteRoom,
  getLessonTypes,
  getRooms,
  updateLessonType,
  updateRoom,
} from '../services/catalog.service.js';
import { getAllSessions } from '../services/session.service.js';
import {
  createTrainer,
  deleteTrainer,
  getTrainersWithFees,
  updateTrainer,
} from '../services/trainer.service.js';
import useResource from '../hooks/useResource.js';
import useStudioTime from '../hooks/useStudioTime.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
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
    one: 'Salon',
    load: getRooms,
    create: createRoom,
    update: updateRoom,
    remove: deleteRoom,
    sessionKey: 'roomId',
    description: 'Hangi salonun ne kadar kullanıldığını görün.',
  },
  trainers: {
    title: 'Eğitmenler',
    one: 'Eğitmen',
    load: getTrainersWithFees,
    create: createTrainer,
    update: updateTrainer,
    remove: deleteTrainer,
    sessionKey: 'trainerId',
    description: 'Eğitmenlerin derslerini ve saatlik ücretlerini yönetin.',
  },
  lessons: {
    title: 'Ders Türleri',
    one: 'Ders türü',
    load: getLessonTypes,
    create: createLessonType,
    update: updateLessonType,
    remove: deleteLessonType,
    sessionKey: 'lessonTypeId',
    description: 'Hangi dersin ne sıklıkta açıldığını görün.',
  },
};

// Ad alanı her listede var; eğitmende saatlik ücret de istenir.
function catalogFields(kind) {
  const name = { name: 'name', label: `${catalogs[kind].one} adı`, required: true, minLength: 2, maxLength: 100, autoComplete: 'off', autoFocus: true };
  return kind === 'trainers' ? [name, amountField('hourlyFee', 'Saatlik ücret (₺)')] : [name];
}

function CatalogForm({ kind, item = {}, onSaved, onCancel }) {
  const config = catalogs[kind];
  return (
    <EditForm
      initial={kind === 'trainers' ? { name: item.name ?? '', hourlyFee: item.hourlyFee ?? '' } : { name: item.name ?? '' }}
      fields={catalogFields(kind)}
      label={item.id ? 'Değişiklikleri kaydet' : `${config.one} ekle`}
      onCancel={onCancel}
      onSave={async (values) => {
        // Numara varsa düzenleme (PUT), yoksa yeni kayıt (POST) isteği gider.
        const saved = await (item.id ? config.update(item.id, values) : config.create(values));
        onSaved(saved);
      }}
    />
  );
}

// Bu haftaki ders sayısını, şu andan sonraki ilk dersi ve programdaki tüm dersleri bulur.
// API silmeyi geçmiş dersler dahil tüm derslere bakarak engellediği için toplam da gösterilir.
function summarize(sessions, now) {
  const today = studioDate();
  const week = weekDays(today);
  const inWeek = sessions.filter(({ date }) => week.includes(date));
  return { week, inWeek, count: inWeek.length, total: sessions.length, next: findNextLesson(sessions, today, now) };
}

// Bir kayda bağlı dersleri tarih ve saate göre sıralar.
function linkedSessions(sessions, kind, id) {
  return (sessions ?? [])
    .filter((session) => session[catalogs[kind].sessionKey] === id)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

function CatalogCard({ item, kind, sessions, now, saved, editing, onEdit, onCancel, onSaved, onDelete }) {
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
        <div>
          <dt>Programdaki tüm dersler</dt>
          <dd>
            {summary
              ? summary.total
                ? `${summary.total} ders${summary.total > summary.count ? ` (${summary.total - summary.count} tanesi başka haftada)` : ''}`
                : 'Ders yok'
              : pending}
          </dd>
        </div>
        {kind === 'trainers' && (
          <div>
            <dt>Saatlik ücret</dt>
            <dd>{money(item.hourlyFee)}</dd>
          </div>
        )}
      </dl>
      {editing ? (
        <CatalogForm kind={kind} item={item} onCancel={onCancel} onSaved={onSaved} />
      ) : (
        <div className="catalog-actions">
          <button type="button" className="text-button" onClick={onEdit} aria-label={`${item.name} kaydını düzenle`}>
            Düzenle
          </button>
          <button type="button" className="text-button delete" onClick={onDelete} aria-label={`${item.name} kaydını sil`}>
            Sil
          </button>
        </div>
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
  const [creating, setCreating] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [notice, setNotice] = useState(null);
  // Kayıt değişince kartlar ve ders sayıları API'den yeniden alınır.
  function refresh(message, item = null) {
    setEditingId(null);
    setCreating(false);
    setRemoving(null);
    setSaved(item);
    setNotice(message);
    items.reload();
    sessions.reload();
  }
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
        <button
          className="button primary"
          onClick={() => {
            setCreating(true);
            setEditingId(null);
            setNotice(null);
          }}
        >
          <Icon name="plus" size={18} />
          Yeni {config.one.toLocaleLowerCase('tr-TR')}
        </button>
      </PageHeading>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      {creating && (
        <section className="panel form-panel">
          <h2>Yeni {config.one.toLocaleLowerCase('tr-TR')}</h2>
          <CatalogForm
            kind={kind}
            onCancel={() => setCreating(false)}
            onSaved={(item) => refresh(`${item.name} eklendi.`, item)}
          />
        </section>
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
                    setNotice(null);
                  }}
                  onCancel={() => setEditingId(null)}
                  onSaved={(updated) => refresh(`${updated.name} kaydedildi.`, updated)}
                  onDelete={() => setRemoving(item)}
                />
              ))}
            </ul>
          )}
        </Resource>
      </section>
      {removing && (
        <ConfirmDialog
          title={`${removing.name} silinsin mi?`}
          confirmLabel={`${config.one} sil`}
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            // Programda kullanılıyorsa API 409 döndürür; mesaj bu pencerede görünür.
            await config.remove(removing.id);
            refresh(`${removing.name} silindi.`);
          }}
        >
          <p>Programda bu kayda bağlı ders varsa silme engellenir; önce dersleri başka kayda taşıyın.</p>
          {(() => {
            // Silmeyi engelleyecek dersler, geçmiş haftalardakiler de dahil, burada listelenir.
            const linked = linkedSessions(sessions.data, kind, removing.id);
            if (!linked.length) return null;
            return (
              <>
                <p>
                  <strong>Bu kayda bağlı dersler ({linked.length}):</strong>
                </p>
                <ul>
                  {linked.map((session) => (
                    <li key={session.id}>
                      {dateLabel(session.date)} {session.time} · {session.lesson} · {session.room} · {session.trainer}
                    </li>
                  ))}
                </ul>
                <p>Bu dersleri Ders Programı'nda ilgili haftaya giderek silebilir ya da başka kayda verebilirsiniz.</p>
              </>
            );
          })()}
        </ConfirmDialog>
      )}
    </>
  );
}
