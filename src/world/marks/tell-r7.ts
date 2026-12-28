import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { laneFrame, type Card } from './shapes';

/** Hinge Line replaces just the generic front, inside the existing wash and rim. */
export function hingeTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.card !== 'R7' || it.form !== 'tell' || it.mark !== 'boltLine' || it.seen === 'spent' ||
    card.kind !== 'lane' || !card.square) return false;
  const { len, turn, reach } = laneFrame(card);
  const span = len + 2 * reach;
  const edge = w.surround;
  const room = n.outsetL - w.dark - w.pale;
  const socket = Math.min(.24, room, card.r);
  const depth = Math.min(.22, span / 3);
  const breadth = Math.min(.56, 2 * card.r);
  if (!(socket > 3 * edge && depth > 2 * edge && breadth > 2 * edge)) return false;

  // The lane endpoints are inset capsule centres, not the marble hinge.
  const ux = Math.cos(turn), uy = Math.sin(turn);
  const x = card.x - reach * ux, y = card.y - reach * uy;
  const t = it.t > 0 ? Math.min(it.t, 1) : 0;
  const p = t < 1 && (it.flags & REDUCE_MOTION_BIT) !== 0 ? chevronStep(t) : t;
  // Highdawn's four-point inlay with a dark pivot. Only the pin brightens;
  // the scene's locked box, not the rider or the spear, supplies its centre.
  const side = Math.SQRT2 * socket;
  sink.add('box', x, y, side, side, turn + Math.PI / 4, n.edge, 1);
  sink.add('box', x, y, side - 2 * edge, side - 2 * edge, turn + Math.PI / 4, n.palette.bright, .55 + .45 * p);
  sink.add('disc', x, y, socket * .45, socket * .45, 0, n.edge, 1);
  sink.add('disc', x, y, socket * .24, socket * .24, 0, n.palette.bright, .55 + .45 * p);

  // Seat the tip inside the flat ends, including a rim-shortened line.
  const at = depth / 2 + (span - depth) * p;
  const tx = x + ux * at, ty = y + uy * at;
  sink.add('box', tx, ty, depth, breadth, turn, n.edge, 1);
  sink.add('box', tx, ty, depth - 2 * edge, breadth - 2 * edge, turn, n.palette.bright, 1);
  return true;
}
