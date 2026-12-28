// Seçilen ayda bütün üyelerin aidat durumunu tek listede gösterir.
import { useCallback, useState } from 'react';
import { money } from '../api.js';
import { getDuesForPeriod, updateMemberDue } from '../services/member.service.js';
import useResource from '../hooks/useResource.js';
import { ErrorMessage, Resource } from '../components/Feedback.jsx';
import Avatar from '../components/Avatar.jsx';
import DueBar from '../components/DueBar.jsx';
import MonthNav from '../components/MonthNav.jsx';
import { dueStatus, statuses, statusLabel, summarizeDues } from '../dues.js';
import { monthLabel } from '../month.js';

export default function DuesOverview({ period, onPeriodChange }) {
  const loadDues = useCallback((options) => getDuesForPeriod(period, options), [period]);
  const resource = useResource(loadDues);
  // Yeni ödenen satırlar burada tutulur; tek kayıt için bütün liste yeniden istenmez.
  const [updates, setUpdates] = useState({});
  const [filter, setFilter] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  async function markPaid(member, due) {
    setBusyId(member.id);
    setNotice('');
    setError(null);
    try {
      const saved = await updateMemberDue(member.id, period, { amount: due.amount, isPaid: true });
      setUpdates((current) => ({ ...current, [`${period}:${member.id}`]: saved }));
      setNotice(`${member.name}: ${monthLabel(period)} aidatı (${money(saved.amount)}) ödendi olarak kaydedildi.`);
    } catch (failure) {
      setError(failure);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {notice && <p className="success" role="status">{notice}</p>}
      <ErrorMessage error={error} />
      <section className="panel" aria-label="Aylık aidat listesi">
        <MonthNav
          period={period}
          onChange={(next) => {
            onPeriodChange(next);
            setNotice('');
            setError(null);
          }}
        />
        <Resource resource={resource} empty="Aidat takibi için önce Üyeler ekranından üye ekleyin.">
          {(data) => {
            const rows = data.map(({ member, due }) => ({
              member,
              due: updates[`${period}:${member.id}`] || due,
            }));
            const summary = summarizeDues(rows);
            const visible = filter ? rows.filter(({ due }) => dueStatus(due) === filter) : rows;
            return (
              <>
                <div className="due-totals" role="group" aria-label="Ödeme durumuna göre filtrele">
                  {statuses.map(({ id, label }) => {
                    const { count, total } = summary[id];
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={filter === id}
                        onClick={() => setFilter(filter === id ? '' : id)}
                      >
                        <span className={`badge ${id}`}>{label}</span>
                        <strong>{count} üye</strong>
                        {/* Kaydı olmayan ayın tutarı yalnızca öneridir; toplama katılmaz. */}
                        <span>{id === 'unrecorded' ? 'Kayıt yok' : money(total)}</span>
                      </button>
                    );
                  })}
                </div>
                <DueBar summary={summary} />
                {filter && (
                  <p className="filter-note">
                    Yalnızca “{statusLabel(filter)}” durumundakiler gösteriliyor.{' '}
                    <button type="button" className="text-button" onClick={() => setFilter('')}>
                      Tümünü göster
                    </button>
                  </p>
                )}
                {visible.length ? (
                  <table className="record-table due-table">
                    <thead>
                      <tr><th>Üye</th><th>Tutar</th><th>Durum</th><th>İşlemler</th></tr>
                    </thead>
                    <tbody>
                      {visible.map(({ member, due }) => (
                        <tr key={member.id}>
                          <td className="member-name"><Avatar name={member.name} />{member.name}</td>
                          <td className="due-amount">{money(due.amount)}</td>
                          <td>
                            <span className={`badge ${dueStatus(due)}`}>{statusLabel(dueStatus(due))}</span>
                          </td>
                          <td className="record-actions">
                            <a className="text-button" href={`#dues/${member.id}`} aria-label={`${member.name} aidat ayrıntıları`}>
                              Ayrıntılar
                            </a>
                            {!due.isPaid && (
                              <button
                                type="button"
                                className="button secondary"
                                disabled={busyId !== null}
                                aria-label={`${member.name} için ödendi olarak kaydet`}
                                onClick={() => markPaid(member, due)}
                              >
                                {busyId === member.id ? 'Kaydediliyor…' : 'Ödendi işaretle'}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="feedback empty" role="status">Bu durumda üye yok.</div>
                )}
              </>
            );
          }}
        </Resource>
      </section>
    </>
  );
}
