import type { WorldItem, WorldSink } from '../../contracts/world';
import type { Card } from './shapes';
import { chevronStep, DIVE, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';

/** Bad Ground for Dancing: the Queen's sector faces AWAY from the opening.
 * Two pairs leave its midpoint in opposite directions and stop short of its ends. */
export function queenTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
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
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i++) {
      const angle = card.dir + side * (head - i * step);
      const x = card.x + radius * Math.cos(angle);
      const y = card.y + radius * Math.sin(angle);
      const size = i === 0 ? bead : bead * 0.75;
      const edge = size + w.surround;
      sink.add('disc', x, y, edge, edge, 0, n.edge, 1);
      sink.add('disc', x, y, size, size, 0, n.palette.bright, 1);
    }
  }
  return true;
}
