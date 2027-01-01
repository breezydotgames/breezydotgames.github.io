// Screens and navigation.
import { h, icon, sheet, toast, announce } from '../core/dom.js';
import { maker } from '../core/maker.js';
import { deviceCodes } from '../core/codes.js';
import { createPlatform } from '../core/platform.js';
import { cloudCopy } from '../core/save.js';
import { restoreSave, mirrorSave, statusBar } from '../core/native.js';
import { Brain } from '../core/brain.js';
import { localDay, shiftDay, streaks } from '../core/services.js';
import { CHOICES, levelById } from './ai.js';
import { CAMPAIGN } from './levels.js';
import { attract } from './attract.js';
import { Match } from './match.js';
import * as C from './content.js';

const EVENTS = { app_open: ['returning'], match_end: ['level', 'size', 'result', 'helped'], puzzle_end: ['id', 'stars'], lesson_end: ['id'], hint_used: ['mode'], ad_shown: ['place'], purchase: ['id', 'result'] };
const ORDER = CHOICES, WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const FIRST_DAY = '2026-01-01';
const niceDay = k => new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });

class App {
  constructor(providers = {}) {
    this.platform = createPlatform({ id: 'last-stitch', version: 2, migrations: C.MIGRATIONS, defaults: C.DEFAULTS, merge: C.mergeSaves, achievements: C.ACHIEVEMENTS, events: EVENTS, products: { remove_ads: { title: 'Remove ads' } }, providers });
    mirrorSave(this.platform.save); this.save = this.platform.save; this.feel = this.platform.feel;
    this.brain = new Brain(new URL('./worker.js', import.meta.url), () => import('./think.js'));
    this.root = document.getElementById('app'); this.tab = 'play'; this.look();
    this.still = matchMedia('(prefers-reduced-motion: reduce)');
    addEventListener('hashchange', () => this.route());
    const d = this.data; if (!ORDER.includes(d.setup.level)) d.setup.level = 'bobbin';
    this.track('app_open', { returning: d.seen });
    if (this.save.recovered) toast('Your last save was damaged, so the backup was used.');
    if (!this.save.lasting) toast('This browser is blocking storage. Progress will be lost when you close the page.');
    this.route();
    this.codes = deviceCodes('dots-and-boxes', () => this.save.exportCode());
    cloudCopy(this.save, 'last-stitch', () => { this.look(); if (!this.match) this.route(); });
  }
  get data() { return this.save.data; }
  track(name, p) { this.platform.analytics.track(name, p); }
  moving() { return this.data.settings.motion && !this.still.matches; }
  look() { statusBar(this.data.settings.dark); document.documentElement.toggleAttribute('data-dark', this.data.settings.dark); document.querySelector('meta[name=theme-color]')?.setAttribute('content', this.data.settings.dark ? '#201c17' : '#f4eee2'); document.documentElement.toggleAttribute('data-contrast', this.data.settings.contrast); document.documentElement.toggleAttribute('data-still', !this.data.settings.motion); }
  go(name) { if (location.hash === '#' + name) this.route(); else location.hash = name; }
  route() {
    const name = location.hash.slice(1), pages = { play: 'play', puzzles: 'puzzles', daily: 'daily', you: 'you', learn: 'learn' };
    if (name === 'game') { if (this.match && !this.match.root.isConnected) this.match = null; if (this.match) return; if (this.pending) { const c = this.pending; this.pending = null; this.match = new Match(this, c); this.begin(c); return; } if (this.data[this.data.current]) return this.resume(this.data.current); return this.go('play'); }
    this.match?.stop(); this.match = null; this.tab = pages[name] || 'play';
    this.show(this[this.tab]());
  }
  show(main) { main.id = 'main'; this.root.replaceChildren(main); scrollTo(0, 0); }
  head(title, side) { return h('header', { class: 'top' }, h('button', { class: 'round', 'aria-label': 'Back', onclick: () => this.go('play') }, icon('back')), h('h1', {}, title), side || h('span', {})); }
  start(cfg) { cfg = (cfg.puzzle && !this.match && this.draft(cfg.puzzle.id)) || cfg; this.match?.stop(); this.match = null; this.pending = { seed: Date.now().toString(36), ...cfg }; this.go('game'); if (this.pending && location.hash === '#game') this.route(); }
  resume(slot = 'match') { const m = this.data[slot]; try { this.match = new Match(this, m); this.begin(m); } catch { this.data[slot] = null; this.save.touch(); toast('That game could not be opened, so it was cleared.'); this.go('play'); } }
  /** Tells the tracker what is being played. */
  begin(c) {
    if (this.match?.done) return; const n = c.puzzle ? CAMPAIGN.findIndex(p => p.id === c.puzzle.id) : -1;
    const [name, order] = c.daily ? ['Daily puzzle', 900] : c.puzzle ? (n < 0 ? ['Puzzle', 899] : [`Puzzle ${n + 1}`, 100 + n]) : c.mode === 'lesson' ? [`Lesson ${c.lesson + 1}`, c.lesson - 10] : c.mode === 'local' ? ['Two players', 950] : [`Computer: ${levelById(c.level)?.name || c.level}`, 1 + ORDER.indexOf(c.level)];
    globalThis.Track?.start(name, order);
  }
  async pause() { if (await this.platform.ads.show('break')) { this.track('ad_shown', { place: 'break' }); this.save.touch(); } }
  async leave() { const c = this.match?.cfg || {}, home = c.daily ? 'daily' : c.puzzle ? 'puzzles' : c.mode === 'lesson' ? 'learn' : 'play'; if (this.match?.done) await this.pause(); this.go(home); }
  async rematch(c) { await this.pause(); if (c.mode === 'ai') { this.data.setup.level = c.level; } this.start({ mode: c.mode, level: c.level, size: c.size, shape: c.shape, players: c.players, names: c.names, first: this.firstSeat(c.players || 2, c.mode) }); }
  firstSeat(n = 2) { const f = this.data.setup.first; if (f === 'me') return 0; if (f === 'them') return 1; this.data.lastFirst = (this.data.lastFirst + 1) % n; return this.data.lastFirst; }

  // Results -----------------------------------------------------------------
  /** Achievements are recorded quietly and listed under Stats. */
  award(news = '') { this.platform.achievements.check({ d: this.data }); this.news = news; this.save.touch(); }
  matchDone({ result, level, size, state, secs, helped, best, trail, trick }) {
    const s = this.data.stats, before = C.readyFor(this.data, ORDER, level); s.games++; s.seconds += secs; s.patches += state.scores[0]; this.platform.ads.matchEnded();
    if (helped) s.assisted++; else {
      const l = (s.levels[level] ||= { w: 0, l: 0, d: 0, recent: [] }); l[result]++; l.recent = [...l.recent, result].slice(-5);
      s.bestRun = Math.max(s.bestRun, best); s.winRun = result === 'w' ? s.winRun + 1 : result === 'l' ? 0 : s.winRun; s.bestWinRun = Math.max(s.bestWinRun, s.winRun);
      if (result === 'w') { if (trick) s.tricks++; if (trail >= 3) s.comebacks++; if (size >= 6) s.bigWins++; }
    }
    this.track('match_end', { level, size, result, helped }); result === 'w' ? globalThis.Track?.win() : globalThis.Track?.fail(); this.award();
    const now = C.readyFor(this.data, ORDER, level); return result === 'w' && !before ? now : null;
  }
  localDone(state, secs) { globalThis.Track?.win(); const s = this.data.stats; s.games++; s.local++; s.seconds += secs; this.platform.ads.matchEnded(); this.award(); }
  lessonDone(id) { this.data.lessons[id] = 1; this.data.seen = true; this.track('lesson_end', { id }); globalThis.Track?.win(); this.award(); }
  puzzleDone(cfg, stars) {
    const d = this.data, p = cfg.puzzle, better = Math.max(stars, d.puzzles[p.id] || 0); d.puzzles[p.id] = better; this.track('puzzle_end', { id: p.id, stars }); globalThis.Track?.win({ stars });
    let out = {}, streak = '';
    if (cfg.daily) { const was = d.daily[cfg.daily], today = localDay(); d.daily[cfg.daily] = { stars: Math.max(stars, was?.stars || 0), onDay: !!was?.onDay || cfg.daily === today }; delete d.puzzles[p.id]; d.puzzles['d' + cfg.daily] = better; if (cfg.daily === today && !was?.onDay) { const n = streaks(d.daily).current; streak = `${n}-day streak`; } }
    else if (p.id[0] === 'e') { d.endless = Math.max(d.endless, +p.id.slice(1)); out = { label: 'Next puzzle', next: () => this.playEndless(+p.id.slice(1) + 1) }; }
    else { const i = +p.id.slice(1); if (i < CAMPAIGN.length && C.chapterOpen(d, Math.floor(i / 12))) out = { label: 'Next puzzle', next: () => this.playPuzzle(i) }; }
    this.award(streak); return out;
  }
  playPuzzle(i) { this.start({ mode: 'puzzle', puzzle: CAMPAIGN[i], title: `Puzzle ${i + 1}` }); }
  async fetchPuzzle(type, args) { try { return await this.brain.ask(type, args); } catch { toast('That puzzle could not be made. Try again.'); return null; } }
  async playEndless(n) { const p = await this.fetchPuzzle('endless', { n }); if (p) { this.start({ mode: 'puzzle', puzzle: p, title: `Extra puzzle ${n}` }); } }
  async playDaily(key) { const p = await this.fetchPuzzle('daily', { key }); if (p) { this.start({ mode: 'puzzle', puzzle: p, daily: key, title: `Daily, ${niceDay(key)}` }); } }
  /** Reopen the same puzzle where it was left. */
  draft(id) { const m = this.data.draft; return m?.puzzle?.id === id && m.game.moves.length ? m : null; }
  startLesson(i) { this.start({ mode: 'lesson', lesson: i }); }

  // Screens -----------------------------------------------------------------
  resumeCard() { const m = this.data.match; if (!m) return null; const name = m.mode === 'ai' ? `${levelById(m.level).name} match` : m.mode === 'local' ? 'Pass and play' : m.title; return h('button', { class: 'resume', onclick: () => { this.data.current = 'match'; this.go('game'); } }, icon('play'), h('span', {}, h('b', {}, 'Resume'), ' ' + name)); }
  segments(name, label, options, value, set) { return h('fieldset', { class: 'seg' }, h('legend', {}, label), h('div', {}, options.map(([v, text, pic]) => h('label', {}, h('input', { type: 'radio', name, id: `${name}-${v}`, value: v, checked: v === value, onchange: () => { this.feel.tap(); set(v); this.save.touch(); } }), h('span', { 'aria-label': pic ? text : null, html: pic || null }, pic ? null : text))))); }
  play() {
    const d = this.data, S = d.setup, st = streaks(d.daily), n = CAMPAIGN.filter(p => d.puzzles[p.id]).length;
    const row = (name, note, go) => h('li', {}, h('button', { onclick: go }, h('b', {}, name), h('span', {}, note)));
    const setup = h('button', { class: 'setup', id: 'setup', onclick: () => this.setup(() => fill()) }), fill = () => setup.replaceChildren(h('span', {}, `${levelById(S.level).name}, ${S.size} by ${S.size}`), h('u', {}, 'Change')); fill();
    return h('main', { class: 'home' }, h('div', { class: 'hero' }, attract(() => this.moving())),
      h('div', { class: 'corner' }, h('button', { class: 'round', 'aria-label': 'Stats', onclick: () => this.go('you') }, icon('stats')), h('button', { class: 'round', 'aria-label': 'Settings', onclick: () => this.settings() }, icon('gear'))),
      h('div', { class: 'menu' }, h('h1', {}, 'Dots and Boxes'), h('button', { class: 'main big', onclick: () => this.playAi() }, 'Play'), setup,
        h('ul', {}, d.match && h('li', { class: 'resume' }, h('button', { onclick: () => { d.current = 'match'; this.go('game'); } }, h('b', {}, 'Continue'), h('span', {}, d.match.mode === 'local' ? 'With friends' : levelById(d.match.level).name))),
          row('With friends', '', () => this.friends()), row('Daily puzzle', st.current ? `${st.current}-day streak` : '', () => this.go('daily')), row('Puzzles', n ? `${n} of ${CAMPAIGN.length}` : '', () => this.go('puzzles')), !d.seen && !d.stats.games && row('How to play', '', () => this.startLesson(0)))));
  }
  setup(done) {
    const S = this.data.setup;
    sheet('Match', close => h('div', {}, this.segments('level', 'Difficulty', ORDER.map(id => [id, levelById(id).name]), S.level, v => (S.level = v)), this.segments('size', 'Board size', [3, 4, 5, 6, 7].map(n => [n, String(n)]), S.size, v => (S.size = v)),
      h('button', { class: 'main big', onclick: () => { close(); this.playAi(); } }, 'Play')), { onclose: done });
  }
  playAi() { const S = this.data.setup; this.data.seen = true; this.start({ mode: 'ai', level: S.level, size: S.size, shape: S.shape, first: this.firstSeat() }); }
  friends() {
    const S = this.data.setup;
    sheet('Play with friends', close => {
      const names = h('div', { class: 'names' }), draw = () => names.replaceChildren(...Array.from({ length: S.players }, (_, i) => h('label', { style: `--c:var(--p${i})` }, h('span', {}, `Player ${i + 1}`), h('input', { id: 'name-' + i, value: S.names[i], maxLength: 12, autocomplete: 'off', oninput: e => { S.names[i] = e.target.value.trim() || `Player ${i + 1}`; this.save.touch(); } }))));
      draw();
      return h('div', {}, this.segments('players', 'Players', [[2, '2'], [3, '3'], [4, '4']], S.players, v => { S.players = v; draw(); }), names, h('p', {}, `Take turns on this phone, on a ${S.size} by ${S.size} board.`),
        h('button', { class: 'main big', onclick: () => { close(); this.start({ mode: 'local', players: S.players, names: S.names.slice(0, S.players), size: S.size, shape: S.shape, first: S.first === 'swap' ? this.firstSeat(S.players) : 0 }); } }, 'Start'));
    });
  }
  learn() {
    const d = this.data;
    return h('main', { class: 'page' }, this.head('Tips'), h('p', { class: 'lead' }, 'Draw a line on your turn. Close a box to win it and go again. Most boxes wins.'),
      h('ol', { class: 'list' }, C.LESSONS.map((l, i) => h('li', {}, h('button', { onclick: () => this.startLesson(i) }, h('b', {}, l.title), d.lessons[l.id] ? h('span', { class: 'done', role: 'img', 'aria-label': 'Done' }, icon('check')) : null, icon('next'))))));
  }
  puzzles() {
    const d = this.data, n = CAMPAIGN.filter(p => d.puzzles[p.id]).length;
    const next = CAMPAIGN.findIndex((p, i) => !d.puzzles[p.id] && C.chapterOpen(d, Math.floor(i / 12)));
    return h('main', { class: 'page' }, this.head('Puzzles'), h('p', { class: 'lead' }, 'You move first. Win as many boxes as the goal asks.' + (n ? ` ${n} of ${CAMPAIGN.length} solved.` : '')),
      next >= 0 ? h('button', { class: 'main big', onclick: () => this.playPuzzle(next) }, `Play puzzle ${next + 1}`) : h('button', { class: 'main big', onclick: () => this.playEndless(d.endless + 1) }, 'Play a new puzzle'),
      C.CHAPTERS.map((name, c) => { const ok = C.chapterOpen(d, c), need = c ? 8 - C.solvedIn(d, c - 1) : 0; return h('section', { class: 'chapter' }, h('h2', {}, name, h('small', {}, ok ? `${C.solvedIn(d, c)} of 12` : c && C.chapterOpen(d, c - 1) ? `Solve ${need} more to open` : 'Locked')),
        ok && h('div', { class: 'cells' }, CAMPAIGN.slice(c * 12, c * 12 + 12).map((p, k) => { const s = d.puzzles[p.id], no = c * 12 + k; return h('button', { class: s ? 'won' : '', 'aria-label': `Puzzle ${no + 1}${s ? `, solved with ${s} ${s === 1 ? 'star' : 'stars'}` : ''}`, onclick: () => this.playPuzzle(no) }, String(no + 1), s ? h('i', {}, '★'.repeat(s)) : null); }))); }));
  }
  daily() {
    const d = this.data, today = localDay(), st = streaks(d.daily, today), did = d.daily[today];
    this.month ||= today.slice(0, 7);
    const [y, m] = this.month.split('-').map(Number), lead = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate();
    const turn = n => { this.month = localDay(new Date(y, m - 1 + n, 1)).slice(0, 7); this.show(this.daily()); document.getElementById(n < 0 ? 'mprev' : 'mnext')?.focus(); };
    const cells = Array.from({ length: lead }, () => h('span', {}));
    for (let i = 1; i <= days; i++) { const k = `${this.month}-${String(i).padStart(2, '0')}`, r = d.daily[k], off = k > today || k < FIRST_DAY; cells.push(h('button', { disabled: off, class: (r ? 'won' : '') + (k === today ? ' today' : ''), 'aria-label': `${niceDay(k)}${r ? `, ${r.stars} ${r.stars === 1 ? 'star' : 'stars'}` : off ? '' : ', not solved'}`, onclick: () => this.playDaily(k) }, String(i), r ? h('i', {}, '★'.repeat(r.stars)) : null)); }
    return h('main', { class: 'page' }, this.head('Daily puzzle'),
      h('p', { class: 'lead' }, st.current ? `${st.current}-day streak. Your best is ${st.best}.` : 'One new puzzle a day, easiest on Monday. Solve today\'s to start a streak.'),
      h('button', { class: 'main big', onclick: () => this.playDaily(today) }, did ? 'Play today again' : 'Play today'),
      h('section', { class: 'month' }, h('h2', {}, h('button', { class: 'round flip', id: 'mprev', 'aria-label': 'Earlier month', disabled: this.month <= FIRST_DAY.slice(0, 7), onclick: () => turn(-1) }, icon('next')), h('span', {}, new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })), h('button', { class: 'round', id: 'mnext', 'aria-label': 'Later month', disabled: this.month >= today.slice(0, 7), onclick: () => turn(1) }, icon('next'))),
        h('div', { class: 'week', 'aria-hidden': 'true' }, WEEK.map(w => h('span', {}, w[0]))), h('div', { class: 'cells seven' }, cells)));
  }
  you() {
    const d = this.data, s = d.stats, rows = ORDER.map(id => ({ id, ...(s.levels[id] || { w: 0, l: 0, d: 0 }) })), w = rows.reduce((n, x) => n + x.w, 0), t = rows.reduce((n, x) => n + x.w + x.l + x.d, 0), got = C.ACHIEVEMENTS.filter(a => d.earned[a.id]).length;
    const big = (v, name) => h('div', {}, h('b', {}, String(v)), h('span', {}, name));
    return h('main', { class: 'page' }, this.head('Stats'),
      h('section', { class: 'nums' }, big(s.games, 'matches'), big(t ? Math.round((100 * w) / t) + '%' : '–', 'won'), big(s.bestWinRun, 'best win run')),
      h('section', { class: 'vs' }, rows.map(x => { const n = x.w + x.l + x.d; return h('div', { class: 'vsrow' }, h('span', {}, levelById(x.id).name), h('span', { class: 'track', role: 'img', 'aria-label': n ? `Won ${x.w}, drew ${x.d}, lost ${x.l}` : 'Not played' }, n ? h('i', { style: `width:${(100 * x.w) / n}%` }) : null), h('span', { class: 'ct' }, n ? `${x.w} of ${n}` : '')); })),
      h('details', {}, h('summary', {}, `Achievements, ${got} of ${C.ACHIEVEMENTS.length}`), h('ul', { class: 'list ach' }, C.ACHIEVEMENTS.map(a => { const on = d.earned[a.id], v = Math.min(a.goal, a.now(d)); return h('li', { class: on ? 'on' : '' }, h('div', {}, h('b', {}, a.title), h('span', {}, a.how)), on ? h('span', { class: 'done', role: 'img', 'aria-label': 'Earned' }, icon('check')) : h('span', { class: 'ct' }, a.goal > 1 ? `${v} of ${a.goal}` : '')); }))));
  }
  settings() {
    const d = this.data, S = d.settings, p = this.platform;
    const sw = (key, name, note, after) => h('label', { class: 'switch' }, h('span', {}, h('b', {}, name), note && h('small', {}, note)), h('input', { type: 'checkbox', role: 'switch', id: 'set-' + key, checked: S[key], onchange: e => { S[key] = e.target.checked; this.save.touch(); this.look(); this.feel.tap(); after?.(); } }));
    const m = this.match, on = m && !m.done; m?.seconds();
    const act = (close, fn) => () => { close(); this.feel.tap(); fn(); };
    const first = on ? 'Paused' : m ? 'Menu' : 'Settings';
    sheet(first, close => {
      // Every setting is on this page or on a page named for what it holds. No "More options".
      const body = h('div', {}); let from = '';
      const turn = (title, items, sub) => {
        body.replaceChildren(...items.filter(Boolean)); const head = body.previousElementSibling; if (!head) return;
        head.querySelector('.back')?.remove(); head.querySelector('h2').textContent = title;
        if (sub) head.prepend(h('button', { class: 'round back', 'aria-label': 'Back to settings', onclick: () => { this.feel.tap(); main(); } }, icon('back')));
        body.closest('dialog').scrollTop = 0; sub ? head.querySelector('.back').focus() : document.getElementById(from)?.focus();
      };
      const open = (id, title, items) => h('button', { class: 'line', id, onclick: () => { from = id; this.feel.tap(); turn(title, items(), true); } }, title, icon('next'));
      const main = () => turn(first, [
      on && h('button', { class: 'main big', id: 'resume', onclick: act(close, () => {}) }, 'Resume'),
      m && h('div', { class: 'row pair' }, on && h('button', { class: 'soft', id: 'restart', onclick: act(close, () => m.restart()) }, icon('again'), 'Restart'), h('button', { class: 'soft', id: 'home', onclick: act(close, () => this.go('play')) }, icon('home'), 'Home')),
      sw('sound', 'Sound'), sw('haptics', 'Haptics', null, () => this.feel.touch('medium')), sw('dark', 'Dark'), globalThis.Track?.on && h('label', { class: 'switch' }, h('span', {}, h('b', {}, 'Share play data'), h('small', {}, 'Anonymous. It shows us which levels are too hard')), h('input', { type: 'checkbox', role: 'switch', id: 'set-track', checked: globalThis.Track.agreed, onchange: e => globalThis.Track.agree(e.target.checked) })),
      p.ads.provider || p.billing.available ? h('div', { class: 'block' }, h('h3', {}, 'Ads'), p.billing.has('remove_ads') ? h('p', {}, 'Ads are removed. Thank you.') : h('div', { class: 'row' }, h('button', { class: 'soft', onclick: async e => { e.target.disabled = true; const r = await p.billing.buy('remove_ads'); this.track('purchase', { id: 'remove_ads', result: r }); close(); toast(r === 'bought' ? 'Ads removed for good.' : r === 'cancelled' ? 'Nothing was bought.' : 'The purchase did not go through. You were not charged.'); } }, 'Remove ads once and for all'), h('button', { class: 'soft', onclick: async () => { const n = await p.billing.restore(); close(); toast(n ? 'Purchase restored.' : 'No earlier purchase found.'); } }, 'Restore'))) : null,
      h('div', { class: 'links' }, h('button', { class: 'line', onclick: () => { close(); this.startLesson(0); } }, 'How to play', icon('next')), open('to-match', 'Match setup', matchPage), open('to-access', 'Accessibility', access), open('to-progress', 'Progress', progress), open('to-privacy', 'Privacy policy', privacy)),
      globalThis.DEV_TOOLS && h('div', { class: 'block' }, h('h3', {}, 'For developers'), h('p', {}, 'Try the ad and purchase hooks with stand-ins. No real ads, charges or tracking exist in this build.'), h('div', { class: 'row' }, h('button', { class: 'soft', onclick: () => { close(); this.devTools(); } }, 'Open test panel'))),
      h('claude-share', {}), maker()]);
      const matchPage = () => [
        this.segments('first', 'Who goes first', [['swap', 'Take turns'], ['me', 'You'], ['them', 'Computer']], d.setup.first, v => (d.setup.first = v)),
        this.segments('shape', 'Board shape', [['square', 'Square'], ['cross', 'Cross'], ['ring', 'Ring'], ['steps', 'Steps']], d.setup.shape, v => (d.setup.shape = v)),
        this.segments('speed', 'Computer speed', [['relaxed', 'Relaxed'], ['normal', 'Normal'], ['quick', 'Quick']], S.speed, v => (S.speed = v)),
        on && h('p', {}, 'Who goes first and board shape apply from your next match.')];
      const access = () => [sw('confirm', 'Tap twice to draw', 'The first tap shows the line, the second draws it'), sw('contrast', 'High contrast', 'Also puts a shape in each player\'s boxes'), sw('motion', 'Animation', 'Turn off for a still screen')];
      const privacy = () => { const d = document.createElement('div'); d.className = 'policy'; d.style.cssText = 'text-align:left;line-height:1.5;user-select:text;-webkit-user-select:text'; d.innerHTML = "<p>Effective December 29, 2026. Published by Breezydot.<\/p><p>Dots and Boxes has no accounts and no ads. It sends us anonymous play data so we can see which levels are too hard and fix what breaks. We never sell it, and you can turn it off.<\/p><h3>The play data we collect<\/h3><p>When you play, the game may send us:<\/p><ul><li>what you played, and whether you finished it, with the number of tries, hints and stars and the minutes played<\/li><li>how often you come back, and how often you use a share button<\/li><li>the kind of device (phone, tablet or computer), its language and the version of the game<\/li><li>whether you play in the app or on a website, and which link or site brought you to the website<\/li><li>a short message about what went wrong, if the game has an error<\/li><li>a random number made up on your device, so we can tell that two visits came from the same player<\/li><\/ul><p>It does not include your name, email address, contacts, location or anything you type. We use it only to understand and improve our games. We do not use it for ads, and we do not follow you across other apps or websites.<\/p><h3>Turning it off<\/h3><p>Open Settings in the game and switch off Share play data. The game then stops sending play data and deletes the random number from your device. If your device is set to a time zone in Europe, Share play data is off until you switch it on.<\/p><h3>Who handles it<\/h3><p>We keep play data in a private Google Sheet, so Google stores it for us. As with any internet connection, Google receives your internet (IP) address when data is sent. We do not see it or keep it.<\/p><h3>How long we keep it<\/h3><p>We keep play data for as long as it helps us improve our games. Because it has no name attached, we usually cannot tell which plays are yours. If you have a question about it, email us.<\/p><h3>What stays with you<\/h3><p>Your settings, scores, streaks, puzzle progress and the player names you type are stored only on your device. They may be included in the device backups you make through Apple. We cannot see them.<\/p><h3>Deleting your progress<\/h3><p>Open Settings in the game, then Progress, then Erase progress. Deleting the app also deletes its data from the device.<\/p><h3>Children<\/h3><p>The game never asks for a child’s name, age or contact details. Play data from children is the same anonymous data described above, and a parent can turn it off in Settings.<\/p><h3>If you email us<\/h3><p>We see your email address and what you write, and use them only to reply to you.<\/p><h3>Changes<\/h3><p>If a later version changes any of this, we will update this page before that version is released.<\/p><h3>Contact<\/h3><p><a href=\"mailto:breezydotgames@gmail.com\">breezydotgames@gmail.com<\/a><\/p>"; d.querySelectorAll('h3').forEach(e => (e.style.margin = '20px 0 4px')); d.querySelectorAll('p,ul').forEach(e => (e.style.margin = '0 0 10px')); d.querySelectorAll('ul').forEach(e => (e.style.cssText += 'padding-left:20px;list-style:disc')); d.querySelectorAll('li').forEach(e => (e.style.cssText = 'display:list-item;margin:0 0 6px')); return [d]; };
      const progress = () => [h('p', {}, 'Saved on this device after every line.'),
        ...(this.codes.ready() ? [h('h3', {}, 'Move it to another phone'), h('label', { class: 'field' }, h('span', {}, 'Enter a code'), h('input', { id: 'code', inputmode: 'numeric', maxlength: '7', placeholder: '000 000', autocomplete: 'off' })), (() => { const p = h('p', { class: 'mycode', 'aria-live': 'polite' }); this.codes.help(p); return p; })(),
        h('button', { class: 'soft', id: 'add-code', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { this.save.importCode(await this.codes.take(document.getElementById('code').value)); close(); this.look(); if (!this.match) this.route(); toast('Progress added to this device.'); } catch (x) { toast(x.message); } b.disabled = false; } }, 'Add progress')] : []),
        h('button', { class: 'line warn', id: 'erase', onclick: e => { if (e.target.dataset.sure) { this.match?.stop(); this.match = null; this.save.reset(); this.codes.forget(); close(); this.look(); this.go('play'); toast('Progress erased.'); } else { e.target.dataset.sure = 1; e.target.textContent = 'Tap again to erase everything'; } } }, 'Erase progress')];
      main(); return body;
    }, { onclose: () => { if (this.match) { this.match.clock = Date.now(); this.match.refresh(); } } });
  }
  devTools() {
    const p = this.platform;
    const demoAd = { show: () => new Promise(done => sheet('Sample ad break', close => h('div', { class: 'sample' }, h('p', {}, 'An ad provider would draw here. It can always be closed at once, and never appears during a match.'), h('button', { class: 'main big', onclick: () => close() }, 'Back to the game')), { onclose: () => done(true) })) };
    const demoShop = { buy: () => new Promise(done => sheet('Test purchase', close => h('div', {}, h('p', {}, 'This stands in for the App Store or Google Play. No money is involved.'), h('div', { class: 'row' }, h('button', { class: 'main', onclick: () => close('bought') }, 'Approve test'), h('button', { class: 'soft', onclick: () => close('cancelled') }, 'Cancel'))), { onclose: r => done(r || 'cancelled') })), restore: async () => (p.data.owned.remove_ads ? ['remove_ads'] : []) };
    sheet('Test panel', close => h('div', {}, h('label', { class: 'switch' }, h('span', {}, h('b', {}, 'Sample ads and shop'), h('small', {}, 'Adds the Ads section to Settings. After 5 matches, a sample break may show between games, at most every 4 matches and 4 minutes.')), h('input', { type: 'checkbox', role: 'switch', id: 'demo', checked: !!p.ads.provider, onchange: e => { p.ads.provider = e.target.checked ? demoAd : null; p.billing.provider = e.target.checked ? demoShop : null; } })),
      h('div', { class: 'row' }, h('button', { class: 'soft', onclick: () => { close(); demoAd.show(); } }, 'Preview ad break'), h('button', { class: 'soft', onclick: () => { delete p.data.owned.remove_ads; this.save.touch(); toast('Test purchase cleared.'); } }, 'Clear test purchase')),
      h('h3', {}, 'Recent events'), h('p', {}, 'Kept in memory only. This list is not sent.'), h('pre', { tabindex: 0 }, p.analytics.recent.map(e => JSON.stringify(e)).join('\n') || 'No events yet')));
  }
}
const boot = async kept => { await restoreSave('game.last-stitch'); const app = (globalThis.game = new App(globalThis.PROVIDERS)); if (kept?.save && !app.save.lasting) { try { app.save.absorb(kept.save); app.route(); } catch { /* start fresh */ } } globalThis.claude?.hot?.snapshot?.(() => ({ save: app.save.data })); };
if (!globalThis.Capacitor && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
globalThis.claude?.hot?.ready ? globalThis.claude.hot.ready(boot) : boot(globalThis.claude?.hot?.data);
