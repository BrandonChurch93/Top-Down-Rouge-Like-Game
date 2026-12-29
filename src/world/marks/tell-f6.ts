import type { WorldItem, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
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

  // Carry the live bank's snow under the teeth, centred between the
  // moving rows. Keep every tangent cut inside its own slice of this bank.
  const drift = 'floor-la5/drift';
  if (it.lordMark && it.card === 'F6' && it.form === 'tell' && it.seen !== 'spent' && frameInfo(drift)) {
    const radius = room.to + (room.from - room.to) * run - (room.rows - 1) * room.gap / 2;
    const count = Math.max(1, Math.round(2 * card.half * card.r / .52));
    const step = 2 * card.half / count;
    const inset = w.surround + Math.max(0, w.dark + w.pale - n.outsetL);
    const size = Math.min(.26, radius - card.hole - inset, card.r - radius - inset, radius * Math.sin(step / 2));
    const rider = sink.riderBox?.();
    for (let i = 0; i < count; i++) {
      const a = card.dir - card.half + (i + .5) * step;
      const reach = Math.min(size, radius * Math.sin(card.half - Math.abs(a - card.dir)) - inset);
      if (reach <= w.surround) continue;
      const x = card.x + radius * Math.cos(a), y = card.y + radius * Math.sin(a);
      if (rider && x + reach >= rider.x0 && x - reach <= rider.x1 && y + reach >= rider.y0 && y - reach <= rider.y1) continue;
      if (cutting(sink, x, y, reach)) continue;
      const h = reach * (i % 3 === 1 ? .62 : .78);
      sink.picture(drift, x, y, 1.54 * reach, 1.2 * h, a + Math.PI / 2, 0x8ea5c0, 1, .5, .5);
    }
  }

  // Face the ordinary FX6-8 heads the opposite way. Signed radii put them
  // back on this bank, travelling from its outer rim towards the inner stop.
  shockTicks(card, run, {
    angles: room.angles.map(angle => angle + Math.PI),
    from: -room.to, to: -room.from, gap: -room.gap, rows: room.rows,
  }, ink(n.edge), ink(n.palette.bright), w.surround);
  return true;
}
