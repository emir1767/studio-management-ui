// Sol menü bağlantılarını gruplar ve açık sayfayı işaretler.
import Icon from './Icon.jsx';

const groups = [
  { label: 'Günlük işler', links: [
    ['home', 'Genel Bakış', 'home'], ['sessions', 'Ders Programı', 'calendar'],
    ['members', 'Üyeler', 'members'], ['registrations', 'Ders Kayıtları', 'check'], ['dues', 'Aidatlar', 'dues'],
    ['reports', 'Raporlar', 'reports'],
  ] },
  { label: 'Stüdyo ayarları', links: [
    ['rooms', 'Salonlar', 'rooms'], ['trainers', 'Eğitmenler', 'trainers'], ['lessons', 'Ders Türleri', 'lessons'],
  ] },
];

export const navigation = groups.flatMap((group) => group.links);
// Üst çubukta sayfanın hangi gruba ait olduğunu göstermek için kullanılır.
export const groupOf = (page) => groups.find(({ links }) => links.some(([id]) => id === page))?.label;

export default function Sidebar({ page, onNavigate, open }) {
  return <aside id="main-navigation" className={`sidebar ${open ? 'is-open' : ''}`}>
    <a className="brand" href="#home" onClick={onNavigate}>
      <span className="brand-mark"><Icon name="studio" size={25} /></span>
      <span>Denge<span className="brand-caption">Pilates Stüdyosu</span></span>
    </a>
    <nav aria-label="Ana menü">
      {groups.map(({ label, links }) => <div className="nav-group" key={label}>
        <p className="nav-label">{label}</p>
        {links.map(([id, linkLabel, icon]) => <a key={id} href={`#${id}`} onClick={onNavigate} aria-current={page === id ? 'page' : undefined} className={`page-${id} ${page === id ? 'active' : ''}`}>
          <span className="nav-icon"><Icon name={icon} /></span>{linkLabel}
        </a>)}
      </div>)}
    </nav>
  </aside>;
}
