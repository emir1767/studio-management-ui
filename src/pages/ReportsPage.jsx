// Seçilen aylarda tahsil edilen ve bekleyen aidatı, tutarı oluşturan satırlarla gösterir.
import { useCallback, useState } from 'react';
import { money, studioDate } from '../api.js';
import { getDuesReport } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { PageHeading, Resource } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import DueBar from '../components/DueBar.jsx';
import Icon from '../components/Icon.jsx';
import MonthNav from '../components/MonthNav.jsx';
import { dueStatus, summarizeDues } from '../dues.js';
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

function MonthTable({ periods, rows }) {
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
          {periods.map((period) => {
            const { paid, unpaid } = summarizeDues(rows.filter((row) => row.period === period));
            return (
              <tr key={period}>
                <td className="member-name">{monthLabel(period)}</td>
                <td className="number">
                  <span className="cell-label">Tahsil edilen</span> {money(paid.total)}
                </td>
                <td className="number">
                  <span className="cell-label">Bekleyen</span> {money(unpaid.total)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}

function DueRows({ group, rows, total }) {
  const hasTotal = group.id !== 'unrecorded';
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
              {hasTotal && <th className="number">Tutar</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ member, period, due }) => (
              <tr key={`${period}:${member.id}`}>
                <td className="member-name"><Avatar name={member.name} />{member.name}</td>
                <td>{monthLabel(period)}</td>
                {hasTotal && <td className="number">{money(due.amount)}</td>}
              </tr>
            ))}
          </tbody>
          {hasTotal && (
            <tfoot>
              <tr>
                <th scope="row" colSpan={2}>
                  Toplam
                </th>
                <td className="number">{money(total)}</td>
              </tr>
            </tfoot>
          )}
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
  const loadReport = useCallback(
    (options) => getDuesReport(monthsUntil(period, length), options),
    [period, length],
  );
  const report = useResource(loadReport);
  const periods = monthsUntil(period, length);
  const group = groups.find(({ id }) => id === groupId);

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
        <Resource resource={report} empty="Rapor için önce Üyeler ekranından üye ekleyin.">
          {(rows) => {
            const summary = summarizeDues(rows);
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
          Tutarlar ödemenin yapıldığı güne göre değil, aidatın ait olduğu aya göre toplanır.
        </p>
      </section>
      {report.data?.length > 0 && (
        <>
          {length > 1 && <MonthTable periods={periods} rows={report.data} />}
          <DueRows
            group={group}
            rows={report.data.filter(({ due }) => dueStatus(due) === groupId)}
            total={summarizeDues(report.data)[groupId].total}
          />
        </>
      )}
    </>
  );
}
