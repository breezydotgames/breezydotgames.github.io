// Puzzles are endgames with one perfect result. Each is generated from a seed, solved exactly,
// and rejected unless it can be won, can be lost, and has few correct openings.
import { makeGeometry, newGame, play, isOver } from './board.js';
import { makeSolver } from './solver.js';
import { LEVELS, chooseMove, explain } from './ai.js';
import { makeRng } from '../core/rng.js';

export const TAGS = {
  take: 'Greedy or not', handover: 'The hand-over', count: 'Count ahead', safe: 'Count ahead',
  smallest: 'Lose small', sacrifice: 'Give to gain',
};
// rate: how often mid-level opponents fail the puzzle, in percent. first: most correct openings allowed.
export const TIERS = [
  { boards: [[2, 2, 'square'], [1, 4, 'square'], [2, 3, 'square']], lines: [5, 8], rate: [10, 60], first: 3 },
  { boards: [[2, 2, 'square'], [2, 3, 'square'], [3, 3, 'cross']], lines: [6, 9], rate: [25, 70], first: 3 },
  { boards: [[2, 3, 'square'], [3, 3, 'cross'], [2, 4, 'square']], lines: [7, 11], rate: [35, 80], first: 2 },
  { boards: [[2, 4, 'square'], [3, 3, 'square'], [3, 3, 'ring']], lines: [9, 13], rate: [45, 85], first: 2 },
  { boards: [[3, 3, 'square'], [3, 3, 'ring'], [2, 5, 'square']], lines: [10, 14], rate: [55, 90], first: 2 },
  { boards: [[3, 3, 'square'], [3, 4, 'square'], [4, 4, 'cross']], lines: [11, 15], rate: [62, 95], first: 2 },
  { boards: [[3, 4, 'square'], [4, 4, 'cross'], [3, 4, 'ring']], lines: [12, 16], rate: [70, 100], first: 1 },
  { boards: [[3, 4, 'square'], [4, 4, 'cross'], [4, 4, 'steps'], [4, 4, 'ring']], lines: [13, 17], rate: [78, 100], first: 1 },
  { boards: [[4, 4, 'square'], [3, 5, 'square'], [4, 4, 'ring']], lines: [14, 18], rate: [84, 100], first: 1 },
  { boards: [[4, 4, 'square'], [4, 5, 'ring'], [3, 5, 'square']], lines: [15, 18], rate: [90, 100], first: 1 },
];

const toHex = (E, drawn) => {
  let out = '';
  for (let i = 0; i < E; i += 4) { let n = 0; for (let k = 0; k < 4; k++) if (drawn[i + k]) n |= 1 << k; out += n.toString(16); }
  return out;
};
export const fromHex = hex => {
  const list = [];
  [...hex].forEach((h, i) => { const n = parseInt(h, 16); for (let k = 0; k < 4; k++) if (n & (1 << k)) list.push(i * 4 + k); });
  return list;
};
export const puzzleGame = p => newGame({ rows: p.rows, cols: p.cols, shape: p.shape, drawn: fromHex(p.hex) });

/** The most patches the solver of the puzzle can still finish with from here. */
export function bestTotal(s, solver, me = 0) {
  const open = s.g.B - s.scores[0] - s.scores[1];
  const v = s.left ? solver.value(s.drawn) : 0;
  return s.scores[me] + (open + (s.turn === me ? v : -v)) / 2;
}
/** The perfect defender: always an exact best reply, chosen the same way each time. */
export function defend(s, solver, seed = 1) {
  const list = solver.moves(s.drawn), top = list.filter(m => m.value === list[0].value);
  return top[(seed + s.moves.length * 7) % top.length].edge;
}

function failRate(p, solver, rng, runs = 8) {
  let fails = 0, n = 0;
  for (const level of [LEVELS[1], LEVELS[2], LEVELS[3]]) for (let i = 0; i < runs; i++) {
    const s = puzzleGame(p), L = { ...level, exact: 0 };
    while (!isOver(s)) play(s, s.turn === 0 ? chooseMove(s, L, rng) : defend(s, solver, i));
    if (s.scores[0] < p.target) fails++;
    n++;
  }
  return Math.round((100 * fails) / n);
}

function attempt(rng, tier) {
  const [rows, cols, shape] = rng.pick(tier.boards), g = makeGeometry(rows, cols, shape);
  const goal = tier.lines[0] + rng.int(tier.lines[1] - tier.lines[0] + 1);
  const drawn = new Uint8Array(g.E), cnt = new Uint8Array(g.B);
  let left = g.E;
  const order = rng.shuffle([...Array(g.E).keys()]);
  for (const limit of [2, 3]) for (const e of order) {
    if (left <= goal) break;
    if (drawn[e] || g.eb[e].some(b => cnt[b] >= limit)) continue;
    drawn[e] = 1; left--; g.eb[e].forEach(b => cnt[b]++);
  }
  if (left > tier.lines[1]) return null;
  if (cnt.filter(n => n === 3).length > 2) return null;
  const solver = makeSolver(g, drawn), list = solver.moves(drawn), v = list[0].value;
  if (v < 1) return null;
  const firsts = list.filter(m => m.value === v).length;
  if (firsts > tier.first || firsts === list.length) return null;
  const p = { rows, cols, shape, hex: toHex(g.E, drawn), target: (g.B + v) / 2 };
  p.rate = failRate(p, solver, rng);
  if (p.rate < tier.rate[0] || p.rate > tier.rate[1]) return null;
  let tag = explain(g, drawn, cnt, list[0].edge);
  if (tag === 'smallest' && order.some(e => !drawn[e] && g.eb[e].every(b => cnt[b] < 2))) tag = 'sacrifice';
  p.tag = tag;
  return p;
}
export function generate(seed, tierIndex) {
  const tier = TIERS[Math.max(0, Math.min(TIERS.length - 1, tierIndex))], rng = makeRng(seed);
  for (let i = 0; i < 6000; i++) { const p = attempt(rng, tier); if (p) return p; }
  throw new Error('No puzzle found for ' + seed);
}

/** Independent acceptance check. Returns a list of problems; empty means valid. */
export function validate(p) {
  const bad = [];
  let s;
  try { s = puzzleGame(p); } catch (e) { return [e.message]; }
  if (s.left > 20 || s.left < 3) return ['wrong number of open lines'];
  const solver = makeSolver(s.g, s.drawn), list = solver.moves(s.drawn), v = list[0].value;
  if ((s.g.B + v) / 2 !== p.target) bad.push('target is not the perfect result');
  if (p.target * 2 <= s.g.B) bad.push('perfect play does not win');
  if (list.every(m => m.value === v)) bad.push('no way to go wrong');
  while (!isOver(s)) play(s, s.turn === 0 ? solver.moves(s.drawn)[0].edge : defend(s, solver));
  if (s.scores[0] !== p.target) bad.push('perfect play misses the target');
  return bad;
}

// Monday is gentle, Sunday is the hardest.
const DAY_TIER = [7, 1, 2, 3, 4, 5, 6];
export const dailyTier = key => DAY_TIER[new Date(key + 'T12:00:00').getDay()];
export const dailyPuzzle = key => ({ id: 'd' + key, ...generate('daily:' + key, dailyTier(key)) });
export const endlessTier = n => Math.min(9, 5 + Math.floor(n / 15));
export const endlessPuzzle = n => ({ id: 'e' + n, ...generate('endless:' + n, endlessTier(n)) });
