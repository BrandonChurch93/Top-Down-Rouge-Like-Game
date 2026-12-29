import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, coneShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { arcLine, type Card, type Lay } from './shapes';

/** Both wings land together. Only the parent's dotted inner rim marks the longer hold. */
export function terraceTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'R8' || it.form !== 'tell' || card.kind !== 'wedge' || !(card.hole > 0)) return false;
  const { x, y, dir } = card;
  const half = card.half - n.coneSideRad;
  const around = w.pale + 2 * w.surround;
  const stop = card.r - Math.max(n.coneInsetL, w.dark + w.pale + around);
  // A shockwave's starting radius falls inside the hollow. Use the cone law
  // from the inlay so the entire crescent is visible on the lock frame.
  if (!(half > 0 && half < Math.PI / 2 && coneShare(0) * stop > card.hole + around)) return false;
  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const radius = coneShare(p) * stop;
  // The same gold primary as the live strike, in a short fan behind the
  // warning. Size at lock so neither the fan nor the hollow breathes.
  const wing = 'field-la8/enemy_la8_the_dawn_archon_phase3';
  const art = sink.part && frameInfo(wing);
  if (sink.part && art?.w === 397 && art.h === 261 && it.seen !== 'spent') {
    const rider = sink.riderBox?.();
    const room = coneShare(0) * stop - card.hole - around;
    for (let j = -2; j <= 2; j++) {
      const angle = dir + j * half / 3;
      const length = Math.min(.42, room * .85) * (1 - .12 * Math.abs(j));
      const pad = Math.hypot(length, length / 2) / 2;
      const at = radius - around - pad;
      if (pad >= at * Math.sin(half / 3)) continue;
      const a = x + at * Math.cos(angle), b = y + at * Math.sin(angle);
      if (rider && a + pad >= rider.x0 && a - pad <= rider.x1 &&
          b + pad >= rider.y0 && b - pad <= rider.y1) continue;
      if (cutting(sink, a, b, pad)) continue;
      const unit = length / 42;
      sink.part(wing, a, b, art.w * unit, art.h * unit, angle, 0xffffff, 1,
        366 / art.w, 161.5 / art.h, false,
        a - length / 2, b - length / 4, a + length / 2, b + length / 4);
    }
  }
  const ink = (colour: number): Lay => (shape, a, b, sx, sy, angle) =>
    sink.add(shape, a, b, sx, sy, angle, colour, 1);
  arcLine(ink(n.edge), x, y, radius, dir - half, dir + half, around, w.pale);
  arcLine(ink(n.palette.bright), x, y, radius, dir - half, dir + half, w.pale);
  return true;
}
