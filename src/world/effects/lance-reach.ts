// The ground band and the painted lance use the same projection. Importing
// rider art here would load the entire effects registry before the band exists.
import type { WorldItem } from '../../contracts/world';

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}
/** Fast at first, slow at the end: a thing thrown. */
export function thrown(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

// PICKS of the Lance's look, every one a share (of the thrust's life, of the lane): no length or time of the
// game stands here. The lane's length and width come from the item.
export const LANCE = {
  /** The point is at this share of the lane on the first tick and at its end at `outBy` of the life: the thrust goes out fast and stands. */
  from: 0.35,
  outBy: 0.3,
  /** From this share of the life on the thrust thins and its afterimage shows; what is left of the thrust on the last tick. */
  fadeFrom: 0.55,
  fadeTo: 0.3,
  /** The afterimage at its strongest, at the end of the life. */
  after: 0.7,
  /** The pieces are laid twice, as the Greatsword's cut is: as paint at `body` of their alpha, then as light, added, at `glow`. */
  body: 0.75,
  glow: 0.3,
  /** The rules' lane is a capsule: its round end reaches the half width past the far end. The point's foremost paint lies this share of the half width past it: on the capsule's foremost point. */
  cap: 1,
} as const;

/**
 * Reach from the near end in L. The Lance hits the entire capsule at once: its live steel and
 * its ground band (reach.ts) must agree even on the first interpolated frame. Charge extends separately.
 */
export function lanceOutL(item: WorldItem): number {
  const lane = Math.hypot(item.x2 - item.x, item.y2 - item.y);
  if (!(lane > 0) || !(item.size > 0)) return 0;
  const full = lane + item.size * LANCE.cap;
  if (item.look === 'knight_lance' && (item.state === 'live' || item.state === 'reach')) return full;
  return full * (LANCE.from + (1 - LANCE.from) * thrown(clamp01(item.t) / LANCE.outBy));
}
