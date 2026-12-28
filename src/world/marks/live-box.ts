import type { WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { fill, type Card } from './shapes';

type Box = { readonly x: number; readonly y: number; readonly hx: number; readonly hy: number; readonly w: number };

/** A live lane can include both untraversed floor and floor retained under
 * its owner. Neither end of the wash reliably locates the attacking box. */
export function liveBoxFront(it: WorldItem & { readonly liveBox?: Box }, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'live' || card.kind !== 'lane' || !it.liveBox) return false;
  const { x, y, hx, hy, w: halfWidth } = it.liveBox;
  const half = Math.hypot(hx, hy);
  if (!(half > 0 && halfWidth > 0) || !Number.isFinite(x + y + half + halfWidth)) return false;
  const angle = Math.atan2(hy, hx);
  // Rounded contact margin for the rider's feet, not the larger clearance
  // pad. The parent paints the route's rim once, outside this fill.
  fill((shape, cx, cy, sx, sy, rot, p0, p1) => {
    sink.add(shape, cx, cy, sx, sy, rot, n.palette.core, n.coreStrength, p0, p1);
  }, { kind: 'lane', x, y, x2: x, y2: y, square: true, way: angle, reach: half, r: halfWidth },
  settingNumber('rider_hurt_radius_L'));

  sink.add('box', x, y, half * 2, halfWidth * 2, angle, n.palette.core, n.stripeStrength);
  // Keep the bright crest inside even on the first thin slice of a wave.
  const line = Math.min(w.pale, half * 0.5);
  const offset = 1 - line / (2 * half);
  sink.add('box', x + hx * offset, y + hy * offset, line, halfWidth * 2, angle, n.palette.bright, 1);
  return true;
}
