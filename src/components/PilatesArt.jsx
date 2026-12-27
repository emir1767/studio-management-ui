// Ekran başlıklarındaki pilates çizimleri: reformer'da çalışan kişi, matta teaser duruşu veya stüdyo ekipmanları.
// Yalnızca süs içindir; ekran okuyucu atlar. Renkler pilates-theme.css içindeki art-* sınıflarından gelir.

// Hangi ekranda hangi çizimin görüneceği.
const sceneOfPage = {
  home: 'reformer', sessions: 'reformer', rooms: 'reformer',
  members: 'mat', registrations: 'mat', trainers: 'mat',
  dues: 'studio', reports: 'studio', lessons: 'studio',
};
export const sceneFor = (page) => sceneOfPage[page] || 'mat';

// Saksıda yelpaze gibi açılan yapraklar.
function Plant({ x, y }) {
  return <g transform={`translate(${x} ${y})`}>
    {[-58, -30, 0, 30, 58].map((angle, i) => <ellipse key={angle} className={i % 2 ? 'art-leaf-light' : 'art-leaf'} cx="0" cy="-19" rx="6" ry="19" transform={`rotate(${angle})`} />)}
    <path className="art-pot" d="M-14 0H14L10 28H-10Z" />
  </g>;
}

// Sırtüstü yatıp ayaklarını ayak barına koymuş kişi (footwork egzersizi).
function Reformer() {
  return <>
    <circle className="art-blob" cx="185" cy="104" r="92" />
    <circle className="art-blob-2" cx="66" cy="68" r="36" />
    <ellipse className="art-floor" cx="160" cy="190" rx="138" ry="7" />
    <Plant x={287} y={158} />
    <rect className="art-wood-dark" x="40" y="160" width="10" height="26" rx="3" />
    <rect className="art-wood-dark" x="240" y="160" width="10" height="26" rx="3" />
    <rect className="art-wood" x="28" y="150" width="234" height="13" rx="6.5" />
    <path className="art-metal" d="M258 150V92" />
    <path className="art-strap" d="M258 94Q240 112 232 132" />
    <path className="art-metal" d="M44 150L56 108" />
    <circle cx="56" cy="106" r="5" fill="#9c8b7c" />
    <path className="art-spring" d="M64 146l4-4l4 4l4-4l4 4l4-4l4 4l4-4l4 4l4-4l4 4l4-4l4 4l4-4l4 4" />
    <rect className="art-cushion" x="120" y="133" width="102" height="16" rx="5" />
    <rect className="art-cushion" x="206" y="127" width="20" height="8" rx="4" />
    <rect className="art-wood-dark" x="194" y="117" width="6" height="17" rx="3" />
    <g className="art-breathe">
      <path className="art-legs" strokeWidth="13" d="M146 130L110 98L62 106" />
      <path className="art-skin" strokeWidth="6" d="M62 106L57 99" />
      <path className="art-top" strokeWidth="17" d="M146 130H186" />
      <path className="art-skin" strokeWidth="7" d="M193 127L200 125" />
      <circle className="art-head" cx="209" cy="121" r="10" />
      <ellipse className="art-hair" cx="212" cy="126" rx="8" ry="5" />
      <circle className="art-hair" cx="221" cy="124" r="5" />
      <path className="art-skin" strokeWidth="7" d="M184 130L160 138" />
    </g>
  </>;
}

// Matta "teaser" duruşu: bacaklar ve kollar yukarıda, gövde V biçiminde; yanında pilates topu ve çember.
function Mat() {
  return <>
    <circle className="art-blob" cx="175" cy="108" r="90" />
    <circle className="art-blob-2" cx="262" cy="56" r="30" />
    <ellipse className="art-floor" cx="160" cy="190" rx="135" ry="7" />
    <Plant x={34} y={156} />
    <rect className="art-mat-edge" x="62" y="176" width="196" height="7" rx="3.5" />
    <rect className="art-mat" x="62" y="171" width="196" height="9" rx="4.5" />
    <circle className="art-ball" cx="268" cy="160" r="22" />
    <ellipse className="art-ball-shine" cx="260" cy="150" rx="7" ry="4.5" transform="rotate(-30 260 150)" />
    <circle className="art-ring" cx="92" cy="156" r="14" />
    <rect className="art-ring-pad" x="88" y="139" width="8" height="6" rx="2" />
    <g className="art-breathe">
      <path className="art-legs" strokeWidth="13" d="M150 166L186 139L222 112" />
      <path className="art-skin" strokeWidth="6" d="M222 112L229 107" />
      <path className="art-top" strokeWidth="17" d="M150 166L127 124" />
      <path className="art-skin" strokeWidth="7" d="M124 117L121 112" />
      <circle className="art-head" cx="118" cy="104" r="10" />
      <ellipse className="art-hair" cx="113" cy="100" rx="8" ry="6" transform="rotate(-35 113 100)" />
      <circle className="art-hair" cx="106" cy="104" r="5" />
      <path className="art-skin" strokeWidth="7" d="M130 128L188 108" />
    </g>
  </>;
}

// Stüdyo köşesi: pilates topu, çember, rulo matlar, katlanmış havlu ve su şişesi.
function Studio() {
  return <>
    <circle className="art-blob" cx="170" cy="108" r="92" />
    <circle className="art-blob-2" cx="58" cy="64" r="32" />
    <ellipse className="art-floor" cx="160" cy="190" rx="138" ry="7" />
    <rect className="art-mat" x="160" y="92" width="26" height="96" rx="13" />
    <ellipse className="art-mat-edge" cx="173" cy="97" rx="11" ry="4.5" />
    <rect className="art-mat-edge" x="190" y="106" width="26" height="82" rx="13" />
    <ellipse className="art-mat" cx="203" cy="111" rx="11" ry="4.5" />
    <circle className="art-ball" cx="110" cy="150" r="38" />
    <ellipse className="art-ball-shine" cx="96" cy="132" rx="12" ry="7" transform="rotate(-30 96 132)" />
    <circle className="art-ring" cx="52" cy="168" r="19" />
    <rect className="art-ring-pad" x="47" y="146" width="10" height="7" rx="2" />
    <rect className="art-ring-pad" x="47" y="183" width="10" height="7" rx="2" />
    <rect className="art-towel" x="218" y="168" width="60" height="12" rx="4" />
    <rect className="art-towel" x="222" y="157" width="54" height="12" rx="4" />
    <path className="art-towel-line" d="M228 163H270M224 174H272" />
    <rect className="art-bottle" x="238" y="120" width="18" height="37" rx="6" />
    <rect className="art-bottle-cap" x="241" y="112" width="12" height="9" rx="2" />
    <Plant x={300} y={162} />
  </>;
}

const scenes = { reformer: Reformer, mat: Mat, studio: Studio };

export default function PilatesArt({ scene = 'mat' }) {
  const Scene = scenes[scene] || Mat;
  return <svg className={`deco art-${scene}`} viewBox="0 0 320 220" aria-hidden="true" focusable="false">
    <Scene />
  </svg>;
}
