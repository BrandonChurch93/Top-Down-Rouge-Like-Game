import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** R5: the scene orders the edges clockwise and supplies the beat of each one. */
export function edictsTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const count = it.strikeBeat;
  if (it.seen === 'spent' || it.form !== 'tell' || card.kind !== 'lane' ||
      (count !== 1 && count !== 2 && count !== 3)) return false;

  const dx = card.x2 - card.x;
  const dy = card.y2 - card.y;
  const length = Math.hypot(dx, dy);
  // Keep the complete train between the vertices, not in the round end caps.
  // The clear gap is measured *outside* the surrounds so all beats stay countable.
  const dash = 0.30 + 2 * w.surround;
  const breadth = w.pale + 2 * w.surround;
  const pitch = dash + 0.20;
  const train = dash + (count - 1) * pitch;
  const margin = w.dark + w.pale;
  const travel = length - train - 2 * margin;
  if (!(travel > 0 && breadth / 2 + margin <= card.r + n.outsetL && card.r > 0)) return false;

  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const progress = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const start = margin + dash / 2 + travel * progress;
  const angle = Math.atan2(dy, dx);
  for (let pass = 0; pass < 2; pass++) {
    const inset = pass === 0 ? 0 : w.surround;
    const colour = pass === 0 ? n.edge : n.palette.bright;
    for (let j = 0; j < count; j++) {
      const f = (start + pitch * j) / length;
      sink.add('box', card.x + f * dx, card.y + f * dy, dash - 2 * inset, breadth - 2 * inset,
        angle, colour, 1);
    }
  }
  return true;
}
