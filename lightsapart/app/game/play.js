// One puzzle on screen. Levels, free play, dailies and lessons all share this controller.
import { h, icon, announce } from '../core/dom.js';
import { begin, nextStep, apply, placeOn, seen, clashes, answer } from './rules.js';
import { BoardView, ruleCards } from './boardview.js';
import { explain, clock, LESSONS } from './content.js';

export class Play {
  /** cfg: { puzzle, title, kind: 'level' | 'free' | 'daily' | 'lesson', key?, lesson?, draft? } */
  constructor(app, cfg) {
    Object.assign(this, { app, cfg, p: cfg.puzzle, done: false, hints: 0, took: 0, past: [], step: null, marks: Array(cfg.puzzle.n ** 2).fill(0) });
    this.sol = new Set(answer(this.p)); this.lesson = cfg.kind === 'lesson' ? LESSONS[cfg.lesson] : null; this.given = new Set();
    if (this.lesson?.kind) { const s = begin(this.p); let st; while ((st = nextStep(this.p, s)) && st.kind !== this.lesson.kind) apply(this.p, s, st); s.queens.forEach(q => (this.marks[q] = 2)); s.open.forEach((o, i) => { if (!o && this.marks[i] !== 2) this.marks[i] = 1; }); this.marks.forEach((m, i) => m && this.given.add(i)); }
    const d = cfg.draft; if (d) { this.marks = [...d.marks].map(Number); this.past = d.past || []; this.took = d.secs; this.hints = d.hints; }
    this.since = Date.now(); this.root = h('main', { class: 'game', id: 'main' }); this.build(); app.show(this.root);
    this.beat = setInterval(() => { if (!this.root.isConnected) return this.stop(); this.time(); this.nudge(); }, 1000);
    this.refresh(); if (this.lesson) this.coach(); else this.prompt();
  }
  // Time only runs while the board is in front of you
  tally() { if (!this.done && this.since) { this.took += Math.max(0, Math.min((Date.now() - this.since) / 1000, 3600)); this.since = Date.now(); } return this.took; }
  hold() { this.tally(); this.since = 0; this.keep(); }
  carryOn() { if (!this.done && !this.since) this.since = Date.now(); this.refresh(); }
  stop() { clearInterval(this.beat); if (!this.stopped) { this.stopped = true; if (!this.done) { if (this.since) this.tally(); this.keep(); } } }
  /** After a minute without a move, say once that hints explain themselves. */
  nudge() { const now = this.marks.join(''); if (now !== this.sight) { this.sight = now; this.idle = 0; return; } if (this.done || this.step || this.lesson || !this.since || document.hidden) return; if (++this.idle === 60 && !this.nudged) { this.nudged = true; this.say('Stuck? A hint shows the next step and why.'); } }
  time() { if (!this.done && this.since && !document.hidden) this.clockEl && (this.clockEl.textContent = clock(this.tally())); }
  build() {
    this.meta = h('p', { class: 'meta' }); this.cards = this.app.data.settings.rules || this.lesson ? ruleCards(this.app.data.tower) : null; if (!this.cards) this.root.classList.add('norules'); this.host = h('div', { class: 'boardhost' }); this.status = h('p', { class: 'status', id: 'status', tabindex: '-1' }); this.foot = h('div', { class: 'foot' });
    this.root.append(h('header', { class: 'bar' }, h('button', { class: 'round', 'aria-label': 'Leave the puzzle', onclick: () => this.app.leave() }, icon('back')), h('div', {}, h('h1', {}, this.cfg.title), this.meta), h('button', { class: 'round', 'aria-label': 'Menu', onclick: () => this.app.settings() }, icon('pause'))), ...(this.cards ? [this.cards.el] : []), h('div', { class: 'stage' }, this.host), h('div', { class: 'under' }, this.status, this.foot));
    this.view = new BoardView(this.host, { puzzle: this.p, art: this.app.data.tower, moving: () => this.app.moving(), canMove: () => !this.done && !this.busy, onTap: i => this.tap(i), onPaint: (c, first) => this.paint(c, first), onPaintEnd: () => this.painted() });
    this.buttons();
  }
  /** The rules were switched on or off while playing. */
  redo() { this.cards?.el.remove(); this.cards = this.app.data.settings.rules || this.lesson ? ruleCards(this.app.data.tower) : null; this.root.classList.toggle('norules', !this.cards); if (this.cards) this.root.firstChild.after(this.cards.el); this.refresh(); }
  buttons() {
    if (this.lesson) { this.foot.replaceChildren(h('button', { class: 'soft', onclick: () => this.doStep() }, icon('hint'), 'Do it for me')); return; }
    this.undoBtn = h('button', { class: 'soft', onclick: () => this.undo() }, icon('undo'), 'Undo'); this.hintBtn = h('button', { class: 'soft', onclick: () => this.hint() }, icon('hint'), 'Hint'); this.clearBtn = h('button', { class: 'soft', onclick: () => this.clear() }, icon('again'), 'Clear');
    this.foot.replaceChildren(this.undoBtn, this.hintBtn, this.clearBtn);
  }
  get queens() { const q = []; this.marks.forEach((m, i) => m === 2 && q.push(i)); return q; }
  get auto() { return this.app.data.settings.auto || !!this.lesson; }
  refresh() {
    const q = this.queens, n = this.p.n, ruled = Array(n * n).fill(false); if (this.auto) q.forEach(a => seen(this.p, a).forEach(b => (ruled[b] = true))); this.ruled = ruled;
    const bad = clashes(this.p, q), was = this.bad?.size || 0; this.bad = bad; this.view.draw(this.marks, ruled, bad);
    const timed = this.app.data.settings.timer && !this.lesson; this.clockEl = timed ? h('span', { class: 'clock' }, clock(this.took)) : null;
    this.meta.replaceChildren(...(this.p.level === 'H' && !this.cfg.title.startsWith('Hard') && !this.lesson ? [h('span', { class: 'hard' }, 'Hard')] : []), h('span', {}, `${q.length} of ${n}`), ...(timed ? [this.clockEl] : []));
    this.cards?.broken(this.broken());
    if (this.undoBtn) { this.undoBtn.disabled = this.done || !this.past.length; this.clearBtn.disabled = this.done || !this.marks.some(Boolean); }
    return bad.size > was;
  }
  say(...t) { this.status.replaceChildren(...t); }
  prompt() {
    if (this.done || this.step) return; const q = this.queens;
    if (this.bad.size) { const t = this.why(); this.say(t); announce(t); }
    else if (!this.app.data.stats.solved && !q.length) this.say('Tap a square to rule it out. Tap it again to build a lighthouse.');
    else this.say('');
  }
  /** Which rules the clashing queens break. */
  broken() {
    const n = this.p.n, b = [...this.bad], r = i => Math.floor(i / n), out = new Set();
    for (const x of b) for (const y of b) if (x < y) { if (this.p.reg[x] === this.p.reg[y]) out.add('color'); if (r(x) === r(y)) out.add('row'); if (x % n === y % n) out.add('column'); if (Math.abs(r(x) - r(y)) < 2 && Math.abs((x % n) - (y % n)) < 2) out.add('touch'); }
    return out;
  }
  why() { const b = this.broken(); return b.has('touch') ? 'Two lighthouses are touching' : `Two lighthouses share ${{ row: 'a row', column: 'a column', color: 'an island' }[['row', 'column', 'color'].find(k => b.has(k))]}`; }
  // Moves -------------------------------------------------------------------
  remember() { this.past.push(this.marks.join('')); if (this.past.length > 80) this.past.shift(); }
  tap(i) {
    if (this.lesson && !this.allowed(i)) return this.nope();
    const old = this.marks[i], quick = this.lesson && this.step?.place === i, now = old === 2 ? 0 : old === 1 || this.ruled[i] || quick ? 2 : 1;
    this.remember(); this.marks[i] = now; this.changed(now, i);
  }
  changed(now, i) {
    const f = this.app.feel, clash = this.refresh(), q = this.queens;
    if (now === 2) { if (clash) f.no(); else f.box(q.length); } else if (now === 1) f.line(); else f.undo();
    if (i !== undefined) announce(this.view.hit[i].getAttribute('aria-label'));
    this.after();
  }
  after() {
    if (this.lesson) return this.coached(this.step);
    this.unhint(); this.keep();
    if (q_ok(this)) return this.finish(); this.prompt();
  }
  paint(cells, first) {
    if (first) { this.stroke = this.marks[cells[0]] === 1 ? 0 : 1; this.fresh = true; }
    let hit = false;
    for (const i of cells) {
      if (this.marks[i] === 2 || this.marks[i] === this.stroke || (this.stroke && this.ruled[i])) continue;
      if (this.lesson && !(this.stroke && this.step?.remove?.includes(i))) continue;
      if (this.fresh) { this.remember(); this.fresh = false; } this.marks[i] = this.stroke; hit = true;
    }
    if (hit) { this.refresh(); this.app.feel.line(); }
  }
  painted() { if (!this.fresh) this.after(); }
  undo() { if (!this.past.length || this.done) return; this.marks = [...this.past.pop()].map(Number); this.unhint(); this.refresh(); this.keep(); this.app.feel.undo(); this.prompt(); }
  clear() { this.remember(); this.marks.fill(0); this.unhint(); this.refresh(); this.keep(); this.app.feel.undo(); this.prompt(); }
  // Hints -------------------------------------------------------------------
  /** The next step from the board as it stands, or the mistake that has to go first. */
  think() {
    const s = begin(this.p), wrong = this.marks.findIndex((m, i) => m === 2 && !this.sol.has(i)); if (wrong >= 0) return { fix: wrong, text: 'This lighthouse can’t stay here. Take it off and look again.' };
    const lost = this.marks.findIndex((m, i) => m === 1 && this.sol.has(i)); if (lost >= 0) return { fix: lost, text: 'This dot is a mistake. The square is still open.' };
    this.queens.forEach(q => placeOn(this.p, s, q)); this.marks.forEach((m, i) => { if (m === 1) s.open[i] = false; });
    const step = nextStep(this.p, s); return step && { ...step, text: explain(step) };
  }
  hint() {
    if (this.done || this.step) return; const step = this.think(); if (!step) return;
    this.hints++; globalThis.Track?.hint(); this.step = step; this.app.feel.hint(); this.light(step); this.say(step.text); announce(step.text); this.keep();
    this.foot.replaceChildren(h('button', { class: 'soft', id: 'close', onclick: () => { this.unhint(); this.prompt(); } }, 'Got it'), h('button', { class: 'soft', id: 'doit', onclick: () => this.doStep() }, icon('check'), step.fix !== undefined ? 'Remove it' : 'Do it for me'));
  }
  light(step) { this.root.classList.add('hinting'); step.fix !== undefined ? this.view.focus([], { remove: [step.fix] }) : this.view.focus(step.show, step); }
  unhint() { if (!this.step) return; this.step = null; this.root.classList.remove('hinting'); this.view.unfocus(); if (!this.lesson) { this.buttons(); this.refresh(); } }
  doStep() {
    const st = this.step; if (!st || this.done) return; this.remember();
    if (st.fix !== undefined) { this.marks[st.fix] = 0; this.changed(0); } else if (st.place !== undefined) { this.marks[st.place] = 2; this.changed(2); } else { st.remove.forEach(i => (this.marks[i] = 1)); this.changed(1); }
  }
  // Lessons -----------------------------------------------------------------
  coach() { const step = this.think(); if (!step) return; this.step = step; this.light(step); const how = step.place !== undefined ? 'Tap the square to place it.' : 'Tap or drag to dot it.'; const t = `${step.text} ${this.cfg.lesson < 1 || step.place === undefined ? how : ''}`.trim(); this.say(t); announce(t); }
  allowed(i) { const st = this.step; return !!st && (st.place !== undefined ? st.place === i : st.remove.includes(i) && this.marks[i] !== 1); }
  nope() { this.app.feel.no(); this.view.shake(); }
  coached(last) {
    if (q_ok(this)) return this.learned();
    const left = last && last.remove?.filter(i => this.marks[i] !== 1);
    if (left?.length) { this.step = { ...last, remove: left }; this.light(this.step); return; }
    if (this.lesson.kind) return this.learned(); this.coach();
  }
  learned() {
    this.done = true; this.unhintAll(); const i = this.cfg.lesson, next = LESSONS[i + 1]; this.app.lessonDone(this.lesson.id); this.app.feel.win(); if (q_ok(this)) this.view.cheer(this.queens);
    this.say(this.lesson.done); announce(this.lesson.done);
    this.foot.replaceChildren(h('button', { class: 'main', id: 'next', onclick: () => (i === 0 || !next ? this.app.playFree() : this.app.startLesson(i + 1)) }, i === 0 || !next ? 'Play' : 'Next'), h('button', { class: 'soft', onclick: () => this.app.go('learn') }, i === 0 ? 'Learn the moves' : 'All lessons'));
  }
  unhintAll() { this.step = null; this.root.classList.remove('hinting'); this.view.unfocus(); }
  // The end -----------------------------------------------------------------
  finish() {
    this.tally(); this.done = true; this.refresh(); this.view.cheer(this.queens); this.app.feel.win();
    const secs = Math.max(1, Math.floor(this.took)), r = this.app.solved(this.cfg, { secs, hints: this.hints }), help = this.hints ? `${this.hints} ${this.hints === 1 ? 'hint' : 'hints'}` : 'No hints';
    if (this.clockEl) this.clockEl.textContent = clock(secs); const main = `Solved in ${clock(secs)}`, note = [help, r.note].filter(Boolean).join('. '); this.say(h('strong', {}, main), h('span', {}, note)); announce(`${main}. ${note}`);
    const again = h('button', { class: 'soft', id: 'again', onclick: () => this.app.open(this.p.code, this.cfg.kind, this.cfg.title, this.cfg.key) }, icon('again'), 'Play again');
    if (r.prize) { // a new lighthouse is a line and a button here, never a pop-up
      const words = `New lighthouse: ${r.prize.name}`; this.say(h('strong', {}, r.prize.name), h('span', {}, `New lighthouse earned. ${main}`)); announce(`${words}. ${main}`);
      const use = h('button', { class: 'soft', id: 'use', onclick: () => { this.app.data.tower = r.prize.id; this.app.save.touch(); this.view.repaint(r.prize.id); this.refresh(); this.view.cheer(this.queens); this.app.feel.box(6); use.replaceWith(again); again.focus(); } }, 'Use it');
      this.foot.replaceChildren(h('button', { class: 'main', id: 'next', onclick: r.next }, r.label), use, h('button', { class: 'soft', onclick: () => this.app.leave() }, 'Done')); return;
    }
    this.foot.replaceChildren(h('button', { class: 'main', id: 'next', onclick: r.next }, r.label), ...(r.up ? [h('button', { class: 'soft', id: 'up', onclick: r.up }, r.upLabel)] : []), again, h('button', { class: 'soft', onclick: () => this.app.leave() }, 'Done'));
  }
  /** Saved after every move, so closing the app never loses a board. */
  keep() { if (this.lesson || this.done) return; this.app.keepDraft({ code: this.p.code, kind: this.cfg.kind, title: this.cfg.title, key: this.cfg.key || '', marks: this.marks.join(''), past: this.past.slice(-40), secs: Math.round(this.took), hints: this.hints }); }
}
const q_ok = g => { const q = g.queens; return q.length === g.p.n && q.every(i => g.sol.has(i)); };
