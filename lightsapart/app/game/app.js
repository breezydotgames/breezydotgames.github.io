// Screens and navigation.
import { h, icon, sheet, toast } from '../core/dom.js';
import { maker } from '../core/maker.js';
import { deviceCodes } from '../core/codes.js';
import { createPlatform } from '../core/platform.js';
import { cloudCopy } from '../core/save.js';
import { restoreSave, mirrorSave, statusBar } from '../core/native.js';
import { iCloudCopy } from '../core/icloud.js';
import { Brain } from '../core/brain.js';
import { localDay } from '../core/services.js';
import { SIZES, LEVELS, levelName, spec } from './maker.js';
import { attract } from './attract.js';
import { TOWERS, towerArt, towerNeed, earned, playScene } from './lighthouse.js';
import { Play } from './play.js';
import * as C from './content.js';

const EVENTS = { app_open: ['returning'], puzzle_end: ['kind', 'size', 'level', 'stars'], lesson_end: ['id'], tower_used: ['id'] };
const WEEK = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], FIRST_DAY = '2026-01-01', ORDER = LEVELS.map(l => l[0]);
// Short wave marks on the open sea, and the line where the water meets the page
const SWELL = '<svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">' + [[34, 70], [298, 52], [150, 34], [352, 150], [12, 214], [356, 292], [58, 330], [236, 372], [180, 82], [318, 356]].map(([x, y]) => `<path d="M${x} ${y}q7-7 14 0t14 0"/>`).join('') + '</svg>';
const SHORE = '<svg viewBox="0 0 400 26" preserveAspectRatio="none"><path class="foamline" d="M0 9C46-4 88 18 140 10S236-3 286 8 366 17 400 5V26H0Z"/><path class="sand" d="M0 15C46 2 88 24 140 16S236 3 286 14 366 23 400 11V26H0Z"/></svg>';
const niceDay = k => new Date(k + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const starWords = n => `${n} ${n === 1 ? 'star' : 'stars'}`;

class App {
  constructor(providers = {}) {
    this.platform = createPlatform({ id: 'queens', version: 2, migrations: C.MIGRATIONS, defaults: C.DEFAULTS, merge: C.mergeSaves, achievements: C.ACHIEVEMENTS, events: EVENTS, providers });
    this.save = this.platform.save; mirrorSave(this.save); this.feel = this.platform.feel;
    this.brain = new Brain(new URL('./worker.js', import.meta.url), () => import('./think.js'));
    this.root = document.getElementById('app'); this.still = matchMedia('(prefers-reduced-motion: reduce)'); this.look();
    this.data.drafts = this.data.drafts.filter(d => spec(d.code)); // boards from older versions
    addEventListener('hashchange', () => this.route());
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.game?.hold(); this.save.flush(); this.cloud?.push(); } if (!this.game) return; document.hidden ? this.game.hold() : document.querySelector('dialog') || this.game.carryOn(); });
    this.platform.analytics.track('app_open', { returning: this.data.seen });
    if (this.save.recovered) toast('Your last save was damaged, so the backup was used.');
    if (!this.save.lasting) toast('This browser is blocking storage. Progress will be lost when you close the page.');
    this.codes = deviceCodes('lights-apart', () => this.save.exportCode());
    this.route(); const moved = () => { this.look(); if (!this.game) this.route(); }; this.icloud = iCloudCopy(this.save, moved); cloudCopy(this.save, 'queens', moved).then(c => (this.cloud = c));
  }
  get data() { return this.save.data; }
  moving() { return this.data.settings.motion && !this.still.matches; }
  look() { const S = this.data.settings, root = document.documentElement; this.tint(); root.toggleAttribute('data-dark', S.dark); root.toggleAttribute('data-contrast', S.contrast); root.toggleAttribute('data-still', !S.motion); }
  /** Colors the phone's top bar to match: sea on the home screen, page color elsewhere. */
  tint(home = !!this.root.querySelector('.home')) { const dark = this.data.settings.dark; statusBar(dark || home); document.querySelector('meta[name=theme-color]')?.setAttribute('content', home ? (dark ? '#17404c' : '#2c6873') : dark ? '#101d27' : '#f4eee2'); }
  go(name) { if (location.hash === '#' + name) this.route(); else location.hash = name; }
  close() { this.game?.stop(); this.game = null; }
  route() {
    const name = location.hash.slice(1); this.visit = (this.visit || 0) + 1;
    if (name === 'game') {
      if (this.pending) { const c = this.pending; this.pending = null; this.close(); this.game = new Play(this, c); return; }
      if (this.game?.root.isConnected) return;
      const d = this.data.drafts[0]; if (d) return this.open(d.code, d.kind, d.title, d.key); return this.go('home');
    }
    this.close(); this.show(this[['daily', 'stats', 'learn', 'lighthouses'].includes(name) ? name : 'home']());
  }
  show(main) { main.id = 'main'; this.root.replaceChildren(main); this.tint(); scrollTo(0, 0); }
  head(title) { return h('header', { class: 'top' }, h('button', { class: 'round', 'aria-label': 'Back', onclick: () => this.go('home') }, icon('back')), h('h1', {}, title), h('span', {})); }

  // Opening puzzles ---------------------------------------------------------
  start(cfg) {
    const c = cfg.puzzle.code || '', k = c.startsWith('level-') ? +c.slice(6) : 0;
    this.data.seen = true; this.pending = cfg; this.go('game');
    globalThis.Track?.start(...(cfg.kind === 'lesson' ? [`Lesson ${cfg.lesson + 1}`, cfg.lesson - 10] : cfg.kind === 'daily' ? ['Daily', 9000] : k ? [`Level ${k}`, k] : [`Free play, ${cfg.puzzle.n} by ${cfg.puzzle.n}`, 9100 + cfg.puzzle.n]));
  }
  async open(code, kind, title, key = '') {
    const visit = this.visit; let puzzle;
    try { puzzle = await this.board(code); } catch { toast('That puzzle could not be made. Try again.'); return this.go('home'); }
    if (visit !== this.visit) return; // they went somewhere else meanwhile
    this.start({ puzzle, kind, title, key, draft: this.data.drafts.find(d => d.code === code && d.marks.length === puzzle.n ** 2) });
  }
  /** A board by code. The next level is made ahead of time, so moving on is instant. */
  board(code) { const b = this.made?.code === code ? this.made.puzzle : this.brain.ask('make', { code }); this.made = null; return b; }
  prepare(code) { const puzzle = this.brain.ask('make', { code }); puzzle.catch(() => { this.made = null; }); this.made = { code, puzzle }; }
  playFree(level = this.data.setup.level, size = this.data.setup.size) { const code = `${size}${level}-${1 + Math.floor(Math.random() * 99999)}`; return this.open(code, 'free', `${levelName(level)}, ${size} by ${size}`); }
  async playLevel(k = this.data.level) { await this.open('level-' + k, 'level', `Level ${k}`); this.prepare('level-' + (k + 1)); }
  playDaily(key) { return this.open('day-' + key, 'daily', `Daily, ${niceDay(key)}`, key); }
  async startLesson(i) { const l = C.LESSONS[i], visit = this.visit; const puzzle = await this.brain.ask('make', { code: l.code }); if (visit === this.visit) this.start({ puzzle, kind: 'lesson', lesson: i, title: l.title }); }
  keepDraft(d) { const all = this.data.drafts.filter(x => x.code !== d.code); if (/[12]/.test(d.marks)) { all.unshift(d); this.data.drafts = all.slice(0, 8); } else this.data.drafts = all; this.save.touch(); }
  leave() { const c = this.game?.cfg || {}; this.go({ daily: 'daily', lesson: 'learn' }[c.kind] || 'home'); }

  // Results -----------------------------------------------------------------
  lessonDone(id) { this.data.lessons[id] = 1; this.data.seen = true; this.platform.analytics.track('lesson_end', { id }); globalThis.Track?.win(); this.award(); }
  award() { this.platform.achievements.check({ d: this.data }); this.save.touch(); }
  /** Record a solved puzzle. Returns the line to show under the board and where to go next. */
  solved({ puzzle: p, kind, key }, { secs, hints }) {
    const d = this.data, s = d.stats, clean = !hints, stars = clean ? 3 : hints < 3 ? 2 : 1, slot = p.n + p.level, today = localDay(), had = TOWERS.filter(t => earned(t, d)); let note = '';
    d.drafts = d.drafts.filter(x => x.code !== p.code); s.solved++; s.lit += p.n;
    if (clean) {
      s.clean++; s.by[p.level]++; s.run++; s.bestRun = Math.max(s.bestRun, s.run); if (p.n === 9) s.nine++; if (p.n > 5 && secs < 60) s.fast++;
      const best = s.best[slot], again = d.solved[p.code] || (key && d.daily[key]), numbered = p.code.startsWith('level-'); // replays don't count towards best times by size
      if (!again && (!best || secs < best)) s.best[slot] = secs;
      if (numbered) { const mine = d.times[p.code]; if (mine) note = secs < mine ? `Your best on this level, by ${C.clock(mine - secs)}` : `Your best on this level is ${C.clock(mine)}`; d.times[p.code] = Math.min(secs, mine || Infinity); }
      else if (!again && best) { const what = `${levelName(p.level)} ${p.n} by ${p.n}`; note = secs < best ? `Your best ${what}, by ${C.clock(best - secs)}` : `Your best ${what} is ${C.clock(best)}`; }
    } else s.run = 0;
    if (kind === 'daily') { const was = d.daily[key]; d.daily[key] = { stars: Math.max(stars, was?.stars || 0), onDay: !!was?.onDay || key === today }; if (key === today && !was?.onDay) { const n = C.streak(d.daily); s.bestStreak = Math.max(s.bestStreak, n); note = `${n}-day streak`; } }
    const k = p.code.startsWith('level-') ? +p.code.slice(6) : 0; if (k) d.solved[p.code] = Math.max(stars, d.solved[p.code] || 0); if (kind === 'level' && k === d.level) d.level++;
    d.recent = [...d.recent, p.level + (clean ? 1 : 0)].slice(-6); this.platform.analytics.track('puzzle_end', { kind, size: p.n, level: p.level, stars }); globalThis.Track?.win({ stars }); this.award();
    // Lighthouses are the only reward: seen when earned, and counted down only when one is close
    const prize = TOWERS.find(t => earned(t, d) && !had.includes(t)), goal = TOWERS.find(t => !t.streak && t.level >= d.level), left = goal && goal.level - d.level + 1;
    if (kind === 'level' && !note && left <= 3) note = `New lighthouse in ${left} ${left === 1 ? 'level' : 'levels'}`;
    if (kind === 'level') return { note, prize, label: `Level ${k + 1}`, next: () => this.playLevel(k + 1) };
    if (kind === 'daily') return { note, prize, label: `Play level ${d.level}`, next: () => this.playLevel() };
    const up = ORDER[ORDER.indexOf(p.level) + 1], ready = up && !s.by[up] && d.recent.slice(-3).join() === Array(3).fill(p.level + 1).join();
    return { note, label: 'Next puzzle', next: () => this.playFree(p.level, p.n), ...(ready && { upLabel: `Try ${levelName(up)}`, up: () => { d.setup.level = up; d.setup.size = p.n; this.save.touch(); this.playFree(); } }) };
  }

  // Screens -----------------------------------------------------------------
  segments(name, label, options, value, set) { return h('fieldset', { class: 'seg' }, h('legend', {}, label), h('div', {}, options.map(([v, text]) => h('label', {}, h('input', { type: 'radio', name, id: `${name}-${v}`, value: v, checked: v === value, onchange: () => { this.feel.tap(); set(v); this.save.touch(); } }), h('span', {}, text))))); }
  home() {
    const d = this.data, S = d.setup, st = C.streak(d.daily), today = localDay(), open = d.drafts.find(x => x.code !== 'level-' + d.level);
    const row = (name, note, go) => h('li', {}, h('button', { onclick: go }, h('b', {}, name), h('span', {}, note)));
    const daily = d.daily[today] ? (st > 1 ? `${st}-day streak` : 'Solved') : st > 1 ? `${st}-day streak` : 'New today';
    return h('main', { class: 'home' }, h('div', { class: 'hero' }, h('div', { class: 'swell', html: SWELL }), attract(() => this.moving(), d.tower), h('div', { class: 'shore', html: SHORE })),
      h('div', { class: 'corner' }, h('button', { class: 'round', 'aria-label': 'Stats', onclick: () => this.go('stats') }, icon('stats')), h('button', { class: 'round', 'aria-label': 'Settings', onclick: () => this.settings() }, icon('gear'))),
      h('div', { class: 'menu' }, h('h1', {}, 'Lights Apart'), h('button', { class: 'play', id: 'play', onclick: () => this.playLevel() }, h('span', { class: 'scene', 'aria-hidden': 'true', html: playScene(d.tower) }), h('b', {}, 'Play'), h('span', { class: 'lv' }, `Level ${d.level}`)),
        h('ul', {}, open && row('Continue', open.title, () => this.open(open.code, open.kind, open.title, open.key)), row('Daily puzzle', daily, () => this.go('daily')), row('Pick a board', '', () => this.setup()), row('Lighthouses', `${TOWERS.filter(t => earned(t, d)).length} of ${TOWERS.length}`, () => this.go('lighthouses')), !open && row('Learn the moves', '', () => this.go('learn')))));
  }
  setup() {
    const S = this.data.setup;
    sheet('Pick a board', close => h('div', {}, this.segments('level', 'Difficulty', LEVELS, S.level, v => (S.level = v)), this.segments('size', 'Board size', SIZES.map(n => [n, String(n)]), S.size, v => (S.size = v)),
      h('button', { class: 'main big', onclick: () => { close(); this.playFree(); } }, 'Play')));
  }
  lighthouses() {
    const d = this.data, pick = t => { d.tower = t.id; this.save.touch(); this.feel.box(2); this.platform.analytics.track('tower_used', { id: t.id }); this.show(this.lighthouses()); document.getElementById('t-' + t.id)?.focus(); };
    return h('main', { class: 'page' }, this.head('Lighthouses'), h('p', { class: 'lead' }, 'Play to earn more. Tap one to use it.'),
      h('div', { class: 'towers' }, TOWERS.map((t, i) => { const got = earned(t, d), on = d.tower === t.id; return h('button', { id: 't-' + t.id, class: on ? 'on' : got ? '' : 'far-off', disabled: !got, 'aria-pressed': String(on), 'aria-label': got ? t.name : `${t.name}, earned at ${towerNeed(t)}`, onclick: () => pick(t) }, h('span', { class: 'plot', style: `background-color:var(--r${[3, 1, 2, 0, 4, 5, 6, 7, 8, 3, 0][i]})`, html: `<svg viewBox="0 0 100 100">${towerArt(t.id)}</svg>` }), h('b', {}, got ? t.name : towerNeed(t))); })));
  }
  learn() {
    const d = this.data;
    return h('main', { class: 'page' }, this.head('Learn the moves'), h('p', { class: 'lead' }, 'Every board can be solved with these. You never have to guess.'),
      h('ol', { class: 'list' }, C.LESSONS.map((l, i) => h('li', {}, h('button', { onclick: () => this.startLesson(i) }, h('b', {}, l.title), d.lessons[l.id] ? h('span', { class: 'done', role: 'img', 'aria-label': 'Done' }, icon('check')) : null, icon('next'))))));
  }
  daily() {
    const d = this.data, today = localDay(), st = C.streak(d.daily, today); this.month ||= today.slice(0, 7);
    const [y, m] = this.month.split('-').map(Number), lead = new Date(y, m - 1, 1).getDay(), days = new Date(y, m, 0).getDate(), w = spec('day-' + today);
    const turn = n => { this.month = localDay(new Date(y, m - 1 + n, 1)).slice(0, 7); this.show(this.daily()); document.getElementById(n < 0 ? 'mprev' : 'mnext')?.focus(); };
    const cells = Array.from({ length: lead }, () => h('span', {}));
    for (let i = 1; i <= days; i++) { const k = `${this.month}-${String(i).padStart(2, '0')}`, r = d.daily[k], off = k > today || k < FIRST_DAY; cells.push(h('button', { disabled: off, class: (r ? 'won' : '') + (k === today ? ' today' : ''), 'aria-label': `${niceDay(k)}${r ? `, ${starWords(r.stars)}` : off ? '' : ', not solved'}`, onclick: () => this.playDaily(k) }, String(i), r ? h('i', {}, '★'.repeat(r.stars)) : null)); }
    return h('main', { class: 'page' }, this.head('Daily puzzle'),
      h('p', { class: 'lead' }, st ? `${st}-day streak. One missed day a week won’t break it.` : 'The same board for everyone, small on Monday and hardest on Sunday.'),
      h('button', { class: 'main big', onclick: () => this.playDaily(today) }, d.daily[today] ? 'Play today again' : `Play today, ${w.n} by ${w.n}`),
      h('section', { class: 'month' }, h('h2', {}, h('button', { class: 'round flip', id: 'mprev', 'aria-label': 'Earlier month', disabled: this.month <= FIRST_DAY.slice(0, 7), onclick: () => turn(-1) }, icon('next')), h('span', {}, new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })), h('button', { class: 'round', id: 'mnext', 'aria-label': 'Later month', disabled: this.month >= today.slice(0, 7), onclick: () => turn(1) }, icon('next'))),
        h('div', { class: 'week', 'aria-hidden': 'true' }, WEEK.map(x => h('span', {}, x))), h('div', { class: 'cells seven' }, cells)));
  }
  stats() {
    const d = this.data, s = d.stats, got = C.ACHIEVEMENTS.filter(a => d.earned[a.id]).length, big = (v, name) => h('div', {}, h('b', {}, String(v)), h('span', {}, name));
    return h('main', { class: 'page' }, this.head('Stats'),
      h('section', { class: 'nums' }, big(s.solved, 'solved'), big(s.solved ? Math.round((100 * s.clean) / s.solved) + '%' : '–', 'without hints'), big(s.lit, 'lamps lit')),
      h('p', { class: 'lead' }, s.bestStreak ? `Your best streak is ${s.bestStreak} ${s.bestStreak === 1 ? 'day' : 'days'}.` : 'Solve the daily puzzle to start a streak.'), h('section', {}, h('h2', {}, 'Best times', h('small', {}, 'without hints')), h('table', { class: 'times' }, h('thead', {}, h('tr', {}, h('th', { scope: 'col' }, 'Size'), LEVELS.map(l => h('th', { scope: 'col' }, l[1])))), h('tbody', {}, [...SIZES].map(n => h('tr', {}, h('th', { scope: 'row' }, `${n} by ${n}`), LEVELS.map(([l]) => { const t = s.best[n + l]; return h('td', { class: t ? '' : 'none' }, t ? C.clock(t) : '–'); })))))),
      h('details', {}, h('summary', {}, `Achievements, ${got} of ${C.ACHIEVEMENTS.length}`), h('ul', { class: 'list ach' }, C.ACHIEVEMENTS.map(a => { const on = d.earned[a.id], v = Math.min(a.goal, a.now(d)); return h('li', { class: on ? 'on' : '' }, h('div', {}, h('b', {}, a.title), h('span', {}, a.how)), on ? h('span', { class: 'done', role: 'img', 'aria-label': 'Earned' }, icon('check')) : h('span', { class: 'ct' }, a.goal > 1 ? `${v} of ${a.goal}` : '')); }))));
  }
  settings() {
    const S = this.data.settings, m = this.game, on = m && !m.done; if (on) m.hold();
    const sw = (key, name, note, after) => h('label', { class: 'switch' }, h('span', {}, h('b', {}, name), note && h('small', {}, note)), h('input', { type: 'checkbox', role: 'switch', id: 'set-' + key, checked: S[key], onchange: e => { S[key] = e.target.checked; this.save.touch(); this.look(); this.feel.tap(); after?.(); } }));
    const act = (close, fn) => () => { close(); this.feel.tap(); fn(); };
    const first = on ? 'Paused' : m ? 'Menu' : 'Settings', saved = this.icloud ? 'Saved to your iCloud' : this.cloud ? 'Saved to your account' : 'Saved on this device';
    sheet(first, close => {
      const body = h('div', {}), more = (name, go, note) => h('button', { class: 'line', onclick: go }, h('span', {}, name, note && h('small', {}, note)), icon('next'));
      // Rarely needed settings get a page of their own in the same sheet, with a way back
      const turn = (title, items, from) => {
        body.replaceChildren(...items.filter(Boolean)); const head = body.previousElementSibling; if (!head) return;
        head.querySelector('.back')?.remove(); head.querySelector('h2').textContent = title;
        if (from) head.prepend(h('button', { class: 'round back', 'aria-label': 'Back to settings', onclick: () => main() }, icon('back')));
        body.closest('dialog').scrollTop = 0; from ? head.querySelector('.back').focus() : document.getElementById(this.cameFrom)?.focus();
      };
      const open = (id, title, items) => { const b = more(title, () => { this.cameFrom = id; this.feel.tap(); turn(title, items(), id); }, id === 'to-progress' && saved); b.id = id; return b; };
      const main = () => turn(first, [
        on && h('button', { class: 'main big', id: 'resume', onclick: act(close, () => {}) }, 'Resume'),
        m && h('div', { class: 'row pair' }, h('button', { class: 'soft', id: 'home', onclick: act(close, () => this.go('home')) }, icon('home'), 'Home')),
        sw('sound', 'Sound'), sw('haptics', 'Haptics', null, () => this.feel.touch('medium')), sw('auto', 'Dot for me', 'Building a lighthouse dots the squares it rules out'), sw('rules', 'Show rules', 'The three pictures above the board', () => m && m.redo()), sw('timer', 'Show clock while playing'), sw('dark', 'Night'), globalThis.Track?.on && h('label', { class: 'switch' }, h('span', {}, h('b', {}, 'Share play data'), h('small', {}, 'Anonymous. It shows us which levels are too hard')), h('input', { type: 'checkbox', role: 'switch', id: 'set-track', checked: globalThis.Track.agreed, onchange: e => globalThis.Track.agree(e.target.checked) })),
        h('div', { class: 'links' }, more('Learn the moves', () => { close(); this.go('learn'); }), open('to-access', 'Accessibility', access), open('to-progress', 'Progress', progress), open('to-privacy', 'Privacy policy', privacy)), maker()]);
      const access = () => [sw('contrast', 'High contrast', 'Also puts a letter on each island'), sw('motion', 'Animation', 'Turn off for a still screen')];
      const privacy = () => { const d = document.createElement('div'); d.className = 'policy'; d.style.cssText = 'text-align:left;line-height:1.5;user-select:text;-webkit-user-select:text'; d.innerHTML = "<p>Effective December 29, 2026. Published by Breezydot.<\/p><p>Lights Apart has no accounts and no ads. It sends us anonymous play data so we can see which levels are too hard and fix what breaks. We never sell it, and you can turn it off.<\/p><h3>The play data we collect<\/h3><p>When you play, the game may send us:<\/p><ul><li>what you played, and whether you finished it, with the number of tries, hints and stars and the minutes played<\/li><li>how often you come back, and how often you use a share button<\/li><li>the kind of device (phone, tablet or computer), its language and the version of the game<\/li><li>whether you play in the app or on a website, and which link or site brought you to the website<\/li><li>a short message about what went wrong, if the game has an error<\/li><li>a random number made up on your device, so we can tell that two visits came from the same player<\/li><\/ul><p>It does not include your name, email address, contacts, location or anything you type. We use it only to understand and improve our games. We do not use it for ads, and we do not follow you across other apps or websites.<\/p><h3>Turning it off<\/h3><p>Open Settings in the game and switch off Share play data. The game then stops sending play data and deletes the random number from your device. If your device is set to a time zone in Europe, Share play data is off until you switch it on.<\/p><h3>Who handles it<\/h3><p>We keep play data in a private Google Sheet, so Google stores it for us. As with any internet connection, Google receives your internet (IP) address when data is sent. We do not see it or keep it.<\/p><h3>How long we keep it<\/h3><p>We keep play data for as long as it helps us improve our games. Because it has no name attached, we usually cannot tell which plays are yours. If you have a question about it, email us.<\/p><h3>What stays with you<\/h3><p>Your settings, solved puzzles, times and streaks are stored on your device. The iPhone and iPad app also keeps a copy in your own iCloud, so a new device can pick up where you left off. We cannot see it.<\/p><h3>If you play inside Claude<\/h3><p>Versions opened inside Claude do not send play data. They may save a private copy of your progress to your Claude account. If you make a code to move your progress, a copy is kept online under that code, and anyone who enters the code gets a copy.<\/p><h3>Deleting your progress<\/h3><p>Open Settings in the game, then Progress, then Erase progress. Deleting the app also deletes its data from the device. A copy in iCloud can be removed in your device’s iCloud settings.<\/p><h3>Children<\/h3><p>The game never asks for a child’s name, age or contact details. Play data from children is the same anonymous data described above, and a parent can turn it off in Settings.<\/p><h3>If you email us<\/h3><p>We see your email address and what you write, and use them only to reply to you.<\/p><h3>Changes<\/h3><p>If a later version changes any of this, we will update this page before that version is released.<\/p><h3>Contact<\/h3><p><a href=\"mailto:breezydotgames@gmail.com\">breezydotgames@gmail.com<\/a><\/p>"; d.querySelectorAll('h3').forEach(e => (e.style.margin = '20px 0 4px')); d.querySelectorAll('p,ul').forEach(e => (e.style.margin = '0 0 10px')); d.querySelectorAll('ul').forEach(e => (e.style.cssText += 'padding-left:20px;list-style:disc')); d.querySelectorAll('li').forEach(e => (e.style.cssText = 'display:list-item;margin:0 0 6px')); return [d]; };
      const progress = () => [h('p', {}, `${saved}. This happens by itself after every move.`),
        ...(this.codes.ready() ? [h('h3', {}, 'Move it to another phone'), h('label', { class: 'field' }, h('span', {}, 'Enter a code'), h('input', { id: 'code', inputmode: 'numeric', maxlength: '7', placeholder: '000 000', autocomplete: 'off' })), (() => { const p = h('p', { class: 'mycode', 'aria-live': 'polite' }); this.codes.help(p); return p; })(),
        h('button', { class: 'soft', id: 'add-code', onclick: async e => { const b = e.currentTarget; b.disabled = true; try { this.save.importCode(await this.codes.take(document.getElementById('code').value)); close(); this.look(); if (!this.game) this.route(); toast('Progress added to this device.'); } catch (x) { toast(x.message); } b.disabled = false; } }, 'Add progress')] : []),
        h('button', { class: 'line warn', id: 'erase', onclick: e => { const b = e.currentTarget; if (b.dataset.sure) { if (this.game) { this.game.done = true; this.close(); } this.save.reset(); this.codes.forget(); close(); this.look(); this.go('home'); toast('Progress erased.'); } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase everything'; } } }, 'Erase progress')];
      main(); return body;
    }, { onclose: () => this.game?.carryOn() });
  }
}
const boot = async kept => { await restoreSave('game.queens'); const app = (globalThis.game = new App(globalThis.PROVIDERS)); if (kept?.save && !app.save.lasting) { try { app.save.absorb(kept.save); app.route(); } catch { /* start fresh */ } } globalThis.claude?.hot?.snapshot?.(() => ({ save: app.save.data })); };
if (!globalThis.Capacitor && 'serviceWorker' in navigator && document.querySelector('link[rel=manifest]')) navigator.serviceWorker.register('sw.js').catch(() => {});
globalThis.claude?.hot?.ready ? globalThis.claude.hot.ready(boot) : boot(globalThis.claude?.hot?.data);
