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
interface Seen { solid: Solid; mid: number; lo: number; hi: number; farLo: number; farHi: number; grazeLo: number; grazeHi: number }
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
 * The walls among `solids` that cut a mark (clipsMark) and stand nearer the middle (cx, cy) than `r`, each as
 * it is seen from there; null where the middle itself stands in one.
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
    if (hi > lo) seen.push({ solid, mid, lo, hi, farLo: farLo < r ? farLo : r, farHi: farHi < r ? farHi : r, grazeLo: farLo, grazeHi: farHi });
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

/**
 * THE WALLS' SHADOW IN FEW WEDGES (kit/REQUESTS.md R128; src/contracts/world.ts, WorldItem.paintCut,
 * `wedges`): the most SHORT wedges one mark's shadow is said in. The marks' painter's ask of Dec 11, 2026,
 * 2:23 AM MT: "no more than 32 short ones on one mark" (a whole wedge costs him nothing). The scene's own
 * fineness, no number of the game. To undo: another count here.
 */
export const SHADOW_MOST = 32;

/** A wedge of a shadow in the making: its walls, and each wall's near and far face at its two sides. */
interface Part {
  from: number; to: number; r: number; past: number; stuck: boolean;
  walls: readonly Seen[]; inFrom: number[]; inTo: number[]; outFrom: number[]; outTo: number[];
}

/** How far along the way `a` from (cx, cy) one wall is left again, in L; `met` where the way back does not meet it. */
function leftAt(solid: Solid, cx: number, cy: number, a: number, met: number): number {
  const s = solid.shape;
  // A place on the way that lies past the whole wall: twice as far as its farthest place can be.
  const far = (hypot(s.x - cx, s.y - cy) + (s.kind === 'capsule' ? hypot(s.hx, s.hy) : 0) + s.r) * 2;
  ONE[0] = solid;
  const hit = firstHit(ONE, cx + cos(a) * far, cy + sin(a) * far, cx, cy, 0);
  return hit ? far * (1 - hit.t) : met;
}

/** How near the straight stretch from (px, py) to (qx, qy) comes to the place (0, 0). */
function nearest(px: number, py: number, qx: number, qy: number): number {
  const dx = qx - px;
  const dy = qy - py;
  const len2 = dx * dx + dy * dy;
  const t = len2 > 0 ? Math.max(0, Math.min(1, (0 - (px * dx + py * dy)) / len2)) : 0;
  return hypot(px + dx * t, py + dy * t);
}

/**
 * A wedge's reach and how far it passes a far face. The reach: as far as the nearest of its walls lies at
 * the farther of the wedge's two sides (a body with no dent: never short of the face on any way between).
 * The far face of a wall between the two sides never lies nearer than the straight stretch between its
 * two places at the sides, which lies in the wall: `past` is how far the reach lies beyond the nearest such
 * stretch, 0 or under where the reach passes no wall's far face on any way of the wedge.
 */
function measure(p: Part, reach: number): void {
  let r = reach;
  let low = Infinity;
  const cf = cos(p.from);
  const sf = sin(p.from);
  const ct = cos(p.to);
  const st = sin(p.to);
  for (let j = 0; j < p.walls.length; j++) {
    const far = p.inFrom[j]! > p.inTo[j]! ? p.inFrom[j]! : p.inTo[j]!;
    if (far < r) r = far;
    const near = nearest(p.outFrom[j]! * cf, p.outFrom[j]! * sf, p.outTo[j]! * ct, p.outTo[j]! * st);
    if (near < low) low = near;
  }
  p.r = r;
  p.past = r - low;
}

/**
 * THE WALLS' SHADOW of a mark with a middle (a circle, a ring, a sector), about the middle (cx, cy) out to
 * `reach` (the grown mark's: its size and the paint's outset), in L, at the walls among `solids` (clipsMark),
 * as src/contracts/world.ts says `paintCut.wedges`: ONCE ROUND for every such shape, the first `from` in
 * [0, TAU), each `to` the `from` of the next, the last `to` the first `from` and a whole turn. Null where no
 * wall stands nearer than `reach`; none where the middle stands in a wall; else the wedges, laid into `out`
 * (its objects used again).
 * THE RULE (the marks' painter's of Dec 11, 2026, 2:23 AM MT, R128): a wedge no wall shortens has `reach`
 * itself, and neighbours of that length are one wedge; a SHORT wedge reaches as far as the first wall lies
 * on the farthest way in it (never short of the face), and it is parted until on no way of it the reach
 * passes that wall's far face, so that with the wall's box on the same item no paint stands behind the wall.
 * PICK (the count and the rule can part at a thin wall seen at a slant): at most SHADOW_MOST short wedges;
 * where that many do not bring every wedge inside its wall, the wedge that passes farthest is parted first
 * and what is left passes: more than hurts behind that wall, never less. To undo: a larger SHADOW_MOST.
 */
export function wallShadow(cx: number, cy: number, reach: number, solids: readonly Solid[], out: CutPiece[] = []): CutPiece[] | null {
  const seen = seenFrom(cx, cy, reach, solids);
  if (seen === null) {
    out.length = 0;
    return out;
  }
  if (seen.length === 0) return null;
  const sides: Side[] = [];
  for (const w of seen) sides.push({ at: turn(w.mid + w.lo), wall: w, first: true }, { at: turn(w.mid + w.hi), wall: w, first: false });
  sides.sort((a, b) => a.at - b.at);

  // A wedge between two neighbouring sides, where every wall is seen all the way or not at all.
  const parts: Part[] = [];
  let shorts = 0;
  for (let i = 0; i < sides.length; i++) {
    const start = sides[i]!;
    const end = sides[i + 1 < sides.length ? i + 1 : 0]!;
    const a = start.at;
    const b = i + 1 < sides.length ? end.at : end.at + TAU;
    if (!(b > a)) continue;
    const middle = (a + b) / 2;
    const over: Seen[] = [];
    for (const w of seen) {
      const at = wrap(middle - w.mid);
      if (at > w.lo && at < w.hi) over.push(w);
    }
    const p: Part = { from: a, to: b, r: reach, past: 0, stuck: false, walls: over, inFrom: [], inTo: [], outFrom: [], outTo: [] };
    for (let j = 0; j < over.length; j++) {
      const w = over[j]!;
      // The way of a wall's own side grazes it: met and left at the one place.
      if (start.wall === w && start.first) { p.inFrom[j] = w.farLo; p.outFrom[j] = w.grazeLo; }
      else { p.inFrom[j] = metAt(w.solid, cx, cy, a, reach); p.outFrom[j] = leftAt(w.solid, cx, cy, a, p.inFrom[j]!); }
      if (end.wall === w && !end.first) { p.inTo[j] = w.farHi; p.outTo[j] = w.grazeHi; }
      else { p.inTo[j] = metAt(w.solid, cx, cy, b, reach); p.outTo[j] = leftAt(w.solid, cx, cy, b, p.inTo[j]!); }
    }
    if (over.length > 0) measure(p, reach);
    if (p.r < reach) shorts++;
    parts.push(p);
  }

  // The wedge whose reach passes a far face the farthest is parted in two, while the count allows.
  const hair = reach * SIDE_HAIR;
  for (;;) {
    let worst = -1;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i]!;
      if (!p.stuck && p.past > hair && (worst < 0 || p.past > parts[worst]!.past)) worst = i;
    }
    if (worst < 0) break;
    const p = parts[worst]!;
    const mid = (p.from + p.to) / 2;
    if (!(mid > p.from && mid < p.to)) { p.stuck = true; continue; }
    const inMid: number[] = [];
    const outMid: number[] = [];
    for (let j = 0; j < p.walls.length; j++) {
      inMid[j] = metAt(p.walls[j]!.solid, cx, cy, mid, reach);
      outMid[j] = leftAt(p.walls[j]!.solid, cx, cy, mid, inMid[j]!);
    }
    const lo: Part = { from: p.from, to: mid, r: reach, past: 0, stuck: false, walls: p.walls, inFrom: p.inFrom, inTo: inMid, outFrom: p.outFrom, outTo: outMid };
    const hi: Part = { from: mid, to: p.to, r: reach, past: 0, stuck: false, walls: p.walls, inFrom: inMid, inTo: p.inTo, outFrom: outMid, outTo: p.outTo };
    measure(lo, reach);
    measure(hi, reach);
    const next = shorts - (p.r < reach ? 1 : 0) + (lo.r < reach ? 1 : 0) + (hi.r < reach ? 1 : 0);
    if (next > SHADOW_MOST) { p.stuck = true; continue; }
    parts.splice(worst, 1, lo, hi);
    shorts = next;
  }

  // Laid out in order, neighbours of one reach as one wedge; a whole wedge across the turn's own seam too.
  const turned = parts.length > 1 && parts[0]!.r === reach && parts[parts.length - 1]!.r === reach ? 1 : 0;
  const back = Math.floor(parts[turned]!.from / TAU) * TAU;
  let n = 0;
  const lay = (from: number, to: number, r: number): void => {
    const last = n > 0 ? out[n - 1]! : undefined;
    if (last && last.r === r) { last.to = to; return; }
    const piece = out[n] ?? (out[n] = { from: 0, to: 0, r: 0 });
    piece.from = from;
    piece.to = to;
    piece.r = r;
    n++;
  };
  for (let i = turned; i < parts.length; i++) lay(parts[i]!.from - back, parts[i]!.to - back, parts[i]!.r);
  if (turned === 1) lay(parts[0]!.from + TAU - back, parts[0]!.to + TAU - back, reach);
  out.length = n;
  // The last ends where the first begins, a whole turn on: the same number.
  if (n > 0) out[n - 1]!.to = out[0]!.from + TAU;
  return out;
}
