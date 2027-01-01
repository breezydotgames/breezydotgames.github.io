// The rules of Queens, and a solver that reasons the way a person does. Nothing here touches the screen.
// A puzzle is { n, reg, sol }: reg[cell] is the region number, sol[row] is the column of that row's queen.
const cache = new Map();
/** Rows, columns and which squares a queen rules out, for one board size. */
export function grid(n) {
  if (cache.has(n)) return cache.get(n);
  const hits = Array.from({ length: n * n }, (_, a) => {
    const r = Math.floor(a / n), c = a % n, out = [];
    for (let b = 0; b < n * n; b++) { const y = Math.floor(b / n), x = b % n; if (b !== a && (y === r || x === c || (Math.abs(y - r) < 2 && Math.abs(x - c) < 2))) out.push(b); }
    return out;
  });
  const g = { n, hits, rows: Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => r * n + c)), cols: Array.from({ length: n }, (_, c) => Array.from({ length: n }, (_, r) => r * n + c)) };
  cache.set(n, g); return g;
}
export const regions = p => { const out = Array.from({ length: p.n }, () => []); p.reg.forEach((k, i) => out[k].push(i)); return out; };
/** Every square a queen here rules out: its row, column, neighbors and region. */
export const seen = (p, a) => { const s = new Set(grid(p.n).hits[a]); p.reg.forEach((k, i) => { if (k === p.reg[a] && i !== a) s.add(i); }); return s; };
export const answer = p => p.sol.map((c, r) => r * p.n + c);
/** Queens that break a rule with another queen. */
export function clashes(p, queens) { const bad = new Set(); for (const a of queens) for (const b of queens) if (a < b && (grid(p.n).hits[a].includes(b) || p.reg[a] === p.reg[b])) { bad.add(a); bad.add(b); } return bad; }

/** Up to `limit` solutions, as columns by row. */
export function solutions(n, reg, limit = 2) {
  const out = [], pick = [];
  const go = (r, cols, used) => {
    if (r === n) { out.push([...pick]); return; }
    for (let c = 0; c < n && out.length < limit; c++) {
      if (cols & (1 << c) || (r && Math.abs(pick[r - 1] - c) < 2)) continue;
      const k = 1 << reg[r * n + c]; if (used & k) continue;
      pick[r] = c; go(r + 1, cols | (1 << c), used | k);
    }
    pick.length = r;
  };
  go(0, 0, 0); return out;
}

// Reasoning ---------------------------------------------------------------
/** open[i] is true while square i could still hold a queen. */
export const begin = p => ({ open: Array(p.n * p.n).fill(true), queens: [] });
export function placeOn(p, s, a) { s.queens.push(a); s.open[a] = false; for (const b of seen(p, a)) s.open[b] = false; }
export function apply(p, s, step) { if (step.place !== undefined) placeOn(p, s, step.place); else step.remove.forEach(i => (s.open[i] = false)); }
const bits = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
const subsets = (list, k, from = 0) => k === 0 ? [[]] : list.slice(from).flatMap((x, i) => subsets(list, k - 1, from + i + 1).map(s => [x, ...s]));

/** The easiest next step from here, or null. Kinds, easiest first: last, line, block, group. */
export function nextStep(p, s) {
  const { n } = p, g = grid(n), units = [];
  const add = (type, list) => list.forEach((cells, id) => { if (!s.queens.some(q => cells.includes(q))) units.push({ type, id, cells: cells.filter(i => s.open[i]) }); });
  add('region', regions(p)); add('row', g.rows); add('col', g.cols);
  if (units.some(u => !u.cells.length)) return null; // no way to finish from here
  for (const u of units) if (u.cells.length === 1) return { kind: 'last', units: [u], show: u.cells, place: u.cells[0] };
  const of = { region: i => p.reg[i], row: i => Math.floor(i / n), col: i => i % n }, by = t => units.filter(u => u.type === t);
  let best = null;
  const offer = (kind, us, into, keep) => { // the squares `us` need lie wholly inside `into`, so nothing else may use `into`
    const inside = into.flatMap(u => u.cells), remove = inside.filter(i => !keep.has(i));
    if (remove.length && (!best || remove.length > best.remove.length)) best = { kind, units: us, into, show: [...keep], remove };
  };
  const pack = (k, a, b) => { const A = by(a), B = by(b); if (A.length <= k) return; for (const us of subsets(A, k)) { let m = 0; const keep = new Set(); for (const u of us) for (const i of u.cells) { m |= 1 << of[b](i); keep.add(i); } if (bits(m) === k) offer(k === 1 ? 'line' : 'group', us, B.filter(u => m & (1 << u.id)), keep); } };
  for (const [a, b] of [['region', 'row'], ['region', 'col'], ['row', 'region'], ['col', 'region']]) pack(1, a, b);
  if (best) return best;
  // Squares whose queen would leave some row, column or region with nothing. Shortest reason first.
  for (const u of [...units].sort((a, b) => a.cells.length - b.cells.length)) {
    const remove = []; for (let i = 0; i < n * n; i++) if (s.open[i] && !u.cells.includes(i)) { const h = seen(p, i); if (u.cells.every(c => h.has(c))) remove.push(i); }
    if (remove.length) return { kind: 'block', units: [u], show: u.cells, remove };
  }
  for (const k of [2, 3]) { for (const [a, b] of [['region', 'row'], ['region', 'col'], ['row', 'region'], ['col', 'region']]) pack(k, a, b); if (best) return best; }
  return null;
}
/** Solve by reasoning alone. Says which kinds of step were needed, or null if it would take a guess. */
export function reason(p) {
  const s = begin(p), used = { last: 0, line: 0, block: 0, group: 0 }; let wide = 0;
  for (let i = 0; i < 200 && s.queens.length < p.n; i++) { const step = nextStep(p, s); if (!step) return null; used[step.kind]++; if (step.kind === 'block') wide = Math.max(wide, step.show.length); apply(p, s, step); }
  return s.queens.length === p.n ? { used, wide } : null;
}
/** How much thinking a puzzle takes: longer reasons count for more, and plain "one square left" steps count for nothing. */
export function effort(p) {
  const s = begin(p); let e = 0;
  while (s.queens.length < p.n) { const t = nextStep(p, s); e += { last: 0, line: 1, block: t.show.length < 3 ? 2 : t.show.length < 4 ? 3 : 5, group: 8 }[t.kind]; apply(p, s, t); }
  return e;
}
/** E: nothing trickier than short blocks. M: several or longer blocks. H: needs colors taken together as a group. */
export const rate = r => r.used.group ? 'H' : r.used.block > 2 || r.wide > 3 ? 'M' : 'E';
