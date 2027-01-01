// The home screen board: a real game between two computer players on a tilted, slowly turning board.
// It only moves while it is on screen, and stays still when animation is off.
import { newGame, play, isOver } from './board.js';
import { LEVELS, chooseMove } from './ai.js';
const N = 4, CELL = 25; // percent of the board per box
const el = (cls, css) => { const d = document.createElement('i'); d.className = cls; Object.assign(d.style, css); return d; };

export function attract(moving) {
  const root = document.createElement('div'), spin = el('spin'), top = el('face');
  root.className = 'attract'; root.setAttribute('aria-hidden', 'true');
  for (let i = 0; i < 7; i++) spin.append(el('slab', {}));
  [...spin.children].forEach((x, i) => x.style.setProperty('--z', -0.012 * (i + 1)));
  spin.append(top); root.append(spin);
  let s, turn = -38, seed = 11, timer = 0;
  const place = (res, quiet) => {
    const e = s.g.edges[res.edge], flat = e.dir === 'h';
    const line = el(`ln ${flat ? 'h' : 'v'} c${res.player}${quiet ? '' : ' new'}`, { left: e.c * CELL + '%', top: e.r * CELL + '%' }); top.append(line);
    for (const b of res.taken) top.append(el(`bx c${res.player}${quiet ? '' : ' new'}`, { left: s.g.boxes[b].c * CELL + '%', top: s.g.boxes[b].r * CELL + '%' }));
  };
  const step = quiet => { const res = play(s, chooseMove(s, LEVELS[s.turn ? 3 : 2], seed * 100 + s.moves.length)); place(res, quiet); return res; };
  const fresh = ahead => { seed++; s = newGame({ rows: N, cols: N, first: seed % 2 }); top.replaceChildren(); for (let r = 0; r <= N; r++) for (let c = 0; c <= N; c++) top.append(el('dt', { left: c * CELL + '%', top: r * CELL + '%' })); while (s.moves.length < ahead) step(true); };
  const pose = ms => { spin.style.transitionDuration = ms + 'ms'; spin.style.transform = `rotateX(54deg) rotateZ(${turn}deg)`; };
  fresh(27); pose(0);
  const tick = () => {
    timer = 0; if (!root.isConnected || !moving() || document.hidden) return;
    let wait;
    if (isOver(s)) { turn += 90; pose(1100); fresh(0); wait = 1300; } // spin round to a new game
    else { wait = step(false).taken.length ? 420 : 900; turn += wait / 450; pose(wait); }
    timer = setTimeout(tick, wait);
  };
  const wake = () => { if (!root.isConnected) return document.removeEventListener('visibilitychange', wake); if (!document.hidden && !timer) timer = setTimeout(tick, 500); };
  document.addEventListener('visibilitychange', wake); timer = setTimeout(tick, 900);
  return root;
}
