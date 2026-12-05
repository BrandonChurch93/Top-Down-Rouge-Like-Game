// The walls' clip of a mark's picture (the lead's mail of Dec 3, 2026, 5:31 PM MT, `Hazard.clip: 'walls'`:
// "A hazard that carries it does not hurt, and is no danger to the way out, at a place whose line of no
// width from the shape's centre (a circle's or a ring's x, y) is cut by a solid of class 'wall' (solidsOf,
// Solid.class === 'wall'; the contract's firstHit with radius 0; never a pillar, a prop, a gate or a
// barrier). The scene cuts the mark's picture at the same walls ... the same line of no width, so floor
// shown clear is floor the game counts as clear"; game-plan/ENEMIES-elites.md l.188, l.390 and l.479,
// "clipped at walls").
// Which solids are such walls is the contract's word since the gate's rev, not this file's: clipsMark of
// src/sim/contract/solids.ts (the row `clips` of SOLID_STOPS: a map's wall, and a gate as the wall; the
// lead's mail of Dec 4, 2026, 5:52 AM MT, the clipsMark row). Wherever this file says "wall", it means those.
//
// What is left of the mark is seen from its middle: along each way out from the middle it reaches to the
// first wall, or to its own rim. That is said here as pieces that go round the middle (a sector's: across
// its own wedge), each a wedge with its own reach:
//  - where no wall stands in a wedge, the piece is the mark's own wedge, whole: exact.
//  - in front of a wall the wedge is laid in thin slices, each reaching as far as the wall's face lies at
//    the farther of its two sides. A wall is round or a thickened straight line (the contract's SolidShape):
//    a body with no dent, so its face between two ways never lies farther than at the farther of the two
//    (were it farther, the straight stretch between the face's two places, which lies in the wall, would be
//    met first). A slice never shows less than what hurts. What it shows more is the step between the slice
//    and the face, which lies in the wall's body but for a sliver at the wall's ends. A STAND-IN in that:
//    the face is a stair of arcs, not the wall's own line.
// The reach along a way is asked of the contract's firstHit, with radius 0, of each wall by itself; at the
// way that grazes a wall's end it is the length to the place it grazes, worked here.
// Pure: no clock, nothing kept.
import { asin, atan2, cos, hypot, sin, PI, TAU } from '../../core/math';
import { clipsMark, firstHit, solidGap } from '../../sim/contract/index';
import type { Solid } from '../../sim/contract/index';

/**
 * One piece of a cut mark: the wedge from the way `from` to the way `to` (radians as atan2 of
 * src/core/math.ts measures them, `to` greater than `from`, `to` may pass a whole turn) that reaches `r`
 * from the mark's middle, in L. The pieces of a cut rise by their way and lie over nothing. A round mark's
 * and a ring's go once round: the first `from` in [0, TAU), the last `to` the first `from` and a whole turn.
 * A sector's (its half angle under half a turn) lie across its own wedge: the first `from` its first side,
 * the last `to` its second, as its item says them.
 */
export interface CutPiece { from: number; to: number; r: number }

/**
 * The fineness of the stair in front of a wall: the most slices a whole turn is laid in. The scene's own
 * drawing fineness, no number of the game: at the plan's widest clipped mark (ENEMIES-elites.md l.479) a
 * slice's rim is far under the rider's hurt radius long (tests/scenes/level/wall-clip.test.ts holds what the
 * stair shows past a wall against that radius).
 */
const SLICES_A_TURN = 240;

/**
 * A wall is taken this much narrower at each of its two sides than it is seen, in radians: the rounding of
 * a way worked twice (here and by a reader), no number of the game. So a place a rounding inside a wall's
 * side, which the contract's line may graze past, lies in the clear piece beside it: never less.
 */
const SIDE_HAIR = 1 / (1 << 30);

/** An angle brought into (-PI, PI]. */
function wrap(a: number): number {
  let x = a % TAU;
  if (x > PI) x -= TAU;
  else if (x <= 0 - PI) x += TAU;
  return x;
}

/** An angle brought into [0, TAU). */
function turn(a: number): number {
  const x = a % TAU;
  return x < 0 ? x + TAU : x;
}

/**
 * A wall as seen from the mark's middle: the way to its own middle, how far to each side of it it is seen
 * (`lo` under 0, `hi` over it), and how far off the way of each side grazes it.
 */
interface Seen { solid: Solid; mid: number; lo: number; hi: number; farLo: number; farHi: number }
/** One side of a wall's silhouette, as a way in [0, TAU). */
interface Side { at: number; wall: Seen; first: boolean }

const ONE: Solid[] = [];

/** How far along the way `a` from (cx, cy) one wall is first met, in L; `reach` where it is not met within it. */
function metAt(solid: Solid, cx: number, cy: number, a: number, reach: number): number {
  ONE[0] = solid;
  const hit = firstHit(ONE, cx, cy, cx + cos(a) * reach, cy + sin(a) * reach, 0);
  return hit ? hit.t * reach : reach;
}

/**
 * The walls among `solids` (clipsMark) that reach within `r` of (cx, cy), each as it is seen from there
 * (Seen). Null where the place itself stands in one of them: a line from inside a solid is cut at once
 * (src/sim/contract/solids.ts, firstHit).
 */
function seenFrom(cx: number, cy: number, r: number, solids: readonly Solid[]): Seen[] | null {
  const seen: Seen[] = [];
  for (let i = 0; i < solids.length; i++) {
    const solid = solids[i]!;
    if (!clipsMark(solid)) continue;
    const gap = solidGap(solid.shape, cx, cy);
    if (gap >= r) continue;
    if (gap <= 0) return null;
    const s = solid.shape;
    const mid = atan2(s.y - cy, s.x - cx);
    let lo = 0;
    let hi = 0;
    let farLo = 0;
    let farHi = 0;
    // A circle is seen as its own disk; a capsule as its two end disks and all between them, which from
    // outside it is less than half a turn wide and holds the way to its middle. The way of a side grazes
    // the disk it is the side of, at the length of the tangent to it.
    const ends = s.kind === 'capsule' ? 2 : 1;
    for (let e = 0; e < ends; e++) {
      const sign = e === 0 ? 1 : 0 - 1;
      const ex = s.kind === 'capsule' ? s.x + sign * s.hx : s.x;
      const ey = s.kind === 'capsule' ? s.y + sign * s.hy : s.y;
      const d = hypot(ex - cx, ey - cy);
      const wide = d > s.r ? asin(s.r / d) : TAU / 4;
      const graze = d > s.r ? Math.sqrt(d * d - s.r * s.r) : 0;
      const at = wrap(atan2(ey - cy, ex - cx) - mid);
      if (e === 0 || at - wide < lo) { lo = at - wide; farLo = graze; }
      if (e === 0 || at + wide > hi) { hi = at + wide; farHi = graze; }
    }
    lo += SIDE_HAIR;
    hi -= SIDE_HAIR;
    if (hi > lo) seen.push({ solid, mid, lo, hi, farLo: farLo < r ? farLo : r, farHi: farHi < r ? farHi : r });
  }
  return seen;
}

/**
 * The cut of a round mark, a ring or a sector (its middle or its point `cx`, `cy` and its reach `r`, in L;
 * a sector's way `dir` and half angle `half`, in radians; a round mark and a ring give none) at the walls
 * among `solids` (those the contract's clipsMark says cut a mark; every other class is passed over). Null where no wall cuts it: the mark is whole and is
 * drawn as it is. Else the pieces that are left, in order (CutPiece); none where the middle itself stands in
 * a wall (a line from inside a solid is cut at once: src/sim/contract/solids.ts, firstHit).
 * A ring's and a sector's hole is not this function's: its reader leaves out what lies inside the hole.
 */
export function wallCut(cx: number, cy: number, r: number, solids: readonly Solid[], dir = 0, half = PI): CutPiece[] | null {
  const seen = seenFrom(cx, cy, r, solids);
  if (seen === null) return [];
  if (seen.length === 0) return null;

  // The ways at which a wall's silhouette lies, in order from the first: between two of them every wall is
  // either seen all the way or not at all.
  const sides: Side[] = [];
  for (const w of seen) sides.push({ at: turn(w.mid + w.lo), wall: w, first: true }, { at: turn(w.mid + w.hi), wall: w, first: false });
  sides.sort((a, b) => a.at - b.at);

  const round: CutPiece[] = [];
  const lay = (from: number, to: number, reach: number): void => {
    if (!(to > from)) return;
    const last = round[round.length - 1];
    if (last && last.to === from && last.r === reach) last.to = to;
    else round.push({ from, to, r: reach });
  };
  const step = TAU / SLICES_A_TURN;
  const over: Seen[] = [];
  const before: number[] = [];
  for (let i = 0; i < sides.length; i++) {
    const start = sides[i]!;
    const end = sides[i + 1 < sides.length ? i + 1 : 0]!;
    const a = start.at;
    const b = i + 1 < sides.length ? end.at : end.at + TAU;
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
    // Each wall's face at the slices' sides, asked once a side: a slice reaches as far as the nearest wall
    // of it lies at the farther of its two sides.
    const n = Math.ceil((b - a) / step);
    for (let k = 0; k <= n; k++) {
      const at = k < n ? a + ((b - a) * k) / n : b;
      let reach = r;
      for (let j = 0; j < over.length; j++) {
        const w = over[j]!;
        const d = k === 0 && start.wall === w && start.first ? w.farLo : k === n && end.wall === w && !end.first ? w.farHi : metAt(w.solid, cx, cy, at, r);
        if (k > 0) {
          const far = d > before[j]! ? d : before[j]!;
          if (far < reach) reach = far;
        }
        before[j] = d;
      }
      if (k > 0) lay(a + ((b - a) * (k - 1)) / n, at, reach);
    }
  }
  if (!(half < PI)) return round;

  // A sector: the pieces that lie in its own wedge, cut at its two sides.
  const from = dir - half;
  const to = dir + half;
  const out: CutPiece[] = [];
  let cutAny = false;
  for (let lap = Math.floor((from - round[0]!.from) / TAU) - 1; ; lap++) {
    const by = lap * TAU;
    if (round[0]!.from + by >= to) break;
    for (const p of round) {
      const last = out[out.length - 1];
      // The pieces go round with no gap: one begins where the one before it ends, the same number (the
      // turn's own first and last side are one way, a whole turn apart, and round differently).
      const f = last ? last.to : from;
      const t = p.to + by < to ? p.to + by : to;
      if (!(t > f)) continue;
      if (p.r < r) cutAny = true;
      if (last && last.r === p.r) last.to = t;
      else out.push({ from: f, to: t, r: p.r });
    }
  }
  return cutAny ? out : null;
}

/**
 * How far along the way `a` from (cx, cy) one wall's body is left behind, in L: its far face on that way.
 * `reach` where the body runs to `reach` or past it, and where the way does not meet it within `reach`.
 * Asked of the contract's firstHit, with radius 0, from the far end of the way back to the place: a wall
 * is a body with no dent, so a way lies in it over one stretch, from the face first met to this one.
 */
function leftAt(solid: Solid, cx: number, cy: number, a: number, reach: number): number {
  ONE[0] = solid;
  const hit = firstHit(ONE, cx + cos(a) * reach, cy + sin(a) * reach, cx, cy, 0);
  return hit ? (1 - hit.t) * reach : reach;
}

/**
 * THE WALLS' SHADOW of a mark's paint (src/contracts/world.ts, WorldItem.paintCut, `wedges`; kit/REQUESTS.md
 * R95 and R128: "The scene hands the marks' painter few wedges for `paintCut` where a mark meets a wall's
 * face"): about the mark's middle (a sector's point) `cx`, `cy`, out to `whole` (the item's size and the
 * plan's outset of the paint), at the walls among `solids` (clipsMark). Null where no wall stands within
 * `whole`: nothing to say. None where the middle itself stands in a wall. Else wedges once round (CutPiece):
 * the first `from` in [0, TAU), each beginning where the one before it ends, the last `to` the first `from`
 * and a whole turn.
 * FEW: the word's own rule takes a wall's true body out of the paint by its box (`boxes`), so the paint ends
 * on the wall's face whatever a wedge's `r` is between that face and the wall's far one. A wedge here is as
 * wide as one `r` can serve: `r` is the reach to the first wall of the wedge's farthest-reaching way (so
 * the paint is never ended short of a face: never less than what hurts), and the wedge is widened while that
 * `r` still lies no farther than the wall's far face on each of its ways (so nothing is painted in the
 * shadow behind the wall). A wall thicker than the stair of its face is one wedge, or a few.
 * A way on which the first wall lies at `whole` or farther is "cut by no wall": `r` is `whole`. So is the
 * slice in which a wall's face passes the rim: what of it lies in the wall is the box's to take.
 * Where one `r` cannot serve a slice (a wall's end seen edge on, where the body is thinner than the stair
 * of its face; two walls that cross in one slice with floor between them) the `r` stays the farthest face:
 * a sliver of the shadow is painted there, as the stand-in's stair has it: more than hurts, never less.
 * The faces are asked at the sides of the same thin slices as wallCut's (SLICES_A_TURN), by the same reason:
 * a wall's near face between two ways never lies farther than at the farther of the two; its far face never
 * nearer than the nearer of the two, less the slice's own bend (the straight stretch between the far
 * face's two places lies in the wall, and is no nearer than that).
 */
export function wallShadow(cx: number, cy: number, whole: number, solids: readonly Solid[]): CutPiece[] | null {
  const seen = seenFrom(cx, cy, whole, solids);
  if (seen === null) return [];
  if (seen.length === 0) return null;

  const sides: Side[] = [];
  for (const w of seen) sides.push({ at: turn(w.mid + w.lo), wall: w, first: true }, { at: turn(w.mid + w.hi), wall: w, first: false });
  sides.sort((a, b) => a.at - b.at);

  const round: CutPiece[] = [];
  const lay = (from: number, to: number, reach: number): void => {
    if (!(to > from)) return;
    const last = round[round.length - 1];
    if (last && last.to === from && last.r === reach) last.to = to;
    else round.push({ from, to, r: reach });
  };
  // The wedge being widened: its two sides, the farthest near face of its slices and the nearest far face.
  let open = false;
  let wFrom = 0;
  let wTo = 0;
  let near = 0;
  let far = 0;
  const close = (): void => {
    if (open) lay(wFrom, wTo, near);
    open = false;
  };
  const slice = (from: number, to: number, nearest: number, behind: number): void => {
    if (!(to > from)) return;
    if (!(nearest < whole)) {
      close();
      lay(from, to, whole);
      return;
    }
    const n = nearest > near ? nearest : near;
    const f = behind < far ? behind : far;
    if (open && n <= f) {
      wTo = to;
      near = n;
      far = f;
      return;
    }
    close();
    open = true;
    wFrom = from;
    wTo = to;
    near = nearest;
    far = behind;
  };
  const step = TAU / SLICES_A_TURN;
  const over: Seen[] = [];
  const before: number[] = [];
  const beforeFar: number[] = [];
  for (let i = 0; i < sides.length; i++) {
    const start = sides[i]!;
    const end = sides[i + 1 < sides.length ? i + 1 : 0]!;
    const a = start.at;
    const b = i + 1 < sides.length ? end.at : end.at + TAU;
    if (!(b > a)) continue;
    const middle = (a + b) / 2;
    over.length = 0;
    for (const w of seen) {
      const at = wrap(middle - w.mid);
      if (at > w.lo && at < w.hi) over.push(w);
    }
    if (over.length === 0) {
      close();
      lay(a, b, whole);
      continue;
    }
    const n = Math.ceil((b - a) / step);
    const bend = cos((b - a) / n);
    for (let k = 0; k <= n; k++) {
      const at = k < n ? a + ((b - a) * k) / n : b;
      let nearest = whole;
      let behind = whole;
      for (let j = 0; j < over.length; j++) {
        const w = over[j]!;
        // The way of a wall's own side grazes it: the body has no depth there, both faces at the tangent's length.
        const grazed = (k === 0 && start.wall === w && start.first) || (k === n && end.wall === w && !end.first);
        const d = grazed ? (k === 0 ? w.farLo : w.farHi) : metAt(w.solid, cx, cy, at, whole);
        const f = grazed ? d : leftAt(w.solid, cx, cy, at, whole);
        if (k > 0) {
          const farther = d > before[j]! ? d : before[j]!;
          if (farther < nearest) {
            nearest = farther;
            // A far face at the paint's reach or past it at both sides stays there: no shadow falls in the slice.
            const nearer = f < beforeFar[j]! ? f : beforeFar[j]!;
            behind = nearer < whole ? nearer * bend : whole;
          }
        }
        before[j] = d;
        beforeFar[j] = f;
      }
      if (k > 0) slice(a + ((b - a) * (k - 1)) / n, at, nearest, behind);
    }
  }
  close();
  return round;
}

/**
 * Whether the place (x, y) lies in a cut's pieces, the mark's middle at (cx, cy): in the wedge of one of
 * them and no farther from the middle than it reaches. A place on the side two pieces share lies in both,
 * and a piece's two sides are taken a rounding wider (SIDE_HAIR): a reader asks the mark's own shape too,
 * so a sector's own two sides stay the sector's.
 */
export function inCut(cut: readonly CutPiece[], cx: number, cy: number, x: number, y: number): boolean {
  if (cut.length === 0) return false;
  const d = hypot(x - cx, y - cy);
  const first = cut[0]!.from - SIDE_HAIR;
  const at = first + turn(atan2(y - cy, x - cx) - first);
  for (let i = 0; i < cut.length; i++) {
    const p = cut[i]!;
    if (d <= p.r && ((at >= p.from - SIDE_HAIR && at <= p.to + SIDE_HAIR) || at + TAU <= p.to + SIDE_HAIR)) return true;
  }
  return false;
}
