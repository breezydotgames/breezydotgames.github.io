
// Papo, Titi Carmen, the truck and the scenery: the same low poly models as the Papo videos.
window.W={pal:{ground:'#A9D3CF',main:'#8A5433',second:'#2B2130',accent:'#E8A62E',sky2:'#F1E2BE',furd:'#5E3A28',tan:'#CF9E70',cream:'#F6EDDA',grass:'#84A04A',hill:'#6F9A7C',dirt:'#96693F',water:'#4A93A6',foam:'#D9EEF0',wood:'#B98548',leaf:'#4F7B45',coral:'#CF5B45',robe:'#D9859B',cap:'#86C3DA',titi:'#A9714A',metal:'#8E98A3',stink:'#C4DC3C'}};W.base={...W.pal};W.col=n=>W.pal[n];
// A tiny low poly renderer: flat shaded polygons, sorted back to front.
window.W ||= {};
{
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mid = p => { const m = [0, 0, 0]; for (const v of p) for (let i = 0; i < 3; i++) m[i] += v[i] / p.length; return m; };
let seed = 0;
const out = (ps, c) => ps.map(p => { const n = cross(sub(p[1], p[0]), sub(p[2], p[0])); return { p: dot(n, mid(p)) < 0 ? p.slice().reverse() : p, c, k: hash(++seed) }; });
W.hash = hash;
// Steps time so everything moves like a cheap cartoon.
W.q = t => Math.floor(t * 8 + 1e-4) / 8;
const ICO = {};
W.ball = (c, s = [1, 1, 1], lv = 1, rough = .05) => {
  if (!ICO[lv]) { const g = (1 + Math.sqrt(5)) / 2;
    let v = [[-1, g, 0], [1, g, 0], [-1, -g, 0], [1, -g, 0], [0, -1, g], [0, 1, g], [0, -1, -g], [0, 1, -g], [g, 0, -1], [g, 0, 1], [-g, 0, -1], [-g, 0, 1]].map(norm);
    let f = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let l = 0; l < lv; l++) { const m = {}, h = (a, b) => m[[a, b].sort()] ??= v.push(norm([0, 1, 2].map(i => v[a][i] + v[b][i]))) - 1, g2 = [];
      for (const [a, b, d] of f) { const x = h(a, b), y = h(b, d), z = h(d, a); g2.push([a, x, z], [b, y, x], [d, z, y], [x, y, z]); } f = g2; }
    ICO[lv] = { v, f }; }
  const { v, f } = ICO[lv], w = v.map((p, i) => { const r = 1 + (hash(i + 3) - .5) * 2 * rough; return [p[0] * s[0] * r, p[1] * s[1] * r, p[2] * s[2] * r]; });
  return out(f.map(t => t.map(i => w[i])), c);
};
W.box = (c, w, h, d) => { const x = w / 2, y = h / 2, z = d / 2, q = (a, b, e, g) => [a, b, e, g];
  return out([q([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]), q([-x, -y, -z], [x, -y, -z], [x, y, -z], [-x, y, -z]), q([-x, y, -z], [x, y, -z], [x, y, z], [-x, y, z]),
    q([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]), q([x, -y, -z], [x, y, -z], [x, y, z], [x, -y, z]), q([-x, -y, -z], [-x, y, -z], [-x, y, z], [-x, -y, z])], c); };
// rings: [y, radius] from bottom to top
W.lathe = (c, rings, n = 8) => { const ps = [], cy = (rings[0][0] + rings.at(-1)[0]) / 2, R = rings.map(([y, r]) => Array.from({ length: n }, (_, i) => [Math.cos((i + .5) / n * 6.2832) * r, y - cy, Math.sin((i + .5) / n * 6.2832) * r]));
  for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) ps.push([R[j][i], R[j][(i + 1) % n], R[j + 1][(i + 1) % n], R[j + 1][i]].filter((p, a, l) => a === 0 || Math.hypot(...sub(p, l[a - 1])) > 1e-6));
  ps.push(R[0], R.at(-1)); return W.put(out(ps.filter(p => p.length > 2 && Math.hypot(...cross(sub(p[1], p[0]), sub(p[2], p[0]))) > 1e-9), c), [0, cy, 0]); };
// place: position, turns [x, y, z] in radians, scale
W.put = (ps, p = [0, 0, 0], r = [0, 0, 0], s = 1, more) => {
  const S = typeof s === 'number' ? [s, s, s] : s, [cx, cy, cz] = r.map(Math.cos), [sx, sy, sz] = r.map(Math.sin);
  const f = ([x, y, z]) => { x *= S[0]; y *= S[1]; z *= S[2]; let a = x * cz - y * sz, b = x * sz + y * cz; const e = b * cx - z * sx, g = b * sx + z * cx; return [a * cy + g * sy + p[0], e + p[1], -a * sy + g * cy + p[2]]; };
  return ps.map(q => ({ ...q, p: q.p.map(f), ...(q.g ? { g: f(q.g) } : null), ...more }));
};
W.o = (n, ...ps) => ps.flat().map(q => ({ ...q, o: n }));                       // order inside a thing
W.group = (at, ps, more) => ps.map(q => ({ ...q, g: at, l: 3, ...more }));      // one thing, sorted as a whole
const clip = (p, d) => { const r = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], x = d(a), y = d(b); if (x >= 0) r.push(a); if (x >= 0 !== y >= 0) { const k = x / (x - y); r.push([0, 1, 2].map(j => a[j] + (b[j] - a[j]) * k)); } }); return r; };
const LIGHT = norm([-.55, .8, .62]);
W.draw = (c, f, polys, cam) => {
  const C = {}, rgb = n => C[n] ??= (h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)))(W.col(n)), ink = rgb('second');
  const F = norm(sub(cam.t, cam.p)), R = norm(cross(F, [0, 1, 0])), U = cross(R, F), foc = f.W / 2 / Math.tan((cam.fov ?? 40) * Math.PI / 360), L = [];
  // sky: a coarse sheet of triangles
  if (!cam.clear) { const a = rgb('ground'), b = rgb('sky2'), n = 3, m = 5, P = (i, j) => [(i + (i % n ? (hash(i * 7 + j) - .5) * .6 : 0)) * f.W / n, (j + (j % m ? (hash(i + j * 13) - .5) * .6 : 0)) * f.H * .75 / m];
    c.fillStyle = `rgb(${b})`; c.fillRect(0, 0, f.W, f.H);
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) [[P(i, j), P(i + 1, j), P(i, j + 1)], [P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)]].forEach((t, e) => { const k = Math.min(1, Math.max(0, (j + e * .5) / (m - 1) + (hash(i * 3 + j * 17 + e) - .5) * .16)); poly(c, t, a.map((v, x) => v + (b[x] - v) * k)); }); }
  for (const q of polys) {
    let p = q.p; if (q.w !== undefined) { p = clip(p, v => v[1] - q.w); if (p.length < 3) continue; }
    let n = norm(cross(sub(q.p[1], q.p[0]), sub(q.p[2], q.p[0]))); const m = mid(p), to = sub(m, cam.p);
    if (dot(n, to) > 0) { if (!q.ds) continue; n = n.map(x => -x); }
    let v = p.map(a => { const d = sub(a, cam.p); return [dot(d, R), dot(d, U), dot(d, F)]; }); v = clip(v, a => a[2] - .2); if (v.length < 3) continue;
    const k = q.flat ? 1 : .5 + .5 * Math.max(0, dot(n, LIGHT)) + .1 * n[1] + (q.k - .5) * .13, b = rgb(q.c), s = k < 1 ? Math.min(.8, (1 - k) * .95) : 0, h = k > 1 ? Math.min(.5, k - 1) : 0;
    L.push({ l: q.l ?? 3, g: dot(sub(q.g ?? m, cam.p), F), o: q.o ?? 0, d: dot(to, F), a: q.a ?? 1, s: v.map(a => [f.W / 2 + a[0] / a[2] * foc, f.H * (cam.cy ?? .5) - a[1] / a[2] * foc]), c: b.map((x, i) => x + (ink[i] - x) * s + (255 - x) * h) });
  }
  L.sort((a, b) => a.l - b.l || b.g - a.g || a.o - b.o || b.d - a.d);
  for (const q of L) { c.globalAlpha = q.a; poly(c, q.s, q.c, q.a === 1); } c.globalAlpha = 1;
};
function poly(c, p, col, edge = true) { const s = `rgb(${col.map(x => Math.round(x))})`; c.fillStyle = s; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.fill(); if (edge) { c.strokeStyle = s; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke(); } }
}
window.W ||= {};
{
const { ball, box, lathe, put, o } = W;
W.shadow = (x, z, r, y = .03) => [{ p: Array.from({ length: 6 }, (_, i) => [x + Math.cos(-i / 6 * 6.2832) * r, y, z + Math.sin(-i / 6 * 6.2832) * r * .8]), c: 'second', k: .5, flat: 1, ds: 1, a: .25, l: 2.5 }];
W.hat = () => [...o(1, put(lathe('accent', [[0, .8], [.1, .76]], 6), [0, 0, 0])), ...o(2, lathe('accent', [[.1, .64], [.52, .3]], 6))];
W.towel = (w, h) => [0, 1, 2, 3].map(i => ({ p: [[-w / 2, h / 2 - h * i / 4, 0], [w / 2, h / 2 - h * i / 4, 0], [w / 2, h / 2 - h * (i + 1) / 4, 0], [-w / 2, h / 2 - h * (i + 1) / 4, 0]], c: i % 2 ? 'coral' : 'cream', k: W.hash(i), ds: 1 }));
// the wet towel over a head
const drape = () => { const T = [[-.55, 2.62, .1], [.55, 2.6, .1]], Q = (a, b, d, e, c, k) => ({ p: [a, b, d, e], c, k, ds: 1 }), m = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), F = [[-.9, 2.27, .9], [.88, 2.33, .9]];
  return [Q([-.55, 2.62, -.5], [.55, 2.6, -.5], T[1], T[0], 'cream', .8), Q([-.55, 2.62, -.5], T[0], F[0], [-.98, 1.75, -.3], 'cream', .3), Q([.55, 2.6, -.5], T[1], F[1], [.98, 1.7, -.3], 'cream', .2),
    ...[[0, .5, 'cream'], [.5, .76, 'coral'], [.76, 1, 'cream']].map(([a, b, c], i) => Q(m(T[0], F[0], a), m(T[1], F[1], a), m(T[1], F[1], b), m(T[0], F[0], b), c, .5 + i * .1))]; };
// a stubby limb from a to b, with a blocky paw
const limb = (c, a, b, w) => { const n = [0, 1, 2, 3], C = (p, r) => n.map(i => [p[0] + (i === 0 || i === 3 ? -r : r), p[1], p[2] + (i < 2 ? -r : r)]), A = C(a, w), B = C(b, w * .85); return n.map(i => ({ p: [A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]], c, k: W.hash(i + a[0]), ds: 1 })); };
// d: blink, hat, drape, bust (no legs or tail), hands: [[x, y, z], [x, y, z]]
const beaver = (fur, d = {}) => { const e = d.blink ? .14 : 1, H = d.hands ?? [[-.92, .62, .2], [.92, .62, .2]], R = d.robe;
  return [
    ...(d.bust ? [] : [...o(0, put(box('furd', .72, 1.25, .16), [.62, .42, -.72], [.5, 0, -.85])),
      ...o(1, put(box('furd', .5, .24, .74), [-.38, .12, .22], [0, -.15, 0]), put(box('furd', .5, .24, .74), [.38, .12, .22], [0, .15, 0]))]),
    ...o(2, R ? lathe('robe', [[.1, .98], [.75, .84], [1.42, .44]], 6) : lathe(fur, [[.14, .62], [.72, .88], [1.42, .46]], 6)),
    ...(R ? o(3, put(lathe('cream', [[.66, .9], [.8, .86]], 6))) : o(3, put(ball('tan', [.5, .5, .2], 0, .05), [0, .72, .68]))),
    ...o(4, ...[[-1, H[0]], [1, H[1]]].map(([s, h]) => limb(R ? 'robe' : fur, [s * .5, 1.22, .1], h, .15))),
    ...o(6, put(box('furd', .2, .26, .14), [-.52, 2.4, -.05], [0, 0, .3]), put(box('furd', .2, .26, .14), [.52, 2.4, -.05], [0, 0, -.3])),
    ...o(7, put(ball(fur, [.84, .74, .74], 0, .06), [0, 1.95, 0], [0, .3, 0])),
    ...o(8, put(box('cream', .3, .3, .08), [0, 1.36, .74])), ...o(8.5, put(box('second', .025, .3, .03), [0, 1.36, .78])),
    ...o(9, put(ball('tan', [.52, .3, .36], 0, .04), [0, 1.66, .6], [0, 0, .3])),
    ...o(10, put(box('second', .26, .17, .12), [0, 1.86, .92])),
    ...o(11, put(box('second', .13, .2 * e, .04), [-.36, 2.04, .7]), put(box('second', .17, .25 * e, .04), [.36, 2.06, .7])),
    ...(R ? o(12, put(lathe('cap', [[2.36, .74], [2.54, .8], [2.92, .4]], 6))) : []),
    ...(d.hat ? o(12, put(W.hat(), [0, 2.46, -.04], [-.12, 0, .07])) : []), ...(d.drape ? o(12, drape()) : []),
    ...o(d.up ? 14 : 5, ...H.map(h => put(box(R ? fur : 'furd', .34, .32, .36), h))), ...(d.extra ?? []),
  ]; };
W.at = (ps, p, turn = 0, s = 1, tip = 0, more) => W.group([p[0], p[1] + s, p[2]], put(ps, p, [tip, turn, 0], s), more);
W.papo = d => beaver('main', d);
W.titi = d => beaver('titi', { ...d, robe: 1 });
W.truck = driver => { const wheel = (x, z) => put(lathe('second', [[-.15, .42], [.15, .42]], 6), [x, .4, z], [Math.PI / 2, 0, 0]);
  return [...o(0, wheel(-1.05, -.7), wheel(1.15, -.7)), ...o(1, put(box('second', 3.5, .2, 1.3), [0, .5, 0])), ...o(2, put(box('cream', 1.8, 1.4, 1.5), [-.85, 1.3, 0])), ...o(3, put(box('coral', .14, .9, 1.4), [.16, 1.05, 0])),
    ...(driver ? put(W.papo({ ...driver, bust: 1, hands: [[-.6, 1.2, .5], [.6, 1.2, .5]] }), [.66, .1, 0], [0, .6, 0], .78).map(q => ({ ...q, o: 4 + q.o / 100 })) : []),
    ...o(5, put(box('coral', 1.55, .55, 1.5), [1, .86, 0])), ...o(7, put(box('accent', .06, .22, .26), [1.8, .9, .45])), ...o(8, wheel(-1.05, .72), wheel(1.15, .72))]; };
}
window.W ||= {};
{
const { ball, box, lathe, put, o, hash } = W, WY = -1.6, B = 4.6; W.WY = WY; W.B = B;
const tri = (a, b, d, c, k, l) => ({ p: [a, b, d], c, k, l, ds: 1 });
const sheet = (X, Z, c, l, y) => { const r = []; for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Z.length - 1; j++) { const P = (a, b) => [X[a], y(X[a], Z[b], a, b), Z[b]]; r.push(tri(P(i, j), P(i, j + 1), P(i + 1, j), c, hash(i * 31 + j * 7 + l), l), tri(P(i + 1, j), P(i, j + 1), P(i + 1, j + 1), c, hash(i * 17 + j * 5 + 9), l)); } return r; };
const seq = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const Zs = seq(-15, 15, 8), RX = [B, 8, 12, 22], BX = [[-1, RX.map(x => -x).reverse()], [1, RX]];
const wall = (s, p, k) => { const [a, b, c] = p, u = b.map((v, i) => v - a[i]), v = c.map((w, i) => w - a[i]), nx = u[1] * v[2] - u[2] * v[1]; return { p: nx * s > 0 ? [a, c, b] : p, c: 'dirt', k, l: 2 }; };
const LAND = BX.flatMap(([s, X]) => [...sheet(X, Zs, 'grass', 2, (x, z) => Math.abs(x) > 10 ? (hash(x * 3 + z) - .4) * .5 : 0),
  ...Zs.slice(1).flatMap((z, j) => { const y = Zs[j], a = B - .1 - hash(j) * .15, b = B - .1 - hash(j + 1) * .15; return [wall(s, [[s * B, 0, y], [s * B, 0, z], [s * a, WY - .3, y]], hash(j * 3)), wall(s, [[s * B, 0, z], [s * b, WY - .3, z], [s * a, WY - .3, y]], hash(j * 3 + 1))]; })]);
const HILLS = [[-20, -22, 8, 5], [-9, -26, 8, 5], [3, -25, 9, 5.5], [15, -23, 9, 6.5], [27, -22, 8, 5]].flatMap(([x, z, r, h], i) => put(ball('hill', [r, h, 4], 0, .1), [x, -1.2, z], [0, i, 0]).map(q => ({ ...q, l: i % 2 ? .2 : .1 })));
const tree = (x, z, s) => W.group([x, 1, z], put([...o(0, lathe('furd', [[0, .16], [.8, .14]], 4)), ...o(1, lathe('leaf', [[.6, .9], [1.7, .01]], 4)), ...o(2, lathe('leaf', [[1.3, .65], [2.4, .01]], 4))], [x, 0, z], [0, x, 0], s), { l: 2.8 });
const TREES = [[-9.2, -6, 1.5], [-6.8, -11, 1.7], [-12, -4, 1.3], [7.6, -10, 1.8], [10, -6, 1.5], [5.8, -14, 1.4], [13, -9, 1.6]].flatMap(a => tree(...a));
const CLOUD = [...put(ball('cream', [1.7, .8, .6], 0, .1), [0, 0, 0]), ...put(ball('cream', [1.1, .5, .6], 0, .1), [1.5, -.2, 0])];
W.world = (q, clouds = 1) => [...HILLS, ...(clouds ? [...put(CLOUD, [-9 + q * .1, 9.5, -22], [0, 0, 0], 1.2, { l: .3 }), ...put(CLOUD, [7 + q * .1, 12.5, -22], [0, .4, 0], 1, { l: .3 })] : []),
  ...sheet(seq(-B - .3, B + .3, 5), seq(-15, 15, 10), 'water', 1, (x, z) => WY + .1 * Math.sin(x * 2 + z * 1.7 + q * 2.4)), ...LAND, ...TREES];
// the bridge: th folds it in the middle, sag bends it, drop loses a plank
W.bridge = (th = 0, sag = 0, drop = 0, at = 0) => { const r = [], fr = [], N = 14, H = B + .3, w = 2 * H / N; for (let i = 0; i < N; i++) { const x = -H + (i + .5) * w, s = x < 0 ? -1 : 1, a = H - Math.abs(x);
    const y0 = .1 + hash(i) * .1 - sag * (1 - (x / H) ** 2), px = s * (H - a * Math.cos(th)), py = y0 - a * Math.sin(th);
    r.push(...put(box(i % 3 ? 'wood' : 'dirt', w * .84, .13, 2.9 + hash(i + 7) * .9), [px, i === 9 ? py - drop : py, (hash(i + 3) - .5) * .35], [i === 9 ? drop * .5 : 0, (hash(i + 40) - .5) * .3, s * th + (hash(i + 60) - .5) * .2]));
    for (const [l, z] of [[r, -1.6], [fr, 1.6]]) { const up = [px + s * Math.sin(th) * -1.1, py + 1.1 * Math.cos(th)], j = (hash(i + z * 9) - .5); l.push(...put(box('dirt', w * 1.06, .13, .13), [up[0], up[1] + j * .12, z], [0, 0, s * th + j * .22])); if (i % 3 === 1) l.push(...put(box('wood', .16, 1.25, .16), [(px + up[0]) / 2, (py + up[1]) / 2, z], [0, 0, s * th + j * .3])); } }
  for (const s of [-1, 1]) r.push(...put(box('wood', .34, 2.6, .34), [s * (H + .25), 1.2, -1.7], [0, 0, s * .1])), fr.push(...put(box('wood', .34, 2.2, .34), [s * (H + .25), 1, 1.7], [0, 0, -s * .13]));
  return [...W.group([0, 0, -1.6], r, { w: WY }), ...W.group([0, 0, 3], fr, { w: WY })]; };
// an outdoor shower
W.shower = (x, z, q, on = 1) => W.group([x, 1, z], [...o(0, put(box('cream', 1.7, .14, 1.4), [x, .07, z])), ...o(1, put(box('metal', .13, 3.9, .13), [x - .6, 1.95, z - .3])), ...o(2, put(box('metal', .9, .13, .13), [x - .2, 3.85, z - .3]), put(box('metal', .55, .16, .5), [x + .2, 3.7, z - .3]), put(box('coral', .24, .24, .14), [x - .6, 1.6, z - .2])),
  ...(on ? o(3, ...Array.from({ length: 14 }, (_, i) => { const k = (hash(i) + q * 1.6) % 1; return put(box('foam', .08, .28, .08), [x + .2 + (hash(i + 5) - .5) * .8, 3.5 - k * 3.3, z - .3 + (hash(i + 9) - .5) * .5]); })) : [])]);
W.splash = (x, z, t, n = 26, big = 1) => t < 0 || t > 1.5 ? [] : Array.from({ length: n }, (_, i) => { const a = hash(i) * 6.28, v = (.5 + hash(i + 2) * 1.6) * big, y = WY + (3 + hash(i + 4) * 4) * big * t - 6.5 * t * t; return put(box(i % 3 ? 'foam' : 'water', .3, .3, .3), [x + Math.cos(a) * v * t, y, z + Math.sin(a) * v * t], [i, i + t * 5, 0], .7 + hash(i + 8), { l: 3.5, w: WY }); }).flat();
W.ring = (x, z, r, a = .7) => { const n = 7, p = (k, R) => [x + Math.cos(k / n * 6.2832) * R, WY + .12, z + Math.sin(k / n * 6.2832) * R * .8]; return Array.from({ length: n }, (_, i) => ({ p: [p(i, r), p(i + 1, r), p(i + 1, r * .84), p(i, r * .84)], c: 'foam', k: .5, flat: 1, ds: 1, a, l: 1.5 })); };
}
