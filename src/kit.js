// A tiny low poly renderer: flat shaded polygons, sorted back to front.
window.W ||= {};
{
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = a => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mid = p => { const m = [0, 0, 0]; for (const v of p) for (let i = 0; i < 3; i++) m[i] += v[i] / p.length; return m; };
const out = (ps, c) => ps.map((p, i) => { const n = cross(sub(p[1], p[0]), sub(p[2], p[0])); return { p: dot(n, mid(p)) < 0 ? p.slice().reverse() : p, c, k: hash(i * 7 + ps.length * 13 + 1) }; });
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
  { const a = rgb('ground'), b = rgb('sky2'), n = 3, m = 5, P = (i, j) => [(i + (i % n ? (hash(i * 7 + j) - .5) * .6 : 0)) * f.W / n, (j + (j % m ? (hash(i + j * 13) - .5) * .6 : 0)) * f.H * .75 / m];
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
// one scene: shot(q) gives { polys, cam }
W.shot = (kit, el, shot, label) => { const bg = FX.backdrop(kit, { into: el, flat: 'var(--ground)', label }), p = bg.paint((c, d, f) => { const s = shot(d.q); W.draw(c, f, s.polys, s.cam); }); return t => p({ q: W.q(t) }); };
}
