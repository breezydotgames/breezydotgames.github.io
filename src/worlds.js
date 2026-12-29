// The breezydot worlds: one low poly sea at six times of day, with a game on each island.
// Build: npx esbuild src/worlds.js --bundle --minify --format=esm --outfile=worlds.js
import { Scene, PerspectiveCamera, WebGLRenderer, Mesh, Group, BufferGeometry, Float32BufferAttribute, MeshLambertMaterial, MeshBasicMaterial, DirectionalLight, HemisphereLight, PointLight, BoxGeometry, CylinderGeometry, IcosahedronGeometry, SphereGeometry, ConeGeometry, PlaneGeometry, CanvasTexture, Color, DoubleSide, PCFSoftShadowMap, TextureLoader, SRGBColorSpace, AdditiveBlending } from 'three';
import './kit.js';
import './cast.js';
import './birds.js';
const W = window.W, hash = W.hash, TAU = Math.PI * 2;
const C = { ink: '#2B2130', cream: '#F6EDDA', main: '#8A5433', furd: '#5E3A28', tan: '#CF9E70', accent: '#E8A62E', second: '#2B2130', titi: '#A9714A', robe: '#D9859B', cap: '#86C3DA', coral: '#CF5B45', wood: '#B98548', dirt: '#96693F', leaf: '#4F7B45', metal: '#8E98A3', grass: '#84A04A', foam: '#D9EEF0', ...window.W.birdPal };
const lerp = (a, b, k) => a + (b - a) * k, cl = x => Math.max(0, Math.min(1, x)), seg = (x, a, b) => cl((x - a) / (b - a)), ease = x => x * x * (3 - 2 * x);
const mat = (c, o) => new MeshLambertMaterial({ color: c, flatShading: true, ...o });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new Mesh(g, typeof m === 'string' ? mat(m) : m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, c, x, y, z) => mesh(new BoxGeometry(w, h, d), c, x, y, z);
const cyl = (a, b, h, n, c, x, y, z) => mesh(new CylinderGeometry(a, b, h, n), c, x, y, z);
const rough = (g, k, s = 0) => { const p = g.attributes.position, seen = {}; for (let i = 0; i < p.count; i++) { const key = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(3)).join(); const j = seen[key] ??= Object.keys(seen).length + 1; p.setXYZ(i, p.getX(i) + (hash(j + s) - .5) * k, p.getY(i) + (hash(j * 3 + s) - .5) * k, p.getZ(i) + (hash(j * 7 + s) - .5) * k); } g.computeVertexNormals(); return g; };
const add = (g, ...o) => (o.length && g.add(...o), g);
const grp = (...o) => add(new Group(), ...o);
/** Papo, Titi Carmen and the truck are the same models as in the game and the videos. */
function cast(polys) {
  const pos = [], col = [], c = new Color();
  for (const q of polys) { const lift = q.o >= 8 && q.o < 12 ? .035 : 0; c.set(C[q.c] || '#f0f').offsetHSL(0, 0, ((q.k ?? .5) - .5) * .05);
    for (let i = 1; i < q.p.length - 1; i++) for (const v of [q.p[0], q.p[i], q.p[i + 1]]) { pos.push(v[0], v[1], v[2] + lift); col.push(c.r, c.g, c.b); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return mesh(g, new MeshLambertMaterial({ vertexColors: true, flatShading: true, side: DoubleSide }));
}
const tree = (x, z, s, c) => { const g = grp(cyl(.09, .12, .5, 5, C.furd, 0, .25, 0), cyl(0, .62, 1.05, 5, c, 0, .95, 0), cyl(0, .46, .9, 5, c, 0, 1.5, 0)); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = x * 3; return g; };
const rock = (x, y, z, s, c) => { const m = mesh(rough(new IcosahedronGeometry(1, 0), .3, x * 9), c, x, y, z); m.scale.set(s, s * .7, s); return m; };
/** An island: a grassy top at height h, earth sides that go under the water. */
function island(rx, rz, h, top, side, n = 11, s = 0) {
  const R = Array.from({ length: n }, (_, i) => .88 + hash(i * 5 + s) * .24), P = (i, k, y) => { const a = (i % n) / n * TAU; return [Math.cos(a) * rx * R[i % n] * k, y, Math.sin(a) * rz * R[i % n] * k]; }, tp = [], sp = [];
  for (let i = 0; i < n; i++) { const a = P(i, 1, h), b = P(i + 1, 1, h), a2 = P(i, .55, h + .04 + hash(i + s) * .05), b2 = P(i + 1, .55, h + .04 + hash((i + 1) % n + s) * .05), d = P(i, 1.12, -.5), e = P(i + 1, 1.12, -.5);
    tp.push(...a, ...a2, ...b, ...b, ...a2, ...b2, ...a2, 0, h + .05, 0, ...b2); sp.push(...a, ...b, ...d, ...b, ...e, ...d); }
  const m = (p, c) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return mesh(g, mat(c, { side: DoubleSide })); };
  return grp(m(tp, top), m(sp, side));
}
function sheet(w, d, nx, nz, colorAt, jitter, basic) {
  const pos = [], col = [], c = new Color(), V = (i, j) => [(i / nx - .5) * w + (i % nx ? (hash(i * 7 + j * 3) - .5) * w / nx * jitter : 0), (j / nz - .5) * d + (j % nz ? (hash(i * 5 + j * 11) - .5) * d / nz * jitter : 0)];
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) [[V(i, j), V(i, j + 1), V(i + 1, j)], [V(i + 1, j), V(i, j + 1), V(i + 1, j + 1)]].forEach((t, e) => { colorAt(c, (j + (e + .5) / 2) / nz, hash(i * 31 + j * 7 + e)); for (const v of t) { pos.push(v[0], 0, v[1]); col.push(c.r, c.g, c.b); } });
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setAttribute('color', new Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return new Mesh(g, new (basic ? MeshBasicMaterial : MeshLambertMaterial)({ vertexColors: true, flatShading: !basic, side: DoubleSide }));
}
const mix = (c, stops, k) => { const x = cl(k) * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(x)); return c.set(stops[i]).lerp(new Color(stops[i + 1]), x - i); };

/* ---------- the six worlds ---------- */
// sky runs top to horizon, sun is where the light stands
export const LOOK = {
  dots: { sky: ['#8CC4CC', '#C4DCCB', '#F4E3BC'], sea: ['#4F9DAE', '#3E8799'], hill: '#7FAA8C', sun: '#FFE9BF', at: [-6, 7, 6], amb: ['#D8EDF0', '#8A9A6A', 1.75], pow: 2.3, grass: '#8FAA50', ink: C.ink },
  mines: { sky: ['#63B3CF', '#A2D3D3', '#E3EBD0'], sea: ['#43A3B4', '#318B9F'], hill: '#7DB08E', sun: '#FFFFFF', at: [-3, 10, 5], amb: ['#E4F3F5', '#B5A67A', 1.7], pow: 2.4, grass: '#E2C98D', ink: C.ink },
  birds: { sky: ['#8FC3D0', '#C9DDC0', '#F3E2B4'], sea: ['#4BA0A8', '#378797'], hill: '#7FA878', sun: '#FFEFC6', at: [4, 8.5, 6], amb: ['#E6EEE2', '#8E9660', 1.7], pow: 2.4, grass: '#84A04A', ink: C.ink },
  span: { sky: ['#86B9C2', '#E3D2A4', '#F3BE7A'], sea: ['#4A93A6', '#39798D'], hill: '#7E9A72', sun: '#FFDCA0', at: [6, 6.5, 6], amb: ['#EBDDC4', '#8B7A55', 1.6], pow: 2.5, grass: '#8D9E46', ink: C.ink },
  lights: { sky: ['#2C325C', '#623B69', '#DB8062'], sea: ['#5C7299', '#465F88'], hill: '#5B4E74', sun: '#FF9E6B', at: [7, 4, 3], amb: ['#B3A3C9', '#6A6786', 2.1], pow: 1.9, grass: '#7D8A55', ink: C.cream },
  quiet: { sky: ['#1E2F47', '#35495D', '#5F7C7D'], sea: ['#3F6672', '#2F5162'], hill: '#45665F', sun: '#B9D2E8', at: [5, 8, 4], amb: ['#86A6BC', '#3C5560', 1.7], pow: 1.5, grass: '#5B7547', ink: C.cream },
};
const MAKE = {
  dots(root, L) {
    const n = 4, s = .92, P = i => (i - (n - 1) / 2) * s, g = new Group(), blue = mat('#2D4D9C'), red = mat('#C4452D'), top = .23;
    g.add(box(n * s + .35, .3, n * s + .35, '#FBF6EA', 0, 0, 0)); g.add(box(n * s + .36, .16, n * s + .36, '#D3C6AD', 0, -.2, 0));
    const line = (x, z, v, m) => { const o = mesh(new BoxGeometry(v ? .13 : s, .13, v ? s : .13), m, P(x) + (v ? 0 : s / 2), top, P(z) + (v ? s / 2 : 0)); g.add(o); return o; };
    const tile = (x, z, m) => { const o = mesh(new BoxGeometry(s * .66, .16, s * .66), m, P(x) + s / 2, top, P(z) + s / 2); g.add(o); return o; };
    [[0, 0, 0, blue], [1, 0, 0, red], [2, 0, 0, blue], [0, 1, 0, red], [1, 1, 0, blue], [0, 2, 0, blue], [2, 2, 0, red], [1, 3, 0, red], [2, 3, 0, blue], [0, 0, 1, red], [1, 0, 1, blue], [2, 0, 1, blue], [3, 1, 1, red], [2, 2, 1, blue], [3, 2, 1, red], [0, 1, 1, blue], [1, 2, 1, red]].forEach(a => line(...a));
    tile(0, 0, blue); tile(1, 0, red); tile(2, 2, red);
    for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) g.add(cyl(.15, .15, .24, 8, C.ink, P(x), top + .03, P(z)));
    const last = line(1, 2, 0, blue), won = tile(1, 1, blue), side = line(2, 1, 1, blue); void side;
    g.position.set(0, 1.55, .1); g.rotation.set(.42, .62, 0, 'YXZ');
    root.add(island(3.1, 2.7, .55, L.grass, '#A77A4B', 11, 2), g, box(.5, 1.3, .5, '#A77A4B', 0, .75, -.5), tree(-2.35, -.9, .8, '#5E8A4C'), tree(2.3, -1.1, 1, '#4F7B45'), rock(2.35, .6, 1.1, .3, '#A9A08C'));
    return h => { const a = ease(seg(h, .1, .5)), b = ease(seg(h, .5, .95)); last.scale.x = Math.max(.001, a); last.position.x = P(1) + s / 2 * a; last.visible = a > .01; won.scale.setScalar(Math.max(.001, b)); won.position.y = top + (1 - b) * .5; won.visible = b > .01; g.rotation.y = .62 + h * .3; };
  },
  mines(root, L) {
    const n = 6, s = .66, P = i => (i - (n - 1) / 2) * s, g = new Group(), num = {}, MAP = ['######', '#122##', '#1.1##', '#211##', '##12##', '######'], up = mat('#D9C79C'), open = mat('#FBF6EA');
    g.add(box(n * s + .4, .3, n * s + .4, '#F7F0E0', 0, 0, 0), box(n * s + .41, .16, n * s + .41, '#C9B88F', 0, -.2, 0));
    const face = (t, c) => num[t] ??= (() => { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d'); x.font = '700 104px Familjen, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = c; x.fillText(t, 64, 70); const m = new CanvasTexture(k); m.colorSpace = SRGBColorSpace; return new MeshBasicMaterial({ map: m, transparent: true }); })();
    let pick; MAP.forEach((r, z) => [...r].forEach((c, x) => { if (c === '#') { const o = mesh(new CylinderGeometry(s * .6, s * .69, .26, 4, 1), up, P(x), .28, P(z)); o.rotation.y = Math.PI / 4; g.add(o); if (x === 4 && z === 3) pick = o; } else { g.add(mesh(new BoxGeometry(s * .95, .04, s * .95), open, P(x), .16, P(z))); if (c !== '.') { const o = new Mesh(new PlaneGeometry(s * .8, s * .8), face(c, { 1: '#2D5BC0', 2: '#2E7D46' }[c])); o.rotation.x = -Math.PI / 2; o.position.set(P(x), .19, P(z)); g.add(o); } } }));
    const flag = (x, z) => { const f = new BufferGeometry(); f.setAttribute('position', new Float32BufferAttribute([0, .98, 0, 0, .52, 0, .52, .75, 0], 3)); f.computeVertexNormals(); const o = grp(cyl(.03, .03, .85, 5, C.ink, 0, .55, 0), mesh(f, mat('#C4352D', { side: DoubleSide })), cyl(.13, .16, .08, 6, C.ink, 0, .15, 0)); o.position.set(P(x), .28, P(z)); o.rotation.y = .6; g.add(o); return o; };
    flag(4, 1); const f2 = flag(4, 3); g.position.set(0, 1.5, .1); g.rotation.set(.42, -.62, 0, 'YXZ');
    const palm = (x, z, k) => { const o = grp(); for (let i = 0; i < 5; i++) o.add(cyl(.1, .13, .46, 5, i % 2 ? '#A77A4B' : '#96693F', i * i * .035, .2 + i * .42, 0)); for (let i = 0; i < 6; i++) { const l = mesh(new ConeGeometry(.2, 1.25, 3), '#4F8A4C'); l.scale.z = .3; l.position.set(.56, 2.15, 0); const a = grp(l); l.position.set(0, -.12, .55); l.rotation.x = Math.PI / 2 + .5; a.position.set(.56, 2.2, 0); a.rotation.y = i / 6 * TAU; o.add(a); } o.position.set(x, .45, z); o.scale.setScalar(k); return o; };
    root.add(island(3.1, 2.7, .5, L.grass, '#CDAE72', 12, 5), g, box(.5, 1.3, .5, '#C2A36A', 0, .7, -.5), palm(-2.5, -1, 1.05), palm(2.1, -1.5, .85), rock(-2.2, .5, 1.2, .3, '#B9AE98'));
    return (h, t) => { const a = ease(seg(h, .15, .6)), b = Math.sin(seg(h, .45, .95) * Math.PI * 2) * .25 * (1 - seg(h, .45, .95)); f2.visible = a > .01; f2.scale.setScalar(Math.max(.001, a)); f2.position.y = .28 + (1 - a) * 1.6; f2.rotation.z = b; g.rotation.y = -.62 + h * .22; void t; void pick; };
  },
  birds(root, L) {
    const X = 2.45, top = 2.7, wire = [], N = 14, cable = mat(C.ink), post = x => { const g = grp(cyl(.15, .2, 2.9, 4, '#A5723D', 0, 1.45, 0), cyl(0, .17, .2, 4, '#B98548', 0, 3, 0), cyl(.21, .21, .13, 4, C.metal, 0, 2.4, 0)); g.position.set(x, .5, 0); return g; };
    for (let i = 0; i < N; i++) { const o = mesh(new BoxGeometry(1, .075, .075), cable); wire.push(o); root.add(o); }
    // where the wire is, given how far it hangs
    const Y = (x, s) => top - s * (1 - (x / X) ** 2), flock = [['Blue jay', -1.42, .6], ['Duck', -.2, .82], ['Robin', 1.02, .58], ['Canary', 1.72, .4]].map(([n, x, k]) => { const o = cast(W.BIRDS[n](1)); o.scale.setScalar(k); root.add(o); return { o, x, k }; });
    const late = cast(W.BIRDS.Pigeon(1)); late.scale.setScalar(.66); root.add(late);
    root.add(island(3.5, 2.6, .55, L.grass, '#96693F', 12, 4), post(-X - .1), post(X + .1), tree(-2.5, -1.3, .95, '#5E8A4C'), tree(2.75, -1.2, 1.15, '#4F7B45'), tree(1.5, -1.6, .8, '#5C7F42'), rock(-.9, .6, 1.4, .26, '#A9A08C'));
    return (h, t) => { const fall = seg(h, .1, .55), hit = seg(h, .55, 1), bob = Math.sin(hit * Math.PI * 3) * (1 - hit), s = .85 + (hit > 0 ? .3 * ease(cl(hit * 3)) + bob * .16 : 0);
      for (let i = 0; i < N; i++) { const a = -X + i / N * X * 2, b = a + X * 2 / N, p = Y(a, s), q = Y(b, s), o = wire[i]; o.position.set((a + b) / 2, (p + q) / 2, 0); o.scale.x = Math.hypot(b - a, q - p) + .03; o.rotation.z = Math.atan2(q - p, b - a); }
      const push = ease(cl(hit * 3)) * .1; for (const f of flock) { const x = f.x + (f.x > .3 ? push : -push); f.o.position.set(x, Y(x, s) + f.k * .98 + Math.sin(t * 2 + f.x * 3) * .012, 0); f.o.rotation.z = -(x / X) * s * .42; f.o.rotation.y = -f.x * .12; }
      late.visible = fall > .01; late.position.set(.42, lerp(7.6, Y(.42, s) + 1.62, fall * fall), .1); late.rotation.z = (1 - fall) * .5 + bob * .12; };
  },
  span(root, L) {
    const bank = (x, s) => { const g = island(2.5, 3, 1.5, L.grass, '#96693F', 9, s); g.position.set(x, 0, -.3); return g; }, steel = '#4A4652', y = 1.62, H = 1.95;
    const deck = grp(); for (let i = 0; i < 9; i++) deck.add(box(.4, .12, 1.25, i % 3 ? C.wood : '#A5723D', -1.76 + i * .44, y, .3));
    const beam = (a, b, z, c = steel) => { const dx = b[0] - a[0], dy = b[1] - a[1], o = box(Math.hypot(dx, dy) + .05, .12, .12, c, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z); o.rotation.z = Math.atan2(dy, dx); return o; };
    for (const z of [-.36, .96]) { const T = [[-H, y], [-.98, y + 1], [0, y], [.98, y + 1], [H, y]]; for (let i = 0; i < 4; i++) deck.add(beam(T[i], T[i + 1], z)); deck.add(beam(T[1], T[3], z), beam(T[0], T[4], z)); for (const p of T) deck.add(mesh(new IcosahedronGeometry(.11, 0), C.accent, p[0], p[1], z)); }
    const truck = cast(W.truck({ hat: 1 })), titi = cast(W.titi({})), t = grp(truck); truck.scale.setScalar(.62); titi.scale.setScalar(.56); titi.position.set(3.05, 1.56, .75); titi.rotation.y = -.5;
    const post = grp(box(.09, 1.9, .09, C.metal, 0, .95, 0), box(.5, .09, .09, C.metal, .2, 1.86, 0), box(.3, .1, .3, C.metal, .42, 1.8, 0), box(1, .08, .9, C.cream, .3, .04, .1)); post.position.set(3.35, 1.56, -.75);
    root.add(bank(-4.05, 3), bank(4.05, 8), deck, t, titi, post, tree(-3.9, -1.6, .95, '#5C7F42').translateY(1.5), tree(4.4, -1.7, 1.1, '#4F7B45').translateY(1.5), tree(-4.9, -.2, .8, '#4F7B45').translateY(1.5));
    return h => { const k = ease(seg(h, 0, 1)), x = lerp(-2.55, .15, k); t.position.set(x, y + (Math.abs(x) < 1.95 ? .04 : .0) - .02, .3); };
  },
  lights(root, L, lamp) {
    const tower = k => { const g = grp(cyl(.5, .62, .34, 8, '#8B8698', 0, .17, 0)); for (let i = 0; i < 4; i++) g.add(cyl(.4 - i * .035, .435 - i * .035, .46, 8, i % 2 ? '#F6EDDA' : '#C4452D', 0, .57 + i * .46, 0)); const glow = new MeshBasicMaterial({ color: '#FFD98A' }); g.add(cyl(.4, .4, .08, 8, C.ink, 0, 2.23, 0), mesh(new CylinderGeometry(.2, .2, .36, 6), glow, 0, 2.45, 0), cyl(0, .36, .34, 8, '#C4452D', 0, 2.8, 0)); g.scale.setScalar(k); g.glow = glow; return g; };
    const tile = (x, z, c, s, r) => { const o = island(r, r * .9, .42, c, '#6B5A62', 7, s); o.position.set(x, 0, z); return o; };
    const A = [[-1.75, .75, '#E0B04E', 1, 1.15, .62], [1.85, 1.15, '#5E8FBE', 4, 1.1, .6], [.1, -.75, '#8FAE5D', 7, 1.45, 1.22], [-2.6, -1.9, '#A982B4', 9, 1.05, .55], [2.75, -1.6, '#D9775A', 12, 1.15, .6]], tw = [];
    for (const [x, z, c, s, r, k] of A) { const o = tower(k); o.position.set(x, .44, z); tw.push(o); root.add(tile(x, z, c, s, r), o); }
    const beams = [0, Math.PI].map(a => { const cg = new ConeGeometry(.75, 7, 8, 1, true), cc = []; for (let i = 0; i < cg.attributes.position.count; i++) { const k = cg.attributes.position.getY(i) > 0 ? 1 : 0; cc.push(k, k * .86, k * .58); } cg.setAttribute('color', new Float32BufferAttribute(cc, 3)); const b = new Mesh(cg, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, side: DoubleSide })); b.rotation.z = -Math.PI / 2; b.position.x = -3.5; const g = grp(b); g.rotation.y = a; return g; }), head = grp(...beams); head.position.set(.1, .44 + 2.45 * 1.22, -.75); root.add(head);
    lamp.color.set('#FFC46B'); lamp.position.set(.1, 3.6, .3); lamp.distance = 14; const off = new Color('#5A5560'), on = new Color('#FFE3A3');
    return h => { tw.forEach((o, i) => o.glow.color.copy(off).lerp(on, i === 2 ? .25 + .75 * seg(h, 0, .3) : seg(h, .25 + i * .12, .4 + i * .12))); beams.forEach(b => (b.children[0].material.opacity = .24 * seg(h, .05, .4))); head.rotation.y = -.55 + h * 1.1; lamp.intensity = 26 * seg(h, 0, .5); };
  },
  quiet(root, L, lamp) {
    const g = grp(), w = 3.5, win = [], room = 1, art = new TextureLoader().load(new URL('./img/guests-mini.webp', import.meta.url).href, () => dispatchEvent(new Event('scroll'))); art.colorSpace = SRGBColorSpace; g.add(box(w, 2.9, 1.7, '#8C4744', 0, 1.45, 0), box(w + .3, .16, 2, '#5B2E30', 0, 2.95, 0), box(w + .2, .2, 1.9, '#3C2A33', 0, .1, 0));
    const roof = mesh(new CylinderGeometry(1.55, 2.62, .85, 4, 1), '#A8473A', 0, 3.42, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = .62; g.add(roof, box(.36, .9, .36, '#8A4A48', -1.05, 3.8, -.1));
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) { const m = new MeshBasicMaterial({ color: '#FFC861' }), x = (i - 1) * 1.08, y = 1.02 + r * 1.12; if (!r && i === 1) { g.add(box(.62, 1.1, .1, '#3A2230', 0, .62, .86), mesh(new IcosahedronGeometry(.05, 0), C.accent, .2, .62, .93)); continue; }
      g.add(box(.76 * room, .8, .06, '#F1DFB8', x, y, .86)); const o = mesh(new PlaneGeometry(.62, .66), m, x, y, .9); o.castShadow = o.receiveShadow = false; g.add(o, box(.84, .1, .14, '#C98B6B', x, y - .42, .92)); const guest = [1, 0].map(row => { const t = new PlaneGeometry(.84, .84), uv = t.attributes.uv, k = win.length; for (let j = 0; j < uv.count; j++) uv.setXY(j, (k + uv.getX(j)) / 5, (row + uv.getY(j)) / 2); const q = new Mesh(t, new MeshBasicMaterial({ map: art, transparent: true })); q.position.set(x, y + .07, .915); g.add(q); return q; }); m.guest = guest; win.push(m); }
    g.position.set(0, .56, -.3); g.rotation.y = -.34;
    const moon = new Mesh(rough(new IcosahedronGeometry(.85, 1), .08, 3), new MeshBasicMaterial({ color: '#F3E3B4' })); moon.position.set(2.7, 7.5, -14); moon.name = 'moon'; root.add(moon);
    root.add(island(3.2, 2.6, .55, L.grass, '#5A4038', 11, 6), g, tree(-2.55, -.6, 1.25, '#25493F'), tree(2.6, -.9, 1.45, '#1F4038'), tree(2.35, .8, .8, '#2B5245'), rock(-2.1, .58, 1.3, .28, '#56646A'));
    lamp.color.set('#FFB650'); lamp.position.set(.6, 1.9, 2.6); lamp.distance = 8; const lit = new Color('#FFC861'), dark = new Color('#26313F'), order = [3, 0, 4, 1, 2];
    return h => { let n = 0; win.forEach((m, i) => { const k = 1 - seg(h, .08 + order[i] * .16, .13 + order[i] * .16); m.color.copy(dark).lerp(lit, k); m.guest[0].visible = k > .5; m.guest[1].visible = k <= .5; n += k; }); lamp.intensity = 2.6 * n; g.rotation.y = -.34 + h * .22; };
  },
};
function world(id) {
  const L = LOOK[id], S = new Scene(), root = new Group(), lamp = new PointLight('#fff', 0, 10), sun = new DirectionalLight(L.sun, L.pow);
  sun.position.set(...L.at).multiplyScalar(1.6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -.0012; sun.shadow.normalBias = .03; sun.shadow.radius = 3; Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 40 });
  S.add(sun, new HemisphereLight(...L.amb), lamp, root);
  const sky = sheet(120, 46, 26, 9, (c, k, j) => { mix(c, L.sky, k + (j - .5) * .13); }, .75, 1); sky.rotation.x = Math.PI / 2; sky.position.set(0, 19, -46); S.add(sky);
  const sea = sheet(120, 60, 44, 26, (c, k, j) => { mix(c, [L.sky[2], L.sea[0], L.sea[1], L.sea[1]], .16 + k * .9); c.offsetHSL(0, 0, (j - .5) * .045); }, .8); sea.position.set(0, 0, -16); sea.receiveShadow = true; S.add(sea);
  const base = sea.geometry.attributes.position.array.slice();
  const far = new Color(L.hill).lerp(new Color(L.sky[2]), .35); for (let i = 0; i < 15; i++) { const x = (i - 7) * 7.2 + (hash(i) - .5) * 4, m = mesh(rough(new IcosahedronGeometry(1, 1), .22, i), new MeshLambertMaterial({ color: i % 2 ? L.hill : far, flatShading: true }), x, -.6, -34 - hash(i + 4) * 7); m.scale.set(5 + hash(i + 2) * 3, 2.4 + hash(i + 9) * 3.6, 3); m.castShadow = false; S.add(m); }
  if (id === 'quiet' || id === 'lights') { const pos = [], n = id === 'quiet' ? 110 : 40; for (let i = 0; i < n; i++) { const x = (hash(i) - .5) * 80, y = 9 + hash(i + 50) * 26, r = .06 + hash(i + 90) * .1; pos.push(x - r, y, -44, x + r, y, -44, x, y + r * 1.8, -44); } const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); S.add(new Mesh(g, new MeshBasicMaterial({ color: '#F6EDDA', side: DoubleSide }))); }
  else for (let i = 0; i < 4; i++) { const c = grp(mesh(rough(new IcosahedronGeometry(1, 1), .2, i), '#FBF4E6'), mesh(rough(new IcosahedronGeometry(.7, 1), .15, i + 5), '#FBF4E6', 1.1, -.12, 0)); c.children.forEach(m => (m.castShadow = m.receiveShadow = false)); c.scale.set(1.9, .75, 1); c.position.set([-9, 7, 19, -21][i], [10.5, 13, 9.5, 14][i], -26); S.add(c); }
  const act = MAKE[id](root, L, lamp);
  return { S, sun, lamp, root, look: L, pose(h, t, turn) {
    act(h, t); root.rotation.y = turn; const p = sea.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.array[i * 3 + 1] = Math.sin(base[i * 3] * .9 + base[i * 3 + 2] * .7 + t * 1.5) * .055; p.needsUpdate = true; } };
}
/** Frames the world for any shape of window: narrow ones step back so the island always fits. shift moves it sideways. */
function frame(cam, w, h, shift = 0, wide = 5, low = 3.05) {
  const a = w / h, need = wide / a, tall = Math.max(8.6, need); cam.aspect = a; cam.fov = 2 * Math.atan(tall / 2 / 15.5) * 180 / Math.PI; cam.position.set(0, 5.6, 15); cam.lookAt(0, low, 0);
  if (shift) cam.setViewOffset(w, h, -shift * w, 0, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
}
/** Draws one world into each element. els: [{ el, id, shift, wide }]. Only moves while something is happening. */
export function start(canvas, els, { hover = true } = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)'); let r; try { r = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.shadowMap.autoUpdate = false; r.outputColorSpace = SRGBColorSpace; r.setScissorTest(true); r.autoClear = true;
  const cam = new PerspectiveCamera(30, 1, .5, 130), I = els.map(e => ({ ...e, W: world(e.id), h: 0, to: 0, turn: 0, aim: 0, t: 0 })); let raf = 0, last = 0, W0 = 0, H0 = 0;
  const size = () => { const b = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W0 = b.width; H0 = b.height; r.setPixelRatio(d); r.setSize(W0, H0, false); wake(); };
  function draw(now) {
    raf = 0; const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const cb = canvas.getBoundingClientRect(); let busy = false;
    for (const i of I) {
      const b = i.el.getBoundingClientRect(), x = b.left - cb.left, y = b.top - cb.top; const slow = i.to ? 1.7 : 1.1;
      if (still.matches) { i.h = i.to; i.turn = 0; } else { i.h += Math.sign(i.to - i.h) * Math.min(Math.abs(i.to - i.h), dt / slow); i.turn += (i.aim - i.turn) * Math.min(1, dt * 5); i.t += dt * (i.to || i.h ? 1 : 0); }
      if (Math.abs(i.to - i.h) > .001 || Math.abs(i.aim - i.turn) > .001 || (i.to && !still.matches) || Math.abs(b.width - (i.w || 0)) > .5) busy = true; i.w = b.width;
      if (b.bottom < -innerHeight * .6 || b.top > innerHeight * 1.6 || b.width < 2) continue;
      i.W.pose(i.h, i.t, i.turn); if (i.shift) { const m = i.W.root.getObjectByName('moon'); if (m) m.visible = innerWidth > 860; } // it would sit behind the title on a phone
      frame(cam, b.width, b.height, innerWidth > 860 ? i.shift : 0, i.wide, i.low); r.shadowMap.needsUpdate = true; r.setViewport(x, H0 - y - b.height, b.width, b.height); r.setScissor(x, H0 - y - b.height, b.width, b.height); r.render(i.W.S, cam);
    }
    if (busy) wake();
  }
  const wake = () => { raf ||= requestAnimationFrame(draw); };
  const play = (n, on) => { I[n].to = on ? 1 : 0; if (!on) I[n].aim = 0; last = performance.now(); wake(); };
  if (hover) I.forEach((i, n) => i.el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const b = i.el.getBoundingClientRect(); i.aim = ((e.clientX - b.left) / b.width - .5) * .5; wake(); }));
  new ResizeObserver(size).observe(canvas); addEventListener('scroll', wake, { passive: true }); size();
  return { play, wake, I, redraw() { draw(performance.now()); } };
}
