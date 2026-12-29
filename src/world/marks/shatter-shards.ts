import type { WorldItem, WorldSink } from '../../contracts/world';
import type { Hazard } from '../../sim/contract';
import { settingNumber } from '../../data/settings';
import { edgeAndShadow, iceBlock } from '../bodies/plan';
import { frameInfo } from '../sheets/pack';
import { cuttingCrop } from './hole';
import { paintNumbers, REDUCE_MOTION_BIT } from './numbers';

export const SHATTER_CARD = 'Shatter Shards, LA5 Flanker, Skirmisher and Sapper';
export const SHARD_DUST = 'shardDust';

// Fan Shot releases three independent spears after its warning lines expire.
// Only the wall-clipped step of each throw supplies its own break point.
export function stoppedJavelin(h: Hazard): boolean {
  return h.phase === 'live' && h.own['stopped'] === true && h.own['by'] === 'enemy_la5_rime_javelineer'
    && (h.attack === 'Single Bolt' || h.attack === 'Fan Shot');
}

// EN18-4: split the crimson head and kick the broken haft back down
// the incoming path. Neither the point nor the fragments fly onward.
function breakJavelin(it: WorldItem, sink: WorldSink, settle: number, melt: number): void {
  const { x, y, angle, size: r } = it;
  const u = r * Math.cos(angle), v = r * Math.sin(angle);
  const ink = 0x111626;
  const back = 2.1 + .9 * settle;
  const a = angle - .36 * settle;
  sink.add('box', x - back * u, y - back * v, 2.7*r, .78*r, a, ink, melt);
  sink.add('box', x - back * u, y - back * v, 2.4*r, .36*r, a, 0xd5b28a, melt);
  for (const side of [-1, 1]) {
    const d = .65 + (side < 0 ? 1.1 : .45) * settle;
    const spread = side * (.38 + 1.1 * settle);
    const px = x - d*u - spread*v, py = y - d*v + spread*u;
    const tilt = angle + side * (.32 + settle);
    sink.add('diamond', px, py, 1.62*r, 1.14*r, tilt, ink, melt);
    sink.add('diamond', px, py, 1.22*r, .79*r, tilt, 0xcd2449, melt);
    sink.add('diamond', px, py, .95*r, .24*r, tilt, 0xffebef, melt);
  }
  sink.add('diamond', x, y, 1.32*r, .9*r, angle, 0x375370, melt);
  sink.add('diamond', x, y, .97*r, .51*r, angle, 0xe2f8ff, melt);
}

/** Harmless recovery: broken ice, never a closed rim or a lingering bolt. */
export function shardDust(it: WorldItem, sink: WorldSink): void {
  const { x, y, size: r, t } = it;
  const ice = iceBlock();
  const settle = it.flags & REDUCE_MOTION_BIT ? 1 : Math.min(1, t * 1.5);
  const melt = Math.min(1, (1 - t) * 3);
  if (it.state === 'javelin') return breakJavelin(it, sink, settle, melt);
  for (const side of [-1, 0, 1]) {
    const u = x + side * r * (.55 + .8 * settle);
    const v = y + r * (.35 * side - (side ? .55 : 1) * (1 - settle));
    const angle = side * .48 + (1 - settle) * 1.2;
    const w = r * (side ? 1.1 : 1.5), h = r * (1.4 - .65 * settle);
    sink.add('diamond', u, v, w, h, angle, ice.darkRgb, .78 * melt);
    sink.add('diamond', u, v - .1 * r, .7 * w, .66 * h, angle, side ? ice.rgb : ice.lightRgb, melt);
  }
}

/** One call per locked ray, not a fan inferred from a carrier. A wall can
 * shorten a ray or suppress it entirely. The Bolt already owns the clock. */
export function shatterShards(it: WorldItem, sink: WorldSink): void {
  if (it.state === 'wallShatter' && it.form === 'tell' && it.seen !== 'spent' && it.from && it.lineEnd) {
    const dx = it.lineEnd.x - it.from.x, dy = it.lineEnd.y - it.from.y;
    const length = Math.hypot(dx, dy), r = Math.min(it.size, length / 4);
    if (!(r > 0)) return;
    const angle = Math.atan2(dy, dx), u = dx / length, v = dy / length;
    const heat = it.flags & REDUCE_MOTION_BIT ? .5 : it.t;
    const reach = Math.min(length - 2*r, (5 + 5*heat)*r);
    const ice = iceBlock();
    // Each point grows into its own warned arm, never across the safe fork.
    const facet = (span: number, width: number, colour: number) => {
      const d = r + span / 2;
      sink.add('tri', it.from!.x + u*d, it.from!.y + v*d, span, width, angle, colour, 1);
    };
    facet(reach, 2*r, ice.darkRgb);
    facet(.81*reach, 1.42*r, ice.rgb);
    facet(.64*reach, .72*r, ice.lightRgb);
    // Break at the contact, not at the inset capsule. Each half of the
    // fracture travels only inside its own arm before the point takes over.
    const split = Math.min(1, it.t * 3);
    if (split < 1) {
      const spread = it.flags & REDUCE_MOTION_BIT ? .5 : split;
      for (const side of [-1, 1]) {
        const d = Math.min(length - 1.5*r, (1.5 + spread * (side < 0 ? 1.3 : 3.5)) * r);
        const offset = side * .39 * r;
        const x = it.from.x + u*d - v*offset, y = it.from.y + v*d + u*offset;
        const turn = angle + side * .36;
        sink.add('diamond', x, y, 3*r, 1.2*r, turn, ice.darkRgb, 1 - split);
        sink.add('diamond', x, y, 2.4*r, .77*r, turn, ice.lightRgb, 1 - split);
      }
    }
    return;
  }
  if (it.card !== SHATTER_CARD || it.seen === 'spent' || !(it.size > 0)) return;
  const still = !!(it.flags & REDUCE_MOTION_BIT);
  if (it.kind === 'shot' && it.form === 'live') return fly(it, sink, still);
  if (it.kind !== 'hazard' || it.mark !== 'boltLine' || it.form !== 'tell') return;
  const dx = it.x2 - it.x, dy = it.y2 - it.y;
  const length = Math.hypot(dx, dy);
  const r = Math.min(it.size, length / 6);
  if (!(r > 0)) return;
  const a = Math.atan2(dy, dx), u = dx / length, v = dy / length;
  const ice = iceBlock();
  const key = it.t < 1/3 ? 0 : it.t < 2/3 ? 1 : 2;
  // White fault at the foot, then a pointed nub and finally a long
  // split-face crystal. Keep even the outer ink inside the ungrown ray.
  for (const side of [-1, 1]) {
    const x = it.x + r * (u * (2 + side) - .12 * v);
    const y = it.y + r * (v * (2 + side) + .12 * u);
    sink.add('box', x, y, 2.2*r, .66*r, a - side*.31, ice.darkRgb, 1);
    sink.add('box', x, y, 2*r, .29*r, a - side*.31, ice.lightRgb, 1);
  }
  if (!key) return;
  // A javelin stopped at a gate leaves barely a disk's length of track.
  // Root the crystal in the round start cap instead of shrinking its width
  // with travel. Both rear corners (.60, ±.75 radii) stay inside that cap.
  const clipped = length < 3 * it.size;
  const root = clipped ? -.60 * it.size : .7*r;
  const span = clipped ? (length - root) * (key === 1 ? .60 : .96) : (key === 1 ? 2.6 : 4.6) * r;
  const facet = clipped ? 1.5 * it.size / 1.8 : r;
  const x = it.x + u * (root + span/2), y = it.y + v * (root + span/2);
  const back = clipped ? .10 * span : .16*r;
  sink.add('tri', x, y, span, 1.8*facet, a, ice.darkRgb, 1);
  // The pane points from lower left to upper right. Fit that diagonal
  // along the ray; either other corner lies less than w off its axis.
  const pane = 'body-ice/pane-2';
  const w = Math.min(.78*facet, .36*span);
  const h = Math.sqrt(span*span - w*w);
  const turn = a + Math.atan2(h, w);
  if (frameInfo(pane) && !cuttingCrop(sink, x, y, w/2, h/2, turn)) {
    sink.picture(pane, x, y, w, h, turn, 0xffffff, 1, .5, .5);
  } else {
    sink.add('tri', x - back*u, y - back*v, span*.72, 1.16*facet, a, ice.rgb, 1);
    sink.add('tri', x - back*u + .26*facet*v, y - back*v - .26*facet*u, span*.72, .48*facet, a, ice.lightRgb, 1);
  }
  if (key === 2 && !still) {
    const alpha = .65 * Math.sin((Math.min(1, it.t) * 3 - 2) * Math.PI);
    for (const turn of [a, a + Math.PI/2])
      sink.add('box', x, y, 1.42*r, .24*r, turn, 0xffffff, alpha);
  }
}

/** The weapon-clearance stencil follows the same rise as the painted disk. */
export function shardHeight(flown: number): number {
  const t = Math.min(1, Math.max(0, flown) / settingNumber('shot_settle_L'));
  return settingNumber('shot_flight_height_L') * t*t*(3 - 2*t);
}

/** LR474 (8): the disk rises from the floor, not a shooter's muzzle.
 * Spin only the facets: neither the contact shadow nor the rims wobble. */
function fly(it: WorldItem, sink: WorldSink, still: boolean): void {
  const { x, y, size: r, angle } = it;
  const d = Math.max(0, it.flown ?? Math.hypot(x - it.x2, y - it.y2));
  const cy = y - shardHeight(d);
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const ice = iceBlock();
  const feather = settingNumber('shot_shadow_feather_L');
  const opacity = 1 - Math.sqrt(1 - settingNumber('shot_shadow_alpha'));
  const sw = r * settingNumber('shot_shadow_w_share'), sh = r * settingNumber('shot_shadow_h_share');
  const shadow = edgeAndShadow().shadowRgb;
  for (const pad of [-feather/2, feather/2])
    sink.add('disc', x, y, sw + pad, sh + pad, 0, shadow, opacity);
  const tail = Math.min(settingNumber('shot_tail_len_L'), d - r);
  if (tail > 0) {
    const alpha = settingNumber('shot_tail_alpha');
    for (let i = 0; i < 6; i++) {
      const f = (i + .5)/6, back = r + tail*f;
      sink.add('box', x - Math.cos(angle)*back, cy - Math.sin(angle)*back, tail/6, 2*r*(1 - 2*f/3),
        angle, n.palette.core, alpha*(1 - f));
    }
  }
  const px = sink.pixelL ?? 0;
  const dark = Math.max(2*px, settingNumber('shot_rim_dark_L') * (n.highlight ? 2 : 1));
  const bright = Math.max(2*px, settingNumber('shot_rim_bright_L'));
  sink.add('disc', x, cy, r + dark + bright, r + dark + bright, 0, n.palette.rim, 1);
  sink.add('disc', x, cy, r + bright, r + bright, 0, n.palette.bright, 1);
  sink.add('disc', x, cy, r, r, 0, ice.darkRgb, 1);
  const spin = angle + (still ? 0 : d * Math.PI);
  const chip = frameInfo('body-ice/chunk');
  if (chip) {
    // Fit the whole rotating rectangle inside the disk. Neither bright
    // edge nor dark surround can be covered by a passing corner.
    const k = 2*r / Math.hypot(chip.w, chip.h);
    sink.picture('body-ice/chunk', x, cy, chip.w*k, chip.h*k, spin, 0xffffff, 1, .5, .5);
    return;
  }
  for (const side of [-1, 1]) {
    sink.add('tri', x + Math.cos(spin)*side*.41*r, cy + Math.sin(spin)*side*.41*r,
      .84*r, 1.38*r, spin + (side < 0 ? Math.PI : 0), side < 0 ? ice.rgb : ice.lightRgb, 1);
  }
}
