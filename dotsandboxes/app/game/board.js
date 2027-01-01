// Rules of Dots and Boxes on any grid of cells, including shapes with cells missing.
export const SHAPES = {
  square: () => true,
  cross: (r, c, R, C) => { const a = R > 4 ? Math.floor(R / 3) : 1, b = C > 4 ? Math.floor(C / 3) : 1; return !((r < a || r >= R - a) && (c < b || c >= C - b)); },
  ring: (r, c, R, C) => { const a = Math.floor((R - 1) / 2), b = Math.floor((C - 1) / 2); return !(r >= a && r < R - a && c >= b && c < C - b); },
  steps: (r, c, R, C) => r + c >= Math.floor(Math.min(R, C) / 2) - 1 && r + c <= R + C - 1 - Math.floor(Math.min(R, C) / 2),
};
const cache = new Map();

export function makeGeometry(R, C, shape = 'square') {
  const key = `${R}x${C}:${shape}`;
  if (cache.has(key)) return cache.get(key);
  const inside = (r, c) => r >= 0 && c >= 0 && r < R && c < C && SHAPES[shape](r, c, R, C);
  const edges = [], boxes = [], edgeId = new Map(), boxId = new Map(), dots = new Map();
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (inside(r, c)) {
    boxId.set(`${r},${c}`, boxes.length);
    boxes.push({ r, c, edges: [] });
  }
  const add = (dir, r, c, a, b) => {
    const near = [a, b].filter(k => boxId.has(k)).map(k => boxId.get(k));
    if (!near.length) return;
    const id = edges.length;
    edges.push({ dir, r, c, boxes: near });
    edgeId.set(`${dir}${r},${c}`, id);
    near.forEach(b2 => boxes[b2].edges.push(id));
    dots.set(`${r},${c}`, { r, c });
    const end = dir === 'h' ? { r, c: c + 1 } : { r: r + 1, c };
    dots.set(`${end.r},${end.c}`, end);
  };
  for (let r = 0; r <= R; r++) for (let c = 0; c < C; c++) add('h', r, c, `${r - 1},${c}`, `${r},${c}`);
  for (let r = 0; r < R; r++) for (let c = 0; c <= C; c++) add('v', r, c, `${r},${c - 1}`, `${r},${c}`);
  const g = {
    key, R, C, shape, edges, boxes, edgeId, dots: [...dots.values()],
    E: edges.length, B: boxes.length,
    eb: edges.map(e => e.boxes), be: boxes.map(b => b.edges),
  };
  cache.set(key, g);
  return g;
}

export function newGame({ rows, cols, shape = 'square', players = 2, first = 0, drawn = [] }) {
  const g = makeGeometry(rows, cols, shape);
  const s = {
    g, rows, cols, shape, players, first, start: [...drawn],
    drawn: new Uint8Array(g.E), cnt: new Uint8Array(g.B), owner: new Int8Array(g.B).fill(-1),
    by: new Int8Array(g.E).fill(-1), scores: new Array(players).fill(0), turn: first, left: g.E, moves: [],
  };
  for (const e of drawn) {
    if (!Number.isInteger(e) || e < 0 || e >= g.E || s.drawn[e]) throw new Error('Bad starting line');
    s.drawn[e] = 1; s.left--;
    for (const b of g.eb[e]) if (++s.cnt[b] === 4) throw new Error('A starting patch is already closed');
  }
  return s;
}
export const isOver = s => s.left === 0;
export const isLegal = (s, e) => Number.isInteger(e) && e >= 0 && e < s.g.E && !s.drawn[e];

export function play(s, e) {
  if (!isLegal(s, e)) throw new Error('Illegal move ' + e);
  const player = s.turn, taken = [];
  s.drawn[e] = 1; s.by[e] = player; s.left--;
  for (const b of s.g.eb[e]) if (++s.cnt[b] === 4) { s.owner[b] = player; s.scores[player]++; taken.push(b); }
  if (!taken.length) s.turn = (player + 1) % s.players;
  s.moves.push(e);
  return { edge: e, player, taken, again: taken.length > 0 && s.left > 0 };
}
export function undo(s) {
  if (!s.moves.length) return null;
  const e = s.moves.pop(), player = s.by[e];
  for (const b of s.g.eb[e]) { if (s.cnt[b]-- === 4) { s.owner[b] = -1; s.scores[player]--; } }
  s.drawn[e] = 0; s.by[e] = -1; s.left++; s.turn = player;
  return e;
}
export const legalMoves = s => { const m = []; for (let e = 0; e < s.g.E; e++) if (!s.drawn[e]) m.push(e); return m; };

export function winners(s) {
  const top = Math.max(...s.scores);
  return s.scores.map((v, i) => (v === top ? i : -1)).filter(i => i >= 0);
}
export const pack = s => ({ rows: s.rows, cols: s.cols, shape: s.shape, players: s.players, first: s.first, start: s.start, moves: [...s.moves] });
export function unpack(d) {
  const s = newGame({ ...d, drawn: d.start || [] });
  for (const m of d.moves) play(s, m);
  return s;
}
