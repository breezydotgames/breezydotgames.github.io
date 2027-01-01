// Makes puzzles from a code. The same code gives the same board on every device, forever.
// Do not change how this file draws random numbers: tests/golden.json will fail, and shared codes and old dailies would change.
import { makeRng } from '../core/rng.js';
import { solutions, reason, rate, effort } from './rules.js';

export const LEVELS = [['E', 'Easy'], ['M', 'Medium'], ['H', 'Hard']], SIZES = [5, 6, 7, 8, 9];
export const levelName = l => LEVELS.find(x => x[0] === l)[1];
// Numbered levels go on forever. Each entry is a size, a difficulty, and the least and most thinking it may take (see effort in rules.js).
// The climb is gentle: a new size starts easy, a small dip follows each peak, and the first Hard board is level 20.
const CLIMB = [
  '4E 1 2', '4E 3 5', '5E 2 3', '5E 4 5', '5E 5 6', '6E 4 5', '5E 6 8', '6E 5 6', '6E 6 8', '6M 8 9',
  '7E 4 5', '6E 6 8', '7E 5 6', '6M 8 10', '7E 6 8', '7E 5 7', '6M 9 11', '7M 9 11', '7E 6 8', '6H 14 19',
  '7E 5 7', '7M 9 11', '6M 9 12', '7M 10 13', '8E 5 7', '7M 10 13', '8E 7 9', '7M 11 14', '8E 6 8', '7H 16 22'];
const LATE = ['8E 6 8', '7M 10 14', '8M 10 13', '7M 11 15', '7H 16 22', '8E 7 10', '8M 10 14', '7M 12 16', '8M 11 15', '8H 18 26'];
const DEEP = ['9E 6 8', '8M 11 15', '9M 10 14', '8M 12 17', '8H 18 27', '9E 7 10', '9M 11 15', '8M 12 17', '9M 12 17', '9H 20 32'];
export function levelSpec(k) { const [s, least, most] = (k <= 30 ? CLIMB[k - 1] : (k <= 50 ? LATE : DEEP)[(k - 1) % 10]).split(' '); return { n: +s[0], level: s[1], least: +least, most: +most }; }
/** The next level with a bigger board than any before it, or null once the biggest is reached. */
export function nextSize(k) { let top = 0; for (let i = 1; i <= k; i++) top = Math.max(top, levelSpec(i).n); for (let i = k + 1; top < 9; i++) if (levelSpec(i).n > top) return { k: i, n: levelSpec(i).n }; return null; }
const DAYS = ['9H', '6E', '6M', '7E', '7M', '8M', '8H']; // Sunday first
/** What a code stands for: 7M-123 (free play), level-5 (a numbered level), day-2026-12-27 (daily). */
export function spec(code) {
  let m;
  if ((m = /^([5-9])([EMH])-(\d{1,6})$/.exec(code))) return { n: +m[1], level: m[2] };
  if ((m = /^level-([1-9]\d{0,5})$/.exec(code))) return levelSpec(+m[1]);
  if ((m = /^day-(\d{4}-\d\d-\d\d)$/.exec(code))) { const s = DAYS[new Date(m[1] + 'T12:00:00Z').getUTCDay()]; return { n: +s[0], level: s[1] }; }
  return null;
}

const near = (n, i) => { const r = Math.floor(i / n), c = i % n, o = []; if (r) o.push(i - n); if (r < n - 1) o.push(i + n); if (c) o.push(i - 1); if (c < n - 1) o.push(i + 1); return o; };
function queens(n, rng) { for (;;) { const p = rng.shuffle(Array.from({ length: n }, (_, i) => i)); if (p.every((c, r) => !r || Math.abs(c - p[r - 1]) > 1)) return p; } }
function grow(n, sol, rng) {
  const reg = Array(n * n).fill(-1), pull = sol.map(() => 0.15 + rng() ** 2); let left = n * n - n; // uneven pulls make small and large regions
  sol.forEach((c, r) => (reg[r * n + c] = r));
  while (left) { const i = rng.int(n * n); if (reg[i] < 0) continue; const o = near(n, i).filter(j => reg[j] < 0); if (o.length && rng() < pull[reg[i]]) { reg[rng.pick(o)] = reg[i]; left--; } }
  return reg;
}
function joined(n, reg, k, without) { // is region k still one piece without this square?
  const cells = []; reg.forEach((x, i) => { if (x === k && i !== without) cells.push(i); });
  const got = new Set([cells[0]]), todo = [cells[0]];
  while (todo.length) for (const j of near(n, todo.pop())) if (reg[j] === k && j !== without && !got.has(j)) { got.add(j); todo.push(j); }
  return got.size === cells.length;
}
/** Move squares between regions until only the intended answer is left. */
function settle(n, reg, sol, rng) {
  for (let t = 0; t < 60; t++) {
    const other = solutions(n, reg, 2).find(s => s.some((c, r) => c !== sol[r])); if (!other) return true;
    const moves = [];
    other.forEach((c, r) => { const i = r * n + c; if (c === sol[r] || !joined(n, reg, reg[i], i)) return; for (const j of near(n, i)) if (reg[j] !== reg[i]) moves.push([i, reg[j]]); });
    if (!moves.length) return false;
    const [i, k] = rng.pick(moves); reg[i] = k;
  }
  return false;
}
/** Skips boards that play themselves: at most one single-square region, and a few steps of real thought. */
const worthwhile = (n, reg, r) => { const size = Array(n).fill(0); reg.forEach(k => size[k]++); return size.filter(x => x === 1).length <= 1 && r.used.line + r.used.block + r.used.group >= (n < 5 ? 1 : n < 7 ? 2 : 3); };
export function make(code) {
  const want = spec(code); if (!want) throw new Error('Unknown puzzle code');
  const { n, level } = want, rng = makeRng('queens-1:' + code); let spare = null;
  for (let t = 0; t < 4000; t++) {
    const sol = queens(n, rng), reg = grow(n, sol, rng); if (!settle(n, reg, sol, rng)) continue;
    const paint = rng.shuffle(Array.from({ length: n }, (_, i) => i)), p = { code, n, level, reg: reg.map(k => paint[k]), sol }; // colors first, since they decide the order steps are found in
    const r = reason(p); if (!r || !worthwhile(n, p.reg, r)) continue;
    if (rate(r) === level) { const e = want.most && effort(p); if (!want.most || (e >= want.least && e <= want.most)) return p; }
    spare ||= p;
  }
  return { ...spare, level: rate(reason(spare)) };
}
