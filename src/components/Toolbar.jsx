// Üst çubuğu, bugünün tarihini ve küçük ekranlarda menü düğmesini gösterir.
import Icon from './Icon.jsx';
import { dateLabel, studioDate } from '../api.js';
import { dayName } from '../week.js';

export default function Toolbar({ pageLabel, groupLabel, menuOpen, toggleMenu }) {
  return <header className="toolbar">
    <div className="toolbar-title">
      <button id="menu-toggle" type="button" className="icon-button menu-button" aria-label={menuOpen ? 'Menüyü kapat' : 'Menüyü aç'} aria-expanded={menuOpen} aria-controls="main-navigation" onClick={toggleMenu}>
        <Icon name={menuOpen ? 'close' : 'menu'} />
      </button>
      {groupLabel && <span className="toolbar-group">{groupLabel}</span>}
      <strong>{pageLabel}</strong>
    </div>
    <time className="toolbar-date" dateTime={studioDate()}>{dateLabel(studioDate())}<span className="toolbar-day">, {dayName(studioDate(), 'long')}</span></time>
  </header>;
}
