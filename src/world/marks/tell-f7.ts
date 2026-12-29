import type { WorldItem, WorldSink } from '../../contracts/world';
import { headSurround } from './dive';
import { chevronStep, REDUCE_MOTION_BIT, SHOCK_TICKS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';
import { ticksRoom } from './shock';
import { rimeRails } from './strike-diamonds';

/** Crown of Rime: both bands lock together, then hand the inward run from one to the other. */
export function rimeTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'wedge' || !(card.hole > 0) || !(card.half < Math.PI)) return false;
  if (it.strikeBeat !== 1 && it.strikeBeat !== 2) return false;

  // Unlike the outward Quake, the two wide base corners lead at the outer rim.
  // Fit those corners and their round surround inside the actual card, not the wash.
  const { headLongL: length, headAcrossL: width } = SHOCK_TICKS;
  const outer = card.r - w.surround;
  if (!(outer > width / 2)) return false;
  const r = Math.sqrt(outer * outer - width * width / 4) + w.surround;
  const room = ticksRoom({ ...card, r }, 0, w);
  if (!room) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const share = Math.max(0, Math.min(1, 2 * t - (it.strikeBeat - 1)));
  const run = share < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(share) : share;
  const radius = room.to + (room.from - room.to) * run;
  const dark: Lay = (shape, x, y, sx, sy, rot) => sink.add(shape, x, y, sx, sy, rot, n.edge, 1);
  for (const angle of room.angles) {
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    const inward = angle + Math.PI;
    for (let row = 0; row < room.rows; row++) {
      const distance = radius - row * room.gap;
      const x = card.x + distance * ux;
      const y = card.y + distance * uy;
      headSurround(dark, x, y, inward, length, width, w.surround);
      sink.add('tri', x, y, length, width, inward, n.palette.bright, 1);
    }
  }
  // EN25: the crown diamonds bracket the escape before the dive. Keep them
  // parallel to the locked rays, on the dangerous side of the two rim lines.
  if (it.lordMark && it.card === 'F7' && it.form === 'tell') {
    rimeRails(it, card, sink, n, w);
  }
  return true;
}
