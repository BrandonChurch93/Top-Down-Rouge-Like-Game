import type { WorldItem, WorldSink } from '../../contracts/world';
import { chevronStep, diskShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

/** The Two Sand Glasses: near (including a solo lock) fills from the centre.
 * The second glass fills from the rim, with a fixed inward notch at noon. */
export function glassesTell(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (card.kind !== 'round' || card.hole !== 0 || (it.strikeBeat !== 1 && it.strikeBeat !== 2)) return false;
  const far = it.strikeBeat === 2;
  const { x, y } = card;
  const outer = Math.min(card.r, card.r + n.outsetL - w.dark - w.pale);
  const half = w.pale / 2 + w.surround;
  if (!(outer > 6 * half) || !Number.isFinite(outer)) return false;

  const t = it.t > 0 ? Math.min(1, it.t) : 0;
  const progress = (it.flags & REDUCE_MOTION_BIT) && t < 1 ? chevronStep(t) : t;
  const share = diskShare(progress);
  // Leave the entire dark surround readable even at the two travel limits.
  const radius = Math.max(half, Math.min(outer - half, outer * (far ? 1 - share : share)));
  if (far) {
    sink.add('annulus', x, y, outer, outer, 0, n.palette.core, n.coreStrength, radius / outer);
  } else {
    sink.add('discBig', x, y, radius, radius, 0, n.palette.core, n.coreStrength);
  }
  const ring = (span: number, colour: number) => {
    const r = radius + span;
    sink.add('annulus', x, y, r, r, 0, colour, 1, (radius - span) / r);
  };
  ring(half, n.edge);
  ring(w.pale / 2, n.palette.bright);

  if (far) {
    // The wide base is inset so both corners stay strictly inside the disk.
    const depth = Math.min(outer * 0.38, Math.max(outer * 0.29, 4 * half));
    const cy = y - outer + depth * 0.75;
    sink.add('tri', x, cy, depth, depth, Math.PI / 2, n.edge, 1);
    sink.add('tri', x, cy - depth * 0.06, depth * 0.56, depth * 0.56, Math.PI / 2, n.palette.bright, 1);
  }
  return true;
}
