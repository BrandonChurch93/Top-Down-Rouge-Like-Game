import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

const spear = 'field-la8/enemy_la8_the_dawn_archon_strike';

/** Justiciar Point: three stepped spearheads close ranks at the locked stop line. */
export function pointTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'tell' || it.seen === 'spent' || card.kind !== 'lane' || !card.square) return false;
  const { len, turn, reach } = laneFrame(card);
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const margin = Math.max(.04, w.dark + w.pale - n.outsetL);
  const step = .14;
  const breadth = .66;
  const depth = 3 * step + 2 * w.surround;
  const open = depth + .48, closed = depth + .14;
  const room = len + 2 * reach - 2 * margin - depth;
  if (!(room > 2 * open && card.r >= breadth / 2 + w.surround + margin)) return false;

  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const art = sink.part && frameInfo(spear);
  const rider = art && sink.riderBox?.();
  // R1's live point (147,170)..(188,191). A 42 by 22 seat leaves
  // the bright step visible even at the narrow nose.
  const unit = Math.min(3 * step / 42, breadth / 3 / 22);
  const pad = Math.hypot(20.5, 10.5) * unit;
  for (let j = 0; j < 3; j++) {
    const start = j * open;
    const stop = room - (2 - j) * closed;
    const back = margin - reach + start + (stop - start) * p + w.surround;
    // Surround the silhouette, not each step: no dark seams through a head.
    for (const ink of [true, false]) {
      const pad = ink ? 2 * w.surround : 0;
      for (let k = 0; k < 3; k++) {
        const along = back + (k + .5) * step;
        sink.add('box', card.x + ux * along, card.y + uy * along, step + pad,
          breadth * (3 - k) / 3 + pad, turn, ink ? n.edge : n.palette.bright, 1);
      }
    }
    if (!sink.part || art?.w !== 189 || art.h !== 320) continue;
    const mid = back + 1.5 * step;
    const x = card.x + ux * mid, y = card.y + uy * mid;
    if (rider && x + pad >= rider.x0 && x - pad <= rider.x1 &&
        y + pad >= rider.y0 && y - pad <= rider.y1) continue;
    if (cutting(sink, x, y, pad)) continue;
    sink.part(spear, x, y, art.w * unit, art.h * unit, turn, 0xffffff, 1,
      167.5 / art.w, 180.5 / art.h, false,
      x - 20.5 * unit, y - 10.5 * unit, x + 20.5 * unit, y + 10.5 * unit);
  }
  return true;
}
