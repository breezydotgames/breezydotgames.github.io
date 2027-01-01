// Words, lessons, achievements and what is saved.
import { localDay, shiftDay } from '../core/services.js';
import { SIZES, LEVELS } from './maker.js';
export const COLORS = ['blue', 'coral', 'green', 'yellow', 'purple', 'mint', 'pink', 'gray', 'brown'];
const list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1)), cap = t => t[0].toUpperCase() + t.slice(1);
const label = u => (u.type === 'region' ? COLORS[u.id] : `${u.type === 'row' ? 'row' : 'column'} ${u.id + 1}`);
const labels = us => (us[0].type === 'region' || us.length === 1 ? list(us.map(label)) : `${us[0].type === 'row' ? 'rows' : 'columns'} ${list(us.map(u => u.id + 1))}`);
/** One plain sentence or two on why a step is right. */
export function explain(step) {
  const u = step.units, isle = u[0].type === 'region', a = labels(u), b = step.into && labels(step.into), many = step.remove?.length > 1;
  const the = isle ? `the ${a} island${u.length > 1 ? 's' : ''}` : a;
  if (step.kind === 'last') return `${cap(the)} has one open square left. Its lighthouse goes there.`;
  if (step.kind === 'line') return isle ? `${cap(the)} only has room in ${b}. Rule out the rest of ${b}.` : `The lighthouse in ${a} must be on the ${b} island. Rule out the rest of that island.`;
  if (step.kind === 'block') return `A lighthouse on ${many ? 'any marked square' : 'the marked square'} would leave ${the} with no room. Rule ${many ? 'them' : 'it'} out.`;
  return isle ? `${cap(the)} fill ${b} between them. Rule out other islands there.` : `The lighthouses in ${a} must be on the ${b} islands. Rule those islands out everywhere else.`;
}
// Each lesson is a real puzzle, opened at the moment its move is needed. Codes are picked by tools/find-lessons.js.
export const LESSONS = [
  { id: 'play', title: 'Your first board', code: '5E-17', done: 'One lighthouse in every row, in every column and on every island, and none touching. That is the whole game.' },
  { id: 'last', title: 'One square left', kind: 'last', code: '5E-6', done: 'Always look for this first. It is how most lighthouses are found.' },
  { id: 'line', title: 'Stuck in a line', kind: 'line', code: '5E-5', done: 'When an island only has room in one row or column, it takes the whole line.' },
  { id: 'block', title: 'No room left', kind: 'block', code: '5M-9', done: 'Imagine the lighthouse there. If an island is left with no room, it was wrong.' },
  { id: 'group', title: 'Shared lines', kind: 'group', code: '5H-229', done: 'Two islands in two lines use both up. Hard puzzles turn on this one.' },
];
/** Days in a row. One missed day in any seven is forgiven. Only puzzles solved on their own day count. */
export function streak(done, today = localDay()) {
  const on = k => !!done[k]?.onDay; let k = on(today) ? today : shiftDay(today, -1), count = 0, since = 7;
  for (;;) { if (on(k)) count++; else if (since >= 7 && on(shiftDay(k, -1))) since = 0; else break; since++; k = shiftDay(k, -1); }
  return count;
}
export const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const count = (goal, now) => ({ goal, now, test: f => now(f.d) >= goal }), days = d => Object.values(d.daily).filter(x => x.onDay).length;
export const ACHIEVEMENTS = [
  { id: 'lessons', title: 'Know the moves', how: 'Finish all five lessons', ...count(LESSONS.length, d => Object.keys(d.lessons).length) },
  { id: 'clean1', title: 'All you', how: 'Solve a puzzle without hints', ...count(1, d => d.stats.clean) },
  { id: 'medium', title: 'Medium', how: 'Solve a Medium puzzle without hints', ...count(1, d => d.stats.by.M) },
  { id: 'hard', title: 'Hard', how: 'Solve a Hard puzzle without hints', ...count(1, d => d.stats.by.H) },
  { id: 'nine', title: 'Big board', how: 'Solve a 9 by 9 without hints', ...count(1, d => d.stats.nine) },
  { id: 'minute', title: 'Under a minute', how: 'Solve a 6 by 6 or larger in under a minute, without hints', ...count(1, d => d.stats.fast) },
  { id: 'run10', title: 'Ten straight', how: 'Solve 10 in a row without hints', ...count(10, d => d.stats.bestRun) },
  { id: 'lv10', title: 'Level 10', how: 'Finish level 10', ...count(10, d => d.level - 1) },
  { id: 'lv50', title: 'Level 50', how: 'Finish level 50', ...count(50, d => d.level - 1) },
  { id: 'lv200', title: 'Level 200', how: 'Finish level 200', ...count(200, d => d.level - 1) },
  { id: 's7', title: 'A full week', how: 'Reach a 7-day streak', ...count(7, d => d.stats.bestStreak) },
  { id: 's30', title: 'A month of lights', how: 'Reach a 30-day streak', ...count(30, d => d.stats.bestStreak) },
  { id: 'd100', title: '100 dailies', how: 'Solve 100 daily puzzles on their day', ...count(100, days) },
  { id: 'lit500', title: 'Bright coast', how: 'Light 500 lamps', ...count(500, d => d.stats.lit) },
  { id: 'g100', title: '100 puzzles', how: 'Solve 100 puzzles of any kind', ...count(100, d => d.stats.solved) },
];
export const DEFAULTS = {
  settings: { auto: true, timer: false, rules: true, contrast: false, dark: false },
  setup: { size: 6, level: 'E' },
  stats: { solved: 0, lit: 0, clean: 0, run: 0, bestRun: 0, bestStreak: 0, nine: 0, fast: 0, by: { E: 0, M: 0, H: 0 }, best: {} },
  level: 1, tower: 'red', solved: {}, times: {}, daily: {}, lessons: {}, recent: [], drafts: [], seen: false,
};
/** Version 2 turned the clock off during play, because a relaxing puzzle should not feel timed. */
export const MIGRATIONS = { 1: d => ({ ...d, settings: { ...d.settings, timer: false } }) };
/** Combine two copies of the same person's progress. The later reset wins outright. */
export function mergeSaves(a, b) {
  if ((a.epoch || 0) !== (b.epoch || 0)) return (a.epoch || 0) > (b.epoch || 0) ? a : b;
  const max = (x, y) => { const o = { ...x }; for (const k in y) o[k] = typeof y[k] === 'number' && typeof x[k] === 'number' ? Math.max(x[k], y[k]) : x[k] ?? y[k]; return o; };
  const [n, o] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a], out = { ...o, ...n, level: Math.max(a.level, b.level), solved: max(a.solved, b.solved), lessons: max(a.lessons, b.lessons), earned: { ...b.earned, ...a.earned }, owned: { ...b.owned, ...a.owned }, seen: a.seen || b.seen };
  out.daily = { ...a.daily }; for (const k in b.daily) { const x = a.daily[k], y = b.daily[k]; out.daily[k] = x ? { stars: Math.max(x.stars, y.stars), onDay: !!(x.onDay || y.onDay) } : y; }
  out.stats = { ...max(a.stats, b.stats), by: max(a.stats.by, b.stats.by), best: { ...a.stats.best } };
  for (const k in b.stats.best) out.stats.best[k] = Math.min(b.stats.best[k], a.stats.best[k] ?? Infinity); // quickest time
  out.times = { ...a.times }; for (const k in b.times) out.times[k] = Math.min(b.times[k], a.times[k] ?? Infinity);
  return out;
}
export { SIZES, LEVELS };
