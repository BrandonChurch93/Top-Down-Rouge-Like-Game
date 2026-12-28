import type { WorldItem, WorldSink } from '../../contracts/world';
import { arcLine, type Card, type Lay } from './shapes';
import { chevronStep, coneShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';

/** Last Court: the locked sector carries its strike count throughout the tell. */
export function courtTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const count = it.strikeBeat;
  if (card.kind !== 'wedge' || (count !== 1 && count !== 2)) return false;
  const { x, y, dir, hole, r } = card;
  const around = w.pale + 2 * w.surround;
  // Reserve the second crescent's track before moving either, so the two never
  // merge at lock or run into the rim at full extension.
  const gap = Math.max(2 * around, (r - hole) * 0.12);
  const margin = Math.max(n.coneInsetL, w.dark + w.pale + around);
  const start = hole + margin + (count - 1) * gap;
  const stop = r - margin;
  const half = card.half - n.coneSideRad;
  if (!(hole > 0 && start < stop && half > 0 && half < Math.PI)) return false;

  const t = it.t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(it.t) : it.t;
  const front = start + coneShare(t) * (stop - start);
  const ink = (colour: number): Lay => (shape, a, b, sx, sy, angle) => sink.add(shape, a, b, sx, sy, angle, colour, 1);
  const dark = ink(n.edge);
  const pale = ink(n.palette.bright);
  for (let i = 0; i < count; i++) {
    const radius = front - i * gap;
    arcLine(dark, x, y, radius, dir - half, dir + half, around, w.pale);
    arcLine(pale, x, y, radius, dir - half, dir + half, w.pale);
  }
  return true;
}
