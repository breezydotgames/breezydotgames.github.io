// Opponents. Every opponent sees only the board, plays by the same rules as the player,
// and has a fixed strength: nothing is adjusted in secret during a match.
import { makeSolver } from './solver.js';
import { makeRng } from '../core/rng.js';

// take: chance of noticing a free patch.  safe: chance of avoiding a giveaway.
// open: picks the cheapest chain to give away.  control: knows the hand-over trick.
// sims: simulated games when planning ahead.  exact: solves perfectly at this many lines left.
export const LEVELS = [
  { id: 'pip', name: 'Easy', take: 0.62, safe: 0.35, open: 0, control: 0, sims: 0, exact: 0 },
  { id: 'tuft', name: 'Easy', take: 0.9, safe: 0.8, open: 0.2, control: 0, sims: 0, exact: 0 },
  { id: 'bobbin', name: 'Normal', take: 1, safe: 0.97, open: 0.75, control: 0, sims: 0, exact: 0 },
  { id: 'rusty', name: 'Hard', take: 1, safe: 1, open: 1, control: 1, sims: 0, exact: 8 },
  { id: 'olga', name: 'Hard', take: 1, safe: 1, open: 1, control: 1, sims: 60, exact: 9 },
  { id: 'loom', name: 'Expert', take: 1, safe: 1, open: 1, control: 1, sims: 5000, exact: 18 },
];
// The four the player can choose. The other two are used to rate puzzles and in balance tests.
export const CHOICES = ['pip', 'bobbin', 'rusty', 'loom'];
export const levelById = id => LEVELS.find(l => l.id === id) || LEVELS[2];

const otherBox = (g, e, b) => { const p = g.eb[e]; return p.length === 1 ? -1 : p[0] === b ? p[1] : p[0]; };
const openLine = (g, d, b, not = -1) => { for (const e of g.be[b]) if (!d[e] && e !== not) return e; return -1; };
const isSafe = (g, cnt, e) => { for (const b of g.eb[e]) if (cnt[b] >= 2) return false; return true; };
const closes = (g, cnt, e) => { for (const b of g.eb[e]) if (cnt[b] === 3) return true; return false; };
function put(g, d, cnt, e) { let k = 0; d[e] = 1; for (const b of g.eb[e]) if (++cnt[b] === 4) k++; return k; }

/** Follow the run of capturable patches starting at box b (which has one line missing). */
function trace(g, d, cnt, b) {
  const edges = [];
  let e = openLine(g, d, b), n = 1, loop = false;
  for (;;) {
    edges.push(e);
    const o = otherBox(g, e, b);
    if (o < 0 || cnt[o] < 2) break;
    n++;
    if (cnt[o] === 3) { loop = true; break; }
    b = o; e = openLine(g, d, b, e);
  }
  return { edges, n, loop };
}
/** The hand-over line for a run that is down to its last 2 (chain) or 4 (loop) patches. */
const handover = t => (!t.loop && t.n === 2 && t.edges.length === 2 ? t.edges[1] : t.loop && t.n === 4 ? t.edges[1] : -1);

/** Value to the controller (the player NOT to move) once every line gives something away. */
export function chainValue(g, d0, cnt0) {
  const d = d0.slice(), cnt = cnt0.slice();
  const chains = [], loops = [];
  for (;;) { // peel the shortest arm off each junction until only plain chains and loops remain
    const seen = new Uint8Array(g.B);
    let arm = null;
    chains.length = 0; loops.length = 0;
    for (let e = 0; e < g.E; e++) if (!d[e]) {
      const bs = g.eb[e];
      for (const b of bs) {
        if (cnt[b] !== 2 || seen[b]) continue;
        const back = otherBox(g, e, b);
        if (back >= 0 && cnt[back] === 2) continue;
        let cur = b, via = e, n = 0, touches = back >= 0;
        const path = [e];
        for (;;) {
          seen[cur] = 1; n++;
          via = openLine(g, d, cur, via); path.push(via);
          const o = otherBox(g, via, cur);
          if (o < 0) break;
          if (cnt[o] !== 2) { touches = true; break; }
          if (seen[o]) break;
          cur = o;
        }
        chains.push(n);
        if (touches && (!arm || n < arm.n)) arm = { n, path };
      }
    }
    for (let b = 0; b < g.B; b++) if (cnt[b] === 2 && !seen[b]) {
      let cur = b, via = openLine(g, d, b), n = 0;
      while (!seen[cur]) { seen[cur] = 1; n++; via = openLine(g, d, cur, via); cur = otherBox(g, via, cur); if (cur < 0) break; }
      loops.push(n);
    }
    if (!arm) break;
    extra.push(arm.n);
    for (const e of arm.path) if (!d[e]) put(g, d, cnt, e);
  }
  const all = chains.concat(extra).sort((a, b) => a - b); extra.length = 0;
  loops.sort((a, b) => a - b);
  // Open the shortest chain or the shortest loop at each step; whichever costs less.
  const X = all.length, Y = loops.length, v = new Float64Array((X + 1) * (Y + 1));
  for (let i = X; i >= 0; i--) for (let j = Y; j >= 0; j--) {
    if (i === X && j === Y) continue;
    let best = 1e9;
    if (i < X) { const n = all[i], w = v[(i + 1) * (Y + 1) + j]; best = n < 3 ? n - w : n - 2 + Math.abs(w - 2); }
    if (j < Y) { const n = loops[j], w = v[i * (Y + 1) + j + 1]; best = Math.min(best, n - 4 + Math.abs(w - 4)); }
    v[i * (Y + 1) + j] = best;
  }
  return v[0];
}
const extra = [];

/** Estimated value to the mover: finish this position with random safe play, then chain theory. */
function estimate(g, d, cnt, rng) {
  let gain = 0, sign = 1, safeLeft = false;
  for (let e = 0; e < g.E; e++) if (!d[e] && isSafe(g, cnt, e)) { safeLeft = true; break; }
  let hold = null;
  for (let b = 0; b < g.B; b++) {
    if (cnt[b] !== 3) continue;
    const t = trace(g, d, cnt, b);
    if (!safeLeft && !hold && handover(t) >= 0) { hold = { b, t }; continue; }
    if (hold && hold.t.edges.includes(t.edges[0])) continue; // the far end of the same loop
    if (hold && t.loop === false && hold.t.loop) { const h = hold.b; hold = handover(t) >= 0 ? { b, t } : null; if (hold) { gain += takeRun(g, d, cnt, h); continue; } }
    gain += takeRun(g, d, cnt, b);
  }
  if (hold && cnt[hold.b] === 3) {
    const d2 = d.slice(), c2 = cnt.slice();
    put(g, d2, c2, handover(hold.t));
    for (let b = 0; b < g.B; b++) if (c2[b] === 3) takeRun(g, d2, c2, b);
    const give = -hold.t.n + chainValue(g, d2, c2);
    gain += takeRun(g, d, cnt, hold.b) * 0 + Math.max(hold.t.n - chainValue(g, d, cnt), give);
    return gain;
  }
  if (safeLeft) {
    const list = [];
    for (let e = 0; e < g.E; e++) if (!d[e]) list.push(e);
    for (let i = list.length - 1; i >= 0; i--) {
      const j = (rng() * (i + 1)) | 0, e = list[j];
      list[j] = list[i];
      if (isSafe(g, cnt, e)) { put(g, d, cnt, e); sign = -sign; }
    }
  }
  return gain - sign * chainValue(g, d, cnt);
}
function takeRun(g, d, cnt, b) {
  let k = 0;
  while (b >= 0 && cnt[b] === 3) { const e = openLine(g, d, b), o = otherBox(g, e, b); k += put(g, d, cnt, e); b = o; }
  return k;
}

const cost = (g, d0, cnt0, e) => { // patches given away by drawing e
  const d = d0.slice(), cnt = cnt0.slice(); let n = 0;
  put(g, d, cnt, e);
  for (const b of g.eb[e]) n += takeRun(g, d, cnt, b);
  return n;
};

/** Plan with simulations. Returns the candidates with average values, best first. */
function plan(g, drawn, cnt, moves, sims, rng) {
  const c = moves.map(edge => ({ edge, sum: 0, n: 0 }));
  const run = m => {
    const d = drawn.slice(), k = cnt.slice(), got = put(g, d, k, m.edge), v = estimate(g, d, k, rng);
    m.sum += got ? got + v : -v; m.n++;
  };
  for (const m of c) run(m);
  for (let i = c.length; i < sims; i++) {
    const L = Math.log(i) * 6; let best = null, top = -1e9;
    for (const m of c) { const u = m.sum / m.n + Math.sqrt(L / m.n); if (u > top) { top = u; best = m; } }
    run(best);
  }
  return c.map(m => ({ edge: m.edge, value: m.sum / m.n, n: m.n })).sort((a, b) => b.n - a.n || b.value - a.value);
}

/** Choose a line. state needs only { g, drawn, cnt, left }. */
export function chooseMove(state, level, seed) {
  const { g, drawn, cnt } = state, rng = typeof seed === 'function' ? seed : makeRng(seed ?? 1);
  const free = [], closing = [], safe = [];
  for (let e = 0; e < g.E; e++) if (!drawn[e]) {
    free.push(e);
    if (closes(g, cnt, e)) closing.push(e); else if (isSafe(g, cnt, e)) safe.push(e);
  }
  if (!free.length) return -1;
  if (level.exact && free.length <= level.exact) {
    const list = makeSolver(g, drawn).moves(drawn);
    return rng.pick(list.filter(m => m.value === list[0].value)).edge;
  }
  if (closing.length && rng() < level.take) {
    let hold = null, plain = -1;
    for (let b = 0; b < g.B; b++) if (cnt[b] === 3) {
      const t = trace(g, drawn, cnt, b), h = handover(t);
      if (h < 0) { plain = t.edges[0]; break; }
      if (!hold) hold = { take: t.edges[0], give: h, loop: t.loop, edges: t.edges };
      else if (!hold.edges.includes(t.edges[0])) { // two runs: finish the loop first, keep the cheaper trick
        plain = hold.loop ? hold.take : t.edges[0]; break;
      }
    }
    if (plain >= 0) return plain;
    if (hold && rng() < level.control) return plan(g, drawn, cnt, [hold.take, hold.give], safe.length ? Math.max(40, level.sims >> 1) : 2, rng).sort((a, b) => b.value - a.value)[0].edge;
    return hold ? hold.take : rng.pick(closing);
  }
  if (safe.length && rng() < level.safe) {
    if (!level.sims) return rng.pick(safe);
    // Giving up one or two patches early can be right: it flips who runs out of safe lines.
    const offers = level.sims >= 1000 ? free.filter(e => !closing.includes(e) && !safe.includes(e) && cost(g, drawn, cnt, e) <= 2) : [];
    return plan(g, drawn, cnt, safe.concat(offers), level.sims, rng)[0].edge;
  }
  const rest = free.filter(e => !closing.includes(e));
  const pool = rest.length ? rest : free;
  if (!safe.length && level.control && rng() < level.open) {
    return plan(g, drawn, cnt, pool, pool.length, rng).sort((a, b) => b.value - a.value)[0].edge;
  }
  if (rng() < level.open) {
    let best = [], low = 1e9;
    for (const e of pool) { const k = cost(g, drawn, cnt, e); if (k < low) { low = k; best = [e]; } else if (k === low) best.push(e); }
    return rng.pick(best);
  }
  return rng.pick(pool);
}

/** Best move plus the reason for it, used by hints. */
export function advise(state, seed = 7) {
  const { g, drawn, cnt } = state;
  const edge = chooseMove(state, { ...LEVELS[5], sims: 2500 }, seed);
  return { edge, why: explain(g, drawn, cnt, edge) };
}
export function explain(g, drawn, cnt, edge) {
  if (closes(g, cnt, edge)) return 'take';
  let open = false;
  for (let b = 0; b < g.B; b++) if (cnt[b] === 3) open = true;
  if (open) return 'handover';
  if (isSafe(g, cnt, edge)) {
    let n = 0;
    for (let e = 0; e < g.E; e++) if (!drawn[e] && isSafe(g, cnt, e)) n++;
    return n <= 8 ? 'count' : 'safe';
  }
  return 'smallest';
}
