// Draws the board and turns touches, keys and screen-reader clicks into moves.
import { COLORS } from './content.js';
import { towerArt, BEAMS } from './lighthouse.js';
const NS = 'http://www.w3.org/2000/svg', U = 100, PAD = 22;
const s = (tag, props = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in props) e.setAttribute(k, props[k]); e.append(...kids); return e; };
const tower = (art, cls = '', beams = false) => { const g = s('g', { class: 'tower ' + cls }); g.innerHTML = (beams ? BEAMS : '') + towerArt(art); return g; };
const box = (n, i) => `M${(i % n) * U} ${Math.floor(i / n) * U}h${U}v${U}h-${U}z`;

/** One region as a single soft-cornered piece, with a gap around it so shapes read without relying on color. */
export function piece(n, reg, k, g = 5, q = 20) {
  let d = ''; const rect = (x, y, w, t) => (d += `M${x} ${y}h${w}v${t}h${-w}z`), is = (r, c) => r >= 0 && c >= 0 && r < n && c < n && reg[r * n + c] === k;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (is(r, c)) {
    const x = c * U + g, y = r * U + g, w = U - 2 * g, m = w - 2 * q; d += `M${x + q} ${y}h${m}a${q} ${q} 0 0 1 ${q} ${q}v${m}a${q} ${q} 0 0 1 ${-q} ${q}h${-m}a${q} ${q} 0 0 1 ${-q} ${-q}v${-m}a${q} ${q} 0 0 1 ${q} ${-q}z`;
    if (is(r, c + 1)) rect(x + w - q, y, 2 * q + 2 * g, w); if (is(r + 1, c)) rect(x, y + w - q, w, 2 * q + 2 * g);
    if (is(r, c + 1) && is(r + 1, c) && is(r + 1, c + 1)) rect(x + w - q, y + w - q, 2 * q + 2 * g, 2 * q + 2 * g);
  }
  return d;
}
/** The three rules as small pictures. broken(set) lights up any rule being broken. */
export function ruleCards(art) {
  const pic = (reg, lights, no) => { const v = s('svg', { viewBox: '-6 -6 312 312', 'aria-hidden': 'true' }); [0, 1, 2].forEach(k => reg.includes(k) && v.append(s('path', { d: piece(3, reg, k, 7, 26), style: `fill:var(--r${[0, 3, 1][k]})` }))); reg.forEach((k, i) => { if (k < 0) v.append(s('path', { d: piece(3, reg.map((_, j) => (j === i ? 1 : 0)), 1, 7, 26), class: k === -2 ? 'line' : 'blank' })); }); lights.forEach(i => v.append(s('g', { transform: `translate(${(i % 3) * U - 22} ${Math.floor(i / 3) * U - 34}) scale(1.44)` }, tower(art)))); no.forEach(i => v.append(s('path', { class: 'no', d: `M${(i % 3) * U + 34} ${Math.floor(i / 3) * U + 34}l32 32m0 -32l-32 32` }))); return v; };
  const list = [[['color'], 'One per island', pic([0, 0, 1, 0, 1, 1, 2, 2, 1], [0, 5, 7], [])], [['row', 'column'], 'One per row and column', pic([-1, -2, -1, -2, -2, -2, -1, -2, -1], [4], [1, 3, 5, 7])], [['touch'], 'Never touching', pic([-2, -2, -2, -2, -1, -2, -2, -2, -2], [4], [0, 1, 2, 3, 5, 6, 7, 8])]];
  const el = document.createElement('ul'); el.className = 'rules'; el.setAttribute('aria-label', 'Rules');
  const items = list.map(([keys, text, svg]) => { const li = document.createElement('li'), t = document.createElement('span'); t.textContent = text; li.append(svg, t); el.append(li); return [keys, li]; });
  return { el, broken: set => items.forEach(([keys, li]) => li.classList.toggle('bad', keys.some(k => set.has(k)))) };
}

export class BoardView {
  /** marks: 0 empty, 1 dot, 2 queen. onTap(cell), onPaint(cells, dot), canMove(). */
  constructor(host, opts) {
    Object.assign(this, opts); this.host = host; const { n, reg } = this.puzzle, W = n * U;
    this.svg = s('svg', { class: 'board', viewBox: `${-PAD} ${-PAD} ${W + 2 * PAD} ${W + 2 * PAD}`, role: 'group', 'aria-label': `${n} by ${n} board. Use the arrow keys to move, Enter to change a square.` });
    const fills = Array.from({ length: n }, (_, k) => s('path', { class: 'region', style: `--r:var(--r${k})`, d: piece(n, reg, k) }));
    let thin = ''; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const i = r * n + c; if (c < n - 1 && reg[i] === reg[i + 1]) thin += `M${(c + 1) * U} ${r * U + 16}v68`; if (r < n - 1 && reg[i] === reg[i + n]) thin += `M${c * U + 16} ${(r + 1) * U}h68`; }
    this.dim = s('path', { class: 'dim', d: '' }); this.items = s('g', { class: 'items' }); this.aim = s('g', { class: 'aim' });
    this.hit = reg.map((k, i) => s('rect', { x: (i % n) * U, y: Math.floor(i / n) * U, width: U, height: U, role: 'button', tabindex: i ? -1 : 0, 'data-i': i }));
    const letters = reg.map((k, i) => s('text', { class: 'letter', x: (i % n) * U + 9, y: Math.floor(i / n) * U + 25 })); letters.forEach((t, i) => (t.textContent = 'ABCDEFGHI'[reg[i]]));
    const fade = s('linearGradient', { id: 'ray' }, ...[[0, 0], [0.45, 0.8], [0.55, 0.8], [1, 0]].map(([o, a]) => s('stop', { offset: o, 'stop-color': '#ffe9a3', 'stop-opacity': a }))); // beams fade out instead of ending in a hard edge
    this.svg.append(s('defs', {}, fade), s('rect', { class: 'linen', x: -PAD, y: -PAD, width: W + 2 * PAD, height: W + 2 * PAD, rx: 30 }), ...fills, s('path', { class: 'thin', d: thin }), s('g', { class: 'letters' }, ...letters), this.dim, this.items, this.aim, s('g', { class: 'hits' }, ...this.hit));
    host.replaceChildren(this.svg); this.nodes = Array(n * n).fill(null); this.was = Array(n * n).fill('');
    this.bind();
  }
  at(i) { return [(i % this.puzzle.n) * U, Math.floor(i / this.puzzle.n) * U]; }
  put(i, cls = '') { const [x, y] = this.at(i); return s('g', { transform: `translate(${x} ${y})` }, tower(this.art, cls, true)); }
  /** A clashing lighthouse sits on a red plate, so it reads on every region color. */
  badPut(i) { const g = this.put(i, 'bad'); g.prepend(s('rect', { class: 'clash', x: 6, y: 6, width: 88, height: 88, rx: 12 })); return g; }
  dot(i, cls = '') { const [x, y] = this.at(i); return s('circle', { class: 'spot ' + cls, cx: x + 50, cy: y + 50, r: 8.5 }); }
  /** Repaint every lighthouse in another design. */
  repaint(art) { this.art = art; this.was = this.was.map((w, i) => { if (w === 'queen' || w === 'bad') { this.nodes[i].remove(); this.nodes[i] = null; return ''; } return w; }); }
  /** Bring the picture in line with the marks. Only squares that changed are touched. */
  draw(marks, ruled, bad) {
    const { n, reg } = this.puzzle;
    for (let i = 0; i < n * n; i++) {
      const want = marks[i] === 2 ? (bad.has(i) ? 'bad' : 'queen') : marks[i] === 1 ? 'dot' : ruled[i] ? 'soft' : '', had = this.was[i];
      if (want !== had) {
        this.nodes[i]?.remove(); this.nodes[i] = null;
        if (want) { const q = want === 'queen' || want === 'bad', e = want === 'bad' ? this.badPut(i) : q ? this.put(i) : this.dot(i, want === 'soft' ? 'soft' : ''); this.items.append(e); this.nodes[i] = e; if (q && had !== 'queen' && had !== 'bad' && this.moving()) e.lastChild.animate([{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'none' }], { duration: 170, easing: 'ease-out' }); }
        this.was[i] = want;
      }
      this.hit[i].setAttribute('aria-label', `Row ${Math.floor(i / n) + 1}, column ${(i % n) + 1}, ${COLORS[reg[i]]} island, ${{ queen: 'lighthouse', bad: 'lighthouse, clashing', dot: 'dot', soft: 'ruled out', '': 'empty' }[want]}`);
    }
  }
  /** Light up the squares a hint is about, and show what to do in the target squares. */
  focus(show, step) {
    const { n } = this.puzzle, target = step.place !== undefined ? [step.place] : step.remove, lit = new Set([...show, ...target]);
    this.dim.setAttribute('d', this.was.map((_, i) => (lit.has(i) ? '' : box(n, i))).join(''));
    this.aim.replaceChildren(...target.map(i => { const [x, y] = this.at(i); return s('g', {}, s('rect', { class: 'ring', x: x + 9, y: y + 9, width: 82, height: 82, rx: 12 }), step.place !== undefined ? this.put(i, 'ghost') : s('circle', { class: 'ghost', cx: x + 50, cy: y + 50, r: 8.5 })); }));
  }
  unfocus() { this.dim.setAttribute('d', ''); this.aim.replaceChildren(); }
  shake() { if (this.moving()) this.svg.animate([0, -7, 6, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 280 }); }
  /** The lamps come on one after another when the board is solved, and stay on. */
  cheer(cells) { this.svg.classList.add('lit'); if (this.moving()) cells.forEach((i, k) => { const o = { duration: 420, delay: 150 + k * 110, easing: 'ease-out', fill: 'backwards' }; this.nodes[i]?.querySelector('.beam').animate([{ transform: 'scaleX(0)', opacity: 0 }, { transform: 'none' }], o); }); }
  cell(ev) { const m = this.svg.getScreenCTM(), { n } = this.puzzle; if (!m) return -1; const c = Math.floor((ev.clientX - m.e) / m.a / U), r = Math.floor((ev.clientY - m.f) / m.d / U); return r < 0 || c < 0 || r >= n || c >= n ? -1 : r * n + c; }
  bind() {
    let from = null; const sv = this.svg, { n } = this.puzzle;
    const reach = i => { // every square between the last one and this one, so a fast swipe leaves no gaps
      const a = from.last, r0 = Math.floor(a / n), c0 = a % n, r1 = Math.floor(i / n), c1 = i % n, k = Math.max(Math.abs(r1 - r0), Math.abs(c1 - c0)), out = [];
      for (let t = 1; t <= k; t++) out.push(Math.round(r0 + ((r1 - r0) * t) / k) * n + Math.round(c0 + ((c1 - c0) * t) / k)); return out;
    };
    // Finish a touch. A second finger landing finishes the first one's tap, so fast two-thumb play never loses a move.
    const end = id => { if (!from || id !== from.id) return; const f = from; from = null; if (f.moved) this.onPaintEnd(); else if (this.canMove()) this.onTap(f.first); };
    sv.addEventListener('pointerdown', ev => { if (ev.button > 0) return; if (from) end(from.id); if (!this.canMove()) return; const i = this.cell(ev); if (i < 0) return; ev.preventDefault(); from = { id: ev.pointerId, first: i, last: i, moved: false, x: ev.clientX, y: ev.clientY }; try { sv.setPointerCapture(ev.pointerId); } catch { /* older engines */ } });
    sv.addEventListener('pointermove', ev => {
      if (!from || ev.pointerId !== from.id) return; const i = this.cell(ev); if (i < 0 || i === from.last) return;
      if (!from.moved && Math.hypot(ev.clientX - from.x, ev.clientY - from.y) < Math.min(16, sv.clientWidth / n / 2.5)) return; // a finger that rolls over an edge is still a tap
      const cells = reach(i); if (!from.moved) cells.unshift(from.first);
      this.onPaint(cells, !from.moved); from.moved = true; from.last = i;
    });
    sv.addEventListener('pointerup', ev => end(ev.pointerId));
    sv.addEventListener('pointercancel', () => { if (from?.moved) this.onPaintEnd(); from = null; });
    sv.addEventListener('click', ev => { const i = ev.target.dataset?.i; if (ev.detail === 0 && i !== undefined && this.canMove()) this.onTap(+i); }); // screen readers
    sv.addEventListener('keydown', ev => {
      const i = +(ev.target.dataset?.i ?? -1); if (i < 0) return; const r = Math.floor(i / n), c = i % n;
      const to = { ArrowLeft: c > 0 && i - 1, ArrowRight: c < n - 1 && i + 1, ArrowUp: r > 0 && i - n, ArrowDown: r < n - 1 && i + n }[ev.key];
      if (to !== undefined) { ev.preventDefault(); if (to !== false) { this.hit[i].tabIndex = -1; this.hit[to].tabIndex = 0; this.hit[to].focus(); } }
      else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (this.canMove()) this.onTap(i); }
    });
  }
}
