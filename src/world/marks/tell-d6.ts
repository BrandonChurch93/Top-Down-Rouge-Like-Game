import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import { frameInfo } from '../sheets/pack';
import { cutting } from './hole';
import { chevronStep, diskShare, REDUCE_MOTION_BIT, type PaintNumbers } from './numbers';
import type { Widths } from './paint';
import type { Card } from './shapes';

const fitting = 'field-la4/enemy_la4_pharaoh_of_dust_strike';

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
    // Seat the far glass's mirrored bronze collar across the broad end
    // of the notch, leaving the inward point and the ring clock exposed.
    const out: WorldSink & Pick<PictureSink, 'part'> = sink;
    const art = out.part && frameInfo(fitting);
    if (out.part && art?.w === 285 && art.h === 320) {
      const mid = cy - depth * .34, hw = depth * .29, hh = depth * .10;
      const rider = sink.riderBox?.();
      if ((!rider || x + hw < rider.x0 || x - hw > rider.x1 || mid + hh < rider.y0 || mid - hh > rider.y1) &&
          !cutting(sink, x, mid, Math.hypot(hw, hh))) {
        out.part(fitting, x, mid, -2*hw*art.w/47, 2*hh*art.h/26, 0, 0xffffff, 1,
          66.5/art.w, 118/art.h, false, x-hw, mid-hh, x+hw, mid+hh);
      }
    }
  }
  return true;
}
