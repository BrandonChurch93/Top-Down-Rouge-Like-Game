import type { WorldPainter } from '../../contracts/world';
import { enemyCardNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';

export const TOAD_STOP = 'toad.plainSplash';
export const splashTicks = ticksOf(enemyCardNumber('Lingering Bile, LA3 Flanker, Skirmisher and Sapper', 'Recovery', 'duration_s'));

// A rejected deposit gets only a broken, low spray. Never give it the
// closed rim, bright bubbles or inward clock of the damaging pool.
export const plainSplash: WorldPainter = (it, sink) => {
  const { x, y, size: r, t } = it;
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const p = it.flags & FLAG.reduceMotion ? .6 : t;
  const alpha = 1 - t*t;
  sink.add('disc', x, y, r * (1.5 - p), .44*r, 0, 0x312e19, .75*alpha);
  for (const side of [-1, 1]) {
    const u = x + side * r * (.62 + 1.12*p);
    const v = y - r * (side > 0 ? 3 : 2) * p * (1-p);
    const turn = side * (p - .5);
    sink.add('disc', u, v, .68*r, .43*r, turn, 0x302910, alpha);
    sink.add('disc', u, v, .49*r, .24*r, turn, 0xa6a05a, alpha);
  }
};
