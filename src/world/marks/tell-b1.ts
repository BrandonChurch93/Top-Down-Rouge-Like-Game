import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, REDUCE_MOTION_BIT, TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const anchor = 'field-la3/enemy_la3_the_drowned_baron_strike';

// Anchor Fall keeps the FX6-7 moving fill. Lay this over it, under the
// fixed edge lines. Unlike Mire Breath the beads never change bearing.
export function anchorTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (it.kind !== 'hazard' || it.card !== 'B1' || it.form !== 'tell' || it.seen === 'spent') return false;
  if (card.kind !== 'round' || card.hole !== 0) return false;
  const bubble = Math.max(TOLL_SIGNS.dotL, 2 * w.pale);
  const rim = card.r - Math.max(0, w.dark + w.pale - n.outsetL) - bubble - w.surround;
  if (!(rim > bubble + w.surround)) return false;
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const radius = rim * (1 - p);
  // Hold the two flukes at their strike-moor landing seats. Only the
  // beads count down; their dark beds go over the copper as they cross.
  const art = sink.part && frameInfo(anchor);
  const reach = card.r - w.dark - w.surround;
  if (art && sink.part && art.w === 320 && art.h === 223 && reach > 0 && Number.isFinite(card.x + card.y + reach)) {
    const scale = .42 * reach / 60;
    const hw = 21 * scale, hh = 30 * scale, bound = Math.hypot(hw, hh);
    const rider = sink.riderBox?.();
    for (const side of [-1, 1]) {
      const x = card.x + side * .47 * reach, y = card.y;
      if (.47 * reach + bound > rim + bubble || cutting(sink, x, y, bound)) continue;
      if (rider && x + hw >= rider.x0 && x - hw <= rider.x1 && y + hh >= rider.y0 && y - hh <= rider.y1) continue;
      sink.part(anchor, x, y, side * art.w * scale, art.h * scale, 0, 0xffffff, .8,
        299 / art.w, 180 / art.h, false, x - hw, y - hh, x + hw, y + hh);
    }
  }
  // Shrink the hollow centres as neighbours meet. At release there is
  // only one solid bead, even if the pose holds before the flukes land.
  const count = radius === 0 ? 1 : 12;
  const r = Math.min(bubble, w.pale + radius * Math.sin(Math.PI / 12));
  for (const dark of [true, false]) {
    for (let i = 0; i < count; i++) {
      const angle = i * 2 * Math.PI / count;
      const x = card.x + radius * Math.cos(angle);
      const y = card.y + radius * Math.sin(angle);
      if (dark) sink.add('disc', x, y, r + w.surround, r + w.surround, 0, n.edge, 1);
      else if (r > w.pale) sink.add('annulus', x, y, r, r, 0, n.palette.bright, 1, 1 - w.pale / r);
      else sink.add('disc', x, y, r, r, 0, n.palette.bright, 1);
    }
  }
  return true;
}
