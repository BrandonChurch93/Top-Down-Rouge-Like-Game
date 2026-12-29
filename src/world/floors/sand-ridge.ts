import type { WorldPainter } from '../../contracts/world';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { ticksOf } from '../../sim/contract/ticks';
import { frameInfo } from '../sheets/pack';
import { FLAG } from '../sheets/words';
import { packSand } from '../marks/coming-ridge';

const recovery = ticksOf(enemyCardNumber('Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger', 'Recovery', 'time_s'));
const sand = 'floor-la4/wind_0', grit = 'floor-la4/grit_0';
const sandstone = 'props-la4/long';

export const sandRidge: WorldPainter = (item, sink) => {
  const { x, y, x2, y2, size: r, since, until, brokenAt } = item;
  const now = sink.now;
  const half = Math.hypot(x2, y2);
  if (!(half > 0 && r > 0)) return;
  const angle = Math.atan2(y2, x2);
  const quiet = (item.flags & FLAG.reduceMotion) !== 0;
  if (brokenAt !== undefined) {
    // Collision is already gone. Never leave a continuous line or side
    // shadow across the rider's path while the two heaps slump inward.
    if (now === undefined || now < brokenAt || now >= brokenAt + recovery) return;
    const p = (now - brokenAt) / recovery;
    const slump = quiet ? 1 : Math.min(1, p * 1.5);
    for (const side of [-1, 1]) {
      const d = side * (.78 - .26 * slump);
      const u = x + d*x2, v = y + d*y2;
      if (slump < 1 && frameInfo(sand))
        sink.picture(sand, u, v, half * .84, r * (1 - slump), angle, 0xdba768, .8 * (1 - slump), .5, .5);
      if (frameInfo(grit))
        sink.picture(grit, u, v, half * .9, r * (1.1 - .6*slump), angle, 0xffffff, 1 - p, .5, .5);
    }
    return;
  }
  if (now !== undefined && (since !== undefined && now < since || until !== undefined && now >= until)) return;
  const wind = frameInfo(sand);
  // The two long edges and both rounded tips stand at full extent from
  // tick zero. Carve the sunlit face inside the dark sand, not beyond it.
  const width = 2 * (half + r);
  if (wind) sink.picture(sand, x, y, width, 2*r, angle, 0x492618, 1, .5, .5);
  else packSand(sink, x-x2, y-y2, 2*x2, 2*y2, 2*half, r);
  const lip = Math.cos(angle) >= 0 ? .1*r : -.1*r;
  // The wind painting feathers to transparent well inside its frame.
  // Pack sand around each collision endpoint to keep both tips visible.
  if (wind) for (const side of [-1, 1]) {
    const u = x + side*x2, v = y + side*y2;
    sink.picture(sand, u, v, 2*r, 2*r, angle, 0x492618, 1, .5, .5);
    sink.picture(sand, u + Math.sin(angle)*lip, v - Math.cos(angle)*lip,
      1.72*r, 1.28*r, angle, 0xffda98, 1, .5, .5);
  }
  // Wind and grit also lie on open ground. Expose PR4's fluted stone
  // only between the two cap centres while the sand is packed solid.
  // Keep the lit face up when the carrier approached from the other side.
  const core = frameInfo(sandstone);
  if (core) {
    const depth = Math.min(1.6*r, 2*half * core.hL / core.wL);
    sink.picture(sandstone, x, y, 2*half, depth, x2 < 0 ? angle + Math.PI : angle,
      0xe7bb88, 1, .5, .5);
  }
  if (!wind) return;
  sink.picture(sand, x + Math.sin(angle)*lip, y - Math.cos(angle)*lip,
    width - .24*r, 1.42*r, angle, 0xffda98, core ? .42 : 1, .5, .5);
  if (!frameInfo(grit)) return;
  const age = now !== undefined && since !== undefined ? now - since : 0;
  for (const side of [-1, 1]) {
    const shift = quiet ? 0 : .13*Math.sin(age * Math.PI / recovery + side);
    const d = side * (.7 + shift);
    sink.picture(grit, x + d*x2, y + d*y2, 1.8*r, r, angle, 0xffffff, 1, .5, .5);
  }
};
