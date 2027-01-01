// Exact solver. value = (patches the mover still wins) - (patches the other side still wins),
// with both sides playing perfectly. The table is indexed by the set of undrawn lines.
export const MAX_EXACT = 20;
const EMPTY = 127;
const pop = x => { x -= (x >>> 1) & 0x55555555; x = (x & 0x33333333) + ((x >>> 2) & 0x33333333); return Math.imul((x + (x >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24; };

export function makeSolver(g, drawn) {
  const ids = [], bit = new Int32Array(g.E).fill(-1);
  for (let e = 0; e < g.E; e++) if (!drawn[e]) { bit[e] = ids.length; ids.push(e); }
  const N = ids.length;
  if (N > MAX_EXACT) throw new Error('Too many lines left to solve exactly');
  const table = new Int8Array(1 << N).fill(EMPTY);
  const masks = [];
  const boxAt = new Map();
  g.be.forEach((list, b) => {
    let m = 0;
    for (const e of list) if (bit[e] >= 0) m |= 1 << bit[e];
    if (m) { boxAt.set(b, masks.length); masks.push(m); }
  });
  const M = masks.length;
  const A = new Int32Array(N).fill(0), B = new Int32Array(N).fill(0); // box masks on each side of a line
  ids.forEach((e, i) => { const m = g.eb[e].map(b => masks[boxAt.get(b)]); A[i] = m[0]; B[i] = m[1] || 0; });
  let nodes = 0;

  const after = (rem, i) => { // value to the mover of drawing line i
    const next = rem & ~(1 << i);
    const k = ((next & A[i]) === 0 ? 1 : 0) + (B[i] && (next & B[i]) === 0 ? 1 : 0);
    return k ? k + value(next) : 0 - value(next);
  };
  function value(rem) {
    if (rem === 0) return 0;
    const known = table[rem];
    if (known !== EMPTY) return known;
    nodes++;
    let best = -100, chainEnds = false;
    for (let b = 0; b < M; b++) {
      const open = rem & masks[b];
      if (open === 0 || (open & (open - 1))) continue; // not exactly one line missing
      const i = 31 - Math.clz32(open);
      const other = A[i] === masks[b] ? B[i] : A[i];
      const otherOpen = other ? rem & other : 0;
      if (other && pop(otherOpen) === 2) { // end of a chain: take it, or hand over the last two
        chainEnds = true;
        const f = 31 - Math.clz32(otherOpen & ~open);
        best = Math.max(best, after(rem, i), after(rem, f));
      } else { // a free patch is always worth taking
        best = after(rem, i);
        chainEnds = true;
        break;
      }
    }
    if (!chainEnds) for (let m = rem; m; m &= m - 1) {
      const v = after(rem, 31 - Math.clz32(m & -m));
      if (v > best) best = v;
    }
    table[rem] = best;
    return best;
  }
  const maskOf = d => { let r = 0; for (let i = 0; i < N; i++) if (!d[ids[i]]) r |= 1 << i; return r; };
  return {
    size: N,
    value: d => value(maskOf(d)),
    /** Every legal line with its exact value to the mover, best first. */
    moves: d => {
      const rem = maskOf(d), out = [];
      for (let i = 0; i < N; i++) if (rem & (1 << i)) out.push({ edge: ids[i], value: after(rem, i) });
      return out.sort((x, y) => y.value - x.value || x.edge - y.edge);
    },
    get nodes() { return nodes; },
  };
}
