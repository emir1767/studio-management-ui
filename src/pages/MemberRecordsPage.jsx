// Üye seçilmemişse toplu listeyi, seçilmişse o üyenin ders veya aidat kaydını gösterir.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { getLessonTypes } from '../services/catalog.service.js';
import {
  deleteMemberDue,
  deleteMemberLesson,
  getMemberDue,
  getMemberLessons,
  getMemberMonthlyFee,
  getMembers,
  updateMemberDue,
  updateMemberLessons,
  updateMemberMonthlyFee,
} from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import EditForm, { amountField } from '../components/EditForm.jsx';
import Icon from '../components/Icon.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import MonthNav from '../components/MonthNav.jsx';
import { lessonTone } from '../lessonTone.js';
import { dueStatus, statusLabel } from '../dues.js';
import DuesOverview from './DuesOverview.jsx';
import LessonsOverview from './LessonsOverview.jsx';

function Lessons({ memberId }) {
  const options = useResource(getLessonTypes);
  const loadLessons = useCallback((options) => getMemberLessons(memberId, options), [memberId]);
  const lessons = useResource(loadLessons);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(null);
  return (
    <section className="panel form-panel">
      <h2>Kayıtlı ders türleri</h2>
      <p className="muted">
        Üyenin ders türü kayıtlarıdır; tek bir oturuma katılım listesi değildir.
      </p>
      {notice && (
        <p className="success" role="status">
          {notice}
        </p>
      )}
      <Resource resource={options}>
        {(items) => (
          <Resource resource={lessons}>
            {(data) => (
              <>
                {/* Yanlış açılmış tek bir kaydı kaldırır; üyenin diğer dersleri ve ders türü kalır. */}
                <ul className="enrolled-list" aria-label="Kayıtlı dersler">
                  {data.lessons.length === 0 && <li className="muted">Kayıtlı ders yok.</li>}
                  {data.lessons.map((lesson) => (
                    <li key={lesson.id} className={`lesson-tag ${lessonTone(lesson.name)}`}>
                      {lesson.name}
                      <button type="button" className="tag-remove" onClick={() => setRemoving(lesson)} aria-label={`${lesson.name} kaydını kaldır`}>
                        <Icon name="close" size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
                <EditForm
                  key={data.lessons.map((lesson) => lesson.id).join()}
                  initial={{ lessonTypeIds: data.lessons.map((lesson) => lesson.id) }}
                  fields={[
                    {
                      name: 'lessonTypeIds',
                      label: 'Ders seçimi',
                      type: 'checks',
                      options: items.map((item) => ({ ...item, tone: lessonTone(item.name) })),
                      help: 'Tüm seçimleri kaldırıp kaydetmek, üyenin tüm ders kayıtlarını kaldırır.',
                    },
                  ]}
                  onSave={async (values) => {
                    await updateMemberLessons(memberId, values.lessonTypeIds);
                    setNotice('Ders kayıtları güncellendi.');
                    lessons.reload();
                  }}
                />
              </>
            )}
          </Resource>
        )}
      </Resource>
      {removing && (
        <ConfirmDialog
          title={`${removing.name} kaydı kaldırılsın mı?`}
          confirmLabel="Kaydı kaldır"
          onClose={() => setRemoving(null)}
          onConfirm={async () => {
            await deleteMemberLesson(memberId, removing.id);
            setRemoving(null);
            setNotice(`${removing.name} kaydı kaldırıldı. Üye ve ders türü silinmedi.`);
            lessons.reload();
          }}
        >
          <p>Yalnızca bu üyenin bu derse kaydı kalkar. Üye, ders türü ve programdaki oturumlar korunur.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
// Ayın aidatı üye numarası ve dönem bilgisiyle bulunur.
function PeriodDue({ memberId, period }) {
  const loadDue = useCallback(
    (options) => getMemberDue(memberId, period, options),
    [memberId, period],
  );
  const due = useResource(loadDue);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(false);
  return (
    <Resource resource={due}>
      {(data) => (
        <>
          <div className="due-state">
            <span
              className={`badge ${dueStatus(data)}`}
            >
              {statusLabel(dueStatus(data))}
            </span>
            <strong>{money(data.amount)}</strong>
          </div>
          <p className="muted">
            {data.isRecorded
              ? data.paidOn
                ? `Ödeme günü: ${dateLabel(data.paidOn)}.`
                : 'Bu dönemin tutarı ve ödeme durumu kayıtlı.'
              : 'Gösterilen tutar aylık aidat önerisidir. Henüz dönem veya ödeme kaydı oluşmadı.'}
          </p>
          {notice && (
            <p className="success" role="status">
              {notice}
            </p>
          )}
          <EditForm
            initial={{ amount: data.amount, isPaid: data.isPaid }}
            fields={[
              amountField('amount', 'Dönem tutarı (₺)'),
              { name: 'isPaid', label: 'Bu dönem ödendi', type: 'checkbox' },
            ]}
            label="Dönem kaydını kaydet"
            onSave={async (values) => {
              await updateMemberDue(memberId, period, values);
              setNotice('Dönem tutarı ve ödeme durumu kaydedildi.');
              due.reload();
            }}
          />
          {data.isRecorded && (
            <button type="button" className="text-button delete due-delete" onClick={() => setRemoving(true)}>
              <Icon name="trash" size={16} />
              Hatalı dönem kaydını sil
            </button>
          )}
          {removing && (
            <ConfirmDialog
              title="Dönem kaydı silinsin mi?"
              confirmLabel="Kaydı sil"
              onClose={() => setRemoving(false)}
              onConfirm={async () => {
                await deleteMemberDue(memberId, period);
                setRemoving(false);
                setNotice('Dönem kaydı silindi; bu ay yeniden "kaydedilmedi" görünüyor.');
                due.reload();
              }}
            >
              <p>
                <strong>{money(data.amount)}</strong> tutarındaki kayıt silinir; ödendiyse tahsilattan da düşer.
              </p>
            </ConfirmDialog>
          )}
        </>
      )}
    </Resource>
  );
}
function Dues({ memberId, period, onPeriodChange }) {
  const loadMonthlyFee = useCallback(
    (options) => getMemberMonthlyFee(memberId, options),
    [memberId],
  );
  const monthly = useResource(loadMonthlyFee);
  const [notice, setNotice] = useState('');
  const [dueRevision, setDueRevision] = useState(0);
  return (
    <div className="dues-grid">
      <section className="panel due-panel" aria-label="Dönem ödemesi">
        <MonthNav period={period} onChange={onPeriodChange} />
        <div className="due-panel-body">
          <PeriodDue key={`${period}:${dueRevision}`} memberId={memberId} period={period} />
        </div>
      </section>
      <section className="panel form-panel">
        <h2>Aylık aidat tanımı</h2>
        <p className="muted">
          Yeni dönemlere önerilecek tutar. Kaydetmek ödeme kaydı oluşturmaz; kayıtlı dönemleri
          değiştirmez.
        </p>
        {notice && (
          <p className="success" role="status">
            {notice}
          </p>
        )}
        <Resource resource={monthly}>
          {(data) => (
            <>
              <p className="amount-display">
                {money(data.monthlyFee)} <small>/ ay</small>
              </p>
              <EditForm
                initial={{ monthlyFee: data.monthlyFee }}
                fields={[amountField('monthlyFee', 'Aylık aidat (₺)')]}
                onSave={async (values) => {
                  await updateMemberMonthlyFee(memberId, values.monthlyFee);
                  setNotice('Aylık aidat tanımı güncellendi.');
                  monthly.reload();
                  setDueRevision((v) => v + 1);
                }}
              />
            </>
          )}
        </Resource>
      </section>
    </div>
  );
}

function MemberRecord({ kind, memberId, period, onPeriodChange }) {
  const members = useResource(getMembers);
  const isDues = kind === 'dues';
  return (
    <Resource resource={members} empty="İşlem yapmak için önce Üyeler ekranından üye ekleyin.">
      {(items) => {
        const selected = items.find((member) => member.id === Number(memberId));
        return (
          <>
            <a className="back-link" href={`#${kind}`}>
              <Icon name="previous" size={17} />
              {isDues ? 'Tüm aidatlar' : 'Tüm ders kayıtları'}
            </a>
            <PageHeading
              page={isDues ? 'dues' : 'registrations'}
              title={selected?.name || 'Üye bulunamadı'}
              description={
                selected
                  ? isDues
                    ? 'Aylık ödeme ve aidat tutarı'
                    : 'Kayıtlı olduğu ders türleri'
                  : 'Listeden başka bir üye seçin.'
              }
            >
              {selected && (
                <a
                  className="button secondary"
                  href={`#${isDues ? 'registrations' : 'dues'}/${selected.id}`}
                >
                  {isDues ? 'Ders kayıtları' : 'Aidatlar'}
                </a>
              )}
              <select
                className="member-switch"
                aria-label="Başka üyeye geç"
                value={selected?.id || ''}
                onChange={(e) => {
                  window.location.hash = `${kind}/${e.target.value}`;
                }}
              >
                <option value="" disabled>
                  Üye seçin
                </option>
                {items.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} (No {member.id})
                  </option>
                ))}
              </select>
            </PageHeading>
            {selected &&
              (isDues ? (
                <Dues
                  key={selected.id}
                  memberId={selected.id}
                  period={period}
                  onPeriodChange={onPeriodChange}
                />
              ) : (
                <Lessons key={selected.id} memberId={selected.id} />
              ))}
          </>
        );
      }}
    </Resource>
  );
}

// memberId adresten gelir: #dues bütün üyeleri, #dues/1 bir numaralı üyeyi açar.
export default function MemberRecordsPage({ kind, memberId }) {
  const [revision, setRevision] = useState(0);
  // Seçilen ay burada durur; üye ayrıntısından listeye dönünce kaybolmaz.
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const isDues = kind === 'dues';
  if (memberId)
    return (
      <MemberRecord kind={kind} memberId={memberId} period={period} onPeriodChange={setPeriod} />
    );
  return (
    <>
      <PageHeading
        page={isDues ? 'dues' : 'registrations'}
        title={isDues ? 'Aidatlar' : 'Ders Kayıtları'}
        description={
          isDues
            ? 'Kimin ödediğini ve kimin ödemediğini ay ay takip edin.'
            : 'Hangi üyenin hangi derslere kayıtlı olduğunu görün.'
        }
      >
        <button className="button secondary" onClick={() => setRevision((v) => v + 1)}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
      </PageHeading>
      {isDues ? (
        <DuesOverview key={revision} period={period} onPeriodChange={setPeriod} />
      ) : (
        <LessonsOverview key={revision} />
      )}
    </>
  );
}
