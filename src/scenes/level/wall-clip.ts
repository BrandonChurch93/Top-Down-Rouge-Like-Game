// The walls' clip of a mark's picture (the lead's mail of Dec 3, 2026, 5:31 PM MT, `Hazard.clip: 'walls'`:
// "A hazard that carries it does not hurt, and is no danger to the way out, at a place whose line of no
// width from the shape's centre (a circle's or a ring's x, y) is cut by a solid of class 'wall' (solidsOf,
// Solid.class === 'wall'; the contract's firstHit with radius 0; never a pillar, a prop, a gate or a
// barrier). The scene cuts the mark's picture at the same walls ... the same line of no width, so floor
// shown clear is floor the game counts as clear"; game-plan/ENEMIES-elites.md l.188, l.390 and l.479,
// "clipped at walls").
//
// What is left of the mark is seen from its middle: along each way out from the middle it reaches to the
// first wall, or to its own rim. That is said here as pieces that go once round the middle, each a wedge
// with its own reach:
//  - where no wall stands in a wedge, the piece is the mark's own wedge, whole: exact.
//  - in front of a wall the wedge is laid in thin slices, each reaching as far as the wall's face lies at
//    the farther of its two sides. A wall is round or a thickened straight line (the contract's SolidShape),
//    so its face between two ways never lies farther than at the farther of the two: a slice never shows
//    less than what hurts. What it shows more is the step between the slice and the face, which lies in the
//    wall's body but for a sliver at the wall's ends. A STAND-IN in that: the face is a stair of arcs, not
//    the wall's own line.
// The reach along a way is asked of the contract's firstHit, with radius 0, of each wall by itself.
// Pure: no clock, nothing kept.
import { asin, atan2, cos, hypot, sin, TAU } from '../../core/math';
import { firstHit, solidGap } from '../../sim/contract/index';
import type { Solid } from '../../sim/contract/index';

/**
 * One piece of a cut mark: the wedge from the way `from` to the way `to` (radians as atan2 of
 * src/core/math.ts measures them, `to` greater than `from`, `to` may pass a whole turn) that reaches `r`
 * from the mark's middle, in L. The pieces of a cut are in order and go once round at most.
 */
export interface CutPiece { from: number; to: number; r: number }

/**
 * The fineness of the stair in front of a wall: the most slices a whole turn is laid in. The scene's own
 * drawing fineness, no number of the game: at the plan's widest clipped mark (ENEMIES-elites.md l.479) a
 * slice's rim is far under the rider's hurt radius long (tests/scenes/level/wall-clip.test.ts holds what the
 * stair shows past a wall against that radius).
 */
const SLICES_A_TURN = 720;

/** A slice's two sides are asked this share of its width inside it, so that neither lies on a wall's silhouette. */
const INSIDE = 1 / 1024;

/** An angle brought into (-PI, PI]. */
function wrap(a: number): number {
  let x = a % TAU;
  if (x > TAU / 2) x -= TAU;
  else if (x <= 0 - TAU / 2) x += TAU;
  return x;
}

/** An angle brought into [0, TAU). */
function turn(a: number): number {
  const x = a % TAU;
  return x < 0 ? x + TAU : x;
}

/** A wall as seen from the mark's middle: the way to its own middle, and how far to each side of it it is seen. */
interface Seen { solid: Solid; mid: number; lo: number; hi: number }

const ONE: Solid[] = [];

/** How far along the way `a` from (cx, cy) one wall is first met, in L; `reach` where it is not met within it. */
function metAt(solid: Solid, cx: number, cy: number, a: number, reach: number): number {
  ONE[0] = solid;
  const hit = firstHit(ONE, cx, cy, cx + cos(a) * reach, cy + sin(a) * reach, 0);
  return hit ? hit.t * reach : reach;
}

/**
 * The cut of a round mark (its middle `cx`, `cy` and its reach `r`, in L) at the walls among `solids`
 * (every other class is passed over). Null where no wall stands within the mark's reach: the mark is whole
 * and is drawn as it is. Else the pieces that are left, in order round the middle; none where the middle
 * itself stands in a wall (a line from inside a solid is cut at once: src/sim/contract/solids.ts, firstHit).
 * A ring's hole is not this function's: its reader leaves out what lies inside the hole.
 */
export function wallCut(cx: number, cy: number, r: number, solids: readonly Solid[]): CutPiece[] | null {
  const seen: Seen[] = [];
  for (let i = 0; i < solids.length; i++) {
    const solid = solids[i]!;
    if (solid.class !== 'wall') continue;
    const gap = solidGap(solid.shape, cx, cy);
    if (gap >= r) continue;
    if (gap <= 0) return [];
    const s = solid.shape;
    const mid = atan2(s.y - cy, s.x - cx);
    let lo = 0;
    let hi = 0;
    // A circle is seen as its own disk; a capsule as its two end disks and all between them, which from
    // outside it is less than half a turn wide and holds the way to its middle.
    const ends = s.kind === 'capsule' ? 2 : 1;
    for (let e = 0; e < ends; e++) {
      const sign = e === 0 ? 1 : 0 - 1;
      const ex = s.kind === 'capsule' ? s.x + sign * s.hx : s.x;
      const ey = s.kind === 'capsule' ? s.y + sign * s.hy : s.y;
      const d = hypot(ex - cx, ey - cy);
      const wide = d > s.r ? asin(s.r / d) : TAU / 4;
      const at = wrap(atan2(ey - cy, ex - cx) - mid);
      if (e === 0 || at - wide < lo) lo = at - wide;
      if (e === 0 || at + wide > hi) hi = at + wide;
    }
    if (hi > lo) seen.push({ solid, mid, lo, hi });
  }
  if (seen.length === 0) return null;

  // The ways at which a wall's silhouette lies, in order from the first: between two of them every wall is
  // either seen all the way or not at all.
  const edges: number[] = [];
  for (const w of seen) edges.push(turn(w.mid + w.lo), turn(w.mid + w.hi));
  edges.sort((a, b) => a - b);

  const out: CutPiece[] = [];
  const lay = (from: number, to: number, reach: number): void => {
    if (!(to > from)) return;
    const last = out[out.length - 1];
    if (last && last.to === from && last.r === reach) last.to = to;
    else out.push({ from, to, r: reach });
  };
  const step = TAU / SLICES_A_TURN;
  const over: Seen[] = [];
  for (let i = 0; i < edges.length; i++) {
    const a = edges[i]!;
    const b = i + 1 < edges.length ? edges[i + 1]! : edges[0]! + TAU;
    if (!(b > a)) continue;
    const middle = (a + b) / 2;
    over.length = 0;
    for (const w of seen) {
      const at = wrap(middle - w.mid);
      if (at > w.lo && at < w.hi) over.push(w);
    }
    if (over.length === 0) {
      lay(a, b, r);
      continue;
    }
    const n = Math.ceil((b - a) / step);
    for (let k = 0; k < n; k++) {
      const from = a + ((b - a) * k) / n;
      const to = k + 1 < n ? a + ((b - a) * (k + 1)) / n : b;
      const inset = (to - from) * INSIDE;
      let reach = r;
      for (const w of over) {
        const d0 = metAt(w.solid, cx, cy, from + inset, r);
        const d1 = metAt(w.solid, cx, cy, to - inset, r);
        const far = d0 > d1 ? d0 : d1;
        if (far < reach) reach = far;
      }
      lay(from, to, reach);
    }
  }
  return out;
}

/**
 * Whether the place (x, y) lies in a cut's pieces, the mark's middle at (cx, cy): in the wedge of one of
 * them and no farther from the middle than it reaches.
 */
export function inCut(cut: readonly CutPiece[], cx: number, cy: number, x: number, y: number): boolean {
  if (cut.length === 0) return false;
  const d = hypot(x - cx, y - cy);
  const first = cut[0]!.from;
  const at = first + turn(atan2(y - cy, x - cx) - first);
  for (let i = 0; i < cut.length; i++) {
    const p = cut[i]!;
    if (at >= p.from && at <= p.to) return d <= p.r;
  }
  return false;
}
