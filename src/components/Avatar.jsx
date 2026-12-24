// Kişinin adından en fazla iki baş harf gösterir; ad yanında yazdığı için ekran okuyucu atlar.
import { toneOf } from '../lessonTone.js';

export default function Avatar({ name }) {
  const initials = name.trim().split(/\s+/).slice(0, 2).map((word) => word[0].toLocaleUpperCase('tr-TR')).join('');
  return <span className={`person-avatar ${toneOf(name)}`} aria-hidden="true">{initials}</span>;
}
