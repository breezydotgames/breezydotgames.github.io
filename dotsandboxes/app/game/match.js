// Runs one game on screen: matches, pass and play, puzzles and lessons all share this controller.
import { h, icon, announce } from '../core/dom.js';
import { newGame, play, undo, isLegal, isOver, pack, unpack, winners } from './board.js';
import { makeSolver } from './solver.js';
import { puzzleGame, bestTotal, defend, TAGS } from './puzzles.js';
import { levelById, LEVELS } from './ai.js';
import { BoardView } from './boardview.js';
import { WHY, NUDGE, LESSONS, matchFacts } from './content.js';
import { CAMPAIGN } from './levels.js';

const wait = ms => new Promise(r => setTimeout(r, ms));
const visible = () => document.visibilityState !== 'hidden' ? Promise.resolve() : new Promise(r => { const f = () => { if (document.visibilityState !== 'hidden') { document.removeEventListener('visibilitychange', f); r(); } }; document.addEventListener('visibilitychange', f); });
export const lessonGame = l => { if (!l.from) return newGame({ rows: l.rows, cols: l.cols, drawn: l.drawn }); return puzzleGame(CAMPAIGN.slice(12).find(p => p.tag === 'count')); };
/** Lines a lesson accepts in the current position. */
export function lessonLines(l, s, solver) {
  const free = s.g.edges.map((_, i) => i).filter(i => !s.drawn[i]);
  if (l.want === 'any') return free;
  if (l.want === 'listed') return l.lines;
  if (l.want === 'close') return free.filter(e => s.g.eb[e].some(b => s.cnt[b] === 3));
  if (l.want === 'safe') return free.filter(e => s.g.eb[e].every(b => s.cnt[b] < 2));
  const m = solver.moves(s.drawn); return m.filter(x => x.value === m[0].value).map(x => x.edge);
}

export class Match {
  constructor(app, cfg) {
    this.app = app; this.cfg = cfg; this.mode = cfg.mode; this.token = 0; this.busy = false; this.run = 0; this.done = false; this.wrong = 0; this.good = 0;
    this.undos = cfg.undos || 0; this.hints = cfg.hints || 0; this.took = cfg.seconds || 0; this.clock = Date.now();
    this.lesson = cfg.mode === 'lesson' ? LESSONS[cfg.lesson] : null;
    this.state = this.begin(cfg.game); this.seats = this.makeSeats();
    this.root = h('main', { class: 'game', id: 'main' }); this.build(); app.show(this.root); this.refresh();
    if (!this.lesson && !cfg.game) app.data.current = ''; if (cfg.game) this.saved = true;
    const p = cfg.puzzle, best = p && this.state.moves.length ? bestTotal(this.state, this.solver) : 99;
    if (p && best < p.target) this.slip(best); else this.next();
  }
  begin(game) {
    const c = this.cfg;
    const s = game ? unpack(game) : this.lesson ? lessonGame(this.lesson) : c.puzzle ? puzzleGame(c.puzzle) : newGame({ rows: c.size, cols: c.size, shape: c.shape, players: c.players || 2, first: c.first || 0 });
    this.solver = c.puzzle || (this.lesson && this.lesson.want === 'best') ? makeSolver(s.g, (game ? unpack({ ...game, moves: [] }) : s).drawn) : null;
    return s;
  }
  makeSeats() {
    const c = this.cfg;
    if (this.mode === 'local') return Array.from({ length: c.players }, (_, i) => ({ name: c.names[i], color: i }));
    return [{ name: 'You', color: 0 }, { name: 'Computer', color: 1, ai: true }];
  }
  get human() { return this.mode === 'local' || this.state.turn === 0; }
  build() {
    const title = this.mode === 'ai' ? levelById(this.cfg.level).name : this.mode === 'local' ? 'With friends' : this.cfg.title || this.lesson.title;
    this.strip = h('div', { class: 'seats n' + this.seats.length }); this.host = h('div', { class: 'boardhost' });
    this.status = h('p', { class: 'status', id: 'status', tabindex: '-1' }); this.foot = h('div', { class: 'foot' });
    this.root.append(h('header', { class: 'bar' }, h('button', { class: 'round', 'aria-label': 'Leave the game', onclick: () => this.app.leave() }, icon('back')), h('h1', {}, title),
      h('button', { class: 'round', 'aria-label': 'Menu', onclick: () => this.app.settings() }, icon('pause'))), this.strip, h('div', { class: 'stage' }, this.host), h('div', { class: 'under' }, this.status, this.foot));
    this.view = new BoardView(this.host, { state: this.state, seats: this.seats, onMove: e => this.human && this.move(e), onAim: () => this.app.feel.select(), canMove: () => !this.done && !this.busy && !this.stuck && this.human, moving: () => this.app.moving(), confirm: () => this.app.data.settings.confirm, onSay: t => { announce(t); if (t.startsWith('Tap')) this.say(t); } });
    this.buttons();
  }
  buttons() {
    if (this.lesson) { this.foot.replaceChildren(h('button', { class: 'soft', onclick: () => this.showLines() }, icon('hint'), 'Show me')); return; }
    this.undoBtn = h('button', { class: 'soft', onclick: () => this.takeBack() }, icon('undo'), 'Undo');
    this.hintBtn = h('button', { class: 'soft', onclick: () => this.hint() }, icon('hint'), 'Hint');
    this.foot.replaceChildren(this.undoBtn, this.hintBtn, ...(this.cfg.puzzle ? [h('button', { class: 'soft', onclick: () => this.restart() }, icon('again'), 'Restart')] : []));
  }
  say(text) { this.status.textContent = text; }
  refresh() {
    const s = this.state, p = this.cfg.puzzle;
    this.strip.replaceChildren(...this.seats.map((seat, i) => h('div', { class: 'seat' + (s.turn === i && !this.done ? ' on' : ''), style: `--c:var(--p${seat.color})` },
      h('span', { class: 'who' }, seat.name), h('b', {}, String(s.scores[i]), p && i === 0 ? h('small', {}, ` of ${p.target}`) : null))));
    if (this.undoBtn) this.undoBtn.disabled = this.done || !this.canUndo();
    if (this.hintBtn) this.hintBtn.disabled = this.done || !this.human || this.stuck;
  }
  prompt() {
    if (this.done || this.stuck) return;
    const s = this.state, p = this.cfg.puzzle;
    if (this.lesson) return this.say(this.lesson.ask);
    if (!this.human) return this.say(`${this.seats[s.turn].name}’s turn`);
    const again = this.run > 0;
    if (p && !s.moves.length) return this.say(`Your move. Finish with ${p.target} of the ${s.g.B} boxes.`);
    const who = this.seats[s.turn].name;
    this.say(this.mode === 'local' ? (again ? `${who} goes again` : `${who}’s turn`) : again ? 'Go again' : 'Your turn');
  }
  move(e) {
    if (!isLegal(this.state, e) || this.done || this.stuck) return;
    if (this.lesson && this.human && !lessonLines(this.lesson, this.state, this.solver).includes(e)) {
      this.view.clear(); this.view.shake(); this.app.feel.no(); this.say(this.lesson.wrong); announce(this.lesson.wrong); if (++this.wrong % 2 === 0) this.showLines(true); return;
    }
    const mine = this.human, before = this.state.turn, res = play(this.state, e);
    this.run = res.taken.length ? (this.run || 0) + res.taken.length : 0;
    this.view.draw(res, this.run); const own = mine || this.mode === 'local'; this.app.feel.line(own); if (res.taken.length) this.app.feel.box(this.run, own);
    if (this.lesson && mine) this.good++;
    const who = this.seats[before].name;
    if (!mine || res.taken.length) announce(`${who === 'You' ? 'You' : who} drew ${this.view.describe(e).split('.')[0].toLowerCase()}${res.taken.length ? ` and closed ${res.taken.length === 1 ? 'a box' : 'two boxes'}` : ''}. ${this.state.scores.join(' to ')}.`);
    this.refresh(); this.persist();
    if (this.lesson && (this.good >= this.lesson.moves || isOver(this.state))) return this.finishLesson();
    if (isOver(this.state)) return this.finish();
    if (this.cfg.puzzle && mine) { const best = bestTotal(this.state, this.solver); if (best < this.cfg.puzzle.target) return this.slip(best); }
    this.next();
  }
  async next() {
    this.prompt(); if (this.done || this.human || isOver(this.state)) return isOver(this.state) && !this.done ? this.finish() : undefined;
    const token = ++this.token; this.busy = true;
    const slow = { relaxed: 1.6, normal: 1, quick: 0.45 }[this.app.data.settings.speed] || 1, pause = wait((this.run ? 200 : 400) * slow);
    let e;
    try { e = this.solver ? defend(this.state, this.solver, this.state.moves.length) : await this.app.brain.ask('move', { game: pack(this.state), level: this.cfg.level, seed: `${this.cfg.seed}:${this.state.moves.length}` }); } catch { e = this.state.drawn.indexOf(0); }
    await pause; await visible(); while (document.querySelector('dialog[open]')) await wait(120); // the menu pauses the game
    if (token !== this.token) return; this.busy = false; this.move(e);
  }
  canUndo() { return this.mode === 'local' ? this.state.moves.length > 0 : this.state.moves.some(e => this.state.by[e] === 0); }
  takeBack() {
    if (this.done || !this.canUndo()) return; this.token++; this.busy = false; this.stuck = false; this.run = 0;
    if (this.mode === 'local') undo(this.state); else for (;;) { const e = this.state.moves.at(-1), mine = this.state.by[e] === 0; undo(this.state); if (mine) break; }
    this.undos++; this.app.feel.undo(); this.view.show(this.state); this.buttons(); this.refresh(); this.persist(); this.next();
  }
  restart() { if (this.mode === 'ai') { this.hints = 0; this.took = 0; this.clock = Date.now(); this.cfg.seed = Date.now().toString(36); } this.good = 0; this.wrong = 0; this.root.classList.remove('over'); this.token++; this.busy = false; this.stuck = false; this.done = false; this.run = 0; this.undos = 0; this.state = this.begin(); this.app.feel.tap(); this.view.show(this.state); this.buttons(); this.refresh(); this.persist(); this.next(); }
  async hint() {
    if (this.busy || this.done || !this.human) return;
    if (this.cfg.puzzle) { // first the idea, then the line itself
      this.hints++;
      const m = this.solver.moves(this.state.drawn)[0];
      if (this.hints === 1 && !this.state.moves.length) { const t = NUDGE[this.cfg.puzzle.tag]; this.say(t); announce(t); } else { this.view.clear(); this.view.mark(m.edge); this.app.feel.hint(); this.say('This line keeps the perfect result.'); announce('Try ' + this.view.describe(m.edge)); }
      return this.persist();
    }
    this.busy = true; this.say('Looking for the best line'); const token = ++this.token;
    let a; try { a = await this.app.brain.ask('advise', { game: pack(this.state) }); } catch { a = null; }
    if (token !== this.token) return; this.busy = false; if (!a) return this.prompt();
    this.hints++; this.view.clear(); this.view.mark(a.edge); this.app.feel.hint(); this.say(WHY[a.why]); announce(`${this.view.describe(a.edge)}. ${WHY[a.why]}`); this.persist(); this.app.track('hint_used', { mode: this.mode }); globalThis.Track?.hint();
  }
  showLines(keep) { this.view.clear(); lessonLines(this.lesson, this.state, this.solver).forEach(e => this.view.mark(e)); if (!keep) this.say(this.lesson.ask); }
  slip(best) {
    this.stuck = true; this.app.feel.no(); this.refresh();
    const t = `Not quite. You can only reach ${best} from here, and need ${this.cfg.puzzle.target}.`; this.say(t); announce(t);
    this.foot.replaceChildren(h('button', { class: 'main', onclick: () => this.takeBack() }, icon('undo'), 'Take it back'), h('button', { class: 'soft', onclick: () => this.restart() }, icon('again'), 'Restart'));
  }
  seconds() { const now = Date.now(), t = Math.min(600, Math.max(0, (now - this.clock) / 1000)); this.clock = now; this.took += t; return Math.round(this.took); }
  persist() {
    if (this.lesson) return; const { mode, level, size, shape, names, players, puzzle, title, daily, seed, first } = this.cfg;
    if (!this.saved && !this.state.moves.length) return; // opening a new game never discards the old one
    const slot = puzzle ? 'draft' : 'match'; this.saved = true; this.app.data.current = this.done ? '' : slot;
    this.app.data[slot] = this.done ? null : { mode, level, size, shape, names, players, puzzle, title, daily, seed, first, undos: this.undos, hints: this.hints, seconds: this.seconds(), game: pack(this.state) };
    this.app.save.touch();
  }
  /** The result replaces the status line. Anything new is said here, never in a pop-up over the board. */
  panel(title, text, ...actions) {
    this.done = true; this.refresh(); this.status.replaceChildren(h('strong', {}, title), text ? h('span', {}, text) : ''); this.foot.replaceChildren(...actions.filter(Boolean)); this.root.classList.add('over'); announce(`${title}. ${text}`); this.status.focus({ preventScroll: true });
  }
  finishLesson() {
    this.done = true; const i = this.cfg.lesson, last = i === 2 || i === LESSONS.length - 1; /* three basics, then optional tips */ this.app.feel.win(); this.app.lessonDone(this.lesson.id);
    this.panel('Well done', this.lesson.done, h('button', { class: 'main', onclick: () => (last ? this.app.playAi() : this.app.startLesson(i + 1)) }, last ? 'Play' : 'Next'), h('button', { class: 'soft', onclick: () => this.app.go(i === 2 ? 'learn' : 'play') }, i === 2 ? 'More tips' : 'Done'));
  }
  finish() {
    this.done = true; const s = this.state, win = winners(s), secs = this.seconds(); this.persist();
    if (this.cfg.puzzle) {
      const stars = 3 - Math.min(2, this.undos + this.hints); this.app.feel.win();
      const after = this.app.puzzleDone(this.cfg, stars);
      return this.panel('Solved ' + '★'.repeat(stars) + '☆'.repeat(3 - stars), this.app.news || (stars === 3 ? '' : 'No undo or hints earns three stars.'),
        after.next && h('button', { class: 'main', onclick: after.next }, after.label), h('button', { class: 'soft', onclick: () => this.app.leave() }, 'Done'));
    }
    if (this.mode === 'local') {
      this.app.localDone(s, secs); this.app.feel.win();
      const top = win.length > 1 ? 'A draw' : `${this.seats[win[0]].name} wins`;
      return this.panel(top, this.app.news, h('button', { class: 'main', onclick: () => this.app.rematch(this.cfg) }, 'Rematch'), h('button', { class: 'soft', onclick: () => this.app.leave() }, 'Done'));
    }
    const r = win.length > 1 ? 'd' : win[0] === 0 ? 'w' : 'l', facts = matchFacts(), q = newGame({ ...pack(s), drawn: s.start });
    for (const e of s.moves) { facts.step(q, e); play(q, e); facts.after(q); }
    const helped = this.undos + this.hints > 0, up = this.app.matchDone({ result: r, level: this.cfg.level, size: s.rows, state: s, secs, helped, ...facts.out });
    this.app.feel[{ w: 'win', d: 'draw', l: 'lose' }[r]]();
    this.panel(r === 'w' ? 'You win' : r === 'd' ? 'Draw' : 'Computer wins', up ? `You’re ready for ${levelById(up).name}.` : this.app.news || (helped ? 'Not counted, because you used undo or a hint.' : ''),
      h('button', { class: 'main', onclick: () => this.app.rematch({ ...this.cfg, level: up || this.cfg.level }) }, up ? `Play ${levelById(up).name}` : 'Rematch'),
      h('button', { class: 'soft', id: 'review', onclick: () => this.review() }, 'Review'), h('button', { class: 'soft', onclick: () => this.app.leave() }, 'Done'));
  }
  async review() {
    const btn = this.foot.querySelector('#review'); btn.disabled = true;
    let w; try { w = await this.app.brain.ask('review', { game: pack(this.state) }); } catch { w = null; }
    if (!w) { this.status.replaceChildren(h('strong', {}, 'Clean finish'), h('span', {}, 'You made no mistakes in the last 18 lines.')); btn.remove(); return; }
    const s = newGame({ ...pack(this.state), drawn: this.state.start }); this.state.moves.slice(0, w.at).forEach(e => play(s, e));
    this.view.show(s); this.view.mark(w.edge, 'bad'); this.view.mark(w.better, 'good');
    this.status.replaceChildren(h('strong', {}, `Line ${w.at + 1} cost you ${w.loss} ${w.loss === 1 ? 'box' : 'boxes'}`), h('span', {}, 'You drew the dashed line. The solid line was best.'));
    btn.replaceWith(h('button', { class: 'soft', onclick: ev => { this.view.show(this.state); this.status.replaceChildren(h('span', {}, 'Back to the finished board.')); ev.target.remove(); } }, 'Final board'));
    this.foot.querySelector('.soft')?.focus({ preventScroll: true });
  }
  stop() { this.token++; this.persist(); this.app.save.flush(); }
}
