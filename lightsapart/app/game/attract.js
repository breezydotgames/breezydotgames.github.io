// The home screen board: a real puzzle solving itself on a group of islands, slowly turning in the sea.
// It only moves while it is on screen, and stays still when animation is off.
import { make } from './maker.js';
import { begin, nextStep, apply } from './rules.js';
import { piece } from './boardview.js';
import { towerArt } from './lighthouse.js';
const GLOW = '<circle class="beam" cx="50" cy="25" r="23"/><circle class="beam" cx="50" cy="25" r="15"/>';
const N = 6, CELL = 100 / N, CODES = ['6E-7', '6M-3', '6E-12', '6M-8', '6E-21', '6M-15'];
const el = (cls, css = {}) => { const d = document.createElement('i'); d.className = cls; for (const k in css) k.startsWith('--') ? d.style.setProperty(k, css[k]) : (d.style[k] = css[k]); return d; };

export function attract(moving, art) {
  const root = document.createElement('div'), spin = el('spin'), top = el('face');
  root.className = 'attract'; root.setAttribute('aria-hidden', 'true');
  const cliffs = Array.from({ length: 6 }, (_, i) => el('cliff' + (i ? '' : ' foam'), { '--z': -0.011 * (6 - i) })); spin.append(...cliffs);
  spin.append(top); root.append(spin);
  let p, s, turn = -38, k = 0, timer = 0, pieces = [];
  const spot = i => ({ left: (i % N) * CELL + '%', top: Math.floor(i / N) * CELL + '%' });
  // Lighthouses stand up on the board. Each one turns back by the board's own angle, so it always faces you.
  const stand = ms => pieces.forEach(q => { q.style.transitionDuration = ms + 'ms'; q.style.transform = `rotateZ(${-turn}deg) rotateX(-54deg)`; });
  const pose = ms => { spin.style.transitionDuration = ms + 'ms'; spin.style.transform = `rotateX(54deg) rotateZ(${turn}deg)`; stand(ms); };
  const step = quiet => {
    const was = [...s.open], st = nextStep(p, s); apply(p, s, st);
    s.open.forEach((o, i) => { if (was[i] && !o && i !== st.place) top.append(el('dt', spot(i))); });
    if (st.place !== undefined) { const q = el('piece' + (quiet ? '' : ' new'), spot(st.place)); q.innerHTML = `<svg viewBox="0 0 100 100">${GLOW}${towerArt(art)}</svg>`; top.append(q); pieces.push(q); stand(0); }
  };
  const fresh = ahead => {
    p = make(CODES[k++ % CODES.length]); s = begin(p); pieces = []; const { reg } = p;
    const art = Array.from({ length: N }, (_, r) => `<path style="fill:var(--r${r})" d="${piece(N, reg, r)}"/>`).join(''), land = el('land'); root.classList.remove('lit');
    [land, ...cliffs].forEach(x => (x.innerHTML = `<svg viewBox="0 0 600 600">${art}</svg>`)); top.replaceChildren(land);
    while (s.queens.length < ahead) step(true);
  };
  fresh(4); pose(0);
  const tick = () => {
    timer = 0; if (!root.isConnected || !moving() || document.hidden) return;
    let wait;
    if (s.queens.length === N) { turn += 90; fresh(0); pose(1100); wait = 1500; } // spin round to a new puzzle
    else { step(false); if (s.queens.length === N) root.classList.add('lit'); wait = s.queens.length === N ? 2600 : 1100; turn += wait / 450; pose(wait); }
    timer = setTimeout(tick, wait);
  };
  const wake = () => { if (!root.isConnected) return document.removeEventListener('visibilitychange', wake); if (!document.hidden && !timer) timer = setTimeout(tick, 500); };
  document.addEventListener('visibilitychange', wake); timer = setTimeout(tick, 900);
  return root;
}
