// Verilen başlığı ve sayıyı renkli bir özet kartında gösterir; veri istemez.
import Icon from './Icon.jsx';

export default function StatCard({ label, value, icon, href }) {
  return <a className={`stat-card page-${href.slice(1)}`} href={href}>
    <span className="stat-label">{label}</span>
    <strong className="stat-value">{value}</strong>
    <span className="stat-icon"><Icon name={icon} size={26} /></span>
  </a>;
}
