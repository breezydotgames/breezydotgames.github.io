// The jobs the background worker can do. Also imported directly as the fallback.
import { unpack, play, newGame } from './board.js';
import { chooseMove, advise, levelById } from './ai.js';
import { makeSolver } from './solver.js';
import { dailyPuzzle, endlessPuzzle } from './puzzles.js';

/** Finds the player's costliest line near the end, where every position can be solved exactly. */
export function turningPoint(d, me = 0) {
  const s = newGame({ ...d, drawn: d.start || [] }); let worst = null;
  d.moves.forEach((edge, i) => {
    if (s.turn === me && s.left <= 18) {
      const list = makeSolver(s.g, s.drawn).moves(s.drawn), mine = list.find(m => m.edge === edge), loss = (list[0].value - mine.value) / 2;
      if (loss > 0 && (!worst || loss > worst.loss)) worst = { at: i, edge, better: list[0].edge, loss };
    }
    play(s, edge);
  });
  return worst;
}
export function handle(type, a) {
  if (type === 'move') return chooseMove(unpack(a.game), levelById(a.level), a.seed);
  if (type === 'advise') return advise(unpack(a.game));
  if (type === 'daily') return dailyPuzzle(a.key);
  if (type === 'endless') return endlessPuzzle(a.n);
  if (type === 'review') return turningPoint(a.game);
  throw new Error('Unknown job');
}
