import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, TOLL_SIGNS, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

// baron.ts: both wakes divide into ceil(5 L / 0.65 L) pieces even when
// clipped. Use their locked boxes, not a chord between the two flukes.
const PIECES = Math.ceil(5 / .65);

export function undertow(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  const piece = (it as WorldItem & { readonly undertowPiece?: number | undefined }).undertowPiece;
  if (card.kind !== 'lane' || !card.square || piece === undefined || piece < 0 || piece >= PIECES) return false;
  const { len, turn, reach } = laneFrame(card);
  const inset = Math.max(0, w.dark + w.pale - n.outsetL);
  const half = len / 2 + reach - inset;
  const room = Math.min(half, card.r - inset) - w.surround;
  if (!(room > w.pale)) return false;

  // Keep a bead on every piece. One swells and rolls along its own tangent
  // at a time, so the two chains peel apart rather than flashing in unison.
  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const run = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  const p = Math.max(0, Math.min(1, run * PIECES - piece));
  const small = Math.min(room, Math.max(w.pale, TOLL_SIGNS.dotL));
  const large = Math.min(room, small * 2);
  const r = small + (large - small) * 4 * p * (1 - p);
  const d = (2 * p - 1) * (half - large - w.surround);
  const x = (card.x + card.x2) / 2 + Math.cos(turn) * d;
  const y = (card.y + card.y2) / 2 + Math.sin(turn) * d;
  sink.add('disc', x, y, r + w.surround, r + w.surround, 0, n.edge, 1);
  sink.add('sector', x, y, r, r, 0, n.palette.bright, 1, Math.PI, 1 - w.pale / r);
  return true;
}
