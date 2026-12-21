// Her ekranın başlığındaki pilates figürünü çizer. Yalnızca süs olduğu için ekran okuyucu atlar.
// Noktalar [x, y] biçimindedir. face yüzün, bun topuzun baştan hangi yöne baktığını söyler.
const poses = {
  // V oturuşu
  home: { torso: [[150, 177], [137, 147], [122, 114]], head: [111, 82], face: [0.9, -0.1], bun: [-0.9, 0.2],
    legs: [[[150, 177], [206, 132], [258, 88], [273, 75]]], farLegs: [[[150, 177], [200, 124], [250, 78], [264, 65]]], arms: [[[122, 116], [160, 119], [198, 106]]] },
  // Köprü
  sessions: { torso: [[160, 122], [124, 147], [93, 177]], head: [63, 176], face: [0.1, -0.9], bun: [-0.95, -0.2],
    legs: [[[160, 122], [224, 116], [234, 181], [253, 187]]], farLegs: [[[160, 122], [214, 110], [216, 181], [235, 187]]], arms: [[[94, 180], [130, 185], [166, 187]]] },
  // Top üstünde denge
  members: { ball: [150, 145, 46], torso: [[150, 88], [148, 58], [150, 28]], head: [153, -4], face: [0.9, 0.1], bun: [-0.8, -0.5],
    legs: [[[150, 88], [208, 95], [212, 180], [232, 187]]], farLegs: [], arms: [[[150, 31], [184, 36], [218, 26]]] },
  // Ağaç duruşu
  registrations: { torso: [[160, 108], [160, 80], [160, 50]], head: [160, 18], face: [0, 0.35], bun: [0, -0.95],
    legs: [[[160, 108], [160, 148], [160, 181], [174, 187]], [[160, 108], [210, 128], [174, 146], [164, 156]]], farLegs: [], arms: [[[151, 47], [129, 16], [156, -20]], [[169, 47], [191, 16], [164, -20]]] },
  // Yan plank
  dues: { torso: [[174, 142], [143, 128], [112, 116]], head: [82, 104], face: [0.1, 0.35], bun: [-0.95, -0.35],
    legs: [[[174, 142], [226, 163], [272, 180], [288, 185]]], farLegs: [], arms: [[[112, 116], [110, 150], [108, 186]], [[112, 116], [116, 80], [124, 44]]] },
  // Aşağı bakan duruş
  reports: { torso: [[178, 60], [152, 88], [126, 114]], head: [126, 146], face: [0.6, 0.3], bun: [-0.2, 0.95],
    legs: [[[178, 60], [208, 118], [232, 180], [214, 187]]], farLegs: [[[178, 60], [198, 122], [214, 180], [196, 187]]], arms: [[[124, 114], [100, 148], [74, 185]]] },
  // Kuğu
  rooms: { torso: [[178, 176], [142, 168], [118, 130]], head: [109, 98], face: [-0.9, -0.1], bun: [0.85, -0.4],
    legs: [[[178, 176], [230, 181], [276, 185], [294, 188]]], farLegs: [], arms: [[[118, 132], [111, 160], [96, 187]]] },
  // Savaşçı duruşu
  trainers: { torso: [[156, 118], [155, 90], [154, 60]], head: [152, 28], face: [-0.9, 0.1], bun: [0.8, -0.5],
    legs: [[[156, 118], [98, 126], [96, 181], [77, 187]], [[156, 118], [204, 151], [248, 182], [264, 186]]], farLegs: [], arms: [[[154, 59], [108, 57], [62, 58]], [[154, 59], [200, 57], [246, 58]]] },
  // Tek bacak esnetme
  lessons: { torso: [[168, 175], [134, 174], [101, 158]], head: [77, 138], face: [0.7, -0.5], bun: [-0.85, 0.4],
    legs: [[[168, 175], [226, 152], [276, 130], [294, 122]]], farLegs: [[[168, 175], [126, 118], [172, 122], [188, 116]]], arms: [[[101, 157], [114, 128], [146, 122]]] },
};

// İki daireyi teğet çizgilerle birleştirir; kol ve bacakların uca doğru incelmesini sağlar.
function segment([ax, ay], [bx, by], ra, rb) {
  const angle = Math.atan2(by - ay, bx - ax);
  const spread = Math.acos((ra - rb) / Math.hypot(bx - ax, by - ay));
  const at = (x, y, r, turn) => `${(x + r * Math.cos(turn)).toFixed(1)} ${(y + r * Math.sin(turn)).toFixed(1)}`;
  const wideStart = ra >= rb ? 1 : 0;
  return `M${at(ax, ay, ra, angle + spread)}A${ra} ${ra} 0 ${wideStart} 1 ${at(ax, ay, ra, angle - spread)}`
    + `L${at(bx, by, rb, angle - spread)}A${rb} ${rb} 0 ${1 - wideStart} 1 ${at(bx, by, rb, angle + spread)}Z`;
}
const limb = (points, radii) => points.slice(1).map((point, index) => segment(points[index], point, radii[index], radii[index + 1])).join('');

const move = ([x, y], [dx, dy], distance) => [x + dx * distance, y + dy * distance];

function Leg({ points, far }) {
  return <g className={far ? 'pose-far' : undefined}>
    <path className="pose-skin" d={limb(points.slice(2), [5.5, 4])} />
    <path className="pose-legs" d={limb(points.slice(0, 3), [13.5, 9.5, 6])} />
  </g>;
}

export default function Pose({ page }) {
  const { torso, head, face, bun, legs, farLegs, arms, ball } = poses[page] ?? poses.home;
  const [faceX, faceY] = move(head, face, 4);
  const [bunX, bunY] = move(head, bun, 17);
  return <svg className="pose" viewBox="20 -44 300 248" aria-hidden="true">
    <circle className="pose-sun" cx="176" cy="84" r="106" />
    <circle className="pose-ring" cx="176" cy="84" r="117" />
    <path className="pose-mat" d="M36 197H304" />
    {farLegs.map((points) => <Leg key={points[1]} points={points} far />)}
    {ball && <circle className="pose-ball" cx={ball[0]} cy={ball[1]} r={ball[2]} />}
    <path className="pose-skin" d={segment(torso[2], head, 5.5, 5)} />
    <path className="pose-torso" d={limb(torso, [13.5, 10.5, 11.5])} />
    {legs.map((points) => <Leg key={points[1]} points={points} />)}
    {arms.map((points) => <path key={points[1]} className="pose-skin" d={limb(points, [6.5, 5, 3.8])} />)}
    <circle className="pose-hair" cx={bunX} cy={bunY} r="6.5" />
    <circle className="pose-hair" cx={head[0]} cy={head[1]} r="14.5" />
    <circle className="pose-skin" cx={faceX} cy={faceY} r="11.5" />
  </svg>;
}
