import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, coneShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { arcLine, type Card, type Lay } from './shapes';

/** Both wings land together. Only the parent's dotted inner rim marks the longer hold. */
export function terraceTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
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
  const ink = (colour: number): Lay => (shape, a, b, sx, sy, angle) =>
    sink.add(shape, a, b, sx, sy, angle, colour, 1);
  arcLine(ink(n.edge), x, y, radius, dir - half, dir + half, around, w.pale);
  arcLine(ink(n.palette.bright), x, y, radius, dir - half, dir + half, w.pale);
  return true;
}
