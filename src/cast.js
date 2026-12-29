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
