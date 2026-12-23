// Aidat raporunu gösterir. Toplamlar API'de (report.service.js içindeki getDueReport) gerçek kayıtlardan hesaplanır;
// bu sayfa yalnızca gelen sonucu çizer, kendisi toplama yapmaz.
import { useCallback, useState } from 'react';
import { dateLabel, money, studioDate } from '../api.js';
import { getDueReport } from '../services/report.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import DueBar from '../components/DueBar.jsx';
import Icon from '../components/Icon.jsx';
import MonthNav from '../components/MonthNav.jsx';
import { monthLabel, monthsUntil, periodRangeLabel } from '../month.js';

const lengths = [
  { count: 1, label: '1 ay' },
  { count: 3, label: '3 ay' },
  { count: 6, label: '6 ay' },
];
const groups = [
  { id: 'paid', label: 'Tahsil edilen', rowsTitle: 'Tahsil edilen aidatlar' },
  { id: 'unpaid', label: 'Bekleyen', rowsTitle: 'Bekleyen aidatlar' },
  { id: 'unrecorded', label: 'Kaydı olmayan', rowsTitle: 'Dönem kaydı olmayan üyeler' },
];

// API toplamlarını çubuk ve kartların beklediği { paid, unpaid, unrecorded } biçimine çevirir.
const toSummary = ({ collected, collectedCount, pending, pendingCount, unrecordedCount }) => ({
  paid: { total: collected, count: collectedCount },
  unpaid: { total: pending, count: pendingCount },
  unrecorded: { total: 0, count: unrecordedCount },
});

const shortDate = (date) =>
  new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', timeZone: 'Europe/Istanbul' }).format(
    new Date(`${date}T12:00:00+03:00`),
  );

// Haftalık tahsilat ödemenin yapıldığı güne göredir; aylık tablo ise aidatın ait olduğu aya göre.
function WeekTable({ weeks }) {
  const highest = Math.max(...weeks.map((week) => week.collected), 1);
  return (
    <section className="panel" aria-labelledby="report-weeks">
      <h2 id="report-weeks" className="report-title">
        Haftalık tahsilat
      </h2>
      <p className="report-subtitle muted">Son {weeks.length} hafta, ödemenin alındığı güne göre.</p>
      <ul className="week-bars">
        {weeks.map((week) => (
          <li key={week.weekStart}>
            <span className="week-bars-label">
              {shortDate(week.weekStart)} – {shortDate(week.weekEnd)}
            </span>
            <span className="week-bars-track" aria-hidden="true">
              <span style={{ width: `${(week.collected / highest) * 100}%` }} />
            </span>
            <strong>{money(week.collected)}</strong>
            <span className="muted">{week.collectedCount} ödeme</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

function MonthTable({ months }) {
  return (
    <section className="panel" aria-labelledby="report-months">
      <h2 id="report-months" className="report-title">
        Aylara göre
      </h2>
      <table className="record-table report-table">
        <thead>
          <tr>
            <th>Ay</th>
            <th className="number">Tahsil edilen</th>
            <th className="number">Bekleyen</th>
          </tr>
        </thead>
        <tbody>
          {months.map((month) => (
            <tr key={month.period}>
              <td className="member-name">{monthLabel(month.period)}</td>
              <td className="number">
                <span className="cell-label">Tahsil edilen</span> {money(month.collected)}
              </td>
              <td className="number">
                <span className="cell-label">Bekleyen</span> {money(month.pending)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

function DueRows({ group, rows, total }) {
  if (group.id === 'unrecorded')
    return (
      <section className="panel" aria-labelledby="report-rows">
        <h2 id="report-rows" className="report-title">
          {group.rowsTitle}
        </h2>
        <div className="feedback empty" role="status">
          Kaydı olmayan dönem bir tutar değildir; toplamlara katılmaz.{' '}
          <a className="text-button" href="#dues">
            Aidatlar ekranında üyeleri görün
          </a>
        </div>
      </section>
    );
  return (
    <section className="panel" aria-labelledby="report-rows">
      <h2 id="report-rows" className="report-title">
        {group.rowsTitle}
      </h2>
      {rows.length ? (
        <table className="record-table report-table">
          <thead>
            <tr>
              <th>Üye</th>
              <th>Aidat ayı</th>
              {group.id === 'paid' && <th>Ödeme günü</th>}
              <th className="number">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.period}:${row.memberId}`}>
                <td className="member-name">
                  <Avatar name={row.memberName} />
                  <a href={`#dues/${row.memberId}`}>{row.memberName}</a>
                </td>
                <td>{monthLabel(row.period)}</td>
                {group.id === 'paid' && <td>{row.paidOn ? dateLabel(row.paidOn) : '—'}</td>}
                <td className="number">{money(row.amount)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={group.id === 'paid' ? 3 : 2}>
                Toplam
              </th>
              <td className="number">{money(total)}</td>
            </tr>
          </tfoot>
        </table>
      ) : (
        <div className="feedback empty" role="status">
          Seçilen aylarda bu durumda kayıt yok.
        </div>
      )}
    </section>
  );
}

export default function ReportsPage() {
  // period aralığın son ayıdır; length kaç ay geriye gidileceğini belirler.
  const [period, setPeriod] = useState(studioDate().slice(0, 7));
  const [length, setLength] = useState(1);
  const [groupId, setGroupId] = useState('paid');
  // Tek istek gider: ay sayısı, hafta sayısı ve son ay API'ye parametre olarak verilir.
  const loadReport = useCallback(
    (options) => getDueReport({ months: length, weeks: 4, to: period }, options),
    [period, length],
  );
  const report = useResource(loadReport);
  const periods = monthsUntil(period, length);
  const group = groups.find(({ id }) => id === groupId);
  const data = report.data;

  return (
    <>
      <PageHeading
        page="reports"
        title="Raporlar"
        description="Ne kadar aidat toplandığını ve ne kadarının beklediğini görün."
      >
        <button className="button secondary" onClick={report.reload}>
          <Icon name="refresh" size={17} />
          Yenile
        </button>
      </PageHeading>
      <section className="panel" aria-label="Aidat özeti">
        <div className="report-bar">
          <MonthNav period={period} title={periodRangeLabel(periods)} onChange={setPeriod} />
          <div className="view-switch" role="group" aria-label="Rapor süresi">
            {lengths.map(({ count, label }) => (
              <button
                key={count}
                type="button"
                aria-pressed={length === count}
                onClick={() => setLength(count)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <Resource resource={report}>
          {({ totals }) => {
            const summary = toSummary(totals);
            return (
              <>
                <div className="due-totals report-totals" role="group" aria-label="Gösterilecek satırlar">
                  {groups.map(({ id, label }) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={groupId === id}
                      onClick={() => setGroupId(id)}
                    >
                      <span className={`badge ${id}`}>{label}</span>
                      <strong>
                        {id === 'unrecorded' ? summary[id].count : money(summary[id].total)}
                      </strong>
                      <span>{id === 'unrecorded' ? 'dönem' : `${summary[id].count} aidat`}</span>
                    </button>
                  ))}
                </div>
                <DueBar summary={summary} />
              </>
            );
          }}
        </Resource>
        <p className="report-note">
          Aylık tutarlar aidatın ait olduğu aya göre, haftalık tahsilat ise ödemenin alındığı güne göre toplanır.
        </p>
      </section>
      {data && (
        <>
          <WeekTable weeks={data.weeks} />
          {length > 1 && <MonthTable months={data.months} />}
          <DueRows
            group={group}
            rows={data.dues.filter((row) => (groupId === 'paid' ? row.isPaid : !row.isPaid))}
            total={groupId === 'paid' ? data.totals.collected : data.totals.pending}
          />
        </>
      )}
    </>
  );
}
