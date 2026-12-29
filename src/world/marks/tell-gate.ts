import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

/** Gate Thrust runs straight through the count. Last Gate gathers speed in pairs. */
export function gateTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.seen === 'spent' || card.kind !== 'lane' || !card.square) return false;
  const { len, turn, reach } = laneFrame(card);
  // Start at the hand, not the inset capsule centre. Fit both points to
  // the locked rectangle even when Last Gate stops short at the rim.
  const span = len + 2 * reach;
  const pair = it.card === 'V4';
  const half = Math.min(.68 * card.r, span / (pair ? 4 : 2));
  if (!(half > 0)) return false;
  const t = Math.min(1, Math.max(0, it.t));
  const stepped = (it.flags & REDUCE_MOTION_BIT) !== 0;
  const p = stepped && t < 1 ? chevronStep(t) : t;
  const run = pair && !stepped ? p * p : p;
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const x = card.x - reach * ux, y = card.y - reach * uy;
  // Keep the fill on the warning clock, independent of the points' pace.
  const fill = span * p;
  if (fill > 0) sink.add('box', x + ux*fill/2, y + uy*fill/2, fill, 2*card.r, turn, n.palette.core, n.coreStrength);

  const pitch = pair ? 1.24 * half : 0;
  const depth = .68 * half;
  const arm = Math.hypot(depth, half), tilt = Math.atan2(half, depth);
  const ink = Math.min(.48 * half, w.pale + 2*w.surround);
  const start = (depth + ink) / 2;
  const at = start + (span - 2*start - pitch) * run;
  const key = pair ? 'body-la1-castellan-vane/p3-v4-strike-2' : 'body-la1-castellan-vane/p1-v2-strike-2';
  const art = it.lordMark && it.form === 'tell' && (pair || it.card === 'V2') && sink.part && frameInfo(key);
  const rider = art && sink.riderBox?.();
  for (let j = 0; j < (pair ? 2 : 1); j++) {
    const along = at + j * pitch;
    // Use gateStrike's steel only, behind the bright wings. The point
    // ends at their joint and the socket stays between their tails.
    if (art && sink.part && art.w === (pair ? 246 : 346) && art.h === (pair ? 151 : 185)) {
      const cx = x + ux*along, cy = y + uy*along;
      const scale = depth / (pair ? 45 : 55);
      const top = (pair ? 12 : 29) * scale, bottom = 15 * scale;
      const radius = Math.hypot(depth / 2, Math.max(top, bottom));
      const covered = rider && cx + radius >= rider.x0 && cx - radius <= rider.x1 &&
        cy + radius >= rider.y0 && cy - radius <= rider.y1;
      if (!covered && !cutting(sink, cx, cy, radius)) {
        const px = cx + ux*depth/2, py = cy + uy*depth/2;
        sink.part(key, px, py, art.w * scale, art.h * scale, turn, 0xffffff, 1,
          1, (pair ? 50 : 59) / art.h, false, px - depth, py - top, px, py + bottom);
      }
    }
    for (const outline of [true, false]) {
      const width = outline ? ink : Math.max(ink*.5, ink - 2*w.surround);
      for (const sign of [-1, 1]) {
        const side = sign * half / 2;
        sink.add('box', x + ux*along - uy*side, y + uy*along + ux*side,
          outline ? arm : arm - (ink - width), width, turn - sign*tilt, outline ? n.edge : n.palette.bright, 1);
      }
    }
  }
  return true;
}
