// THE BOLT OF SEVERAL PIECES AS ONE LINE (the keeper's row O1841, MARKS 200 of Dec 9, 2026: "the warning of
// a bent bolt of several pieces is painted as one line"; game-plan/boss-cards/LA7-gloaming-glade.md l.76,
// "Three curved Bolt lines (new FX: the 0.25 L Bolt line drawn as an arc)"; the lead's rulings of Dec 6,
// 2026, 12:29 PM MT, point 3, and 1:00 PM MT, point 5; src/sim/contract/types.ts, Hazard.pieceOf: "It is for
// the picture alone: the scene and the painters may draw the pieces as one thing"; src/contracts/world.ts,
// WorldItem.boltPath: every piece of a bent bolt carries the list, x then y in L, the mouth, each joint
// once, the far tip, the same list on every piece; numbers.ts, BOLT_ONE, PICK 85). ONE CHILD THAT CAN BE
// LEFT OUT: paint.ts asks it of a round-ended lane's tell (the lever, BOLT_ONE.inGame), and where it
// answers null the piece is painted whole, as a capsule of its own.
//
// A painter is asked one item at a time and "keeps no memory between askings and reads nothing but its
// item and its sink" (src/contracts/world.ts, WorldPainter). So a piece lays ITS SHARE of the one line: it
// finds its own place in the list by its two ends and is cut straight at each joint on the line through the
// joint that halves the bend (hole.ts, lessOf: what cuts a mark's paint cuts every part of it, and lays no
// line along the cut). Two pieces of one breadth are each other's picture in that line, so together their
// shares are the two capsules as one shape: the wash lies once, the outline runs round the outer side of
// the bend and meets in a corner on the inner side, and the front of each ends on the cut.
// WHERE THE CUT IS TRUE, two rules (parted):
//   THE FIRST, joint by joint, for any line: where each of the two pieces is long enough that the other
//   holds all the cut takes (its length times the cosine of half the bend is no less than the painted half
//   breadth). A sharper bend, or a shorter piece, is left uncut on both sides.
//   THE EVEN LINE ON A CIRCLE (MARKS 200; even): the Lure Bolt of land 7 is nine or ten even pieces whose
//   joints lie on one circle (src/sim/boss/marksman-la7-lure.ts), each SHORTER than its paint is broad, so
//   the first rule parts only some of the arcs the rules can lay. On such a line the lines that halve the
//   bends all pass through the circle's middle, and a piece's share is the wedge between its two: turning
//   the line about that middle by one piece lays it on itself, so in a piece's wedge no other piece reaches
//   farther than it does. It is parted at EVERY joint, however short its pieces, where the circle's middle
//   lies outside the paint (the middle of a piece is no nearer to it than the painted half breadth) and the
//   whole line turns no more than a half turn (so its two ends never lie in one wedge; the plan's arc is
//   "of at most a half turn", marksman-la7-lure.ts, lureArc), and where each outer
//   piece, whose middle line ends half the breadth short of the mouth or of the tip, still reaches past the
//   inner corner of its one joint.
// Every piece reads the same list and says the same, so no piece is cut where its neighbour is not.
// THE TWO NUMBERS OF THE ONE LINE (src/contracts/world.ts, WorldItem.boltTold and WorldItem.boltOver; the
// marks painter's R-BOLT-1 and R-BOLT-2, the lead's yes of Dec 6, 2026, 2:25 PM MT; boltFront below):
// `boltTold`, how far the tell of the thing's first piece has run, the same on every piece: with it the
// pieces lay ONE fill along the whole line and one head line, each its share (boltFront). `boltOver`, how
// many of the thing's first pieces are over: the piece the number names is parted at its joint toward the
// mouth no more, so it lays that end whole and round, with its outline, as a capsule's.
// IN THE FLIGHT (MARKS 202, Dec 9, 2026; WorldItem.boltGround, the contract builder's 92e5f46b, pushed
// with the lead's yes as his mail of 7:43 PM MT says): a piece the bolt is on is listed as the shot and not on the ground, and is
// not counted over (MEASURED, tests/world/marks/bolt-lure.test.ts), so `boltOver` cannot name the first
// piece on the ground. `boltGround` does: "the place of boltPath at which the first piece still listed on
// the ground begins ... a whole number from boltOver to the list's places less one ... With it a painter of
// the mark on the ground lays nothing under a piece that flies: the line on the ground begins at the place
// of boltPath that the number names". So THE LINE ON THE GROUND BEGINS at the piece `boltGround` names
// where it says one, at the piece `boltOver` names where it says none ("Absent: ... a painter begins the
// ground line at boltOver as before the number"), and that piece lays its end toward the mouth whole and
// round. Where the scene writes no `boltGround` yet, a piece after the count is parted at its joint toward
// the mouth as in the tell: the line on the ground begins straight, on the line that halves the bend
// there, under the bolt's head.
// It reads no clock and keeps nothing. It never throws.
import type { WorldItem } from '../../contracts/world';
import { lessOf, type Cutter } from './hole';
import { BOLT_ONE } from './numbers';
import type { Card } from './shapes';

/** The places of a list, x then y: how many numbers a place is. */
const PLACE = 2;

/** A piece of a list: its way, the length of its middle line and that line's two ends. */
interface Piece { readonly ux: number; readonly uy: number; readonly len: number; readonly ax: number; readonly ay: number; readonly bx: number; readonly by: number }

/** A line as one of its pieces reads it: every piece of the list (null: one of no length), the piece's own place in it, and `over`, the piece the line on the ground begins at: how many of its first pieces are on the ground no more (over, or flying as the shot). */
interface Read { readonly all: readonly (Piece | null)[]; readonly own: number; readonly me: Piece; readonly r: number; readonly over: number; readonly even: Even | null }

/** An even line on a circle (even): how far the circle's middle lies from the middle of a piece, in L (no end to it on a straight line), and the tangent of half the bend of every joint. */
interface Even { readonly apothem: number; readonly tan: number }

/** WorldItem.boltGround as the item carries it, whatever it is (read, `ground`). */
const groundOf = (it: WorldItem): unknown => (it as { readonly boltGround?: unknown }).boltGround;

/**
 * The line an item is a piece of, or null where it is no piece of a line this file can read: a card that is
 * no round-ended lane, a list that is no list of three places or more, each a number, or a piece whose two
 * ends are not two neighbours of its list.
 * `over` (WorldItem.boltOver): PICK (the contract: "a whole number from 0 to the list's places less one"):
 * a count that is no whole number from 0 to the pieces of the list is no word, and none is over. To undo:
 * the one test of tests/world/marks/bolt-told.test.ts that names it.
 * `ground` (WorldItem.boltGround; this file's head): PICK (the contract: "a whole number from boltOver to
 * the list's places less one"): a number that is no whole number from the count over to the pieces of the
 * list is no word, and the line begins at the count over. To undo: the one test of bolt-told.test.ts that
 * names it.
 * READ BY ITS NAME OFF THE ITEM (groundOf): the word stands in the contract's sha named above and not yet
 * in the src/contracts/world.ts of this tree; once a main brings it under this head, `it.boltGround` reads
 * the same thing and the cast can go.
 */
function read(it: WorldItem, card: Card): Read | null {
  if (card.kind !== 'lane' || card.square) return null;
  const list: unknown = it.boltPath;
  if (!Array.isArray(list) || list.length < PLACE * 3 || list.length % PLACE !== 0) return null;
  for (const v of list as unknown[]) if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  const path = list as readonly number[];
  const r = card.r;
  if (!(r > 0) || !Number.isFinite(r)) return null;
  const pieces = path.length / PLACE - 1;
  // A piece of the list: its way and the length of its middle line. The list's two outer places lie half
  // the breadth beyond the outer pieces' middle lines (the scene's: the mouth and the tip).
  const piece = (k: number): Piece | null => {
    const ax = path[k * PLACE]!;
    const ay = path[k * PLACE + 1]!;
    const bx = path[(k + 1) * PLACE]!;
    const by = path[(k + 1) * PLACE + 1]!;
    const full = Math.hypot(bx - ax, by - ay);
    if (!(full > 0)) return null;
    const ux = (bx - ax) / full;
    const uy = (by - ay) / full;
    const from = k === 0 ? r : 0;
    const to = k === pieces - 1 ? r : 0;
    const len = full - from - to;
    if (!(len > 0)) return null;
    return { ux, uy, len, ax: ax + ux * from, ay: ay + uy * from, bx: bx - ux * to, by: by - uy * to };
  };
  const all: (Piece | null)[] = [];
  for (let k = 0; k < pieces; k++) all.push(piece(k));
  const near = (a: number, b: number): boolean => Math.abs(a - b) <= BOLT_ONE.meetL;
  const own = all.findIndex((p) => p !== null && near(p.ax, card.x) && near(p.ay, card.y) && near(p.bx, card.x2) && near(p.by, card.y2));
  const me = own < 0 ? null : all[own];
  if (!me) return null;
  const count: unknown = it.boltOver;
  const over = typeof count === 'number' && Number.isInteger(count) && count >= 0 && count <= pieces ? count : 0;
  const ground = groundOf(it);
  const begin = typeof ground === 'number' && Number.isInteger(ground) && ground >= over && ground <= pieces ? ground : over;
  return { all, own, me, r, over: begin, even: even(path, all) };
}

/**
 * Whether a list is AN EVEN LINE ON A CIRCLE, and its measures: every place of the list as far from the
 * next as the first is from the second, and every joint bent as the first is, the same way (each within
 * BOLT_ONE.even); the whole line turning no more than a half turn (the count of its pieces times the bend).
 * A straight even line is one too, its circle without end. Null for every other line, and for one with a
 * piece of no length.
 */
function even(path: readonly number[], all: readonly (Piece | null)[]): Even | null {
  const pieces = all.length;
  let chord = 0;
  let sin = 0;
  let cos = 1;
  for (let k = 0; k < pieces; k++) {
    const p = all[k];
    if (!p) return null;
    const full = Math.hypot(path[(k + 1) * PLACE]! - path[k * PLACE]!, path[(k + 1) * PLACE + 1]! - path[k * PLACE + 1]!);
    if (k === 0) chord = full;
    else if (Math.abs(full - chord) > BOLT_ONE.even) return null;
    if (k === 0) continue;
    const before = all[k - 1]!;
    const s = before.ux * p.uy - before.uy * p.ux;
    const c = before.ux * p.ux + before.uy * p.uy;
    if (k === 1) {
      sin = s;
      cos = c;
    } else if (Math.abs(s - sin) > BOLT_ONE.even || Math.abs(c - cos) > BOLT_ONE.even) return null;
  }
  const bend = Math.abs(Math.atan2(sin, cos));
  if (!(pieces * bend <= Math.PI + BOLT_ONE.even)) return null;
  const tan = Math.tan(bend / 2);
  return { apothem: tan > 0 ? chord / 2 / tan : Infinity, tan };
}

/**
 * Whether the line can be parted at the joint of two of its pieces, the paint's half breadth `painted`
 * (the two rules of this file's head). On an even line on a circle: at every joint or at none. On every
 * other: by half the length of the sum of the two pieces' ways (the cosine of half the bend).
 */
function parted(line: Read, a: Piece, b: Piece, painted: number): boolean {
  const e = line.even;
  if (e && e.apothem >= painted) {
    // Each outer piece reaches past the inner corner of its one joint.
    const first = line.all[0];
    const last = line.all[line.all.length - 1];
    if (first && last && Math.min(first.len, last.len) >= painted * e.tan) return true;
  }
  const m = Math.hypot(a.ux + b.ux, a.uy + b.uy);
  return m > 0 && (Math.min(a.len, b.len) * m) / 2 >= painted;
}

/**
 * What cuts a piece's paint down to its share of its line: one cut for each of its two joints the line can
 * be parted at, none where it has none. Null where the item is no piece of a line this file can read (read).
 * THE CLOSED END (WorldItem.boltOver, WorldItem.boltGround; read): the piece the line on the ground begins
 * at is the line's first that stands there, and its joint toward the mouth is cut no more: nothing lies
 * beside it there.
 * PICK (the contract: "the places before it are laid no more"; BUILD-57, "NO PART OF A DANGER MARK IS HIDDEN"):
 * a piece BEFORE the count that the scene lists in its tell all the same is no piece of the line: null, and
 * it is painted whole. To undo: the one test of bolt-told.test.ts that names it.
 * `grown`: how far the mark is painted beyond its card, in L.
 * `still`: the print of a spent piece (numbers.ts, SPENT; BOLT_ONE, PICK 85 (d)): a fixed outline, which
 * reads no count of pieces over and is parted at each of its joints as its tell was at its first frame.
 */
export function boltShare(it: WorldItem, card: Card, grown: number, still = false): Cutter[] | null {
  const line = read(it, card);
  if (!line || !(grown >= 0)) return null;
  const over = still ? 0 : line.over;
  if (line.own < over) return null;
  const { all, own, me } = line;
  const cuts: Cutter[] = [];
  const painted = line.r + grown;
  if (own > over) {
    const before = all[own - 1];
    if (before) {
      const mx = before.ux + me.ux;
      const my = before.uy + me.uy;
      // What lies behind the joint is the neighbour's.
      if (parted(line, before, me, painted)) cuts.push(lessOf([[mx, my, mx * me.ax + my * me.ay]]));
    }
  }
  if (own < all.length - 1) {
    const after = all[own + 1];
    if (after) {
      const mx = me.ux + after.ux;
      const my = me.uy + after.uy;
      // What lies beyond the joint is the neighbour's.
      if (parted(line, me, after, painted)) cuts.push(lessOf([[-mx, -my, -(mx * me.bx + my * me.by)]]));
    }
  }
  return cuts;
}

/**
 * A piece's share of THE ONE FILL of its line and of its one head line (boltFront).
 * `told`: the share of the tell the whole thing wears, 0 to 1: the strength of its wash too.
 * `fill`: `none`, the head has not reached the piece; `full`, it is past it; `head`, it stands square across
 * the piece, `at` so far along it from its first end, in L; `turn`, it turns at one of the piece's joints
 * and `ahead` takes what lies before it from the piece's whole fill.
 * `line`: the head's line where it may touch the piece's share, else null: the middle of the head (`x`, `y`),
 * its way (`turn`, radians), and how long it is across the line (`across`), in L. The pale line and its dark
 * surround are laid behind the head, as a lane's (paint.ts, laneFront).
 */
export interface BoltFront {
  readonly told: number;
  readonly fill: 'none' | 'full' | 'head' | 'turn';
  readonly at: number;
  readonly ahead: Cutter | null;
  readonly line: { readonly x: number; readonly y: number; readonly turn: number; readonly across: number } | null;
}

/** A bend of a line, at the joint before the piece `j`: how far the head's turn reaches along each of its two pieces, the inner corner of the fill, and the angle of the bend (signed). */
interface Bend { readonly z: number; readonly px: number; readonly py: number; readonly by: number }

/** How far along a ray from a place on or in a capsule's outline the ray leaves the capsule (its middle line from `a` to `b`, its half breadth `big`); 0 where it never is inside. */
function leaves(px: number, py: number, dx: number, dy: number, p: Piece, big: number): number {
  const slack = big * BOLT_ONE.slack;
  const inside = (t: number): boolean => {
    const x = px + dx * t - p.ax;
    const y = py + dy * t - p.ay;
    const along = Math.min(p.len, Math.max(0, x * p.ux + y * p.uy));
    return Math.hypot(x - p.ux * along, y - p.uy * along) <= big + slack;
  };
  let far = 0;
  const take = (t: number): void => { if (t > far && Number.isFinite(t) && inside(t)) far = t; };
  // The two round ends: the far root of the ray with each circle.
  for (const [cx, cy] of [[p.ax, p.ay], [p.bx, p.by]] as const) {
    const ox = px - cx;
    const oy = py - cy;
    const half = ox * dx + oy * dy;
    const disc = half * half - (ox * ox + oy * oy - big * big);
    if (disc >= 0) take(-half + Math.sqrt(disc));
  }
  // The two sides: the ray with each line beside the middle line.
  const across = -dx * p.uy + dy * p.ux;
  if (across !== 0) {
    const off = -(px - p.ax) * p.uy + (py - p.ay) * p.ux;
    take((big - off) / across);
    take((-big - off) / across);
  }
  return far;
}

/**
 * THE ONE FILL AND THE ONE HEAD LINE of a bent bolt, a piece's share (WorldItem.boltTold; R-BOLT-1).
 * THE HEAD stands at the share `boltTold` of the painted length of the whole line, measured along the
 * pieces' middle lines from the painted back end of the first to the painted far end of the last, as the
 * head of one piece stands on its own length (GAME-PLAN-settings.md l.135; paint.ts, laneFront).
 * AT A BEND IT TURNS about the inner corner of the fill, the place where the two inner sides of the fill
 * meet, evenly with the way run: from square across the piece before the bend, where the way run is that
 * corner's own place along that piece, to square across the piece after it. So it passes every place of the
 * line once, it never jumps, and it lies whole inside the two pieces of the bend.
 * A piece keeps nothing and reads its own item alone, so it lays its share: all of its fill where the head
 * is past it, none where the head has not reached it, the fill behind a head that stands on it, and, of a
 * head that turns at one of its joints, its whole fill less what lies ahead of the head (the half of the
 * turn before the line that halves the bend is the earlier piece's, the half after it the later one's).
 * The head's line is said to every piece it may touch: each lays it cut to its share (paint.ts).
 * WITH PIECES OVER OR FLYING (the line on the ground begins after its first piece) the thing is told: the
 * share is read as whole.
 * Null, and the piece is filled by its own `t` as before the number, where:
 *   - the item is no piece of a line this file can read, or one before the count of those over (boltShare);
 *   - `boltTold` is no number (PICK: one outside 0 to 1 is held to 0 or 1, as an item's own `t` is);
 *   - a piece of the list has no length, or the line cannot be parted at one of its joints (boltShare);
 *   - two turns of the head would meet on one piece (PICK: the bends lie nearer than the turns are long;
 *     no rule names such a line, and every piece of it reads the same list and says the same).
 * `grown`: how far the mark is painted beyond its card; `under`: how far its fill is, both in L.
 */
export function boltFront(it: WorldItem, card: Card, grown: number, under: number): BoltFront | null {
  const line = read(it, card);
  if (!line || !(grown >= 0) || line.own < line.over) return null;
  const share: unknown = it.boltTold;
  if (typeof share !== 'number' || !Number.isFinite(share)) return null;
  const big = line.r + under;
  if (!(big > 0)) return null;
  const all: Piece[] = [];
  for (const p of line.all) {
    if (!p) return null;
    all.push(p);
  }
  const last = all.length - 1;
  // The bends, by the piece after each: none before the first.
  const bends: (Bend | null)[] = [null];
  for (let j = 1; j <= last; j++) {
    const a = all[j - 1]!;
    const b = all[j]!;
    if (!parted(line, a, b, line.r + grown)) return null;
    const by = Math.atan2(a.ux * b.uy - a.uy * b.ux, a.ux * b.ux + a.uy * b.uy);
    const side = by >= 0 ? 1 : -1;
    const half = Math.abs(by) / 2;
    // The inner corner: on the line that halves the bend, on the side the line turns to.
    const mx = a.ux + b.ux;
    const my = a.uy + b.uy;
    const m = Math.hypot(mx, my);
    const reach = big / Math.cos(half);
    bends.push({ z: big * Math.tan(half), px: b.ax - (my / m) * side * reach, py: b.ay + (mx / m) * side * reach, by });
  }
  let whole = 0;
  for (let j = 0; j <= last; j++) {
    const p = all[j]!;
    if ((bends[j]?.z ?? 0) + (bends[j + 1]?.z ?? 0) > p.len) return null;
    whole += p.len;
  }
  const told = line.over > 0 ? 1 : share > 0 ? (share < 1 ? share : 1) : 0;
  // Told whole: every piece its whole fill and no head line (a head worked out by the sums below would
  // stand a rounding short of the far end, and the last round end would be laid in slices).
  if (told >= 1) return { told, fill: 'full', at: 0, ahead: null, line: null };
  const own = line.own;
  // Where the head stands: square across the piece `on`, or turning at the joint before the piece `at`.
  let h = -big + told * (whole + big * 2);
  for (let j = 0; j <= last; j++) {
    const p = all[j]!;
    const far = bends[j + 1] ?? null;
    if (!far || h <= p.len - far.z) {
      // Square across the piece `j`, so far along it.
      const off = h < 0 ? -h : h > p.len ? h - p.len : 0;
      const across = Math.sqrt(Math.max(0, big * big - off * off)) * 2;
      const said = across > 0 && Math.abs(own - j) <= 1 ? { x: p.ax + p.ux * h, y: p.ay + p.uy * h, turn: Math.atan2(p.uy, p.ux), across } : null;
      if (own !== j) return { told, fill: own < j ? 'full' : 'none', at: 0, ahead: null, line: said };
      return { told, fill: 'head', at: h, ahead: null, line: said };
    }
    if (h < p.len + far.z) {
      // Turning at the joint after the piece `j`: so much of the turn is done.
      const done = (h - (p.len - far.z)) / (far.z * 2);
      if (own < j) return { told, fill: 'full', at: 0, ahead: null, line: null };
      if (own > j + 1) return { told, fill: 'none', at: 0, ahead: null, line: null };
      const way = Math.atan2(p.uy, p.ux) + far.by * done;
      const fx = Math.cos(way);
      const fy = Math.sin(way);
      // From the inner corner out across the line: square to the head's way, away from the side it turns to.
      const side = far.by >= 0 ? 1 : -1;
      const dx = fy * side;
      const dy = -fx * side;
      const across = Math.max(leaves(far.px, far.py, dx, dy, p, big), leaves(far.px, far.py, dx, dy, all[j + 1]!, big));
      const said = across > 0 ? { x: far.px + (dx * across) / 2, y: far.py + (dy * across) / 2, turn: way, across } : null;
      // The half of the turn before the line that halves the bend is the earlier piece's.
      const mine = own === j ? done * 2 < 1 : done * 2 > 1;
      if (!mine) return { told, fill: own === j ? 'full' : 'none', at: 0, ahead: null, line: said };
      return { told, fill: 'turn', at: 0, ahead: lessOf([[-fx, -fy, -(fx * far.px + fy * far.py)]]), line: said };
    }
    h -= p.len;
  }
  return null;
}
