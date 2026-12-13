// The Lure Bolts, the Lantern Courtier's Tracking Burst in the Gloaming Glade (LA7): the land table's row of
// its kit card M2 (game-plan/boss-cards/LA7-gloaming-glade.md l.76): "Three curved Bolt lines (new FX: the
// 0.25 L Bolt line drawn as an arc), each passing through the rider's position at its lock and bowing
// `courtier.lure_bulge_L` = 1.0 L to one side at mid-length, left, right, left; each locked in world space
// when it appears | `marksman.burst.line_shape` = arc".
//
// It is no signature of its own: it answers the Marksman's seam `lines` (marksman.ts, MarksmanSeams.lines)
// for each line of the burst, and the land's signature hands it on (marksman-la7.ts, Follow Her Through, is
// the signs' builder's: the one line of the join is his). The lead's ruling of Dec 6, 2026, 11:42 AM MT: the
// arc is several capsules through the lines of the role, in a new file of the folder for land 7.
//
// WHAT IT ANSWERS: one bent bolt as pieces, straight lines end to end from the bow's mouth to the first
// wall, each beginning where the one before ends, all of them the pieces of bolt nought of the answer
// (`pieceOf`): the role tells, flies and spends them as ONE bolt (one tell, one strike, one hit, one
// `flown`). Where the card of the body names no arc, or no arc of the plan can be laid (the three PICKs of
// `lureArc`), it answers null and the kit's straight line stands.
//
// It keeps no state: nothing of it is under fight.own.
import { PI, atan2, cos, pow, sin } from '../../core/math';
import { cardOverride } from '../../data/index';
import { CLOCKWISE } from '../contract/index';
import type { Bounds, Vec } from '../contract/index';
import { marksmanKit } from './marksman';
import type { Bolt, MarksmanSeams } from './marksman';
import type { Ring } from './role';

/** The kit card of the Tracking Burst, the name the land's row sets on it, and the word it sets (l.76). */
const CARD = 'M2';
export const LINE_SHAPE = 'marksman.burst.line_shape';
const ARC = 'arc';
/** The name the data is asked for the bow of the arc by (l.76). */
const BULGE = 'courtier.lure_bulge_L';

/**
 * The share of the line's half breadth its pieces' middle line may stray from the arc of the plan.
 * The lead's ruling of Dec 6, 2026, 11:42 AM MT, his word and his number: "the middle line of the capsules
 * strays from the arc of the plan by no more than a tenth of the half breadth of the shape, and the count is
 * the least that holds that". A bound of the look, no measure of the game.
 */
const STRAY = 1 / 10;

/**
 * The limits of this file's search, no measures of the game (role.ts, FREE_TRIES, is such another): the
 * steps a half turn is walked in to find where an arc leaves the ground, the steps the bends between the
 * gentlest and the tightest are tried in, and the halvings that close in on a wall and on the bend.
 */
const WALK = 64;
const BENDS = 64;
const HALVINGS = 48;

/** An arc of a circle from the bow's mouth to its end, in world space. */
export interface LureArc {
  /** The middle of its circle and its radius, in L. */
  cx: number;
  cy: number;
  r: number;
  /** The angle of the mouth from the middle (atan2), the way it turns from there (1: as atan2 grows), and its whole turn, in radians. */
  from: number;
  way: number;
  turn: number;
  /** The mouth and the end. */
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

/** True for a place on the legal ground: inside the ring's wall and the map's walls (contract 3, S3). */
function onGround(bounds: Bounds | null, ring: Ring, x: number, y: number): boolean {
  const dx = x - ring.x;
  const dy = y - ring.y;
  if (dx * dx + dy * dy > ring.r * ring.r) return false;
  if (bounds === null) return true;
  if (bounds.x0 !== null && x < bounds.x0) return false;
  if (bounds.x1 !== null && x > bounds.x1) return false;
  if (bounds.y0 !== null && y < bounds.y0) return false;
  if (bounds.y1 !== null && y > bounds.y1) return false;
  return true;
}

/**
 * The arc of a bend (one over its radius) from the mouth through a place `away` along (ux, uy), bowing to
 * the side (nx, ny): its circle's middle lies on the other side of the line from the mouth to the place, and
 * it runs on past the place to the first wall, or to a half turn where it meets none before.
 */
function arcOf(bounds: Bounds | null, ring: Ring, mouth: Vec, away: number, ux: number, uy: number, nx: number, ny: number, bend: number): LureArc & { through: number } {
  const r = 1 / bend;
  const deep = Math.sqrt(Math.max(0, r * r - (away * away) / 4));
  const cx = mouth.x + (ux * away) / 2 - nx * deep;
  const cy = mouth.y + (uy * away) / 2 - ny * deep;
  const from = atan2(mouth.y - cy, mouth.x - cx);
  // From the mouth it turns toward the place by the short way: against the side it bows to.
  const way = ux * ny - uy * nx < 0 ? 1 : -1;
  const at = (turn: number): Vec => ({ x: cx + r * cos(from + way * turn), y: cy + r * sin(from + way * turn) });
  // The turn from the mouth to the place: the chord between them is `away` long.
  const half = Math.min(1, (away * bend) / 2);
  const through = 2 * atan2(half, Math.sqrt(Math.max(0, 1 - half * half)));
  let turn = PI;
  let inside = through;
  for (let k = 1; k <= WALK; k++) {
    const t = through + ((PI - through) * k) / WALK;
    const p = at(t);
    if (onGround(bounds, ring, p.x, p.y)) {
      inside = t;
      continue;
    }
    // The wall is between the last step on the ground and this one.
    let out = t;
    for (let h = 0; h < HALVINGS; h++) {
      const mid = (inside + out) / 2;
      const q = at(mid);
      if (onGround(bounds, ring, q.x, q.y)) inside = mid;
      else out = mid;
    }
    turn = inside;
    break;
  }
  const end = at(turn);
  return { cx, cy, r, from, way, turn, x0: mouth.x + 0, y0: mouth.y + 0, x1: end.x + 0, y1: end.y + 0, through };
}

/** How far an arc bows from the straight line between its two ends, at its mid-length. */
export function bowOf(arc: { r: number; turn: number }): number {
  return arc.r * (1 - cos(arc.turn / 2));
}

/**
 * The arc of a Lure Bolt: from the bow's mouth through the rider's place to the first wall, bowing `bulge`
 * to a side (1: the bolt's left as the player sees it fly from above; -1: its right). Null where the plan's
 * arc cannot be laid.
 * PICK (LA7-gloaming-glade.md l.76 "drawn as an arc, each passing through the rider's position at its lock
 * and bowing `courtier.lure_bulge_L` = 1.0 L to one side at mid-length" names no curve and no line the bow
 * is measured from): the arc is a piece of a circle; it begins at the bow's mouth as the kit's line does
 * (ENEMIES-bosses.md l.153) and ends at the first wall (l.154, l.156); and the bow is the arc's greatest
 * distance from the straight line between its own two ends, which a circle's arc has at its mid-length. Of
 * the circles through the mouth and her place it is the gentlest that bows so. To undo: measure the bow
 * from the kit's straight line in `bowOf`'s place.
 * PICK (the same line names no arc for a rider at the bow): where she stands at the bow's mouth or behind
 * it (nearer its body than the mouth is), no arc leaves the bow forward through her place: null.
 * PICK (the same line names no arc where the bow cannot be had): where no arc of at most a half turn bows
 * the plan's length before the first wall (bow, rider and wall all within twice that length), or the arc
 * would leave the ground before it reaches her (a wall nearer its side than its bow is long), null: the
 * kit's straight line is told, the plain attack as its card has it (ENEMIES-bosses.md l.145).
 */
export function lureArc(bounds: Bounds | null, ring: Ring, mouth: Vec, through: Vec, ahead: Vec, bulge: number, side: number): LureArc | null {
  const dx = through.x - mouth.x;
  const dy = through.y - mouth.y;
  const away = Math.sqrt(dx * dx + dy * dy);
  if (!(away > 0) || !(bulge > 0) || dx * ahead.x + dy * ahead.y <= 0) return null;
  if (!onGround(bounds, ring, mouth.x, mouth.y) || !onGround(bounds, ring, through.x, through.y)) return null;
  const ux = dx / away;
  const uy = dy / away;
  // The left of a facing as the player sees it from above (contract, ground.ts, leftOf): a quarter turn against the clock.
  const nx = side * CLOCKWISE * uy;
  const ny = -side * CLOCKWISE * ux;
  const short = (bend: number): number => bowOf(arcOf(bounds, ring, mouth, away, ux, uy, nx, ny, bend)) - bulge;
  // The tightest bend has the mouth and her place across its circle; the gentlest is the bend that bows
  // the length over the ring's whole breadth: no chord of the ground is longer, so no gentler arc bows it.
  const most = 2 / away;
  const across = 2 * ring.r;
  const least = Math.min(most, (2 * bulge) / ((across * across) / 4 + bulge * bulge));
  let lo = least;
  let hi = least;
  let found = short(least) >= 0;
  for (let k = 1; !found && k <= BENDS; k++) {
    hi = least * pow(most / least, k / BENDS);
    if (short(hi) >= 0) found = true;
    else lo = hi;
  }
  if (!found) return null;
  for (let h = 0; h < HALVINGS; h++) {
    const mid = (lo + hi) / 2;
    if (short(mid) >= 0) hi = mid;
    else lo = mid;
  }
  const arc = arcOf(bounds, ring, mouth, away, ux, uy, nx, ny, hi);
  // From the mouth to her place it stays on the ground.
  for (let k = 1; k < WALK; k++) {
    const t = (arc.through * k) / WALK;
    if (!onGround(bounds, ring, arc.cx + arc.r * cos(arc.from + arc.way * t), arc.cy + arc.r * sin(arc.from + arc.way * t))) return null;
  }
  // THE BOW THAT LEAPS (the keeper's row O2887): the bow of the arcs is no even thing of their bend. Where an
  // arc comes clear of a wall it runs on, to a wall beyond or to a half turn, and its bow leaps from under
  // the plan's length to over it: the search above then closes in on the leap, and the gentlest arc that
  // bows AT LEAST the length bows more than it.
  // PICK (LA7-gloaming-glade.md l.76 "bowing `courtier.lure_bulge_L` = 1.0 L to one side at mid-length"
  // names no arc where none of the gentler ones bows that length itself; the lead's ruling of Dec 10, 2026,
  // 5:43 PM MT: "Where the bow leaps over the plans length the arc is null and the kits straight line is
  // told, the plain attack as its card has it"): it is the third PICK above carried one step on. To undo:
  // these lines; the next tighter arc that bows the length itself was the other reading.
  if (bowOf(arc) - bulge > bulge * LEAP) return null;
  return { cx: arc.cx, cy: arc.cy, r: arc.r, from: arc.from, way: arc.way, turn: arc.turn, x0: arc.x0, y0: arc.y0, x1: arc.x1, y1: arc.y1 };
}

/**
 * The share of the plan's length a bow may stand over it and be that length still: the hair a search that
 * closes in by halves leaves (contract/pieces.ts, JOINT_HAIR, is such another). A limit of this file's
 * search, no measure of the game; it stands here, under its one reader, so that the lines above keep the
 * numbers the tests of the file name them by.
 */
const LEAP = Math.sqrt(Number.EPSILON);

/** How far the middle line of `count` even pieces, their ends on the arc, strays from it at the most. */
export function strayOf(arc: { r: number; turn: number }, count: number): number {
  return arc.r * (1 - cos(arc.turn / (2 * count)));
}

/**
 * An arc as the pieces of one bolt: straight lines end to end, from the mouth to the end.
 * PICK (the lead's ruling of Dec 6, 2026, 11:42 AM MT, on LA7-gloaming-glade.md l.76: "The count is NOT a
 * number of the game: a PICK by name, bound by a test: the middle line of the capsules strays from the arc
 * of the plan by no more than a tenth of the half breadth of the shape, and the count is the least that
 * holds that"): the pieces are even, their ends lie on the arc (so the line begins at the mouth, ends at
 * the wall and is nowhere outside the arc), and their count is the least such count whose middle line
 * strays no farther; it is counted for each arc, and no count is typed. To undo: `STRAY`. Pieces whose
 * ends stood off the arc could hold the bound with fewer and would begin beside the mouth.
 */
export function lurePieces(arc: LureArc, wideL: number): Bolt[] {
  const most = (wideL / 2) * STRAY;
  if (!(most > 0)) return [];
  let count = 1;
  while (strayOf(arc, count) > most) count += 1;
  const lines: Bolt[] = [];
  let x = arc.x0;
  let y = arc.y0;
  for (let k = 1; k <= count; k++) {
    const t = arc.from + (arc.way * arc.turn * k) / count;
    const nx = k === count ? arc.x1 : arc.cx + arc.r * cos(t) + 0;
    const ny = k === count ? arc.y1 : arc.cy + arc.r * sin(t) + 0;
    lines.push({ x0: x, y0: y, x1: nx, y1: ny });
    x = nx;
    y = ny;
  }
  return lines;
}

/**
 * The Marksman's seam `lines` for the Lure Bolts: each line of the Tracking Burst of a body whose card
 * names the arc is told as the arc through the rider's place, "left, right, left" (l.76) by the line's
 * number: the even to the left, the odd to the right. Null for every other attack and every other body.
 */
export const lureLines: NonNullable<MarksmanSeams['lines']> = (state, ctx, fight, body, attack, nth, lines) => {
  const line = lines[0];
  if (attack !== 'burst' || lines.length !== 1 || line === undefined || fight.ring === null) return null;
  if (cardOverride(body.body, CARD, LINE_SHAPE)?.value.value !== ARC) return null;
  const arc = lureArc(
    state.field.bounds ?? null, fight.ring, { x: line.x0, y: line.y0 }, state.rider.pos, { x: line.x1 - line.x0, y: line.y1 - line.y0 },
    ctx.data.number(BULGE), nth % 2 === 0 ? 1 : -1,
  );
  if (arc === null) return null;
  const pieces = lurePieces(arc, marksmanKit(ctx.data, state.meta.level.land).burst.wideL);
  if (pieces.length === 0) return null;
  return { lines: pieces, pieceOf: pieces.map(() => 0) };
};
