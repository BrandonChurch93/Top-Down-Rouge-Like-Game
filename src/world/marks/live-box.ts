import type { WorldItem, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import type { PaintNumbers } from './numbers';
import type { Widths } from './paint';
import { fill, share, type Card } from './shapes';
import { ramAcrossFirst } from './turnback-ram';

/** A live lane can include both untraversed floor and floor retained under
 * its owner. Neither end of the wash reliably locates the attacking box. */
export function liveBoxFront(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (it.form !== 'live' || it.seen || card.kind !== 'lane' || !it.liveBox) return false;
  const { x, y, hx, hy, w: halfWidth } = it.liveBox;
  const half = Math.hypot(hx, hy);
  if (!(half > 0 && halfWidth > 0) || !Number.isFinite(x + y + half + halfWidth)) return false;
  const angle = Math.atan2(hy, hx);
  // Keep the Roc's contact wash and crest without a solid block under the bird.
  const roc = it.rushLand === 'LA4' && (it.card === 'S1' || it.card === 'S4');
  const strength = roc ? .4 * n.coreStrength : n.coreStrength;
  // Rounded contact margin for the rider's feet, not the larger clearance
  // pad. The parent paints the route's rim once, outside this fill.
  fill((shape, cx, cy, sx, sy, rot, p0, p1) => {
    sink.add(shape, cx, cy, sx, sy, rot, n.palette.core, strength, p0, p1);
  }, { kind: 'lane', x, y, x2: x, y2: y, square: true, way: angle, reach: half, r: halfWidth },
  settingNumber('rider_hurt_radius_L'));

  if (!roc) sink.add('box', x, y, half * 2, halfWidth * 2, angle, n.palette.core, n.stripeStrength);
  // Keep the bright crest inside even on the first thin slice of a wave.
  // Follow the brow, horns or lance point, not the flank of the short
  // launch box. Leave the swept footprint untouched.
  const across = (it.contactLand === 'LA1' || it.contactLand === 'LA5' || it.contactLand === 'LA6' || it.contactLand === 'LA8') &&
    it.card === 'Ram, Telegraphed Charger' &&
    ramAcrossFirst(half, halfWidth);
  const depth = across ? halfWidth : half;
  const line = Math.min(w.pale, depth * 0.5);
  const offset = (depth - line / 2) / half;
  sink.add('box', x + (across ? hy : hx) * offset, y + (across ? -hx : hy) * offset,
    line, (across ? half : halfWidth) * 2, across ? angle - Math.PI / 2 : angle, n.palette.bright, 1);
  return true;
}

/** Round sweeps include the step between the previous and current caps.
 * A stationary first cap still faces down the lane, not due east. */
export function liveCapsuleFront(it: WorldItem, card: Card, sink: WorldSink, n: PaintNumbers, w: Widths): boolean {
  if (!it.liveCapsule || it.form !== 'live' || it.seen || it.line || it.edges || card.kind !== 'lane') return false;
  const { x0, y0, x1, y1, r } = it.liveCapsule;
  if (!(r > 0) || !Number.isFinite(x0 + y0 + x1 + y1 + r)) return false;
  const still = x0 === x1 && y0 === y1;
  const angle = still
    ? it.pounceAngle ?? card.way ?? Math.atan2(card.y2 - card.y, card.x2 - card.x)
    : Math.atan2(y1 - y0, x1 - x0);
  const sweep: Card = still
    ? { kind: 'round', x: x1, y: y1, r, hole: 0 }
    : { kind: 'lane', x: x0, y: y0, x2: x1, y2: y1, r };
  const core = (pad: number, strength: number) => fill((shape, x, y, sx, sy, rot, p0, p1) => {
    sink.add(shape, x, y, sx, sy, rot, n.palette.core, strength, p0, p1);
  }, sweep, pad);
  core(settingNumber('rider_hurt_radius_L'), n.coreStrength);
  core(0, n.stripeStrength);
  sink.add('sector', x1, y1, r, r, angle, n.palette.bright, 1, Math.PI / 2, share(1 - Math.min(.25, w.pale / r)));
  return true;
}
