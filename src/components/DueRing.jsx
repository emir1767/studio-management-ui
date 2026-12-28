// Aidat durumlarının oranını halka olarak çizer; sayılar yanındaki listede de yazar.
import { statuses } from '../dues.js';

const radius = 54;
const around = 2 * Math.PI * radius;

export default function DueRing({ summary }) {
  const total = statuses.reduce((sum, { id }) => sum + summary[id].count, 0);
  const lengths = statuses.map(({ id }) => (summary[id].count / total) * around);
  return <div className="due-ring">
    <svg viewBox="0 0 140 140" aria-hidden="true">
      {statuses.map(({ id }, index) => {
        const start = lengths.slice(0, index).reduce((sum, length) => sum + length, 0);
        // Dilimlerin arasında ince bir boşluk kalır; tek dilim varsa halka kapalıdır.
        const visible = lengths[index] === around ? around : Math.max(lengths[index] - 4, 0);
        return visible > 0 && <circle key={id} className={`due-ring-${id}`} cx="70" cy="70" r={radius} strokeDasharray={`${visible} ${around}`} strokeDashoffset={-start} />;
      })}
    </svg>
    <p><strong>{summary.paid.count}/{total}</strong> üye ödedi</p>
  </div>;
}
