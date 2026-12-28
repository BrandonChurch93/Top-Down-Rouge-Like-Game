import type { WorldItem, WorldSink } from '../../contracts/world';
import { headSurround } from './dive';
import { chevronStep, REDUCE_MOTION_BIT, SHOCK_TICKS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';
import { ticksRoom } from './shock';

export function gatesTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'wedge' || !(card.hole > 0 && card.half > 0 && card.half < Math.PI)) return false;
  const { headLongL: long, headAcrossL: across } = SHOCK_TICKS;
  // Unlike an outward shockwave the two base corners, not the tip, run
  // against the outer circle. Reserve their full radius plus dark caps.
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const outer = card.r - inset - w.surround;
  if (!(outer > across / 2)) return false;
  const r = Math.sqrt(outer * outer - (across / 2) ** 2) + w.surround;
  const room = ticksRoom({ ...card, r }, Math.min(0, n.outsetL), w);
  if (!room) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const radius = room.to + (room.from - room.to) * run;
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  // Keep the same bearings throughout, so neither bank drifts into the gap.
  for (const outline of [true, false]) {
    for (const a of room.angles) {
      const ux = Math.cos(a), uy = Math.sin(a);
      for (let row = 0; row < room.rows; row++) {
        const at = radius - row * room.gap;
        const x = card.x + ux * at, y = card.y + uy * at;
        if (outline) headSurround(dark, x, y, a + Math.PI, long, across, w.surround);
        else sink.add('tri', x, y, long, across, a + Math.PI, n.palette.bright, 1);
      }
    }
  }
  return true;
}
