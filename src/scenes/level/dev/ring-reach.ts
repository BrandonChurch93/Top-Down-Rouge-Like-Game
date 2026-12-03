// A solid prop against a ring's wall, for the dev page's reading of a boss's ring (dev.ts, ringSpot; the
// still of ring-spot-still.mjs). It measures; it rules nothing: where a ring locks is the rules'
// (src/sim/boss/index.ts, ringSpot, on kit/addenda/007-a-ring-and-the-solids.md, rule 2). The wall here is
// the ring's radius; the band outside it (game-plan/BALANCE-feel.md l.132) is not counted, as the rules
// count none.
import type { SolidShape } from '../../../sim/index';

/** A solid against a ring: which side of the wall it is on, how far its edge is from the wall where it is whole on one side, and how deep the wall is in it where it is crossed. */
export interface AtRing {
  side: 'inside' | 'crossed' | 'outside';
  /** The edge's distance from the wall, in L, of a solid whole inside or whole outside; 0 of one crossed. */
  gapL: number;
  /** How deep the wall is in a solid it crosses, in L: the lesser of the solid's reach past the wall inward and outward; 0 of one not crossed. */
  depthL: number;
  /** Rule 2's pocket: the wall crosses the solid, or the solid is inside with its edge nearer the wall than `clearL`. */
  pocket: boolean;
}

/**
 * The nearest and the farthest point of a solid from a spot, in L: a round one by its radius, a long one by
 * its spine (the nearest point of the spine, the farther of its two ends), thickened by its radius.
 */
export function reachOf(sh: SolidShape, cx: number, cy: number): { near: number; far: number } {
  if (sh.kind === 'capsule') {
    const len2 = sh.hx * sh.hx + sh.hy * sh.hy;
    const along = len2 > 0 ? Math.max(-1, Math.min(1, ((cx - sh.x) * sh.hx + (cy - sh.y) * sh.hy) / len2)) : 0;
    return {
      near: Math.hypot(cx - (sh.x + along * sh.hx), cy - (sh.y + along * sh.hy)) - sh.r,
      far: Math.max(Math.hypot(cx - (sh.x + sh.hx), cy - (sh.y + sh.hy)), Math.hypot(cx - (sh.x - sh.hx), cy - (sh.y - sh.hy))) + sh.r,
    };
  }
  const d = Math.hypot(cx - sh.x, cy - sh.y);
  return { near: d - sh.r, far: d + sh.r };
}

/** A solid against the ring of radius `r` round (cx, cy), with `clearL` the width under which a solid inside makes a pocket at the wall. */
export function atRing(sh: SolidShape, cx: number, cy: number, r: number, clearL: number): AtRing {
  const { near, far } = reachOf(sh, cx, cy);
  const side = far <= r ? 'inside' : near >= r ? 'outside' : 'crossed';
  const gapL = side === 'inside' ? r - far : side === 'outside' ? near - r : 0;
  const depthL = side === 'crossed' ? Math.min(r - near, far - r) : 0;
  return { side, gapL, depthL, pocket: side === 'crossed' || (side === 'inside' && gapL < clearL) };
}
