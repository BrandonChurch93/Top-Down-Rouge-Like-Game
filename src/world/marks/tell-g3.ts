import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import type { Card } from './shapes';
import { chevronStep, DIVE, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';

/** Bad Ground for Dancing: the Queen's sector faces AWAY from the opening.
 * Two pairs leave its midpoint in opposite directions and stop short of its ends. */
export function queenTell(it: WorldItem, card: Card, sink: WorldSink & Pick<PictureSink, 'part'>, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'wedge' || !(card.hole > 0 && card.half > Math.PI / 2 && card.half < Math.PI)) return false;
  const radius = (card.r + card.hole) / 2;
  const rim = Math.max(0, w.dark + w.pale - n.outsetL);
  const bead = Math.min(DIVE.headAcrossL / 2, (card.r - card.hole) / 2 - rim - w.surround);
  if (!(bead >= w.pale)) return false;
  const outer = bead + w.surround;
  const step = Math.max(DIVE.pairStepL / radius, 2 * Math.asin((outer + w.pale / 2) / radius));
  const start = 1.5 * step;
  const stop = card.half - Math.asin((outer + rim + w.pale) / radius);
  if (!(stop > start)) return false;

  const t = Math.min(1, Math.max(0, it.t));
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const head = start + (stop - start) * run;
  const bell = 'arena-la7/rim_3';
  const art = sink.part && frameInfo(bell);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const angle = card.dir + side * (head - i * step);
      const x = card.x + radius * Math.cos(angle);
      const y = card.y + radius * Math.sin(angle);
      const size = i === 0 ? bead : bead * 0.75;
      const edge = size + w.surround;
      sink.add('disc', x, y, edge, edge, 0, n.edge, 1);
      sink.add('disc', x, y, size, size, 0, n.palette.bright, 1);
      // The same crook and bluebell as the live sprout, without its thorn.
      // The crop's corners sit inside the pale bead even at the gap lips.
      if (sink.part && art?.w === 48 && art.h === 64 && !cutting(sink, x, y, size)) {
        const px = .08 * size;
        sink.part(bell, x, y, -side*art.w*px, art.h*px, 0, 0xffffff, 1,
          7.5/art.w, 12/art.h, false, x-7.5*px, y-9*px, x+7.5*px, y+9*px);
      }
    }
  }
  return true;
}
