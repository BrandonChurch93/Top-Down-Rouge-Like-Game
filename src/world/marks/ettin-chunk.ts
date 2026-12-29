import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';

/** The floor owns the countdown rim. Keep even the falling ice inside
 * that footprint so it never crosses the clear sector beside the ring. */
export function ettinChunk(it: WorldItem, sink: WorldSink): void {
  const { x, y, size: r, liveAt, endAt } = it;
  const now = sink.now;
  if (it.line || it.edges || now === undefined || liveAt === undefined || endAt === undefined ||
      now >= endAt || !(r > 0)) return;
  const still = !!(it.flags & REDUCE_MOTION_BIT);
  const ice = (cx: number, cy: number, width: number, turn: number, alpha: number) =>
    sink.picture('body-ice/chunk', cx, cy, width, width*68/92, turn, 0xffffff, alpha, .5, .5);
  if (it.form === 'tell' && now < liveAt) {
    // The first loop extends the warning. Use the ring's own progress.
    const fall = still ? .45 : it.t*it.t;
    sink.add('disc', x, y, (.13+.16*fall)*r, .09*r, 0, 0x16283e, .75);
    ice(x, y-.54*r*(1-fall), (.43+.34*fall)*r, -.4*(1-fall), 1);
  } else if (it.form === 'live' && now >= liveAt) {
    const t = still ? 0 : (now-liveAt)/(endAt-liveAt);
    if (t < .2) ice(x, y, .84*r, 0, 1);
    else for (const a of [0, 2*Math.PI/3, 4*Math.PI/3]) {
      ice(x+.52*r*t*Math.cos(a), y+.52*r*t*Math.sin(a), .38*r, a+t, 1-t);
    }
  }
}
