import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

export function faultsTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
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
  const sign = it.faultSide;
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

  // The same right-pointing EN25 fork as the live ridge. Turn it back
  // toward the elbow, with its tip on the advancing end of the seam.
  const key = 'field-la5/enemy_la5_the_winter_sovereign_phase2_strike';
  const art = it.lordMark && sink.part && p > 0 && frameInfo(key);
  if (art && art.w === 320 && art.h === 272 && sink.part) {
    const clear = held ? TOLL_SIGNS.dotL + 2 * w.surround : 0;
    const px = Math.min(step / 78, (len - head) / 78, (.8 * room - clear) / 25.5);
    if (!(px > 0)) return true;
    const a = head + 39 * px;
    const i = Math.min(count - 1, Math.floor(a / step));
    const b = offset(i) + (offset(i + 1) - offset(i)) * (a / step - i);
    const x = card.x + ux * a - uy * b, y = card.y + uy * a + ux * b;
    const dx = (39 * Math.abs(ux) + 25.5 * Math.abs(uy)) * px;
    const dy = (39 * Math.abs(uy) + 25.5 * Math.abs(ux)) * px;
    const rider = sink.riderBox?.();
    if (rider && x + dx >= rider.x0 && x - dx <= rider.x1 && y + dy >= rider.y0 && y - dy <= rider.y1) return true;
    if (!cutting(sink, x, y, Math.hypot(39, 25.5) * px)) {
      sink.part(key, x, y, art.w * px, art.h * px, turn + Math.PI, 0xffffff, 1,
        278 / art.w, 131.5 / art.h, false, x - 39 * px, y - 25.5 * px, x + 39 * px, y + 25.5 * px);
    }
  }
  return true;
}
