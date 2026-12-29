import type { WorldItem, WorldSink } from '../../contracts/world';
import { enemyCardNumber } from '../../data/enemy-card-measures';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { frameInfo } from '../sheets/pack';
import { hitLookOf, reducedHitTint } from './plan';

const pharaoh = 'enemy_la4_pharaoh_of_dust';
const buried = 'field-la4/' + pharaoh + '_phase2_tell';
const erupt = ticksOf(enemyCardNumber('D3. Beneath the Crown, Pharaoh of Dust', 'Keys', 'time_s'));
const hit = reducedHitTint();

/** Replace the body only while it travels the neutral seam or waits under
 * the mouth. The first live column and the recovery use the full field cut. */
export function paintPharaohSeam(item: WorldItem, sink: WorldSink, key: string,
  x: number, y: number, w: number, h: number, rot: number, tint: number, alpha: number): boolean {
  const { state, stateSince, until, flags } = item;
  const now = sink.now;
  if (item.look !== pharaoh || item.picture !== 2 || item.card !== 'D3' ||
      (state !== 'tell' && state !== 'strike') || key !== 'field-la4/' + pharaoh + '_phase2_' + state ||
      item.deadAt !== undefined || item.heldSince !== undefined || item.glamour || item.pale !== undefined ||
      flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.untargetable) ||
      stateSince === undefined || until === undefined || now === undefined || now < stateSince || now >= until)
    return false;
  const elapsed = now - stateSince;
  if (state === 'strike' && elapsed >= erupt) return false;
  // The strike cut throws both stones horizontal. Keep the upright bands
  // on the buried crown until the column actually breaks the surface.
  const crown = state === 'strike' && frameInfo(buried) ? buried : key;

  // The stone bands reach row 96 on both 285x320 cuts. Seat the retained
  // rows on the travelling feet, not in midair at their old screen height.
  const quiet = !!(flags & FLAG.reduceMotion);
  const t = quiet || state === 'strike' ? 1 : Math.min(1, elapsed / (.75 * (until - stateSince)));
  const depth = t*t*(3 - 2*t);
  const cut = depth * (1 - 104/320);
  const tilt = rot * (1 - depth);
  sink.picture(crown, x, y, w, h, tilt, tint, alpha, .5, 1 - cut, false, cut);

  // shapeOf cannot clip the submerged rows. Keep hit feedback on the
  // exposed paint only; a full flash would reveal a second standing body.
  if (flags & (FLAG.flash | FLAG.hitTint) && hitLookOf(sink.flashing, item.form) !== 'none' &&
      (item.hitAt === undefined || now - item.hitAt < hit.ticks))
    sink.picture(crown, x, y, w, h, tilt, hit.rgb, alpha * hit.alpha, .5, 1 - cut, true, cut);

  // Sand displaced where the neutral trail meets the crown. Do not fill
  // the route ahead, or paint across the rider or the Landing rim.
  if (depth > 0) {
    const rider = sink.riderBox?.();
    const drift = quiet || state === 'strike' ? 0 : Math.sin(4 * Math.PI * elapsed / (until - stateSince));
    // The side grit stops short of the straight cut across the breastplate
    // at row 104. Bridge only that gap with the lip of the sand funnel.
    const width = .54 * Math.abs(w), height = .12 * h;
    if (!rider || x + width/2 < rider.x0 || x - width/2 > rider.x1 ||
        y + height/2 < rider.y0 || y - height/2 > rider.y1) {
      sink.picture('floor-la4/wind_0', x, y, width, height, 0, 0xffffff, alpha*depth, .5, .5);
    }
    for (const side of [-1, 1]) {
      const u = x + side * (.28 + .035 * drift) * w;
      const size = .33 * Math.abs(w);
      if (rider && u + size/2 >= rider.x0 && u - size/2 <= rider.x1 &&
          y + size/3 >= rider.y0 && y - size/3 <= rider.y1) continue;
      sink.picture('floor-la4/grit_0', u, y, side*size, size*54/94, 0, 0xffffff, alpha*depth, .5, .5);
    }
  }
  return true;
}
