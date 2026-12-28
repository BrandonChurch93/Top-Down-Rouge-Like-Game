import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

export function faultsTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'F5' || it.mark !== 'boltLine' || it.seen === 'spent' ||
      (it.form !== 'tell' && it.form !== 'live') || card.kind !== 'lane') return false;

  // glassFaults starts each box one radius behind the bend. laneOf takes
  // that radius off again: both first endpoints are the SAME locked elbow.
  const { len, turn } = laneFrame(card);
  const under = n.outsetL - w.dark - w.pale / 2;
  const room = Math.min(card.r, card.r + under - w.pale / 2);
  const line = w.pale + 2 * w.surround;
  if (!(len > 0 && room > 2 * line) || !Number.isFinite(len + room + turn)) return false;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  // The live front is already down. Only the F2 handover carries an
  // inside normal. Keep ticks beyond the square shared by both arms.
  const sign = 'faultSide' in it ? it.faultSide : undefined;
  const held = sign === 1 || sign === -1;
  if (held) {
    const dot = TOLL_SIGNS.dotL / 2, rim = dot + w.surround;
    const across = sign * (room - rim);
    for (let a = card.r + n.outsetL + rim; a <= len; a += Math.max(TOLL_SIGNS.stepL, 2.5 * rim)) {
      const x = card.x + ux * a - uy * across, y = card.y + uy * a + ux * across;
      sink.add('disc', x, y, rim, rim, 0, n.edge, 1);
      sink.add('disc', x, y, dot, dot, 0, n.palette.bright, 1);
    }
  }
  if (it.form === 'live') return held;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const p = t === 1 ? 1 : it.flags & REDUCE_MOTION_BIT ? chevronStep(t) : t;
  const head = len * (1 - p);
  if (p > 0) {
    const mid = (head + len) / 2;
    sink.add('box', card.x + mid * ux, card.y + mid * uy, len * p, room, turn, n.palette.core, n.coreStrength);
  }

  // Grow one fixed, faceted seam from the tip inward. The matching diamond
  // at the foot of each arm is present even at lock: no gap at the turn.
  const count = Math.ceil(len / card.r);
  const step = len / count;
  const offset = (i: number) => i === 0 || i === count ? 0 : (i % 2 ? 1 : -1) * room * .2;
  for (const dark of [true, false]) {
    const colour = dark ? n.edge : n.palette.bright;
    const pad = dark ? w.surround : 0;
    for (let i = count; i > 0 && i * step > head; i--) {
      const span = Math.min(step, i * step - head);
      const along = i * step - span / 2;
      const rise = (offset(i) - offset(i - 1)) * span / step;
      const across = offset(i) - rise / 2;
      sink.add('box', card.x + ux * along - uy * across, card.y + uy * along + ux * across,
        Math.hypot(span, rise) + 2 * pad, w.pale + 2 * pad, turn + Math.atan2(rise, span), colour, 1);
    }
    const side = room * .54 + 2 * pad;
    sink.add('box', card.x, card.y, side, side, turn + Math.PI / 4, colour, 1);
  }

  return true;
}
