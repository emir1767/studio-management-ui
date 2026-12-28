// Aidatların kaçının ödendiğini tek çubukta gösterir; sayılar yanında yazdığı için ekran okuyucu atlar.
import { statuses } from '../dues.js';

export default function DueBar({ summary }) {
  return <div className="due-bar" aria-hidden="true">
    {statuses.map(({ id }) => summary[id].count > 0 && <span key={id} className={`due-bar-${id}`} style={{ flexGrow: summary[id].count }} />)}
  </div>;
}
