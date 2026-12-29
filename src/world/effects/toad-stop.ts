import type { WorldPainter, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { enemyCardNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';

const spray = 'floor-la3/pool_1';
const flecks = 'floor-la3/pool_3';

export const TOAD_STOP = 'toad.plainSplash';
export const splashTicks = ticksOf(enemyCardNumber('Lingering Bile, LA3 Flanker, Skirmisher and Sapper', 'Recovery', 'duration_s'));

// A rejected deposit gets only a broken, low spray. Never give it the
// closed rim, bright bubbles or inward clock of the damaging pool.
export const plainSplash: WorldPainter = (it, sink: WorldSink & Pick<PictureSink, 'part'>) => {
  const { x, y, size: r, t } = it;
  if (!(r > 0 && t >= 0 && t < 1)) return;
  const p = it.flags & FLAG.reduceMotion ? .6 : t;
  const alpha = 1 - t*t;
  const crest = sink.part && frameInfo(spray), foot = sink.part && frameInfo(flecks);
  const painted = crest?.w === 289 && crest.h === 186 && foot?.w === 282 && foot.h === 169;
  if (!painted) sink.add('disc', x, y, r * (1.5 - p), .44*r, 0, 0x312e19, .75*alpha);
  for (const side of [-1, 1]) {
    const u = x + side * r * (.62 + 1.12*p);
    const v = y - r * (side > 0 ? 3 : 2) * p * (1-p);
    const turn = side * (p - .5);
    if (painted && sink.part) {
      // Only the torn waterlines, never a whole pool. A low fleck falls
      // short on each side, leaving open ground at the point of contact.
      const near = x + side*r*(.46 - .12*p);
      sink.part(flecks, near, y, side*foot.w*.54*r/84, foot.h*.22*r/36, 0, 0xbab580, .8*alpha,
        238/foot.w, 117/foot.h, false, near-.27*r, y-.11*r, near+.27*r, y+.11*r);
      sink.part(spray, u, v, side*crest.w*r/130, crest.h*.46*r/42, turn, 0xffed9e, alpha,
        110/crest.w, 33/crest.h, false, u-.5*r, v-.23*r, u+.5*r, v+.23*r);
      continue;
    }
    sink.add('disc', u, v, .68*r, .43*r, turn, 0x302910, alpha);
    sink.add('disc', u, v, .49*r, .24*r, turn, 0xa6a05a, alpha);
  }
};
