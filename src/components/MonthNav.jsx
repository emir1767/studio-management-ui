// Aidat dönemini gösterir; önceki, sonraki ve içinde bulunulan aya geçirir.
import Icon from './Icon.jsx';
import { studioDate } from '../api.js';
import { addMonths, monthLabel } from '../month.js';

export default function MonthNav({ period, onChange, title = monthLabel(period) }) {
  return <div className="month-nav">
    <h2 aria-live="polite">{title}</h2>
    <div className="week-nav">
      <button type="button" className="icon-button" aria-label="Önceki ay" onClick={() => onChange(addMonths(period, -1))}><Icon name="previous" size={18} /></button>
      <button type="button" className="button secondary" onClick={() => onChange(studioDate().slice(0, 7))}>Bu ay</button>
      <button type="button" className="icon-button" aria-label="Sonraki ay" onClick={() => onChange(addMonths(period, 1))}><Icon name="next" size={18} /></button>
    </div>
  </div>;
}
