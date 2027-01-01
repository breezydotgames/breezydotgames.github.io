// Draws the board as SVG. Nothing runs between moves: every animation is started by a move and then ends.
const NS = 'http://www.w3.org/2000/svg', U = 100, PAD = 36;
const s = (tag, a = {}) => { const e = document.createElementNS(NS, tag); for (const k in a) e.setAttribute(k, a[k]); return e; };
const ends = e => { const x = e.c * U, y = e.r * U; return e.dir === 'h' ? [x, y, x + U, y] : [x, y, x, y + U]; };
const mid = e => { const [a, b, c, d] = ends(e); return [(a + c) / 2, (b + d) / 2]; };
let uid = 0;

export class BoardView {
  constructor(host, { state, seats, onMove, canMove = () => true, moving = () => true, confirm = () => false, onSay = () => {}, onAim = () => {} }) {
    Object.assign(this, { host, seats, onMove, canMove, moving, confirm, onSay, onAim }); this.id = 'b' + uid++; this.preview = -1; this.cursor = -1;
    this.svg = s('svg', { class: 'board', tabindex: 0, role: 'group', 'aria-label': 'Board. Use the arrow keys to pick a line and Enter to draw it.' });
    host.replaceChildren(this.svg); this.bind(); this.show(state);
  }
  show(state) { // full redraw, used on load, undo and restart
    this.state = state; const g = state.g, W = g.C * U, H = g.R * U;
    this.svg.setAttribute('viewBox', `${-PAD} ${-PAD} ${W + 2 * PAD} ${H + 2 * PAD}`);
    this.host.style.setProperty('--ratio', (W + 2 * PAD) / (H + 2 * PAD));
    this.svg.replaceChildren();
    this.cloth = s('g', { class: 'cloth' }); this.patches = s('g'); this.ghosts = s('g', { class: 'ghosts' }); this.threads = s('g', { class: 'threads' }); this.marks = s('g', { class: 'marks' }); this.dots = s('g', { class: 'dots' }); this.hits = s('g', { class: 'hits' });
    this.cloth.append(s('rect', { x: -PAD, y: -PAD, width: W + 2 * PAD, height: H + 2 * PAD, rx: 22, class: 'linen' }));
    for (const b of g.boxes) this.cloth.append(s('rect', { x: b.c * U, y: b.r * U, width: U, height: U, class: 'slot' }));
    this.ghost = []; this.hit = [];
    g.edges.forEach((e, i) => {
      const [x1, y1, x2, y2] = ends(e), a = e.dir === 'h' ? [x1 + 15, y1, x2 - 15, y2] : [x1, y1 + 15, x2, y2 - 15];
      this.ghost[i] = s('line', { x1: a[0], y1: a[1], x2: a[2], y2: a[3] }); this.ghosts.append(this.ghost[i]);
      const h = this.hit[i] = s('rect', { x: Math.min(x1, x2) + (e.dir === 'h' ? 15 : -20), y: Math.min(y1, y2) + (e.dir === 'h' ? -20 : 15), width: e.dir === 'h' ? 70 : 40, height: e.dir === 'h' ? 40 : 70, role: 'button', 'data-edge': i });
      this.hits.append(h);
    });
    for (const d of g.dots) this.dots.append(s('circle', { cx: d.c * U, cy: d.r * U, r: 9, class: 'dot' }));
    this.last = s('line', { class: 'last', visibility: 'hidden' }); this.threads.append(this.last);
    this.svg.append(this.cloth, this.patches, this.ghosts, this.threads, this.marks, this.dots, this.hits);
    for (let e = 0; e < g.E; e++) if (state.drawn[e]) this.thread(e, state.by[e]);
    for (let b = 0; b < g.B; b++) if (state.owner[b] >= 0) this.patch(b, state.owner[b]);
    const last = state.moves.at(-1); if (last !== undefined) this.park(last, state.by[last]);
    this.label(); this.clear();
  }
  label() { this.hit.forEach((el, i) => { if (this.state.drawn[i]) el.remove(); else el.setAttribute('aria-label', this.describe(i)); }); }
  describe(i) {
    const { g, cnt } = this.state, e = g.edges[i], n = e.boxes.filter(b => cnt[b] === 3).length, risk = e.boxes.some(b => cnt[b] === 2);
    return `${e.dir === 'h' ? `Across, line ${e.r + 1}, column ${e.c + 1}` : `Down, row ${e.r + 1}, line ${e.c + 1}`}${n ? `. Closes ${n === 2 ? 'two boxes' : 'a box'}` : risk ? '. Adds a third side' : ''}`;
  }
  thread(e, who) {
    const [x1, y1, x2, y2] = ends(this.state.g.edges[e]), at = { x1, y1, x2, y2 }, g = s('g', { class: who < 0 ? 'thread old' : 'thread', style: who < 0 ? '' : `--c:var(--p${this.seats[who].color})` });
    g.append(s('line', { ...at, class: 'base' })); this.threads.append(g); this.ghost[e].style.display = 'none'; return g;
  }
  patch(b, who) {
    const { r, c } = this.state.g.boxes[b], g = s('g', { transform: `translate(${c * U + 50} ${r * U + 50})` }), k = s('g', { class: 'patch' });
    k.append(s('rect', { x: -36, y: -36, width: 72, height: 72, rx: 5, class: 'fill', style: `--c:var(--p${this.seats[who].color})` }), s('path', { d: ['M-15 0a15 15 0 1030 0a15 15 0 10-30 0', 'M-14-14L14 14M14-14L-14 14', 'M0-17L17 14H-17z', 'M-14-14H14V14H-14z'][this.seats[who].color], class: 'sign' })); g.append(k); this.patches.append(g); return k;
  }
  park(e, who) { const [x1, y1, x2, y2] = ends(this.state.g.edges[e]); for (const [k, v] of Object.entries({ x1, y1, x2, y2, visibility: 'visible' })) this.last.setAttribute(k, v); this.last.style.setProperty('--c', `var(--p${this.seats[who]?.color ?? 0})`); } // a soft glow marks the latest line
  /** Animate one move that has already been played on the state. */
  async draw(res, run = 1) {
    this.clear(); const e = res.edge, fast = run > 2 ? 0.7 : 1, on = this.moving(); this.thread(e, res.player);
    this.hit[e].remove(); this.park(e, res.player); this.label();
    res.taken.forEach((b, i) => {
      const k = this.patch(b, res.player);
      if (on) k.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: 'scale(1.04)', opacity: 1, offset: 0.7 }, { transform: 'none', opacity: 1 }], { duration: 180 * fast, delay: i * 50, fill: 'backwards', easing: 'cubic-bezier(.2,.8,.3,1)' });
    });
  }
  mark(edge, kind = 'hint') { const [x1, y1, x2, y2] = ends(this.state.g.edges[edge]), l = s('line', { x1, y1, x2, y2, class: 'mark ' + kind }); this.marks.append(l); if (kind === 'hint' && this.moving()) l.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 420, iterations: 3, direction: 'alternate' }); }
  clear() { this.marks.replaceChildren(); this.preview = -1; }
  shake() { if (this.moving()) this.svg.animate([0, -7, 6, -4, 3, 0].map(x => ({ transform: `translateX(${x}px)` })), { duration: 280 }); }
  pick(e, player) { // show the line under the finger before it is placed
    if (e === this.preview) return; this.marks.querySelectorAll('.preview').forEach(x => x.remove()); this.preview = e;
    if (e < 0) return; const [x1, y1, x2, y2] = ends(this.state.g.edges[e]); this.marks.append(s('line', { x1, y1, x2, y2, class: 'mark preview', style: `--c:var(--p${this.seats[player].color})` }));
  }
  point(ev) { const m = this.svg.getScreenCTM(); return m ? [(ev.clientX - m.e) / m.a, (ev.clientY - m.f) / m.d] : [0, 0]; }
  /** The line a touch means. A drag that starts at a dot follows the drag; anything else takes the nearest line. */
  locate([x, y], from) {
    const { g, drawn } = this.state, W = g.C * U, H = g.R * U;
    if (x < -PAD || y < -PAD || x > W + PAD || y > H + PAD) return -1;
    if (from) {
      const dx = x - from[0], dy = y - from[1], c = Math.round(from[0] / U), r = Math.round(from[1] / U);
      if (Math.hypot(from[0] - c * U, from[1] - r * U) < 30 && Math.hypot(dx, dy) > 34) {
        const key = Math.abs(dx) > Math.abs(dy) ? `h${r},${dx > 0 ? c : c - 1}` : `v${dy > 0 ? r : r - 1},${c}`, e = g.edgeId.get(key);
        return e !== undefined && !drawn[e] ? e : -1;
      }
    }
    let best = -1, low = 48;
    g.edges.forEach((e, i) => { if (drawn[i]) return; const [mx, my] = mid(e), along = Math.abs(e.dir === 'h' ? x - mx : y - my), off = Math.abs(e.dir === 'h' ? y - my : x - mx), d = Math.hypot(Math.max(0, along - 34), off); if (d < low) { low = d; best = i; } });
    return best;
  }
  bind() {
    let from = null, armed = -1;
    const sv = this.svg;
    sv.addEventListener('pointerdown', ev => { if (ev.button > 0 || from || !this.canMove()) return; ev.preventDefault(); from = this.point(ev); from.id = ev.pointerId; try { sv.setPointerCapture(ev.pointerId); } catch { /* older engines */ } this.pick(this.locate(from), this.state.turn); });
    sv.addEventListener('pointermove', ev => { if (!from || ev.pointerId !== from.id) return; const e = this.locate(this.point(ev), from); if (e >= 0 && e !== this.preview) this.onAim(); this.pick(e, this.state.turn); });
    sv.addEventListener('pointerup', ev => {
      if (!from || ev.pointerId !== from.id) return; const e = this.preview; from = null;
      if (e < 0 || !this.canMove()) { armed = -1; return this.pick(-1); }
      if (this.confirm() && armed !== e) { armed = e; this.onSay('Tap the line again to draw it.'); return; }
      armed = -1; this.pick(-1); this.onMove(e);
    });
    sv.addEventListener('pointercancel', () => { from = null; this.pick(-1); });
    sv.addEventListener('click', ev => { const e = ev.target.dataset?.edge; if (ev.detail === 0 && e !== undefined && this.canMove() && !this.state.drawn[e]) this.onMove(+e); }); // screen readers
    sv.addEventListener('keydown', ev => {
      const dir = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key], { g, drawn } = this.state;
      if (dir) {
        ev.preventDefault(); let best = -1, low = 1e9; const free = g.edges.map((_, i) => i).filter(i => !drawn[i]); if (!free.length) return;
        if (this.cursor < 0) best = free[0]; else { const [cx, cy] = mid(g.edges[this.cursor]); for (const i of free) { const [mx, my] = mid(g.edges[i]), f = (mx - cx) * dir[0] + (my - cy) * dir[1], o = Math.abs((mx - cx) * dir[1]) + Math.abs((my - cy) * dir[0]); if (f > 1 && f + o * 2 < low) { low = f + o * 2; best = i; } } }
        if (best >= 0) { this.cursor = best; this.pick(best, this.state.turn); this.onSay(this.describe(best)); }
      } else if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (this.cursor >= 0 && !drawn[this.cursor] && this.canMove()) { this.pick(-1); this.onMove(this.cursor); } }
    });
  }
}
