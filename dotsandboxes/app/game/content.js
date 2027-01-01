// Words and rules that shape the game: opponents, lessons, achievements.
import { CAMPAIGN } from './levels.js';
import { streaks } from '../core/services.js';
export const CHAPTERS = Array.from({ length: 10 }, (_, i) => `${i * 12 + 1} to ${i * 12 + 12}`);
export const WHY = {
  take: 'A box is ready to close. Take it, then look at what is left.',
  handover: 'Do not take the last ones. Hand them over with one line, and the other side has to open the next chain.',
  count: 'Few safe lines are left. This one makes the other side run out first.',
  safe: 'This line gives nothing away: no box gets its third side.',
  smallest: 'Every line gives something away now. This one gives the least.',
};
export const NUDGE = {
  take: 'Some boxes are one line from closing. Is taking them all really best?',
  handover: 'There is a box you could take. Think about who has to move after that.',
  count: 'Count the safe lines left. Who runs out first?', safe: 'Look for a line that adds no third side.',
  smallest: 'You will have to give something away. Which run is shortest?', sacrifice: 'Safe lines are a trap here. Giving a little now can win the rest.',
};
// want: 'any' line, 'close' a box, a 'safe' line, or the 'best' line by exact solving.
export const LESSONS = [
  { id: 'line', title: 'Draw a line', rows: 2, cols: 2, drawn: [], want: 'any', moves: 1, ask: 'Tap between two dots, or drag from one dot to the next.', done: 'That is a move. Players take turns drawing one line each.' },
  { id: 'close', title: 'Close a box', rows: 1, cols: 2, drawn: [0, 1, 2, 3, 4], want: 'close', moves: 2, ask: 'Draw the fourth side of a box to win it. Close both.', wrong: 'That side does not close a box yet. Start in the middle.', done: 'Every box you close gives you another turn. The most boxes wins.' },
  { id: 'third', title: 'Mind the third side', rows: 2, cols: 2, drawn: [0, 6, 5, 11], want: 'safe', moves: 1, ask: 'Two boxes here already have two sides. Draw a line that does not add a third.', wrong: 'That gives a box its third side, so the other player closes it.', done: 'Good. Never draw a third side while a safe line is left.' },
  { id: 'small', title: 'Lose small', rows: 2, cols: 4, drawn: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 19], want: 'listed', lines: [17, 18, 20, 21], moves: 1, ask: 'No safe lines are left. Linked boxes fall together as a chain. Open one that costs you least.', wrong: 'That opens the row of four. A shorter chain costs less.', done: 'You gave away two and kept the row of four. With a pair, the middle line is best: it leaves the other side no trick.' },
  { id: 'hand', title: 'The hand-over', rows: 2, cols: 4, drawn: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], want: 'best', moves: 99, ask: 'You can take the whole top row, but then you must open the bottom one. Take two, then give the last two away with one line.', wrong: 'Close, but that leaves you to open the next row. Try again.', done: 'You gave up two boxes to win four. This trick decides most close games.' },
  { id: 'ahead', title: 'Count ahead', from: 'lesson-count', want: 'best', moves: 99, ask: 'Some safe lines are left. Pick the one that makes the other side run out of them first.', wrong: 'Now you would run out first. Count the safe lines again.', done: 'You are ready for anyone. When safe lines get scarce, count before you draw.' },
];
export const solvedIn = (d, ch) => CAMPAIGN.slice(ch * 12, ch * 12 + 12).filter(p => d.puzzles[p.id]).length;
export const chapterOpen = (d, ch) => ch === 0 || solvedIn(d, ch - 1) >= 8;
export const puzzleCount = d => Object.keys(d.puzzles).length;
const wins = (d, id) => d.stats.levels[id]?.w || 0, st = d => streaks(d.daily).best;
const count = (goal, now) => ({ goal, now, test: f => now(f.d) >= goal });
export const ACHIEVEMENTS = [
  { id: 'lessons', title: 'Ready to play', how: 'Finish all six lessons', ...count(LESSONS.length, d => Object.keys(d.lessons).length) },
  ...[['pip', 'Easy'], ['bobbin', 'Normal'], ['rusty', 'Hard'], ['loom', 'Expert']].map(([id, title]) => ({ id: 'beat-' + id, title: `Beat ${title}`, how: 'Without undo or hints', ...count(1, d => wins(d, id)) })),
  { id: 'run5', title: 'Five at once', how: 'Close 5 boxes in one turn', ...count(5, d => d.stats.bestRun) },
  { id: 'run10', title: 'Ten at once', how: 'Close 10 boxes in one turn', ...count(10, d => d.stats.bestRun) },
  { id: 'trick', title: 'After you', how: 'Win a match using the hand-over', ...count(1, d => d.stats.tricks) },
  { id: 'comeback', title: 'Comeback', how: 'Win after trailing by 3 or more', ...count(1, d => d.stats.comebacks) },
  { id: 'big', title: 'Big board', how: 'Win on a 6 by 6 board or larger', ...count(1, d => d.stats.bigWins) },
  { id: 'p10', title: '10 puzzles', how: 'Solve 10 puzzles', ...count(10, puzzleCount) },
  { id: 'p50', title: '50 puzzles', how: 'Solve 50 puzzles', ...count(50, puzzleCount) },
  { id: 'p120', title: 'All puzzles', how: 'Solve all 120 puzzles', ...count(120, d => CAMPAIGN.filter(p => d.puzzles[p.id]).length) },
  { id: 'clean', title: 'Perfectionist', how: 'Earn three stars on 12 puzzles', ...count(12, d => Object.values(d.puzzles).filter(s => s === 3).length) },
  { id: 's3', title: 'Three in a row', how: 'Reach a 3-day streak', ...count(3, st) },
  { id: 's7', title: 'Seven in a row', how: 'Reach a 7-day streak', ...count(7, st) },
  { id: 's30', title: 'Thirty in a row', how: 'Reach a 30-day streak', ...count(30, st) },
  { id: 'friends', title: 'With friends', how: 'Finish a match with friends', ...count(1, d => d.stats.local) },
  { id: 'g100', title: '100 matches', how: 'Finish 100 matches', ...count(100, d => d.stats.games) },
];
export const DEFAULTS = {
  settings: { confirm: false, contrast: false, dark: false, speed: 'normal' },
  setup: { level: 'bobbin', size: 3, shape: 'square', first: 'swap', players: 2, names: ['Player 1', 'Player 2', 'Player 3', 'Player 4'] },
  stats: { levels: {}, games: 0, assisted: 0, local: 0, patches: 0, bestRun: 0, winRun: 0, bestWinRun: 0, tricks: 0, comebacks: 0, bigWins: 0, seconds: 0 },
  puzzles: {}, endless: 0, daily: {}, lessons: {}, lastFirst: 1, match: null, draft: null, current: '', seen: false,
};
/** Combine two copies of the same person's progress. The later reset wins outright. */
export function mergeSaves(a, b) {
  if ((a.epoch || 0) !== (b.epoch || 0)) return (a.epoch || 0) > (b.epoch || 0) ? a : b;
  const max = (x, y) => { const o = { ...x }; for (const k in y) o[k] = typeof y[k] === 'number' && typeof x[k] === 'number' ? Math.max(x[k], y[k]) : x[k] ?? y[k]; return o; };
  const [n, o] = (a.at || 0) >= (b.at || 0) ? [a, b] : [b, a]; // preferences and the open game come from the newer copy
  const out = { ...o, ...n, puzzles: max(a.puzzles, b.puzzles), lessons: max(a.lessons, b.lessons), earned: { ...b.earned, ...a.earned }, owned: { ...b.owned, ...a.owned }, endless: Math.max(a.endless, b.endless), seen: a.seen || b.seen };
  out.daily = { ...a.daily }; for (const k in b.daily) out.daily[k] = a.daily[k] ? { stars: Math.max(a.daily[k].stars, b.daily[k].stars), onDay: !!(a.daily[k].onDay || b.daily[k].onDay) } : b.daily[k];
  out.stats = max(a.stats, b.stats); out.stats.levels = {};
  for (const id of new Set([...Object.keys(a.stats.levels), ...Object.keys(b.stats.levels)])) { const x = a.stats.levels[id], y = b.stats.levels[id]; out.stats.levels[id] = !x ? y : !y ? x : x.w + x.l + x.d >= y.w + y.l + y.d ? x : y; }
  return out;
}
/** The next difficulty up, once this one has been won twice in the last three matches and the next has never been beaten. */
export function readyFor(d, order, level) {
  const i = order.indexOf(level), next = order[i + 1], of = id => d.stats.levels[id] || { w: 0, recent: [] };
  return i >= 0 && next && !of(next).w && of(level).recent.slice(-3).filter(x => x === 'w').length >= 2 ? next : null;
}
/** Version 2 made Normal the starting difficulty. */
export const MIGRATIONS = { 1: d => ({ ...d, setup: { ...d.setup, level: d.setup?.level === 'pip' ? 'bobbin' : d.setup?.level } }) };
/** Facts about a finished match, worked out by replaying it. */
export function matchFacts(g, me = 0) {
  let run = 0, best = 0, low = 0, trick = false;
  return { step(state, edge) { const open = state.cnt.some(n => n === 3), closes = state.g.eb[edge].some(b => state.cnt[b] === 3); if (state.turn === me && open && !closes) trick = true; if (state.turn === me && closes) { run += state.g.eb[edge].filter(b => state.cnt[b] === 3).length; best = Math.max(best, run); } else run = 0; }, after(state) { low = Math.min(low, state.scores[me] - Math.max(...state.scores.filter((_, i) => i !== me))); }, get out() { return { best, trail: -low, trick }; } };
}
