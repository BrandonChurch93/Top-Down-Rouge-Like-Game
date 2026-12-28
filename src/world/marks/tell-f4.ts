import type { WorldItem, WorldSink } from '../../contracts/world';
import { lordNumber } from '../../data/index';
import { laneChevrons, THE_TWO } from './chevrons';
import { CHEVRON, chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card, type Lay } from './shapes';
import { diamond } from './strike-diamonds';

// Each lock is a separate row. A diamond outside the wall has no row at all.
export function lowDiamondsTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (!it.lordMark || it.card !== 'F4' || it.form !== 'tell' || it.seen === 'spent' ||
      it.mark !== 'chevrons' || card.kind !== 'lane' || !card.square) return false;
  const { turn, len, reach } = laneFrame(card);
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const length = len + 2 * (reach - inset);
  const long = Math.min(lordNumber('F4. Low Diamonds, The Winter Sovereign', 'depth_L') / 2, length / 3);
  const wide = card.r - inset;
  if (!(Math.min(long, wide) > w.pale + w.surround && Number.isFinite(card.x + card.y + turn + length + it.t))) return false;
  const t = Math.max(0, Math.min(1, it.t));
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) ? chevronStep(t) : t;
  const u = Math.cos(turn), v = Math.sin(turn);
  const start = inset - reach;
  const back = run * (length - 2 * long);
  const x = card.x + (start + back + long) * u, y = card.y + (start + back + long) * v;
  const ink = (colour: number, alpha = 1): Lay =>
    (shape, a, b, sx, sy, rot, p0, p1) => sink.add(shape, a, b, sx, sy, rot, colour, alpha, p0, p1);

  // Pin FX6-2 to the moving rear point. The pair emerges only once both
  // chevrons fit, leaving the actual wash and rim to the caller.
  const trail = back - w.surround;
  if (trail > 0) {
    const cx = card.x + (start + trail / 2) * u, cy = card.y + (start + trail / 2) * v;
    laneChevrons({ ...card, x: cx, y: cy, x2: cx, y2: cy, reach: trail / 2, way: turn, r: wide },
      1, ink(n.edge), ink(n.palette.bright), w.dark + w.pale, w, THE_TWO, ink(n.palette.bright, CHEVRON.fillOf));
  }
  for (const side of [-1, 1]) {
    const a = turn + (side < 0 ? Math.PI : 0);
    ink(n.edge)('tri', x + side * u * long / 2, y + side * v * long / 2, long, 2 * wide, a);
    const l = long - w.surround;
    ink(n.palette.bright)('tri', x + side * u * l / 2, y + side * v * l / 2, l, 2 * (wide - w.surround), a);
  }
  diamond(sink, x, y, turn, long - w.surround - w.pale, wide - w.surround - w.pale);
  return true;
}
