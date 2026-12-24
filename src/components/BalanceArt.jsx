// Ekran başlıklarındaki süs görseli: üst üste dengelenmiş parlak taşlar, etrafında yörünge halkaları ve yıldızlar.
// "Denge Pilates" adına uyar. Renkler CSS'ten gelir (--page ekranın rengi); yalnızca süs olduğu için ekran okuyucu atlar.
import { useId } from 'react';

// Her taş: merkez (x, y), yatay ve dikey yarıçap, renk sınıfı.
const stones = [
  { x: 150, y: 186, rx: 74, ry: 24, tone: 'base' },
  { x: 143, y: 147, rx: 54, ry: 19, tone: 'pearl' },
  { x: 156, y: 115, rx: 37, ry: 15, tone: 'page' },
  { x: 149, y: 91, rx: 20, ry: 10, tone: 'gold' },
];

// Dört köşeli küçük yıldız: merkez ve boyut.
const sparkles = [[62, 58, 9], [246, 70, 7], [228, 156, 5], [80, 150, 6], [196, 28, 5]];
const star = (x, y, s) => `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;

export default function BalanceArt() {
  // Aynı sayfada iki görsel olursa gradyan adları çakışmasın.
  const id = useId().replace(/:/g, '');
  const fill = (tone) => `url(#${id}-${tone})`;
  return (
    <svg className="deco" viewBox="0 0 300 240" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0" className="deco-glow-in" />
          <stop offset="1" className="deco-glow-out" />
        </radialGradient>
        <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe7a8" />
          <stop offset="1" stopColor="#ff9a5c" />
        </linearGradient>
        <linearGradient id={`${id}-pearl`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#9fb0d6" />
        </linearGradient>
        <linearGradient id={`${id}-page`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" className="deco-page-light" />
          <stop offset="1" className="deco-page-dark" />
        </linearGradient>
        <linearGradient id={`${id}-base`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b4f7c" />
          <stop offset="1" stopColor="#16223f" />
        </linearGradient>
      </defs>

      <circle className="deco-halo" cx="150" cy="120" r="112" fill={fill('glow')} />
      <g className="deco-orbits">
        <ellipse cx="150" cy="120" rx="128" ry="44" transform="rotate(-16 150 120)" />
        <ellipse cx="150" cy="120" rx="104" ry="30" transform="rotate(14 150 120)" strokeDasharray="2 7" />
      </g>
      <circle className="deco-moon" cx="268" cy="86" r="6" />
      <circle className="deco-moon is-small" cx="44" cy="170" r="4" />

      <ellipse className="deco-shadow" cx="150" cy="214" rx="86" ry="9" />
      <g className="deco-stones">
        {stones.map(({ x, y, rx, ry, tone }) => (
          <g key={tone}>
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill(tone)} />
            {/* Taşın sol üstündeki parlaklık */}
            <ellipse className="deco-shine" cx={x - rx * 0.35} cy={y - ry * 0.45} rx={rx * 0.38} ry={ry * 0.28} />
          </g>
        ))}
      </g>

      <g className="deco-sparkles">
        {sparkles.map(([x, y, s], index) => (
          <path key={index} d={star(x, y, s)} style={{ animationDelay: `${index * 0.6}s` }} />
        ))}
      </g>
    </svg>
  );
}
