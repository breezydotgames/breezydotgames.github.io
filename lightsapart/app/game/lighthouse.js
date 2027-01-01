// The game piece. Drawn like a printed poster: flat inks, no outlines, lit from the left. Works from 20 to 600 pixels.
// Its parts sit in a 100 by 100 square, with the lamp at 50, 25. Every design shares one tower and changes only its paint.
const TOWER = 'M41.500 36C41.500 55 38 70 31.500 85H68.500C62 70 58.500 55 58.500 36Z';
const EDGE = [[36, 41.5], [42, 41.4], [48.5, 41.1], [55, 40.4], [61, 39.2], [67, 37.5], [73, 35.4], [79, 33.3], [85, 31.5]]; // the left side of the tower, top to bottom
const side = y => { const i = Math.max(1, EDGE.findIndex(e => e[0] >= y)), [a, x] = EDGE[i - 1], [b, z] = EDGE[i]; return x + ((z - x) * (y - a)) / (b - a); };
const n1 = v => +v.toFixed(2);
/** A band of paint from y1 to y2 that follows the curve of the tower. `slant` lowers its right end. */
function band(y1, y2, color, slant = 0) {
  const L = [], R = [], lo = v => Math.min(85, Math.max(36, v)); for (let i = 0; i <= 4; i++) { const y = lo(y1 + ((y2 - y1) * i) / 4), z = lo(y1 + slant + ((y2 - y1) * i) / 4); L.push([side(y), y]); R.push([100 - side(z), z]); }
  const dip = slant ? 0 : 2, p = a => a.map(v => v.map(n1).join(' ')).join('L');
  return `<path fill="${color}" d="M${p(L.reverse())}Q50 ${n1(L.at(-1)[1] + slant / 2 + dip)} ${p(R)}Q50 ${n1(R.at(-1)[1] - slant / 2 + dip)} ${n1(L[0][0])} ${n1(L[0][1])}Z"/>`;
}
const RED = '#c8402c', INK = '#1d2b36', CREAM = '#fbf3e0';
const stripes = c => band(43, 50, c) + band(57, 64, c) + band(71, 78, c), spiral = c => [-8, 10, 28].map(d => band(42 + d, 51 + d, c, 16)).join('');
const gems = c => [44, 58, 73].map((y, i) => { const w = 5 + i * 1.6; return `<path fill="${c}" d="M50 ${y - 6}L${50 + w} ${y} 50 ${y + 6} ${50 - w} ${y}Z"/>`; }).join('');
/** Earned by finishing a level, or by reaching a daily streak. Order is the order they are earned in. */
export const TOWERS = [
  { id: 'red', name: 'Red band', level: 0, paint: band(48.5, 67, RED) },
  { id: 'blue', name: 'Blue band', level: 5, paint: band(48.5, 67, '#2f5fa8') },
  { id: 'black', name: 'Black stripes', level: 10, paint: stripes(INK) },
  { id: 'cap', name: 'Red cap', level: 20, roof: RED, paint: '' },
  { id: 'spiral', name: 'Black spiral', level: 30, paint: spiral(INK) },
  { id: 'yellow', name: 'Yellow', level: 45, body: '#f3c33c', paint: band(48.5, 60, INK) },
  { id: 'green', name: 'Harbor green', level: 60, body: '#2f7a62', roof: CREAM, paint: band(50, 62, CREAM) },
  { id: 'candy', name: 'Red spiral', level: 80, roof: RED, paint: spiral(RED) },
  { id: 'gold', name: 'Gold', level: 100, body: '#e2a72e', roof: '#7a4b12', paint: band(46, 50, '#fbe3a1') + band(66, 70, '#fbe3a1') },
  { id: 'gems', name: 'Diamonds', streak: 7, paint: gems(INK) },
  { id: 'coral', name: 'Sunset', streak: 30, body: '#f2a07f', roof: '#7c3f63', paint: band(52, 70, '#b9557a') + band(70, 85, '#7c3f63') },
];
export const towerById = id => TOWERS.find(t => t.id === id) || TOWERS[0];
export const earned = (t, d) => (t.streak ? d.stats.bestStreak >= t.streak : d.level > t.level);
export const towerNeed = t => (t.streak ? `${t.streak}-day streak` : `Level ${t.level}`);
export const BEAMS = '<path class="beam" d="M50 25 235-7V47ZM50 25-135 3V57Z"/>';
export function towerArt(id = 'red') {
  const { body = CREAM, roof = INK, paint } = towerById(id);
  return `
<path fill="#1d2b36" opacity=".2" d="M66 85 60 78 88 66 99 67 97 73Z"/>
<path fill="#1d2b36" d="M27 84.500C33 81.500 67 81.500 73 84.500L76 90H24Z"/>
<path fill="${body}" d="${TOWER}"/>${paint}
<path fill="#1d2b36" opacity=".17" d="M53 36H58.500C58.500 55 62 70 68.500 85H57C55.500 70 53.500 55 53 36Z"/>
<path fill="#1d2b36" d="M45.500 83V76.500A4.500 4.500 0 0 1 54.500 76.500V83ZM47.800 40.500H51.200V45.500H47.800Z"/>
<path fill="${roof}" d="M36.500 32H63.500L61.500 37.500H38.500Z"/>
<path class="lamp" d="M42.500 18.500H57.500V32H42.500Z"/>
<path fill="${roof}" d="M39.500 19.500C41 11.500 46 8.500 48.700 8V3.500H51.300V8C54 8.500 59 11.500 60.500 19.500ZM48.900 19H51.100V32H48.900Z"/>`;
}
export const TOWER_ART = towerArt();

// The Play button: a lighthouse at night, its beam reaching across the words
const swell = (x, y, a, b) => `M${x} ${y}q${b / 2}-${a} ${b} 0${`t${b} 0`.repeat(Math.ceil((340 - x) / b))}V88H${x}Z`;
export const playScene = id => `<svg viewBox="0 0 340 88"><defs><linearGradient id="sweep"><stop offset="0" stop-color="#ffe08a" stop-opacity="0"/><stop offset="1" stop-color="#ffe08a" stop-opacity=".62"/></linearGradient></defs>
<path class="sweep" fill="url(#sweep)" d="M289 25 0 -26V78Z"/><path class="sweep" fill="#ffe08a" opacity=".5" d="M289 25 340 14V38Z"/>
<path class="far" d="${swell(-392, 76, 7, 28)}"/><path fill="#e58a6c" d="M232 82c8-9 30-11 57-11s50 2 59 11v8H232Z"/>
<g transform="translate(247 4) scale(.84)">${towerArt(id).replaceAll(INK, '#557a88')}</g><path class="near" d="${swell(-408, 83, 6, 34)}"/></svg>`;
