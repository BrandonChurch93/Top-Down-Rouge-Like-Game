import type { WorldItem, WorldSink } from '../../contracts/world';
import { laneChevrons } from './chevrons';
import { CHEVRON, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card, Lay } from './shapes';

// The usual Stampede train is for event warnings. D2 is a boss hazard,
// but needs the same FX6-4 arrows through its single locked bank.
export function dustTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'D2' || it.form !== 'tell' || it.mark !== 'stampede' || card.kind !== 'lane') return false;
  const ink = (colour: number, alpha = 1): Lay =>
    (shape, x, y, sx, sy, rot, p0, p1) => sink.add(shape, x, y, sx, sy, rot, colour, alpha, p0, p1);
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  return laneChevrons(card, t, ink(n.edge), ink(n.palette.bright), n.outsetL, w, {
    train: true, filled: CHEVRON.filled, groups: 'threes', stepped: (it.flags & REDUCE_MOTION_BIT) !== 0,
  }, ink(n.palette.bright, CHEVRON.fillOf));
}
