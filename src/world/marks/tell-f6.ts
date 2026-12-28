import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, SHOCK_TICKS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';
import { shockTicks, ticksRoom } from './shock';

/** F6 hands us one locked bank at a time. Never reconstruct the arc across the gate. */
export function avalancheTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'wedge' || !(card.hole > 0) || !(card.half < Math.PI)) return false;

  // Reversing the heads puts the two base corners at the outer radius instead
  // of the tip. Allow for their width and the dark edge, without using the wash.
  const halfWidth = SHOCK_TICKS.headAcrossL / 2;
  const outer = card.r - w.surround;
  if (!(outer > halfWidth)) return false;
  const r = Math.sqrt(outer * outer - halfWidth * halfWidth) + w.surround;
  const room = ticksRoom({ ...card, r }, 0, w);
  if (!room) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const ink = (colour: number): Lay => (shape, x, y, sx, sy, rot) =>
    sink.add(shape, x, y, sx, sy, rot, colour, 1);

  // Face the ordinary FX6-8 heads the opposite way. Signed radii put them
  // back on this bank, travelling from its outer rim towards the inner stop.
  shockTicks(card, run, {
    angles: room.angles.map(angle => angle + Math.PI),
    from: -room.to, to: -room.from, gap: -room.gap, rows: room.rows,
  }, ink(n.edge), ink(n.palette.bright), w.surround);
  return true;
}
