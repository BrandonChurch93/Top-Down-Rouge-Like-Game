// What the knight's mutations leave on the ground and in the air (kit/03-METHOD.md l.103: "A line that leaves
// something on the ground or in the air (a trail, a breath, a halo) is an effect, made as Weapons and their
// effects says"), each on the shape the rules lay for it (src/sim/weapons/mutation.ts) under the scene's kind
// `shape`, look = the mutation's id of the data:
//   mutation_fire   a capsule a stamp of the trail, from one place of the rear hoof to the next, r half the
//                   trail's width, for the patch's life (l.295): the painted trail, one length a capsule;
//   mutation_frost  a sector at the knight for ONE tick, r the breath's length (l.368): the Frost Horn's gust;
//   mutation_steel  a circle at the knight for ONE tick, r the pulse's radius (l.265): the Iron Bulwark's wave;
//   mutation_storm  a scan with the bodies it shocked; a capsule per direct arc or leap;
//   mutation_holy   a box a side for ONE tick, from the knight out across his facing (l.432): two of the
//                   Greatsword's cuts back to back, in gold, a wing a side;
//   mutation_blight a circle for ONE tick, at the knight when he is hurt (l.470) and at a rotted body's death
//                   (l.481): the Censer's smoke in the blight's green, thrown out, and at a death the Blight
//                   Curse's strike in its middle.
// None but the trail has a painted piece of its own: the look sample holds a gust of frost, a wave of iron,
// a strike of lightning, a blade's light, a smoke and a strike of blight already, and one piece on two shapes
// is one look (a PICK, said in work/reports; the lead's yes of Dec 3, 2026, 9:51 AM MT for the last three).
//
// Every painter is a function of its item and of the sink's `now`: no clock of the wall, no random number.
// The trail alone also reads what it has laid before IN THE SAME PICTURE (`passOf`), and nothing older: the
// plan caps what the ground may carry at every place (game-plan/BALANCE-weapons.md l.1211: ground effects
// "never draw above this opacity anywhere, so a ground danger mark under them reads"), and two stamps that
// lie on each other must hold that cap together, as one. The scene's one layer of the ground looks holds it
// (kit/REQUESTS.md R70); the trail reads what it has laid so that a stamp gives way to the band of the stamps
// it joins, and the fire runs on round a turn with neither a doubled band nor bare ground (`bandOf`).
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { gryphonSweepRoot } from '../rider/gryphon-light';
import { holyStage, MOUNT, poseAt, stormCrest, WING, wingState } from '../rider/index';
import { flareShare, paintUnder } from './flare';
import { PART as GREATSWORD_PART, SWING } from './greatsword';
import { BELL_PART, CENSER, CENSER_PART, CURSE_PART } from './open';
import { clipShareOf, shareOf } from './steel';
import { listed } from './weapons';
import frostPlaces from './frost.json';
import type { FrameBook, FrameFacts, SettingsOf } from './steel';

/** The part of assets-src/ and of the pack (assets-src/fx-trail/part.json). */
export const TRAIL_PART = 'fx-trail';
/**
 * The parts of the keys of three looks (assets-src/fx-rot, fx-pulse, fx-frost; each with its cut.py and its
 * part.json), written as files by the lead's ruling of Dec 4, 2026, 9:21 AM MT. The pack carries them from the
 * sheets' builder's next packing on; where the book does not hold a part's frames, its painter lays what it
 * laid before (the pieces of the look sample named in the head of this file).
 */
export const ROT_PART = 'fx-rot';
export const PULSE_PART = 'fx-pulse';
export const FROST_PART = 'fx-frost';
/** The mutations' ids of the data, as the rules name their shapes (mutation.ts: `weapon`). */
export const MUTATION_FIRE = 'mutation_fire';
export const MUTATION_FROST = 'mutation_frost';
export const MUTATION_STEEL = 'mutation_steel';
export const MUTATION_STORM = 'mutation_storm';
export const MUTATION_HOLY = 'mutation_holy';
export const MUTATION_BLIGHT = 'mutation_blight';

const TURN = Math.PI * 2;
const DEG = Math.PI / 180;

const WHITE = 0xffffff;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

// PICKS of the trail's look, every one a share: no length or time of the game stands here.
export const TRAIL = {
  /** Of the most the ground may carry, the share laid as paint and the share laid as light: together 1, so the two never pass the cap. */
  body: 0.6,
  glow: 0.4,
  /**
   * A stamp burns whole until this share of its life, then dies down to `endTo` of itself on its last tick:
   * embers. The patch hurts for its whole life (game-plan/BALANCE-build.md l.149, "patch life s"), so its
   * embers must still be told from the floor under the ground's cap: MEASURED (assets-src/fx-trail/told.py)
   * at 0.3 of the cap they were not, on about half their pixels. Were 0.35 and 0.3 until then.
   */
  fadeFrom: 0.6,
  endTo: 0.6,
} as const;

/**
 * PICKS of the trail's ends and turns (the lead's order of Dec 10, 2026, 11:13 AM MT; assets-src/fx-trail/
 * cut_ends.py, which cuts the pieces, and pieces/ends.json, which says them; tests/world/effects/
 * trail-ends.test.ts reads both): an angle of the picture, no number of the game.
 */
export const TRAIL_ENDS = {
  /** The wedge a `fan` frame is cut to, in degrees (a right triangle, one side the frame's edge): a turn's outer wedge is laid of as many pairs as it takes, each wedge drawn as wide as its share. */
  fanDeg: 22.5,
  /**
   * A narrow wedge (`fan-a-thin`, `fan-b-thin`) is cut to the angle whose tangent is the wedge's by this (THIN of
   * cut_ends.py; pieces/ends.json says it as `thinBy`). The narrow squares and triangles say their own length
   * as frames; an angle no frame says.
   */
  thinBy: 4,
  /**
   * A stamp that joins another at a turn sharper than this many degrees is laid WHOLE over it, with the outer
   * wedge alone (`laidWhole`). A PICK, an angle of the picture (no line of the plan names one): three eighths of
   * a whole turn. The joints an eight-way steer draws are MEASURED on the game's own page at 48.7, 94.9 and 138.3
   * degrees, and the about turn: the first two are laid of the pieces of a turn, the last two whole. WHY HERE: the
   * wedges that fill a turn over a right angle lean, and the far point of a leaning wedge is thin; the bare run at
   * it grows with the angle (MEASURED on runs of four stamps, 0.3 to 2.86 of the band long: 0.03 of the band at
   * 130 degrees, 0.07 at 135, 0.09 at 138.3, 0.11 at 140, 0.14 at 142.5; laid whole: none), and a run over a
   * tenth of the band is held a break (tests/world/effects/trail-ends.test.ts).
   */
  wholeOverDeg: 135,
  /**
   * A triangle's fire begins this many px of the picture INSIDE its own long side (TRI_ZERO of cut_ends.py;
   * pieces/ends.json says it as `triZeroPx`), where the band is `bandPx` px of that picture wide (the part's
   * size, part.json `size.px`; pieces/index.json says it as `bandPx`). The painter lays a triangle larger by as
   * much about its right angle (`triGrow`), so that its fire begins ON the line it is laid to.
   */
  triZeroPx: 2.5,
  bandPx: 170,
  /**
   * A wedge is cut bare at its point, where it is under this many px of the picture wide, and whole at twice that
   * (FAN_TIP of cut_ends.py l.56; pieces/ends.json says it as `fanTipPx`): the packer's scaling would spread a
   * thinner point over the stamps beside it. Every wedge of a joint is laid with its point ON the joint, so the
   * bare points met there as a hole of bare ground on the outer side of the turn (MEASURED on Dec 12, 2026 by
   * tests/world/effects/trail-ends.test.ts: a run of 0.009 to 0.0785 of the band on circles close about every
   * joint from 5 degrees to the about turn). THE CURE (`wedgeAt`): in the point of each wedge a COPY of that
   * wedge is laid, small both ways alike about the point, and a copy in the copy's point, until what is left
   * bare is under half a px of the picture.
   */
  fanTipPx: 2,
  /**
   * How far a copy reaches from the point, in lengths of what the wedge it lies in leaves bare (a PICK, a share
   * of the picture, no length of the game): as far as where that wedge is whole, which is at 2 (its rise begins
   * at 1). A copy's far end is the picture's thin flames, so its fire ends short of its reach, inside the rise
   * of the wedge it lies in. MEASURED on Dec 12, 2026 (tests/world/effects/trail-ends.test.ts) and left: at 1.5 a
   * ring of bare ground stays about a joint of narrow wedges, from 1.36 to 1.5 of the bare, a run of 0.009 to
   * 0.025 of the band at 10, 20 and 110 degrees.
   */
  tipCopyReach: 2,
} as const;

/** The arithmetic's own slack, in L and in opacity: no length of the game. A shared edge is not a shared place. */
const SLACK = 1e-9;

/**
 * WHAT A LENGTH GIVES WAY TO: THE OTHER'S BAND, NOT ITS WHOLE PICTURE (the keeper's row O2740; the lead's word
 * of Dec 12, 2026, 6:20 AM MT: "the cure ... with the cap left to the scene's layer"). The picture of a stamp
 * is wider than its band of fire: outside the band, the rules' own capsule, it holds thin flames and embers
 * with bare ground between them. Until this cut a length gave way to the other's whole picture, so where a
 * stamp came out from under those thin flames the ground showed between them: MEASURED, a run of 0.14 to 0.38
 * of the band's width bare at every joint of 55 degrees and over (tests/world/effects/trail-ends.test.ts).
 * Now a length is counted as its band alone, and a stamp gives way to the stamps it JOINS alone: at a joint
 * laid of the pieces of a turn no band lies on a band. Where a length lies on the thin flames of another, on
 * a length it does not join (a trail that crosses itself or runs back beside itself) or is laid whole over
 * the stamp it joins (`laidWhole`), the two are held to the cap by the scene's one layer of the ground looks,
 * which shows every ground look once at the plan's most (kit/REQUESTS.md R70; src/scenes/level/view.ts,
 * GROUND_LAYER), as it holds the smoke, the pools and the snares. NOT HELD BY THIS PAINTER, said as it is: read
 * with no layer over it, what the trail lays passes the cap at such places (MEASURED within a band of a joint:
 * at 3 places in a hundred at the most where it is laid of the pieces of a turn, at 19 to 25 where it is laid
 * whole; tests/world/effects/trail-ends.test.ts).
 * Half the band: half the rules' capsule, and never more than the picture holds to either side of its seam.
 */
function bandOf(size: number, lo: number, hi: number): number {
  return Math.max(0, Math.min(size, -lo, hi));
}

/**
 * One length of trail laid in a picture, as the rectangle another length gives way to: of a stamp and of the
 * free half of a turn its band (`bandOf`), of a triangle and a wedge of a turn the piece itself. Its middle,
 * the way it runs, its half length, its half height, and the opacity laid in it (paint and light together).
 */
export interface LaidLength { cx: number; cy: number; dx: number; dy: number; halfLong: number; halfHigh: number; alpha: number; /** The stamp that laid it (its key of the picture). */ of?: string; /** A triangle or a wedge of a turn: read by a turn beside it, and no stamp gives way to it. */ piece?: boolean }
/** A picture laid again later, as it was laid: a soft end's mend (its frame, where, how large, how turned, its anchor, the opacity of its stamp). */
interface MendOf { frame: string; x: number; y: number; sx: number; sy: number; rot: number; ax: number; ay: number; alpha: number }
/**
 * One end of a stamp laid in this picture: its place, the unit way from it INTO the stamp (`ox`, `oy`), the
 * stamp's own way (`dx`, `dy`), its picture across (`lo`, `hi`), half its band (`bandOf`) and its key, the stamp's opacity, whether a stamp has
 * joined it, and the mend of its soft end while none has.
 */
interface EndOf { x: number; y: number; ox: number; oy: number; dx: number; dy: number; lo: number; hi: number; band: number; of: string; alpha: number; joined: boolean; mend: MendOf | null }
/** What the trail has laid in the picture being made. */
interface Pass { now: number; seen: Set<string>; laid: LaidLength[]; ends: EndOf[] }

// The picture being made, by the sink it is made into. A picture is over, and its lengths forgotten, when
// the sink's `now` is another or when a stamp comes that this picture has laid already (the same list drawn
// again at the same moment, as on a paused field). So what is laid is a function of the picture's own list
// in its order, and of nothing drawn before it.
const passes = new WeakMap<object, Pass>();
function passOf(sink: WorldSink, key: string): Pass {
  const now = sink.now ?? 0;
  let pass = passes.get(sink);
  if (!pass || pass.now !== now || pass.seen.has(key)) {
    pass = { now, seen: new Set(), laid: [], ends: [] };
    passes.set(sink, pass);
  }
  pass.seen.add(key);
  return pass;
}

/** One side of the box a polygon is cut to: keeps the points whose `axis` (0: along, 1: across) lies on the `keep` side of `at`. */
function cutTo(poly: number[][], axis: 0 | 1, at: number, keep: 1 | -1): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    const ia = (a[axis]! - at) * keep >= 0, ib = (b[axis]! - at) * keep >= 0;
    if (ia) out.push(a);
    if (ia !== ib) {
      const k = (at - a[axis]!) / (b[axis]! - a[axis]!);
      out.push([a[0]! + (b[0]! - a[0]!) * k, a[1]! + (b[1]! - a[1]!) * k]);
    }
  }
  return out;
}

/** A stamp as the trail lays it: from its start, along the unit way (dx, dy) for `way`, its picture from `lo` to `hi` across (to the right of the way; `lo` is negative). */
export interface StampLine { x: number; y: number; dx: number; dy: number; way: number; lo: number; hi: number }

/**
 * Where along a stamp (from 0 at its start to `way` at its end) a length laid before shares a place with it:
 * the stretch of the stamp whose lines across meet that length's rectangle, or null where the two share no
 * place (a shared edge is none). Both are rectangles, so the stretch is one.
 */
function sharedStretch(e: LaidLength, s: StampLine): [number, number] | null {
  let poly: number[][] = [];
  for (const [sl, sh] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
    const px = e.cx + e.dx * e.halfLong * sl - e.dy * e.halfHigh * sh - s.x;
    const py = e.cy + e.dy * e.halfLong * sl + e.dx * e.halfHigh * sh - s.y;
    poly.push([px * s.dx + py * s.dy, -px * s.dy + py * s.dx]);
  }
  poly = cutTo(poly, 0, 0, 1);
  poly = cutTo(poly, 0, s.way, -1);
  poly = cutTo(poly, 1, s.lo, 1);
  poly = cutTo(poly, 1, s.hi, -1);
  if (poly.length < 3) return null;
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
  for (const q of poly) {
    u0 = Math.min(u0, q[0]!); u1 = Math.max(u1, q[0]!);
    v0 = Math.min(v0, q[1]!); v1 = Math.max(v1, q[1]!);
  }
  return u1 - u0 > SLACK && v1 - v0 > SLACK ? [u0, u1] : null;
}

/** A stretch of a stamp and the opacity it may still lay there. */
export interface TrailStretch { from: number; to: number; alpha: number }

/**
 * A stamp cut into the stretches it is laid in, so that the trail is capped AS ONE: where lengths laid
 * before in this picture share a place with it, the stamp lays only what its own opacity is over theirs
 * (nothing where they are as strong as it), so that at every place the trail's lengths together are never
 * more than the strongest of them alone, and that one is never over the cap. Stretches of the same opacity
 * that touch are one; a stretch that may lay nothing is left out.
 * The trail hands it the BANDS of the stamps this one joins and nothing else of the picture (`trailFire`): the
 * cap over every other length is the scene's layer's to hold (`bandOf`).
 */
export function trailStretches(before: readonly LaidLength[], stamp: StampLine, own: number): TrailStretch[] {
  const under: TrailStretch[] = [];
  for (const e of before) {
    const st = sharedStretch(e, stamp);
    if (st) under.push({ from: st[0], to: st[1], alpha: e.alpha });
  }
  const marks = [0, stamp.way];
  for (const u of under) marks.push(u.from, u.to);
  marks.sort((a, b) => a - b);
  const out: TrailStretch[] = [];
  for (let i = 0; i + 1 < marks.length; i++) {
    const from = marks[i]!, to = marks[i + 1]!;
    if (!(to - from > SLACK)) continue;
    const mid = (from + to) / 2;
    let below = 0;
    for (const u of under) if (u.from < mid && mid < u.to) below += u.alpha;
    const alpha = Math.max(0, own - below);
    const last = out[out.length - 1];
    if (last && from - last.to <= SLACK && Math.abs(last.alpha - alpha) <= SLACK) last.to = to;
    else out.push({ from, to, alpha });
  }
  return out.filter((st) => st.alpha > SLACK);
}

/** The area of a polygon (its points in order). */
function areaOf(poly: number[][]): number {
  let sum = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i]!, b = poly[(i + 1) % poly.length]!;
    sum += a[0]! * b[1]! - b[0]! * a[1]!;
  }
  return Math.abs(sum) / 2;
}

/** The opacity the lengths laid before carry where a polygon lies: the sum of every length that shares a place with it (a shared edge is none). */
function underOf(before: readonly LaidLength[], poly: readonly (readonly [number, number])[]): number {
  let under = 0;
  for (const e of before) {
    let cut: number[][] = poly.map(([x, y]) => [(x - e.cx) * e.dx + (y - e.cy) * e.dy, -(x - e.cx) * e.dy + (y - e.cy) * e.dx]);
    cut = cutTo(cut, 0, -e.halfLong, 1);
    cut = cutTo(cut, 0, e.halfLong, -1);
    cut = cutTo(cut, 1, -e.halfHigh, 1);
    cut = cutTo(cut, 1, e.halfHigh, -1);
    if (cut.length >= 3 && areaOf(cut) > SLACK) under += e.alpha;
  }
  return under;
}

/** The frames of the soft ends and of the turns, as the book holds them: all of a set or none (a pack that holds a part of a set lays the trail as before). */
interface EndFrames { softA: FrameFacts; softB: FrameFacts; softAB: FrameFacts; mendA: FrameFacts; mendB: FrameFacts }
/**
 * The pieces of a turn on one half of the band (`a`, the frame's upper half, or `b`): each kind the whole piece
 * first and then its NARROW fellows (cut_ends.py, the fourth cut), of which the painter lays the one nearest
 * its own shape. A pack that holds a part of the narrow set lays the whole pieces alone, as before it.
 */
interface Piece { name: string; f: FrameFacts }
/**
 * `longL`: the length of the strip a triangle is cut of (the square, or the thin strip), which the packer's trim of the triangle does not say.
 * `grow`: by how much it is laid larger about its right angle (`triGrow`).
 */
interface TriPiece extends Piece { longL: number; grow: number }
/** `tan`: the tangent of the angle a wedge is cut to. `point`: the share of its length, from its point, that is cut bare (`TRAIL_ENDS.fanTipPx`). */
interface FanPiece extends Piece { tan: number; point: number }
interface HalfFrames { square: number; sides: Piece[]; tris: TriPiece[]; fans: FanPiece[] }
/** `pxL`: one px of the pack's picture, in L. */
interface TurnFrames { a: HalfFrames; b: HalfFrames; pxL: number }
/** Of a piece and its narrow fellows, the one drawn nearest its own shape (`drawn`: what it would be drawn at, of its own length); the wider at a tie. */
function nearest<T>(of: readonly T[], drawn: (p: T) => number): T {
  let best = of[0]!, least = Math.abs(Math.log(drawn(best)));
  for (let i = 1; i < of.length; i++) {
    const far = Math.abs(Math.log(drawn(of[i]!)));
    if (far < least - SLACK) { best = of[i]!; least = far; }
  }
  return best;
}
const frameOf = (name: string): string => `${TRAIL_PART}/${name}`;
function endFrames(book: FrameBook): EndFrames | null {
  const softA = book(frameOf('soft-a')), softB = book(frameOf('soft-b')), softAB = book(frameOf('soft-ab')), mendA = book(frameOf('mend-a')), mendB = book(frameOf('mend-b'));
  return softA && softB && softAB && mendA && mendB ? { softA, softB, softAB, mendA, mendB } : null;
}
/**
 * BY HOW MUCH A TRIANGLE IS LAID LARGER ABOUT ITS RIGHT ANGLE. Its fire begins `TRAIL_ENDS.triZeroPx` px of the
 * picture inside its long side (set on Dec 10, 2026 to hold the cap by the painter alone), and its long side is
 * laid on the hard edge of the piece beside it: laid at its own size a line of bare ground ran through the trail
 * along that side (MEASURED on the drawn stills of the game at joints of 48.7 and 94.9 degrees, 1 px wide; tests/
 * world/effects/trail-ends.test.ts, "round a joint"). Grown by this about its right angle its two short sides stay
 * on their lines and its fire begins ON the line of its long side; nothing of it is drawn past that line. The cap
 * is the scene's layer's (`bandOf`). A PICK: the rise begins on the line (begun half way up on it the two pieces
 * are drawn over the bound the test holds with no layer, MEASURED 0.622 of an opacity where 0.608 is the bound).
 * `longL`, `square`: the triangle's two short sides as the pack holds them; `bandL`: the band in the pack.
 */
function triGrow(longL: number, square: number, bandL: number): number {
  const inside = TRAIL_ENDS.triZeroPx * (bandL / TRAIL_ENDS.bandPx) * Math.hypot(1 / longL, 1 / square);
  return inside > 0 && inside < 1 ? 1 / (1 - inside) : 1;
}
function turnFrames(book: FrameBook, bandL: number): TurnFrames | null {
  const tan = Math.tan(TRAIL_ENDS.fanDeg * DEG), pxL = bandL / TRAIL_ENDS.bandPx;
  // a wedge cut to the tangent `t` of a square `square` high is bare from its point until it is `fanTipPx` wide
  const pointOf = (t: number, square: number): number => (TRAIL_ENDS.fanTipPx * pxL) / t / square;
  const halves: HalfFrames[] = [];
  for (const h of ['a', 'b']) {
    const side = book(frameOf(`side-${h}`)), tri = book(frameOf(`tri-${h}`)), fan = book(frameOf(`fan-${h}`));
    if (!side || !tri || !fan) return null;
    halves.push({ square: side.wL, sides: [{ name: frameOf(`side-${h}`), f: side }], tris: [{ name: frameOf(`tri-${h}`), f: tri, longL: side.wL, grow: triGrow(side.wL, side.wL, bandL) }], fans: [{ name: frameOf(`fan-${h}`), f: fan, tan, point: pointOf(tan, side.wL) }] });
  }
  // the narrow set: all eight or none
  const narrow: [FrameFacts, FrameFacts, FrameFacts, FrameFacts][] = [];
  for (const h of ['a', 'b']) {
    const thin = book(frameOf(`side-${h}-thin`)), slim = book(frameOf(`side-${h}-slim`)), tri = book(frameOf(`tri-${h}-thin`)), fan = book(frameOf(`fan-${h}-thin`));
    if (thin && slim && tri && fan) narrow.push([thin, slim, tri, fan]);
  }
  if (narrow.length === halves.length) {
    ['a', 'b'].forEach((h, i) => {
      const [thin, slim, tri, fan] = narrow[i]!, half = halves[i]!;
      half.sides.push({ name: frameOf(`side-${h}-thin`), f: thin }, { name: frameOf(`side-${h}-slim`), f: slim });
      half.tris.push({ name: frameOf(`tri-${h}-thin`), f: tri, longL: thin.wL, grow: triGrow(thin.wL, half.square, bandL) });
      half.fans.push({ name: frameOf(`fan-${h}-thin`), f: fan, tan: tan / TRAIL_ENDS.thinBy, point: pointOf(tan / TRAIL_ENDS.thinBy, half.square) });
    });
  }
  return { a: halves[0]!, b: halves[1]!, pxL };
}

/** One picture of the trail: the paint, and the light added where the player's `flashing` lays it (flare.ts; game-plan/GAME-PLAN-settings.md l.36). */
function layTrail(sink: WorldSink, frame: string, x: number, y: number, sx: number, sy: number, rot: number, alpha: number, ax: number, ay: number): void {
  if (!(alpha > 0)) return;
  const share = flareShare(sink);
  sink.picture(frame, x, y, sx, sy, rot, WHITE, paintUnder(alpha * TRAIL.body, alpha * TRAIL.glow, share), ax, ay, false);
  if (share > 0) sink.picture(frame, x, y, sx, sy, rot, WHITE, alpha * TRAIL.glow * share, ax, ay, true);
}

/** The end of another stamp, laid before in this picture and not yet joined, that lies at this place. */
function endAt(ends: readonly EndOf[], x: number, y: number): EndOf | null {
  for (const e of ends) if (!e.joined && Math.abs(e.x - x) <= SLACK && Math.abs(e.y - y) <= SLACK) return e;
  return null;
}

/**
 * WHETHER A STAMP IS LAID WHOLE OVER THE STAMP IT JOINS. Over a right angle a stamp doubles back under the other
 * and gives way to it until the other's inner edge has crossed its seam (`kAt` of the turn). Where that crossing
 * lies past the stamp's own end, or the turn is sharper than `TRAIL_ENDS.wholeOverDeg`, the stamp would be left
 * half bare beside the other for most of its length (MEASURED: a run of 0.28 of the band bare at 160 degrees,
 * and of more than the band on the stamp after it): there it gives way to nothing and is laid whole over the
 * other, the outer wedge of the turn alone laid with it; the scene's layer holds the two to the cap (`bandOf`).
 * `dx`, `dy`, `way`: the stamp's unit way and its length; `end`: +1 at its start, -1 at its end; `other`: the end it joins.
 */
function laidWhole(dx: number, dy: number, end: 1 | -1, way: number, other: EndOf): boolean {
  const cos = -(dx * end * other.ox + dy * end * other.oy);
  if (!(cos < -SLACK)) return false;
  const sin = Math.sqrt(Math.max(0, 1 - cos * cos));
  return cos < Math.cos(TRAIL_ENDS.wholeOverDeg * DEG) || !(other.band < sin * way);
}

/** A stamp at one of its ends, as the turn's pieces read it. */
interface Mine {
  /** The stamp's own start, its unit way and its length. */
  x: number; y: number; dx: number; dy: number; way: number;
  /** Its picture across, from `lo` (negative, the frame's upper half `a`) to `hi` (the lower half `b`). */
  lo: number; hi: number;
  /** Half its BAND, the rules' own capsule: what another length gives way to (`bandOf`). */
  band: number;
  /** Its key of the picture: what it lays is marked with it. */
  key: string;
  rot: number; alpha: number;
  /** What a length of the picture's own px is drawn at: the stamp's height by the frame's. */
  scale: number;
}

/**
 * THE TURN. Where a stamp joins another at an angle the two rectangles leave three bare pieces, and the stamp
 * laid second gives way across its whole width where the two BANDS share a place (`trailStretches`): MEASURED on
 * the leaves of assets-src/fx-arsenal/proof, a notch a fresh eye sees at once. Laid here, each only where no
 * length lies already and each at what the cap leaves it there:
 *   the free half: the half of this stamp on the turn's OUTER side is free where its inner half is not; it
 *     is laid by `trailStretches` on the half's own line, of the `side` frame, as many end for end as its
 *     length takes;
 *   the inner triangle: between the other stamp's end line and this stamp's seam, of the `tri` frame drawn
 *     as long and as high as the triangle is;
 *   the outer wedge: round the joint from the other stamp's end line to this stamp's, of `fan` frames in
 *     pairs, each second one mirrored, each drawn as wide as its share of the turn (a right triangle drawn
 *     narrower is a right triangle still, its sides where they must be).
 * THE SHALLOW TURN: its three pieces are slivers, and a whole square, triangle or wedge drawn as short as a
 * sliver shows the fire's cracks as fine hatching (seen on the game's own page at a turn of 14 degrees). So
 * each piece is laid of the frame, whole or narrow, that is nearest its own shape there (`nearest`).
 * THE TURN OVER A RIGHT ANGLE (the keeper's row O2740; MEASURED on the game's own page, where a steer of 90
 * degrees draws a joint of 94.9, the trail being laid behind the rider's middle: the trail was broken there).
 * This stamp doubles back under the other: its seam lies inside the other's band until the band's inner
 * edge crosses it (`kAt` along its way), so the free half above finds its outer half free from there alone.
 * Its outer half, from the joint to that crossing, is bare of the other but for the right triangle joint,
 * the other's inner end corner, crossing. What is left is laid of three pieces more, each cut to the other's
 * lines so that none shares a place with it, and no slant of a wedge against anything but its mirrored self
 * (a wedge's slant falls to nothing to either side of its line, cut_ends.py: against another piece it would
 * lie over it):
 *   the head: from this stamp's end line on, wedges of the `fan` frame in pairs as the outer wedge is laid,
 *     as far round as the line from the joint to where the other's inner edge leaves this stamp's outer edge;
 *   the corner: between that line and the other's end line, a right triangle of the `tri` frame, its seam on
 *     the other's end line from the joint to the other's inner end corner, its long side on that line;
 *   the wedge where it comes out: round the crossing, from this stamp's own line across it back to the
 *     other's inner edge, wedges in pairs again;
 *   and the inner triangle is laid from the crossing in place of from the joint, to where the stamp is whole.
 * A wedge fades from its point outward and a stamp from its seam outward: so a pair of the head or of the
 * wedge where it comes out is drawn larger by as much as its middle leans from the line across the stamp,
 * and its fire fades along its edges where the stamp's own would.
 * LAID WHOLE in place of all this (`laidWhole`): a stamp too short to cross the other's inner edge within its
 * own length (a slow rider's short stamps) and a turn sharper than `TRAIL_ENDS.wholeOverDeg` (a hairpin, the
 * about turn): the outer wedge alone is laid with it.
 * NOT CLAIMED: the far corners of the head and of the wedge where it comes out, on this stamp's outer edge
 * where its fire is faint, are left bare (a pair is a kite, not the triangle it lies in; MEASURED, a run of
 * 0.07 of the band at a turn of 135 degrees); the point of the inner triangle is thin (0.09 of the band at
 * 125 degrees, stamps as long as the picture); the corner's triangle is whole along the other's end line,
 * where the stamp's own fire has begun to fade for a turn over about 130 degrees; a pair drawn larger is
 * drawn over its own px, by two fifths more at a turn of 135 degrees.
 * `end`: +1 at this stamp's start, -1 at its end. `other`: the end it joins. Returns the lengths the triangle
 * and the wedges fill, for the picture's own count: they are added to it when the turn is done, so that no
 * piece of this turn takes a neighbour of the same turn for a length under it.
 */
function layTurn(sink: WorldSink, laid: LaidLength[], frames: TurnFrames, me: Mine, end: 1 | -1, other: EndOf, whole: boolean): LaidLength[] {
  const jx = end > 0 ? me.x : me.x + me.dx * me.way, jy = end > 0 ? me.y : me.y + me.dy * me.way;
  const ox = me.dx * end, oy = me.dy * end;
  const cos = -(ox * other.ox + oy * other.oy);
  if (1 - cos <= SLACK) return [];
  const theta = Math.acos(cos < -1 ? -1 : cos);
  const sin = Math.sin(theta);
  // which way the turn goes: the inner side is where the two stamps' bodies lie on each other
  const s = other.ox * oy - other.oy * ox > SLACK ? 1 : -1;
  // this stamp's inner half: the frame's lower half `b` (the right of its way) or its upper half `a`
  const innerB = -s * end > 0;
  const hIn = innerB ? me.hi : -me.lo, hOut = innerB ? -me.lo : me.hi;
  const inX = -s * -oy, inY = -s * ox;
  const out: LaidLength[] = [];

  // the free half
  const half: StampLine = { x: me.x, y: me.y, dx: me.dx, dy: me.dy, way: me.way, lo: innerB ? -me.band : 0, hi: innerB ? 0 : me.band };
  // the pieces of the free half and of the wedge are of this stamp's OUTER half, the triangle's of its inner
  const outer = innerB ? frames.a : frames.b, inner = innerB ? frames.b : frames.a;
  for (const st of whole ? [] : trailStretches(laid, half, me.alpha)) {
    const len = st.to - st.from;
    const tile = nearest(outer.sides, (p) => len / (p.f.wL * me.scale)), side = tile.f;
    const n = Math.max(1, Math.round(len / (side.wL * me.scale)));
    for (let i = 0; i < n; i++) {
      const from = st.from + (len * i) / n, long = len / n, over = i % 2 !== 0;
      const at = from + (over ? 1 - side.ax : side.ax) * long;
      layTrail(sink, tile.name, me.x + me.dx * at, me.y + me.dy * at, over ? -long : long, side.hL * me.scale, me.rot, st.alpha, side.ax, side.ay);
    }
    // counted as its band alone, as the stamp is (`bandOf`): the half of the band on this side of the seam
    const along = (st.from + st.to) / 2, across = (innerB ? -me.band : me.band) / 2;
    laid.push({ cx: me.x + me.dx * along - me.dy * across, cy: me.y + me.dy * along + me.dx * across, dx: me.dx, dy: me.dy, halfLong: len / 2, halfHigh: me.band / 2, alpha: st.alpha, of: me.key });
  }

  // the inner triangle: the other stamp's inner end corner lies `u` along this stamp's way and `v` across it
  const otherEnd = other.ox * other.dx + other.oy * other.dy > 0 ? 1 : -1;
  // the other stamp on the turn's inner side: its picture's edge (`hPic`), and its band's (`hOther`: what this stamp gives way to)
  const hPic = s * otherEnd > 0 ? other.hi : -other.lo;
  const hOther = other.band;
  // over a right angle (`back`): the other stamp's inner edge crosses this stamp's seam so far from the joint
  const back = cos < -SLACK && sin > SLACK;
  const kAt = back ? hOther / sin : 0;
  // the triangle: from `at` along this stamp's way, `u` long and `v` high at its far end
  let inside: { at: number; u: number; v: number } | null = null;
  if (whole) {
    // laid whole over the other (`laidWhole`): the outer wedge alone
  } else if (cos > SLACK && sin > SLACK && hIn > SLACK) {
    // to the other's PICTURE's end corner: the triangle lies beside the other's end line, on no place of its picture,
    // and it is the picture's own slant cut there, as wide as the other's is where the two meet
    let v = Math.min(hPic * cos, hIn), u = (v * sin) / cos;
    if (u > me.way) { v *= me.way / u; u = me.way; }
    inside = { at: 0, u, v };
  } else if (back && hIn > SLACK && kAt < me.way) {
    // from the crossing to where the stamp is clear of the other across its whole inner half: the other's inner edge is its long side
    // as high as this stamp's band: where the other's inner edge has crossed it the stamp is laid whole again
    let v = Math.min(hIn, me.band), u = (v * -cos) / sin;
    if (kAt + u > me.way) { v *= (me.way - kAt) / u; u = me.way - kAt; }
    inside = { at: kAt, u, v };
  }
  if (inside) {
    const { u, v } = inside, tx = jx + ox * inside.at, ty = jy + oy * inside.at;
    const poly: [number, number][] = [[tx, ty], [tx + ox * u, ty + oy * u], [tx + ox * u + inX * v, ty + oy * u + inY * v]];
    // under a right angle the stamp is laid whole again from where its band is clear of the other's band, before the
    // triangle ends: the triangle lies on the stamp's own start there and is not lowered for it (the scene's layer
    // holds the two to the cap, `bandOf`)
    const alpha = Math.max(0, me.alpha - underOf(back ? laid : laid.filter((e) => e.of !== me.key), poly));
    if (alpha > SLACK && u > SLACK && v > SLACK) {
      // the triangle is half of the strip it is cut of (the square its `side` frame is, or the thin strip): as long
      // as that strip is and as high as the square, it is drawn `u` long and `v` high
      // and larger by `grow` about its right angle, at the far end of `u`: its point lies as much behind `tx, ty`
      // (the one nearest its own shape AS IT IS DRAWN, the growth counted)
      const piece = nearest(inner.tris, (p) => (u * p.grow) / (p.longL * me.scale)), tri = piece.f, g = piece.grow;
      layTrail(sink, piece.name, tx - ox * (g - 1) * u, ty - oy * (g - 1) * u, end * u * g * (tri.wL / piece.longL), v * g * (tri.hL / inner.square), me.rot, alpha, tri.ax, tri.ay);
      out.push({ cx: tx + (ox * u + inX * v) / 2, cy: ty + (oy * u + inY * v) / 2, dx: ox, dy: oy, halfLong: u / 2, halfHigh: v / 2, alpha, of: me.key });
    }
  }

  // the outer wedge, from the other stamp's outer end line round to this stamp's: right triangles in pairs,
  // each second one mirrored, so that an edge of a frame lies on a stamp's end line or on another frame's edge
  // and a slant lies on a slant
  // as far from the joint as the outer half's square is high (the wedge is cut of that square)
  const reach = outer.square * me.scale;
  if (reach > SLACK && hOut > SLACK) {
    const cut = TRAIL_ENDS.fanDeg * DEG;
    /**
     * One right triangle of the `fan` frame: its point at (ax, ay), its edge from there `far` long the way `edge`
     * (an angle), then `across` a quarter turn from the edge the way it `opens` (-s: the way the wedge is swept;
     * s: against it). Laid at what the lengths under it leave of `own`. `tip`: a copy is laid in its bare point.
     */
    const wedgeAt = (ax: number, ay: number, edge: number, opens: number, far: number, across: number, own: number, tip: boolean): void => {
      if (!(far > SLACK && across > SLACK)) return;
      const tan = across / far;
      const wedge = nearest(outer.fans, (p) => tan / p.tan), fan = wedge.f, wide = tan / wedge.tan;
      const ex = Math.cos(edge), ey = Math.sin(edge);
      const px = -ey * opens, py = ex * opens;
      const poly: [number, number][] = [[ax, ay], [ax + ex * far, ay + ey * far], [ax + ex * far + px * across, ay + ey * far + py * across]];
      const alpha = Math.max(0, own - underOf(laid, poly));
      if (!(alpha > SLACK)) return;
      // the frame's point is on its foot (`a`, the upper half: its edge runs up the frame) or on its head (`b`: down)
      const sx = (innerB ? opens : -opens) * fan.wL * me.scale * wide * (far / reach), sy = fan.hL * me.scale * (far / reach), turned = edge + (innerB ? Math.PI / 2 : -Math.PI / 2);
      layTrail(sink, wedge.name, ax, ay, sx, sy, turned, alpha, fan.ax, fan.ay);
      // THE POINT (`TRAIL_ENDS.fanTipPx`): the wedge is cut bare for `point` of its length from (ax, ay). A copy of
      // it, small both ways alike about that point, reaches `tipCopyReach` times as far as the bare; the copy's own
      // point is bare in its turn, so a copy is laid in it, until under half a px of the picture is left. Same
      // frame, turn, mirror and alpha: a copy lies in its wedge's own shape, and adds no length to the count.
      // NOT round the crossing of a turn over a right angle (`tip`): the points of those wedges lie on this stamp's
      // own band, which fills them; a copy there lay three deep (MEASURED on Dec 12, 2026, a ride of 115 degrees
      // and 125 back: 0.690 at a place 5 px of the picture from the crossing, where two stamps on each other lay 0.613).
      const by = TRAIL_ENDS.tipCopyReach * wedge.point, halfPx = (frames.pxL * me.scale) / 2;
      if (tip && by > SLACK && by <= 1 / 2) for (let small = by, bare = wedge.point * far; bare > halfPx; small *= by, bare *= by) layTrail(sink, wedge.name, ax, ay, sx * small, sy * small, turned, alpha, fan.ax, fan.ay);
      out.push({ cx: ax + (ex * far + px * across) / 2, cy: ay + (ey * far + py * across) / 2, dx: ex, dy: ey, halfLong: far / 2, halfHigh: across / 2, alpha, of: me.key });
    };
    /**
     * Wedges in pairs round a point, from the angle `from` on for `turn`, the way `dir`: each second one mirrored,
     * a slant on its mirrored self, an edge on a stamp's line or on the next pair's edge.
     * `lean`: the sweep starts on the line across this stamp, and each pair is drawn larger by as much as its
     * middle leans from that line (1 / cos), so that it fades as the stamp does; without it every wedge reaches
     * as far as the outer half's square is high. `tip`: its wedges take a copy in their point (`wedgeAt`).
     */
    const sweep = (ax: number, ay: number, from: number, turn: number, dir: number, own: number, lean: boolean, tip: boolean): void => {
      if (!(turn > SLACK)) return;
      // as many pairs as keep every wedge no wider than it is cut; of a leaning sweep the nearest count of pairs, a wedge
      // then up to a half wider than it is cut: fewer points, and a wedge's point is left bare (cut_ends.py, FAN_TIP)
      const n = 2 * Math.max(1, lean ? Math.round(turn / (2 * cut)) : Math.ceil(turn / (2 * cut) - SLACK));
      const each = turn / n;
      for (let i = 0; i < n; i++) {
        // its edge is its first side (an even one) or its last, and it opens from its edge the way the wedge is swept or against it
        const even = i % 2 === 0;
        const far = lean ? reach / Math.cos((even ? i + 1 : i) * each) : reach;
        wedgeAt(ax, ay, from + dir * (even ? i : i + 1) * each, even ? dir : -dir, far, far * Math.tan(each), own, tip);
      }
    };
    const first = Math.atan2(-s * other.ox, s * other.oy);
    // never brighter than either of the two stamps it lies between (a PICK: the weaker of the two)
    const own = Math.min(me.alpha, other.alpha);
    sweep(jx, jy, first, theta, -s, own, false, true);
    if (back && !whole) {
      // where the other's inner edge leaves this stamp's outer edge, along this stamp's way from the joint (behind the
      // joint: it does not)
      const leaves = (hOther + reach * cos) / sin;
      // from the other's inner end corner its inner edge, drawn on past its end, reaches this stamp's outer edge after
      // `cornerTo` (not at all: the corner lies outside this stamp's outer half)
      const cornerTo = (reach + hOther * cos) / sin, cornerIn = cornerTo > SLACK;
      // the corner's triangle: its seam the other's end line, joint to corner; its far side on the other's inner edge
      // drawn on, as far as this stamp's outer edge, or as far as this stamp's end line where that comes first
      const triHigh = !cornerIn ? 0 : leaves > SLACK ? cornerTo : (hOther * sin) / -cos;
      if (triHigh > SLACK && hOther * sin <= me.way) {
        const lineAt = first - s * Math.PI, ex = Math.cos(lineAt), ey = Math.sin(lineAt);
        const poly: [number, number][] = [[jx, jy], [jx + ex * hOther, jy + ey * hOther], [jx + ex * hOther - ey * s * triHigh, jy + ey * hOther + ex * s * triHigh]];
        const alpha = Math.max(0, own - underOf(laid, poly));
        if (alpha > SLACK) {
          // the whole triangle of this stamp's outer half; its far side lies to the left of its seam or to the right: mirrored or not
          // larger by `grow` about its right angle, the other's inner end corner: its point lies as much behind the joint
          const piece = outer.tris[0]!, tri = piece.f, mirrored = (innerB ? -s : s) < 0, g = piece.grow, behind = (g - 1) * hOther;
          layTrail(sink, piece.name, jx - ex * behind, jy - ey * behind, (mirrored ? -hOther : hOther) * g * (tri.wL / piece.longL), triHigh * g * (tri.hL / outer.square), lineAt + (mirrored ? Math.PI : 0), alpha, tri.ax, tri.ay);
          out.push({ cx: jx + (ex * hOther - ey * s * triHigh) / 2, cy: jy + (ey * hOther + ex * s * triHigh) / 2, dx: ex, dy: ey, halfLong: hOther / 2, halfHigh: triHigh / 2, alpha, of: me.key });
        }
      }
      // the head: from this stamp's end line round to the triangle's long side; with no triangle (the corner outside)
      // round to the other's end line itself
      const head = !(leaves > SLACK) ? 0 : cornerIn ? leaves : (reach * sin) / -cos;
      if (head > SLACK && head <= me.way) sweep(jx, jy, first - s * theta, Math.atan2(head, reach), -s, own, true, true);
      // where it comes out: round the crossing, from this stamp's own line across it back to the other's inner edge (to
      // this stamp's end line where the other's inner edge leaves it behind the joint)
      if (kAt <= me.way) sweep(jx + ox * kAt, jy + oy * kAt, first - s * theta, Math.atan2(leaves > SLACK ? kAt - leaves : kAt, reach), s, me.alpha, true, false);
    }
  }
  return out;
}

/**
 * The fire line's trail. It reads: x, y and x2, y2 = the two places of the rear hoof the stamp runs between;
 * size = half the trail's width; t = the share of the stamp's life; until = its last tick; id.
 * One length of the painted band is laid from the one place to the other, turned along the way and made as
 * long as the way is, its band of fire as wide as the rules' capsule (the picture is sized to the shape,
 * kit/03-METHOD.md l.109): `bandL` is the width of the band in the picture as the pack holds it (the part's
 * size, assets-src/fx-trail/part.json: the widest trail of the plan, read by name in index.ts), and the
 * frame is the pack's own, trimmed to its paint, its anchor on the white-hot middle of the band.
 * Every other stamp is laid end for end (`stampTicks`: the ticks between two stamps, by which the stamps are
 * told apart), so that where two meet the same end of the picture meets itself and the fire runs on. A
 * stamp of no length (the first of a run) burns a single soft-ended hoofprint.
 * `mostAlpha`: `weapon_ground_alpha_max`; paint and light of ONE stamp together never pass it, at any
 * brightness. Where stamps lie on each other the scene's one layer of the ground looks holds them to it
 * (`bandOf`), and the stamps of one picture are joined as one: a stamp whose band shares a place with the band
 * of a stamp it JOINS is laid in stretches (`trailStretches`), each the whole length of the picture drawn as
 * short as the stretch is, end for end again so that the fire runs on, and the bare pieces of the joint are
 * filled (`layTurn`); over every other stamp it is laid whole.
 * `asOne`: false lays every stamp whole, as if alone, no joint read (the test's control; the game never asks it).
 * It is drawn only while the rules list it: fire that hurts no more is not shown.
 */
export function trailFire(book: FrameBook, settings: SettingsOf, mostAlpha: number, stampTicks: number, bandL: number, asOne = true): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.endAt !== undefined || item.trailCap === 'covered' || !(item.size > 0) || !(bandL > 0)) return;
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const way = Math.hypot(dx, dy);
    const f = book(`${TRAIL_PART}/trail`);
    if (!f) return;
    const { brightness } = settings(sink);
    const most = clamp01(mostAlpha) * clamp01(brightness);
    const late = clamp01((clamp01(item.t) - TRAIL.fadeFrom) / (1 - TRAIL.fadeFrom));
    const alpha = most * (1 - late * (1 - TRAIL.endTo));
    if (alpha <= 0) return;
    if (way === 0) {
      // The first stamp after a stop already burns, even if the mount
      // never reaches the next stamp. It has no direction or join.
      const name = frameOf('soft-ab'), print = book(name);
      const width = 2 * item.size;
      if (print) layTrail(sink, name, item.x, item.y, width, print.hL * width / bandL, 0, alpha, print.ax, print.ay);
      return;
    }
    if (!(way > 0)) return;
    const turned = stampTicks > 0 && Math.floor((item.until ?? 0) / stampTicks) % 2 !== 0;
    const high = f.hL * ((2 * item.size) / bandL), rot = Math.atan2(dy, dx);
    const line: StampLine = { x: item.x, y: item.y, dx: dx / way, dy: dy / way, way, lo: -f.ay * high, hi: (1 - f.ay) * high };
    const band = bandOf(item.size, line.lo, line.hi);
    let stretches: TrailStretch[] = [{ from: 0, to: way, alpha }];
    let pass: Pass | null = null;
    const key = `${item.id}:${item.x}:${item.y}:${item.x2}:${item.y2}:${item.until ?? ''}`;
    if (asOne) pass = passOf(sink, key);
    // the ends of other stamps this one joins, and whether it is laid whole over each (`laidWhole`)
    const atStart = pass ? endAt(pass.ends, item.x, item.y) : null, atEnd = pass ? endAt(pass.ends, item.x2, item.y2) : null;
    const wholeStart = atStart !== null && laidWhole(line.dx, line.dy, 1, way, atStart), wholeEnd = atEnd !== null && laidWhole(line.dx, line.dy, -1, way, atEnd);
    if (pass) {
      // A STAMP GIVES WAY TO THE STAMPS IT JOINS AND TO NO OTHER, band to band (`bandOf`): it is cut where its own band
      // shares a place with the band a stamp it joins has laid. Over every other length of the picture it is laid whole.
      // NOT to the triangles and wedges of that stamp's turn: on a short stamp they reach past its far end, and the
      // stamp that follows was cut short by them (MEASURED: a stripe of bare ground 0.21 of the band wide across the
      // start of the stamp after a turn of 135 degrees, on stamps three quarters of the band long).
      const joins = pass.laid.filter((e) => e.piece !== true && ((atStart !== null && !wholeStart && e.of === atStart.of) || (atEnd !== null && !wholeEnd && e.of === atEnd.of)));
      stretches = trailStretches(joins, { ...line, lo: -band, hi: band }, alpha);
    }
    // THE ENDS (asOne alone: a stamp laid as if alone knows no neighbour). An end no stamp laid before in this
    // picture joins is laid SOFT, of the frame whose alpha falls to nothing toward that end of the picture; a
    // stamp that joins it later lays its mend over it, and the two are the whole picture again (less a hair:
    // assets-src/fx-trail/RECIPE.md, the third cut). So a run is
    // whole at its joints and soft at its two ends, whichever way about the scene lists it, and a stop, which
    // breaks the run (src/sim/weapons/mutation.ts, "a stop breaks the join"), leaves two soft ends.
    const soft = pass ? endFrames(book) : null, turns = pass ? turnFrames(book, bandL) : null;
    for (const other of [atStart, atEnd]) {
      if (!other) continue;
      other.joined = true;
      const m = other.mend;
      if (m) layTrail(sink, m.frame, m.x, m.y, m.sx, m.sy, m.rot, m.alpha, m.ax, m.ay);
      other.mend = null;
    }
    let mendStart: MendOf | null = null, mendEnd: MendOf | null = null;
    for (let i = 0; i < stretches.length; i++) {
      const st = stretches[i]!;
      // A swept hoof burns one radius past either exposed end. Extend only the soft
      // paint, not the spine used to join stamps or the seam shared with a neighbour.
      const from = st.from <= SLACK && (item.joined === 'none' || item.joined === 'far' || item.trailCap === 'wider') ? -item.size : st.from;
      const to = way - st.to <= SLACK && (item.joined === 'none' || item.joined === 'near') ? way + item.size : st.to;
      const len = to - from;
      // end for end from both ends of the stamp inward: its first and its last stretch meet its neighbours as the whole stamp would
      const over = turned !== (Math.min(i, stretches.length - 1 - i) % 2 !== 0);
      // the anchor's place along the way, so that the picture fills the stretch and nothing else
      const at = from + (over ? 1 - f.ax : f.ax) * len;
      const x = item.x + line.dx * at, y = item.y + line.dy * at;
      // a soft end: where this stretch reaches an end of the stamp that no stamp joins
      const softStart = soft !== null && !atStart && i === 0 && st.from <= SLACK;
      const softEnd = soft !== null && !atEnd && i === stretches.length - 1 && way - st.to <= SLACK;
      // the picture's left end lies at the stretch's start unless it is laid end for end
      const fallLeft = over ? softEnd : softStart, fallRight = over ? softStart : softEnd;
      const name = fallLeft && fallRight ? 'soft-ab' : fallRight ? 'soft-a' : fallLeft ? 'soft-b' : 'trail';
      const v = !soft || name === 'trail' ? f : name === 'soft-ab' ? soft.softAB : name === 'soft-a' ? soft.softA : soft.softB;
      // every frame of the ends is the trail's own picture on the trail's own anchor: drawn at the trail's scale it lies px on px
      const sx = (over ? -len : len) * (v.wL / f.wL), sy = high * (v.hL / f.hL);
      const share = flareShare(sink);
      sink.picture(frameOf(name), x, y, sx, sy, rot, WHITE, paintUnder(st.alpha * TRAIL.body, st.alpha * TRAIL.glow, share), v.ax, v.ay, false);
      // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
      if (share > 0) sink.picture(frameOf(name), x, y, sx, sy, rot, WHITE, st.alpha * TRAIL.glow * share, v.ax, v.ay, true);
      if (soft) {
        const mendOf = (left: boolean): MendOf => {
          const m = left ? soft.mendB : soft.mendA;
          return { frame: frameOf(left ? 'mend-b' : 'mend-a'), x, y, sx: (over ? -len : len) * (m.wL / f.wL), sy: high * (m.hL / f.hL), rot, ax: m.ax, ay: m.ay, alpha: st.alpha };
        };
        if (softStart) mendStart = mendOf(!over);
        if (softEnd) mendEnd = mendOf(over);
      }
      if (pass) {
        // counted as its band alone (`bandOf`): the band lies about the seam, the anchor's own line
        const along = (st.from + st.to) / 2;
        pass.laid.push({ cx: item.x + line.dx * along, cy: item.y + line.dy * along, dx: line.dx, dy: line.dy, halfLong: (st.to - st.from) / 2, halfHigh: band, alpha: st.alpha, of: key });
      }
    }
    if (!pass) return;
    if (turns) {
      const me: Mine = { x: item.x, y: item.y, dx: line.dx, dy: line.dy, way, lo: line.lo, hi: line.hi, band, key, rot, alpha, scale: high / f.hL };
      const filled: LaidLength[] = [];
      for (const [end, other, whole] of [[1, atStart, wholeStart], [-1, atEnd, wholeEnd]] as const) {
        if (!other) continue;
        // a turn reads what this stamp and the stamp it joins there have laid, and nothing else of the picture
        const beside = pass.laid.filter((e) => e.of === key || e.of === other.of), had = beside.length;
        filled.push(...layTurn(sink, beside, turns, me, end, other, whole));
        // the free half is counted at once, the triangle and the wedges when both turns are done
        pass.laid.push(...beside.slice(had));
      }
      for (const e of filled) pass.laid.push({ ...e, piece: true });
    }
    pass.ends.push(
      { x: item.x, y: item.y, ox: line.dx, oy: line.dy, dx: line.dx, dy: line.dy, lo: line.lo, hi: line.hi, band, of: key, alpha, joined: atStart !== null, mend: mendStart },
      { x: item.x2, y: item.y2, ox: -line.dx, oy: -line.dy, dx: line.dx, dy: line.dy, lo: line.lo, hi: line.hi, band, of: key, alpha, joined: atEnd !== null, mend: mendEnd },
    );
  };
}

// PICKS of the storm line's sparks: shares and a count.
export const SPARKS = {
  /** A crackle is laid at the most as large as the pack holds it (the pack never scales a picture up, and a strike blown up to the scan's reach is soft), and no wider than the scan's radius. */
  most: 1,
  /** The crackles stand round the knight a share of their own width apart, this many at the least. */
  apart: 0.9,
  fewest: 3,
  /** A crackle is this share of its size on the tick of the scan and whole at the end. */
  from: 0.7,
  /** From this share of the life the sparks go out, to nothing at its end. */
  fadeFrom: 0.3,
  body: 0.35,
  glow: 0.8,
  /**
   * The crackles' paint where their light is not laid (the player's Flashing `reduced` or `off`: flare.ts).
   * PICK (the lead's ruling of Dec 6, 2026, 9:28 PM MT, on the sheet of the sparks under the two words: "sparks
   * 0.7 under Reduced/Off YES"; game-plan/GAME-PLAN-settings.md l.36, "`reduced` caps luminance pulses and
   * drops bright strike flares": the light is dropped, and the paint, which is no flare, must still be seen):
   * a share of whole, laid over and never added. To undo: set it to `body`.
   */
  bodyAlone: 0.7,
} as const;

/**
 * Static Charge only shocks: a crackle per body, at the place of the scan. Stormcrest and Living
 * Lightning actually strike: the rules give both ends of each leap, including those between foes.
 * Older scans without a cast retain their radius cue.
 */
export function stormSparks(book: FrameBook, settings: SettingsOf): WorldPainter {
  const riderFrames = (name: string) => book(name) ?? null;
  return (item: WorldItem, sink: WorldSink): void => {
    const arc = item.shape === 'capsule';
    if (!arc && !(item.size > 0)) return;
    const f = book(`${BELL_PART}/strike`);
    if (!f || !(f.wL > 0)) return;
    const t = clamp01(item.t);
    const alpha = (1 - clamp01((t - SPARKS.fadeFrom) / (1 - SPARKS.fadeFrom))) * Math.min(1, settings(sink).brightness);
    if (alpha <= 0) return;
    const k = arc ? SPARKS.from : Math.min(SPARKS.most, item.size / f.wL);
    const id = Number(item.id) || 0;
    const u = 1 - t;
    const grow = k * (SPARKS.from + (1 - SPARKS.from) * (1 - u * u * u));
    const share = flareShare(sink);
    const paint = share > 0 ? paintUnder(alpha * SPARKS.body, alpha * SPARKS.glow, share) : alpha * SPARKS.bodyAlone;
    const spark = (x: number, y: number, i: number) => {
      const rot = shareOf(id, i + 1) * TURN;
      const sx = f.wL * grow * (i % 2 === 0 ? 1 : -1), sy = f.hL * grow;
      // the paint: at `body` under its light, at `bodyAlone` where the light is not laid (SPARKS)
      sink.picture(`${BELL_PART}/strike`, x, y, sx, sy, rot, WHITE, paint, f.ax, f.ay, false);
      // the light, added: not laid under `flashing` reduced or off (flare.ts; game-plan/GAME-PLAN-settings.md l.36); with `on` at its share, the paint raised (FLARE)
      if (share > 0) sink.picture(`${BELL_PART}/strike`, x, y, sx, sy, rot, WHITE, alpha * SPARKS.glow * share, f.ax, f.ay, true);
    };
    if (arc) {
      const bolt = book(`${BELL_PART}/bolt`);
      const crest = item.stormRider && stormCrest(item.stormRider, sink, riderFrames);
      const { x, y } = crest ?? item;
      const dx = item.x2 - x, dy = item.y2 - y;
      const length = Math.hypot(dx, dy);
      if (bolt && length > 0) {
        const width = bolt.wL * Math.min(SPARKS.from, length / bolt.hL);
        const angle = Math.atan2(-dx, dy);
        sink.picture(`${BELL_PART}/bolt`, item.x2, item.y2, width, length, angle, WHITE, paint, bolt.ax, bolt.ay, false);
        if (share > 0) sink.picture(`${BELL_PART}/bolt`, item.x2, item.y2, width, length, angle, WHITE, alpha * SPARKS.glow * share, bolt.ax, bolt.ay, true);
      }
      spark(item.x2, item.y2, 0);
      return;
    }
    // A Bell death is one contact, not the mutation's radial scan or another bolt.
    if (item.kind === 'burst') {
      spark(item.x, item.y, 0);
      return;
    }
    if (item.cast) {
      item.cast.forEach((body, i) => spark(body.x, body.y, i));
      return;
    }
    const wide = f.wL * k;
    const ring = item.size - wide / 2;
    const n = Math.max(SPARKS.fewest, Math.round((TURN * ring) / (wide * SPARKS.apart)));
    const first = shareOf(id, 0) * TURN;
    for (let i = 0; i < n; i++) {
      const a = first + (i / n) * TURN;
      spark(item.x + Math.cos(a) * ring, item.y + Math.sin(a) * ring, i);
    }
  };
}

// PICKS of the holy line's wings.
export const WINGS = {
  /** The colour the blade's light is laid in: the gold of the holy line (the level's ring and the pickup's glint of fx-rings are of this gold). A colour, not a number of the game. */
  tint: 0xffdc82,
  /**
   * A wing is light before paint. WHERE IT LIES: under every body and under the knight, in both of the scene's
   * listings (src/scenes/level/kinds.ts, WING_LOOK, PICKS (d) and (e): with Flashing on the sweep is listed
   * where the Pyre Nova's ring lies, under the danger marks and outside the cap; under Reduced and Off with
   * the ground looks, in their capped layer). The paint's share was set when a shape of the look was listed
   * over the bodies and the knight, where paint at the blade's own share veiled him in the real level; the
   * share stands as it was built, by no ruling since.
   */
  body: 0.2,
  glow: 0.85,
} as const;

/**
 * The holy line's wings (Wings of Light: a box out from each flank, across the facing, mutation.ts l.423 to
 * l.432). The item is a box: x, y its middle, x2, y2 the middle of its far short side, size its half width.
 * `cut`: the Greatsword's painter over ONE arc of the data (`wingArcDeg`), laid in gold (index.ts). A wing is
 * two cuts back to back: each a crescent whose chord lies on the box's long middle line, one bulging to each
 * side, the two mirrored so that both sweep outward and both flares meet on the far end; a feather of light
 * a side. The chord begins at the knight's flank (`riderBodyL` out from his place along the box: "out from
 * the flank", mutation.ts l.428; the rules' box begins in his middle, where a feather would lie on him) and
 * ends on the box's far end. The chord and the arc give the radius; with the plan's numbers the feather lies
 * inside the box (tests/world/effects/flashes.test.ts holds it).
 */
export function wingsOf(cut: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'box') return;
    const half = ((facts.wingArcDeg ?? 0) * DEG) / 2;
    if (!(half > 0) || !(half < Math.PI / 2)) return;
    // THE SWEEP LISTED TO THE STEP THE KNIGHT'S WING BEGINS TO CLOSE (sweepListed, below): the sweep, then the whole crescent thinning to nothing
    const listed = sweepListed(item, facts);
    const t = listed ? listed.t : flashT(item, sink, facts);
    if (t < 0) return;
    const to = listed && listed.left < 1 ? thinned(sink, listed.left) : sink;
    const hx = item.x2 - item.x, hy = item.y2 - item.y;
    const halfLong = Math.hypot(hx, hy);
    if (!(halfLong > 0)) return;
    const ux = hx / halfLong, uy = hy / halfLong;
    // the chord: from the flank to the far end
    const flank = Math.min(Math.max(facts.riderBodyL ?? 0, 0), halfLong);
    const halfChord = halfLong - flank / 2;
    const mx = item.x + (ux * flank) / 2, my = item.y + (uy * flank) / 2;
    const radius = halfChord / Math.sin(half), back = radius * Math.cos(half);
    // the side one crescent bulges to: the long way turned a quarter against the clock (y down)
    const nx = uy, ny = -ux;
    const turn = Math.atan2(ny, nx);
    cut({ ...item, shape: 'sector', x: mx - nx * back, y: my - ny * back, size: radius, arc: half, angle: turn, facing: 1, t }, to);
    cut({ ...item, shape: 'sector', x: mx + nx * back, y: my + ny * back, size: radius, arc: half, angle: turn + Math.PI, facing: -1, t }, to);
  };
}

/**
 * THE WING SWEEP'S LIGHT LISTED TO THE STEP THE KNIGHT'S WING BEGINS TO CLOSE (the lead's rows of Dec 7, 2026, 5:29 AM MT; row (3), the fade, is this
 * painter's: assets-src/fx-flare/faults/wing-film.txt l.37). With Flashing on the scene lists a wing's box from the sweep's tick on every step before
 * the closing step, anew at the knight's place: `state` live, `stateSince` the sweep's tick, `until` the closing step, `t` the share of that life gone,
 * no `endAt` and no `keptUntil` (src/contracts/world.ts at `shape`, THE LIGHT OF THE WING SWEEP). Such an item is told from a box of one tick by its
 * own words: it names no end, and its life (`until` less `stateSince`) is longer than a flash's.
 * WHAT IS LAID, by the item's `t` and never by the clock (where the world stands the scene moves the item's ticks and `t` goes on):
 *   the SWEEP over the first `flashLifeTicks`, as a box of one tick is swept (the key by the age; the cut ends it at SWING.fadeTo, greatsword.ts);
 *   then THE WHOLE CRESCENT stands at that strength and thins evenly to nothing at `t` 1, the closing step, on which the scene lists it no more
 *   (the film of offer A, looked at by the lead: "OFFER A goes on, riding with him, ended at the step the wing begins to close", 3:45 AM MT).
 * PICK (the row says "over the first SHAPE_KEPT_S, as today"; that is a constant of the scene's drawing, src/scenes/level/kinds.ts, which no painter
 * reads and the item does not say): the sweep runs the life the data names for a flash of one tick (`flashLifeTicks`: index.ts, sunderLifeTicks, the
 * same life a box that names no kept time is swept over today). No number of the game is typed here.
 * Answers null for every other item; `left` is the share of the crescent's strength still laid.
 */
function sweepListed(item: WorldItem, facts: MutationFacts): { t: number; left: number } | null {
  if (item.endAt !== undefined || item.keptUntil !== undefined || item.stateSince === undefined || item.until === undefined) return null;
  const life = item.until - item.stateSince;
  const sweep = facts.flashLifeTicks;
  if (!(sweep > 0) || !(life > sweep)) return null;
  const age = clamp01(item.t) * life;
  if (age < sweep) return { t: age / sweep, left: 1 };
  const left = 1 - (age - sweep) / (life - sweep);
  return left > 0 ? { t: 1, left } : { t: -1, left: 0 };
}

// THE LIGHT OF THE WING SWEEP AS A SPREAD WING AT THE BLOW'S REACH, IN THE GAME: A WORKING LOOK (row O2121; the lead's fx171 of Dec 13, 2026,
// 4:30 AM MT: "THE THIRD PANE, the offer at the blows reach in the form of a spread wing, is THE WORKING LOOK"; "(a) it is built only after
// its feathers have an edge; a feathers own piece or the sharper streak is your pick inside your piece. (b) ... the light LIES ON THE HITS
// GROUND and does not travel with the horse after the step the hit falls ...; keep the lights life after the hit short enough that its root
// does not read as torn from the wing at the gallop, the count of steps your pick."; "the root is read from the knight painters wing picture
// by its name and his picture is not moved"; "nothing of it is called finished before the look sample"). The geometry is the dev page's third
// pane (dev/wings.ts, wingRooted with `atReach`, WING_AT_REACH), with three things changed, each a PICK below: the feather's piece, his rear,
// and the life.
// PICK (the lead's fx171 (a), "your pick inside your piece"; the plan names no piece for a feather; undo: lay `PULSE_PART/streak` for the
// feather again, as dev/wings.ts does): A FEATHER IS THE GREATSWORD'S WHOLE CUT, the last key of the arc the wings are laid from
// (`fx-greatsword/cut-<wingArcDeg>-<SWING.keys>`): a crescent with a rim, a hollow and two points, where the streak is a bundle of soft
// strokes. No new piece and no take. It is laid along its own long line (`featherFrom` to `featherTo`, shares of its frame), its one point
// on the arm, its rim turned to the wing's tip so that its points trail to the root, as a pinion's.
// PICK (the lead's fx174 of 6:16 AM MT, (1)(b): "his facing as drawn and his way on the ground, both of the sweeps tick"; the names by his
// scene242 of 6:45 AM MT: "sweepFacing (1 or -1, his facing as drawn) and sweepAngle (his way on the ground, in radians as angle is) ...
// a reader asks whether the word is there, never whether it is nought"; "you read these two names on the boxes, no others"; undo:
// `wingWords` answers null and the look is laid as built): HIS REAR IS READ FROM THE BOX: `sweepAngle` his way on the ground on the sweep's
// tick, and the feathers hang toward the way he came from; `sweepFacing` the way he is drawn to face, which says on which side of his
// place his wing's picture lies (the root). The box's own `angle` and `facing` are not read for it. A box that lacks either word (as the
// scene lists it today) is laid as the look was built: the two crescents of `wingsOf`.
// PICK (the lead's fx171 (b), "the count of steps your pick"; undo: `lightT`): THE LIGHT'S LIFE IS THE LIFE THE DATA NAMES FOR A FLASH OF ONE
// TICK (`flashLifeTicks`: index.ts, sunderLifeTicks), counted from the sweep's tick by the item's own `t`; it is whole on the hit's step,
// opens to its whole length by `openBy` of that life, and thins evenly to nothing from `fadeFrom` of it: the root is whole while his wing
// is still by it and the light is nearly out when he has ridden on.
export const WING_LIGHT = {
  /** The knight painter's picture the root is read from, by name: the middle of his spread wing as it is drawn about his place. His picture is not moved. */
  wingFrame: 'mount-destrier/wing-spread-horse-gallop-1',
  /** Each feather, from the tip inward: where on the arm it hangs (a share of the reach), its turn from the arm toward his rear in degrees, its length (a share of the reach). As WING_AT_REACH. */
  hang: [0.6, 0.58, 0.53, 0.46, 0.37, 0.27, 0.17, 0.08],
  turn: [0, 11, 24, 39, 54, 67, 77, 84],
  long: [0.4, 0.42, 0.43, 0.44, 0.44, 0.42, 0.38, 0.32],
  /**
   * A feather's strength: whole at the root, this share of it where the outermost hangs. PICK (the lead's fx171: "Show it on the palest paving";
   * the plan names no strength for it; undo: 0.28 here, as WING_AT_REACH has it, and body 0.45, glow 0.5 below, as this light was first laid): set on the game's own stills
   * of the palest paving (level 1.5), where at the pane's strengths the outer feathers were lost to a glance and the wing did not say its reach.
   */
  tipShare: 0.5,
  /** The feather's piece: its end on the arm and its point, as shares of its frame (set on the pack's own picture of the cut: the middles of its paint's lowest and topmost rows; the sheet's script measures them anew). */
  featherFrom: [0.334, 0.95], featherTo: [0.34, 0.029],
  /** A feather's paint under its light, its added light, and its paint where the light is not laid (reduced, off). */
  feather: { body: 0.62, glow: 0.7, alone: 0.8 },
  /** Under each feather one soft streak of the vane's height (`vane` of the reach, by `softWide`), at this share of the feather's strength: neighbours run into one vane, the edges stay the cut's. */
  vane: 0.24, softWide: 1.9, featherSoft: 0.1,
  /** The arm, the wing's leading edge: the steel line's streak from the root to the reach, laid twice (soft and core), at these shares of a feather's height and strength. */
  armHigh: 0.7, armShare: 0.8, softShare: 0.2, coreShare: 0.45,
  streak: { body: 0.34, glow: 0.5, alone: 0.7 },
  /** The plumes, the soft body of the light at the root: the cut's middle key laid as one picture from the root (as WING_ROOTED's and WING_AT_REACH's). */
  plumeFrom: [0.378, 0.083], plumeTo: [0.785, 0.961],
  plumeTurn: [20, 48, 74], plumeLong: [0.36, 0.3, 0.24],
  plume: { body: 0.3, glow: 0.42, alone: 0.5 },
  /** The feathers unfold over an arm that already reaches the push limit. */
  foldLong: 0.42, foldTurn: 0.5,
  /** The shares of the light's life by which it is open to its whole length, and from which it thins evenly to nothing. */
  openBy: 0.3, fadeFrom: 0.4,
} as const;

/** The two words of the sweep's tick on a box of the sweep (src/contracts/world.ts, THE LIGHT OF THE WING SWEEP), read here by their names: the scene's builder lays them. */
type SweepWords = { readonly sweepFacing?: number | undefined; readonly sweepAngle?: number | undefined };

/**
 * His facing as drawn and his way on the ground on the sweep's tick, as a box of the sweep tells them (`sweepFacing`, `sweepAngle`), or null
 * where either word is not there or the box has no length. Asked whether the word is there, never whether it is nought; no other word of
 * the item is read for his way or his facing.
 */
export function wingWords(item: WorldItem): { facing: 1 | -1; wayX: number; wayY: number } | null {
  const told: WorldItem & SweepWords = item;
  if (item.shape !== 'box' || told.sweepFacing === undefined || told.sweepAngle === undefined) return null;
  if (!(Math.hypot(item.x2 - item.x, item.y2 - item.y) > 0)) return null;
  return { facing: told.sweepFacing < 0 ? -1 : 1, wayX: Math.cos(told.sweepAngle), wayY: Math.sin(told.sweepAngle) };
}

/**
 * The share of the light's life gone at this picture, or -1 where it is over. A box listed through a life of its own (`stateSince`, `until`,
 * no end named: the listing with Flashing on) is read by its `t`, the light's life being the first `flashLifeTicks` of that life and no more
 * than the whole of it; every other box as `flashT` says (the one-tick box the scene keeps under reduced and off: over its kept time).
 */
function lightT(item: WorldItem, sink: Pick<WorldSink, 'now'>, facts: MutationFacts): number {
  if (item.endAt === undefined && item.keptUntil === undefined && item.stateSince !== undefined && item.until !== undefined) {
    const life = item.until - item.stateSince;
    // Reduced/off lists the sim's one-tick box with inclusive endpoints.
    // Its t is already 1, not the end of the retained light.
    if (life === 0) return flashT(item, sink, facts);
    const own = Math.min(facts.flashLifeTicks, life);
    if (!(own > 0)) return -1;
    const age = clamp01(item.t) * life;
    return age < own ? age / own : -1;
  }
  return flashT(item, sink, facts);
}

/**
 * The wing sweep's light as a spread wing (WING_LIGHT, above) on a box of the sweep that tells his way; nothing on any other item, and nothing
 * where the pack holds no picture of his wing, no streak or no cut of the wings' arc. Reads the item and the book; changes nothing.
 */
export function wingLight(book: FrameBook, settings: SettingsOf, facts: MutationFacts): WorldPainter {
  const L = WING_LIGHT;
  const featherName = facts.wingArcDeg === undefined ? null : `${GREATSWORD_PART}/cut-${facts.wingArcDeg}-${SWING.keys}`;
  const plumeName = facts.wingArcDeg === undefined ? null : `${GREATSWORD_PART}/cut-${facts.wingArcDeg}-${SWING.keys - 1}`;
  return (item, sink): void => {
    // A shove, not a damaging smite: point a short wing streak along the body's displacement.
    if (item.shape === 'capsule') {
      const t = flashT(item, sink, facts);
      if (item.state !== 'live' || !(t >= 0 && t < 1)) return;
      const name = `${PULSE_PART}/streak`, frame = book(name);
      const dx = item.x2 - item.x, dy = item.y2 - item.y;
      const alpha = (1 - t) * clamp01(settings(sink).brightness);
      if (frame && alpha > 0) sink.picture(name, item.x, item.y, Math.hypot(dx, dy), item.size,
        Math.atan2(dy, dx) + Math.PI, WINGS.tint, alpha, 1, frame.ay, false);
      return;
    }
    // Radiant Glory is a direct smite. The circle is the chosen body's
    // hurt radius at impact; x2/y2 belong to the rider, not the target.
    if (item.shape === 'circle') {
      if (item.state !== 'live' || !(item.size > 0)) return;
      const t = flashT(item, sink, facts);
      if (!(t >= 0 && t < 1)) return;
      const glint = book('fx-steel/glint');
      if (!glint || !(glint.wL > 0)) return;
      const alpha = (1 - t) * Math.min(1, settings(sink).brightness);
      const width = 2 * item.size;
      if (alpha > 0) sink.picture('fx-steel/glint', item.x, item.y, width, width * glint.hL / glint.wL,
        0, WINGS.tint, alpha, glint.ax, glint.ay, false);
      return;
    }
    const said = wingWords(item);
    if (!said || !featherName) return;
    const f = book(`${PULSE_PART}/streak`), feather = book(featherName);
    if (!f || !(f.wL > 0) || !feather || !(feather.wL > 0) || !(feather.hL > 0)) return;
    const t = lightT(item, sink, facts);
    if (!(t >= 0) || t >= 1) return;
    const hx = item.x2 - item.x, hy = item.y2 - item.y;
    // MU9 lights the Gryphon's folded feathers, not the horse's spread wing.
    const px = item.x - hx, py = item.y - hy;
    let rootX: number, rootY: number;
    const rider = item.sweepRider;
    if (rider && rider.sweepAt !== undefined && holyStage(rider) === 2) {
      // MU6 opens on the current gait key. Follow its painted centre through a
      // turn, but leave both tips on the actual flank contacts of the strike.
      const now = sink.now ?? rider.sweepAt;
      const pose = poseAt(rider, now, undefined, undefined, sink.sinceEnd, sink.flashing);
      const wing = book(`${MOUNT}/${WING}-${wingState(now - rider.sweepAt)}-horse-${pose.state}`);
      if (!wing) return;
      rootX = rider.x + pose.width * (0.5 - wing.ax) * wing.wL;
      rootY = rider.y + (0.5 - wing.ay) * wing.hL;
    } else if (item.mountId === 'mount_gryphon') {
      rootX = px + said.facing * gryphonSweepRoot.x;
      rootY = py + gryphonSweepRoot.y;
    } else {
      const wing = book(L.wingFrame);
      if (!wing) return;
      rootX = px + said.facing * (0.5 - wing.ax) * wing.wL;
      rootY = py + (0.5 - wing.ay) * wing.hL;
    }
    // the arm: from the root to the middle of the box's far short side, where the rules' hit ends
    const tipX = item.x2 - rootX, tipY = item.y2 - rootY;
    const reach = Math.hypot(tipX, tipY);
    if (!(reach > 0)) return;
    const wx = tipX / reach, wy = tipY / reach;
    const open = L.openBy > 0 ? clamp01(t / L.openBy) : 1;
    const ease = 1 - (1 - open) * (1 - open);
    const left = t <= L.fadeFrom ? 1 : clamp01(1 - (t - L.fadeFrom) / (1 - L.fadeFrom));
    const alpha = left * Math.min(1, settings(sink).brightness);
    if (alpha <= 0) return;
    // the added light: not laid under `flashing` reduced or off; with `on` at the game's share, the paint raised under it (flare.ts)
    const share = flareShare(sink);
    const both = (frame: string, x: number, y: number, w: number, h: number, rot: number, a: number, of: { body: number; glow: number; alone: number }, ax: number, ay: number): void => {
      sink.picture(frame, x, y, w, h, rot, WINGS.tint, share > 0 ? paintUnder(a * of.body, a * of.glow, share) : a * of.alone, ax, ay, false);
      if (share > 0) sink.picture(frame, x, y, w, h, rot, WINGS.tint, a * of.glow * share, ax, ay, true);
    };
    // the streak comes to its point at its left end and is laid by its right end: the broad end on the root or on the arm, the point outward
    const streak = (len: number, high: number, way: number, part: number, atX: number, atY: number): void => both(`${PULSE_PART}/streak`, atX, atY, len, high, way + Math.PI, alpha * part, L.streak, 1, f.ay);
    // toward his rear on the ground: against his way, whatever way he is drawn to face
    const rearX = -said.wayX, rearY = -said.wayY;
    // the arm's way turned toward his rear by `turn`, as a unit
    const wayOf = (turn: number): { x: number; y: number } => {
      const x = wx * Math.cos(turn) + rearX * Math.sin(turn), y = wy * Math.cos(turn) + rearY * Math.sin(turn);
      const long = Math.hypot(x, y);
      return long > 0 ? { x: x / long, y: y / long } : { x: wx, y: wy };
    };
    const unfold = L.foldLong + (1 - L.foldLong) * ease, spread = L.foldTurn + (1 - L.foldTurn) * ease;
    const plume = plumeName ? book(plumeName) : null;
    if (plumeName && plume && plume.wL > 0 && plume.hL > 0) {
      // the piece's own long line, from its broad end to its point, in the frame's own L
      const vx = (L.plumeTo[0] - L.plumeFrom[0]) * plume.wL, vy = (L.plumeTo[1] - L.plumeFrom[1]) * plume.hL;
      const nat = Math.hypot(vx, vy), own = Math.atan2(vy, vx);
      for (let i = 0; i < L.plumeTurn.length; i++) {
        const d = wayOf((L.plumeTurn[i] ?? 0) * spread * DEG);
        const k = (reach * (L.plumeLong[i] ?? 0) * unfold) / nat;
        both(plumeName, rootX, rootY, plume.wL * k, plume.hL * k, Math.atan2(d.y, d.x) - own, alpha, L.plume, L.plumeFrom[0], L.plumeFrom[1]);
      }
    }
    // The push has already reached the outermost body on this tick.
    // Open the vanes, never grow the contact line after the push.
    const arm = reach, high = reach * L.vane * unfold, outer = L.hang[0] ?? 1;
    const armWay = Math.atan2(wy, wx);
    streak(arm, high * L.armHigh * L.softWide, armWay, L.softShare * L.armShare, rootX, rootY);
    streak(arm, high * L.armHigh, armWay, L.coreShare * L.armShare, rootX, rootY);
    // the feather's rim is turned to the wing's tip: the piece is mirrored by the side of the arm his rear lies to
    const m = wx * rearY - wy * rearX >= 0 ? -1 : 1;
    const vx = m * (L.featherTo[0] - L.featherFrom[0]) * feather.wL, vy = (L.featherTo[1] - L.featherFrom[1]) * feather.hL;
    const nat = Math.hypot(vx, vy), own = Math.atan2(vy, vx);
    for (let i = 0; i < L.hang.length; i++) {
      const at = (L.hang[i] ?? 0) * arm, d = wayOf((L.turn[i] ?? 0) * spread * DEG);
      // no more than the hit: a feather goes no further to his rear than the box's half width (the item's own `size`)
      const back = d.x * rearX + d.y * rearY;
      const len = Math.min(reach * (L.long[i] ?? 0), back > 1e-6 && item.size > 0 ? item.size / back : Infinity) * unfold;
      const part = 1 - (1 - L.tipShare) * (outer > 0 ? (L.hang[i] ?? 0) / outer : 0);
      const atX = rootX + wx * at, atY = rootY + wy * at, way = Math.atan2(d.y, d.x), k = len / nat;
      streak(len, high * L.softWide, way, L.featherSoft * part, atX, atY);
      both(featherName, atX, atY, m * feather.wL * k, feather.hL * k, way - own, alpha * part, L.feather, L.featherFrom[0], L.featherFrom[1]);
    }
  };
}

/** The Holy line's shape: the spread wing (`light`) on a box that tells his way, and the look as it was built (`built`: the two crescents) on every other. */
export function wingsAs(light: WorldPainter | null, built: WorldPainter): WorldPainter {
  return (item, sink): void => {
    if (light && (item.shape === 'circle' || item.shape === 'capsule' || wingWords(item))) light(item, sink);
    else built(item, sink);
  };
}

/** A sink that lays every picture at `share` of its strength, paint and light alike, and is the sink itself in every other word. */
function thinned(sink: WorldSink, share: number): WorldSink {
  return new Proxy(sink, {
    get(target, key) {
      if (key === 'picture') {
        return (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number, ax?: number, ay?: number, add?: boolean, cutFoot?: number): void => {
          target.picture(frame, x, y, sx, sy, rot, tint, alpha * share, ax, ay, add, cutFoot);
        };
      }
      const v = Reflect.get(target, key) as unknown;
      return typeof v === 'function' ? (v as (...a: unknown[]) => unknown).bind(target) : v;
    },
  });
}

// PICKS of the blight line's puff: shares and a colour.
export const PUFF = {
  /** The curls end at this share of the rules' radius on the tick they are laid and at the whole of it at the end; never past it. */
  from: 0.4,
  /** The blight's green over the curls' chalk (the Blight Curse's vine and strike are of this green). A colour, not a number of the game. */
  tint: 0x9dff4a,
  /**
   * The curls' opacity on the tick they are laid, as a share of the plan's most for a ground effect: the
   * Censer's own (open.ts, CENSER.under), so the puff is as strong as the smoke it is made of and no stronger
   * (BUILD-41A (b), the lead, Dec 4, 2026, 12:44 AM MT: "the blight line's puff under the Censer's cap";
   * game-plan/BALANCE-weapons.md l.1211, `weapon_ground_alpha_max`). It was 0.9 of the whole, a PICK of FX 16
   * that read the puff as a flash and no ground effect; MEASURED then, the curls at that strength hid the floor.
   * ONE picture of paint and no added light (BUILD-37 4, the lead, Dec 3, 2026, 11:13 PM MT; a closed loop and
   * glow on the floor are danger's alone, game-plan/LEAD-RULINGS.md l.377).
   */
  body: CENSER.under,
  /**
   * At a death: what the rot leaves on the floor under the curls, a faint dark stain (BUILD-47 2, the manager, by
   * the lead's mail of Dec 4, 2026, 6:12 AM MT: "What lies on the floor beyond, the stain and the spread's curls,
   * stays in the capped layer"; the approved FX5-6, kit/06-ASSETS.md l.130 to l.132, moment 3). The stain of the
   * part fx-rot (`STAIN_FRAME`, `stainOwn` below), laid flat (`stainFlat` of its painted height), at the most as
   * large as the pack holds it (`most`), in by `stainBy` of the shown life and out with it; with the curls under
   * it never over the plan's most for a ground effect. Paint, once; no light. (Until Dec 10, 2026 a book without
   * the part was answered with the Blight Curse's strike as a dark shape; that fall-back is gone: O2533.)
   */
  stainFlat: 0.55,
  stainBy: 0.35,
  /**
   * The stain of the part fx-rot (take 1's piece, in its own colours, `STAIN_FRAME`):
   * this share of the plan's most for a ground effect at its strongest (the keys' sheet laid it up to that most;
   * the lead's ruling of Dec 4, 2026, 9:21 AM MT: "the Rot's three with take 1's stain"). With the curls it is
   * held at or under the most.
   */
  stainOwn: 1,
  most: 1,
  /**
   * A circle whose middle is within this share of its radius of the knight's shown place is his own puff: no
   * stain under him. (A puff is laid at his place on one tick and listed on where it lay while he rides on, so
   * the two places are not one after that tick.)
   */
  own: 0.3,
} as const;

/**
 * The puff's frame: the Censer's curls AS INKED, separate inked shapes with no rim: the part's frame
 * `curls-inked` (assets-src/fx-censer/part.json), the cut of the take as it was before the Censer's own frame
 * (open.ts, CENSER_FRAME) had its line paled to a third. The lead, Dec 8, 2026, 11:41 AM MT, on the sheet of the
 * puff with both: "The puff keeps todays line: with the line at a third it is a smudge of no colour and no
 * longer reads as the blight; my ruling was on the Censers smoke and on its sheets alone." The two frames are of
 * one size and one anchor (tests/world/effects/censer-setting.test.ts), so the puff lies as it lay.
 */
export const PUFF_FRAME = `${CENSER_PART}/curls-inked`;

/**
 * The blight line's puff and its spread (Plague Hide: a puff of spores when the knight is hurt, mutation.ts
 * l.464 to l.470; Blightborn: the rot spreads from a rotted body's death, l.474 to l.481). It reads: x, y =
 * the circle's middle; size = its radius; x2, y2 = the knight's shown place (kit/REQUESTS.md R48); t = the
 * share of the shown life. `radiusL`: the radius the curls end at as painted (the Censer's part.json).
 * The curls are thrown out to the rules' radius in the blight's green and thin to nothing: paint, once. Where the
 * circle is not the knight's own (a death's; `PUFF.own`), a faint dark stain is left in its middle (`PUFF.stainOwn`).
 * `mostAlpha`: the plan's most opacity of a ground effect (game-plan/BALANCE-weapons.md l.1211): the curls lie
 * on the floor and are laid at `PUFF.body` of it on the tick they are laid and at less after, and the stain over
 * them is held so that the two together stay at or under it.
 * NOTHING HERE IS A STRIKE OR A LIGHT (BUILD-47 2): the bright strike at a death is the dying body's own look,
 * laid by `rotBurst` below on the death's `burst` item, outside the ground's layer and inside the body's picture.
 */
export function sporePuff(book: FrameBook, settings: SettingsOf, radiusL: number, mostAlpha: number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const smoke = book(PUFF_FRAME);
    if (!smoke) return;
    const t = clamp01(item.t);
    const alpha = (1 - t) * Math.min(1, settings(sink).brightness);
    if (alpha <= 0) return;
    const u = 1 - t;
    const out = 1 - u * u * u;
    const k = (item.size / radiusL) * (PUFF.from + (1 - PUFF.from) * out);
    const rot = shareOf(Number(item.id) || 0, 0) * TURN;
    const most = mostAlpha < 0 ? 0 : mostAlpha > 1 ? 1 : mostAlpha;
    if (!(most > 0)) return;
    const curls = alpha * most * PUFF.body;
    const linksOnly = item.state === 'rotLinks';
    if (!linksOnly) sink.picture(PUFF_FRAME, item.x, item.y, smoke.wL * k, smoke.hL * k, rot, PUFF.tint, curls, smoke.ax, smoke.ay, false);
    // Blightborn marks, but does not hit. Join only the recipients recorded at death, even if
    // the rider is standing on the corpse. No strike, additive light or second death burst.
    if (item.cast?.length) {
      const key = `${CURSE_PART}/vine`;
      // The vine streams with Blight Curse, not with the mount. Use the base Rot
      // spray along the same path on rides without that weapon.
      const vine = book(key);
      const thread = vine ?? book(ROT_BURSTING);
      const tip = book(ROT_WHOLE);
      for (const target of item.cast) {
        const dx = target.x - item.x, dy = target.y - item.y;
        const length = Math.hypot(dx, dy);
        if (!length) continue;
        const angle = Math.atan2(dy, dx);
        if (thread) sink.picture(vine ? key : ROT_BURSTING, item.x + dx / 2, item.y + dy / 2,
          length, Math.min(thread.hL * length / thread.wL, target.r), angle, WHITE, alpha * most,
          thread.ax, thread.ay, false);
        if (tip) {
          const width = target.r * 3;
          sink.picture(ROT_WHOLE, target.x, target.y, width, width * tip.hL / tip.wL,
            angle, WHITE, alpha * most, tip.ax, tip.ay, false);
        }
      }
    }
    if (linksOnly || Math.hypot(item.x2 - item.x, item.y2 - item.y) <= item.size * PUFF.own) return;
    // the stain: in as the bright moment on the body goes, out with the shown life; under the cap with the curls
    const shown = clamp01(t / PUFF.stainBy) * (1 - t) * Math.min(1, settings(sink).brightness);
    const room = curls < most ? (most - curls) / (1 - curls) : 0;
    // take 1's stain, in its own colours: up to the plan's most for a ground effect with the curls, no more.
    // A book without it lays no stain: no other part's picture stands in (tests/world/effects/held-by.test.ts).
    const own = book(STAIN_FRAME);
    if (!own || !(own.wL > 0)) return;
    const a = Math.min(shown * most * PUFF.stainOwn, room);
    if (!(a > 0)) return;
    const fit = Math.min(PUFF.most, (2 * item.size) / own.wL);
    sink.picture(STAIN_FRAME, item.x, item.y, own.wL * fit, own.hL * fit * PUFF.stainFlat, 0, WHITE, a, own.ax, own.ay, false);
  };
}

/** The box of a dying body's picture about its place, in L, at facing 1 (src/world/bodies/index.ts, deathBoxL): each side a length. */
export interface BodyBox { readonly left: number; readonly right: number; readonly up: number; readonly down: number; readonly ticks?: number }
/** Who says the box of the body that died, by its look and its form; null: no painted body (the scene's stand-in). */
export type BodyBoxOf = (look: string, form: string) => BodyBox | null | undefined;

/** The words of the player's `flashing` (game-plan/GAME-PLAN-settings.md l.36), as `WorldSink.flashing` hands them. Words of a setting, not numbers. */
const FLASHING_REDUCED = 'reduced', FLASHING_OFF = 'off';

/** The frames of the part fx-rot (assets-src/fx-rot/cut.py): take 3's splash in its three keys (bursting, whole, sinking), and the stain. */
const ROT_BURSTING = `${ROT_PART}/splash-burst`, ROT_WHOLE = `${ROT_PART}/splash-whole`, ROT_SINKING = `${ROT_PART}/splash-sink`;
const STAIN_FRAME = `${ROT_PART}/stain`;

// PICKS of the rot's splash from its keys (take 3; the lead's word of Dec 4, 2026, 11:16 AM MT: "take 3 is the working look").
export const ROT_KEYS = {
  /**
   * The splash is this many widths of the dying body's box wide (the manager's BUILD-55, point 4: "low and as wide
   * against its body as FX5-6 shows it"). READ BY EYE on the approved FX5-6, moment 2: 2.04 and 2.22 of its two
   * bodies, the mean laid (assets-src/fx-rot/take3_proof.py draws both readings); no program has measured it.
   */
  wide: 2.13,
  /**
   * Nothing is laid before this share of the burst's shown life: the bursting key comes when the death's white
   * flash on the body has thinned (the lead, 11:16 AM: "start the burst when the flash has thinned (the next tick
   * or two), do not thin the flash"). MEASURED on drawn stills of four deaths (assets-src/fx-rot/take3_keys_proof.py:
   * the pixels of the dying body's box brighter than 230 of 255): 720 to 1,053 on the tick after the death, 894 to
   * 1,080 on the second, 209 to 888 on the third, 192 to 515 on the fourth, 18 to 294 on the seventh. So the flash stands whole for two
   * ticks and has thinned by the fourth of the eighteen: the splash begins there.
   */
  from: 0.2,
  /** The bursting key is laid until this share of the life; then the whole key. */
  lowUntil: 0.38,
  /** From this share on the sinking key is laid, thinning to nothing at the end of the life. */
  sagFrom: 0.55,
} as const;

// PICKS of the rot's burst at a death: shares (of the body's box, of the burst's shown life, of an opacity).
export const ROT_BURST = {
  /** The splash at the feet under Flashing off: the sinking key's opacity on the first picture; it thins to nothing at the end of the burst. */
  splash: 0.85,
  /**
   * Under `flashing` reduced (GAME-PLAN-settings.md l.36, "caps luminance pulses and drops bright strike flares"):
   * the key is held at or under this opacity.
   */
  reducedCap: 0.5,
} as const;

/**
 * The rot's burst at a death (BUILD-47 2, the manager, by the lead's mail of Dec 4, 2026, 6:12 AM MT; O1056):
 * "the strike at a death is the dying body's own look, drawn with the body and outside the capped ground layer;
 * the flash and the splash at its feet keep within the body's own picture and last no longer than the death."
 * It answers the death's `burst` item (src/scenes/level/model.ts, enemyKilled), and only one whose `state` is
 * the blight line's id: the scene's word that the rules laid the spread's circle about the fallen body on the
 * tick of its death (src/sim/weapons/mutation.ts l.558 to l.561). It reads: x, y = the body's place; size = its
 * radius; look, form = the body's; t = the share of the burst's shown life. It changes nothing and hurts
 * nothing (game-plan/BALANCE-build.md l.163).
 * WITHIN THE BODY'S PICTURE: `boxOf` gives the box of the dying body's picture about its place at facing 1;
 * the burst item carries no facing, so the narrower of the box's two sides is taken for both, which holds
 * whichever way the body faced. Null (a big body, a stand-in): the disc of the item's radius, as a square.
 * NO LONGER THAN THE DEATH: it is laid only while the scene lists the burst, and over the death's share of that
 * (`clipShare`; tests/world/effects/keys.test.ts keeps the two numbers together).
 * The player's settings: every opacity is multiplied by `vfx_brightness_pct` (game-plan/BALANCE-weapons.md
 * l.1209). The splash's green is the blight's, never the danger colour (l.1212).
 * FROM ITS KEYS (the part fx-rot, take 3; the lead's word of Dec 4, 2026, 11:16 AM MT). Until Dec 10, 2026 a
 * book without the keys was answered with two pieces of the Blight Curse's strike (a splash and a flash); that
 * fall-back is gone (O2533): a book without the keys lays nothing, so that no line that is no weapon's asks a
 * weapon's picture. O1056's measure: "no wider than 2.13 of the dying
 * body's box, its widest row on the box's foot, no longer than the death". ONE picture a moment, in its own
 * colours, paint and no light: nothing until `ROT_KEYS.from` of the burst's shown life (the death's white flash
 * thins first), the bursting key until `ROT_KEYS.lowUntil`, the whole key until `ROT_KEYS.sagFrom`, then the
 * sinking key, thinning to nothing at the end. All at ONE scale: the widest key `ROT_KEYS.wide` widths of the
 * body's box (its left and its right side together; null: twice the item's radius), and never larger than the
 * pack holds it. Each key's anchor is the middle of its widest row (the cut script measures it): it is set on
 * the body's place across and on the foot of the box. The burst item carries no facing, so the splash's middle
 * is the body's place, not the middle of its picture. `flashing` reduced holds the key at or under
 * `ROT_BURST.reducedCap` (GAME-PLAN-settings.md l.36, "caps luminance pulses"); off lays the sinking key alone
 * from the first tick, which only thins.
 * UNDER THE LIVING BODIES is the scene's (R108 of kit/REQUESTS.md): this painter lays the splash where the scene
 * lists the death's burst.
 */
export function rotBurst(book: FrameBook, settings: SettingsOf, boxOf: BodyBoxOf, clipShare?: number): WorldPainter {
  // `clipShare` (steel.ts, DeathFacts.clipShare): the share of the burst's shown life the death takes; the rot runs
  // over that share and lays nothing after it ("last no longer than the death", O1056)
  const share = clipShareOf(clipShare);
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.state !== MUTATION_BLIGHT && item.what !== 'blight') return;
    const t = clamp01(clamp01(item.t) / share);
    if (t >= 1) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    const box = boxOf(item.look, item.form);
    const r = item.size > 0 ? item.size : 0;
    const half = box ? Math.min(box.left, box.right) : r, up = box ? box.up : r, down = box ? box.down : r;
    const high = up + down;
    if (!(half > 0) || !(high > 0)) return;
    // THE KEYS (the part fx-rot, take 3): ONE picture a moment, at one scale for all of them. A book without them
    // lays nothing: no other part's picture stands in (tests/world/effects/held-by.test.ts).
    const bursting = book(ROT_BURSTING), whole = book(ROT_WHOLE), sinking = book(ROT_SINKING);
    if (!bursting || !whole || !sinking) return;
    let widest = 0;
    for (const k of [bursting, whole, sinking]) {
      if (!(k.wL > 0) || !(k.hL > 0)) return;
      if (k.wL > widest) widest = k.wL;
    }
    // the widest key ROT_KEYS.wide widths of the body's box, and never larger than the pack holds it
    const across = box ? box.left + box.right : 2 * r;
    if (!(across > 0)) return;
    const fit = Math.min(1, (ROT_KEYS.wide * across) / widest);
    const word = sink.flashing;
    let name = ROT_SINKING, key = sinking, alpha = ROT_BURST.splash * (1 - t * t);
    if (word !== FLASHING_OFF) {
      if (t < ROT_KEYS.from) return;
      if (t < ROT_KEYS.lowUntil) { name = ROT_BURSTING; key = bursting; alpha = 1; }
      else if (t < ROT_KEYS.sagFrom) { name = ROT_WHOLE; key = whole; alpha = 1; }
      else { const u = (t - ROT_KEYS.sagFrom) / (1 - ROT_KEYS.sagFrom); alpha = 1 - u * u; }
      if (word === FLASHING_REDUCED) alpha = Math.min(alpha, ROT_BURST.reducedCap);
    }
    alpha *= bright;
    if (!(alpha > 0)) return;
    // the key's anchor (the middle of its widest row) on the body's place across and on the foot of its box
    sink.picture(name, item.x, item.y + down, key.wL * fit, key.hL * fit, 0, WHITE, alpha > 1 ? 1 : alpha, key.ax, key.ay, false);
  };
}

/** The numbers of the data the fit reads, by name in index.ts. */
export interface MutationFacts {
  /**
   * The ticks a shape of ONE tick is shown from the tick it was laid. The rules list the breath and the pulse
   * for one tick and the scene lists them on for a short time of its own with `endAt`: as the Sunder's burst
   * (weapons.ts, `lanceOf`), their picture's life is counted from `stateSince` over the shortest time a hit
   * of the data lasts (index.ts, `sunderLifeTicks`), the one time of the data the scene's keeping covers.
   */
  flashLifeTicks: number;
  /** The arc, in degrees, of the Greatsword's piece a wing is laid from (index.ts: the least arc of the data, `w_greatsword_arc_deg`); absent: no wing. */
  wingArcDeg?: number;
  /** The radius of the rider's body (`rider_body_radius_L`): a wing's feather begins this far from his place; absent: in his middle. */
  riderBodyL?: number;
}

/**
 * The share of a one-tick shape's shown life at this picture, or -1 where it is over or cannot be told.
 * WHICH SIDE MOVES (the lead, Dec 4, 2026, 11:09 AM MT: "say by a line which side moves"): the painters read the
 * item, here; the scene only names `keptUntil` on the shapes it keeps. Until it names it, the life is counted as before.
 */
function flashT(item: WorldItem, sink: Pick<WorldSink, 'now'>, facts: MutationFacts): number {
  // A kept shape that names the end of its kept time (kit/REQUESTS.md R94; src/contracts/world.ts, keptUntil): its life is read
  // from the ITEM, whatever length the scene keeps it for; the last tick it is listed is the whole. A kept time of no length is spent whole.
  if (item.keptUntil !== undefined && item.endAt !== undefined) {
    const now = sink.now ?? item.endAt;
    if (now > item.keptUntil) return -1;
    const long = item.keptUntil - item.endAt;
    if (!(long > 0)) return 1;
    return now > item.endAt ? (now - item.endAt) / long : 0;
  }
  if (!(facts.flashLifeTicks > 0)) return -1;
  const laid = item.stateSince ?? item.endAt;
  if (laid === undefined) return -1;
  const t = ((sink.now ?? laid) - laid) / facts.flashLifeTicks;
  return t < 1 ? (t < 0 ? 0 : t) : -1;
}

/** The frost line's breath: its painter (`frostBreath`: x, y, size, angle, arc, t) on the rules' sector, its `t` counted as `flashT` says. */
export function breathOf(gust: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'sector') return;
    const t = flashT(item, sink, facts);
    if (t >= 0) gust({ ...item, t }, sink);
  };
}

/**
 * Ironclad pushes once across the entire impact circle. Keep its centre and radius from that tick
 * even as the rider turns away (x2, y2); only the crescents' rotation and fade advance.
 */
export function pulseOf(wave: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'circle') return;
    const t = flashT(item, sink, facts);
    if (t < 0) return;
    wave({ ...item, t }, sink);
  };
}

// PICKS of the steel line's pulse from its crescents (the keys' sheet, RULED by the lead on Dec 4, 2026, 9:21 AM MT): shares and a count.
export const PULSE = {
  /** The crescents of the part (assets-src/fx-pulse/cut.py cuts as many; tests/world/effects/keys.test.ts holds the two together). */
  crescents: 4,
  /** The crescents turn this share of a whole turn, clockwise on the screen, over the wave's shown life. */
  turn: 0.25,
  /** The wave's opacity is 1 less this share of the cube of its share of life: it ends seen, at its whole reach. */
  fade: 0.6,
  /** The streaks' bright end lies this share of a pushed body's radius short of the body's middle, on the knight's side (the look the lead saw, assets-src/fx-pulse/take2_proof.py, NEAR). */
  streakNear: 0.6,
  /** The streaks' bundle is at the least this share of the body across (the same file, TALL); as painted it is about a fifth of its length. */
  streakTall: 0.5,
} as const;

/**
 * The steel line's pulse from its crescents (the part fx-pulse). It reads: x, y = the wave's middle (the
 * knight at impact); size = the push radius; t = the share of the wave's shown life.
 * `radiusL`: the radius the crescents' FARTHEST PAINT was laid for (part.json's size: the pulse's radius of the
 * plan), so no paint of the pulse lies beyond the front. Every crescent is laid about the knight's place, all
 * turned together by `PULSE.turn` of a turn over the life: four blades with four empty wedges between them
 * on every tick (assets-src/fx-pulse/cut.py MEASURES the wedges on the keys; RULED by the lead, Dec 4, 2026,
 * 1:14 PM MT), a broken ring that turns, never a closed loop (a closed loop on the floor is danger's alone,
 * game-plan/LEAD-RULINGS.md l.377). Paint, once; no light is added, and
 * no spark: the pulse deals no damage (game-plan/BALANCE-build.md l.148). In the pieces' own colour, which is
 * the take's brought half way to steel white (RULED, the same mail). `wave`: what is laid where the book does
 * not hold the part (the Iron Bulwark's wave, as before).
 */
export function steelPulse(book: FrameBook, settings: SettingsOf, radiusL: number, wave: WorldPainter): WorldPainter {
  const names = Array.from({ length: PULSE.crescents }, (_, i) => `${PULSE_PART}/crescent-${i + 1}`);
  return (item: WorldItem, sink: WorldSink): void => {
    const frames = names.map((n) => book(n));
    if (frames.some((f) => !f)) { wave(item, sink); return; }
    if (!(item.size > 0) || !(radiusL > 0)) return;
    const t = clamp01(item.t);
    const alpha = (1 - PULSE.fade * t * t * t) * clamp01(settings(sink).brightness);
    if (!(alpha > 0)) return;
    const k = item.size / radiusL;
    const rot = PULSE.turn * TURN * t;
    frames.forEach((f, i) => { if (f) sink.picture(names[i] as string, item.x, item.y, f.wL * k, f.hL * k, rot, WHITE, alpha, f.ax, f.ay, false); });
  };
}

/**
 * The streaks by a body the steel line's pulse pushed (the part fx-pulse, the key `streak`: take 2's bundle;
 * the manager's BUILD-55: "every body the pulse pushes is seen to be pushed"; the lead, Dec 4, 2026, 1:14 PM
 * MT: "one bundle under every pushed body for the ticks of its push"). It reads an item of the look on the
 * shape `capsule`: x, y = the knight's place on the pulse's tick; x2, y2 = the body's place; size = the body's
 * radius; t = the share of the pulse's shown life. ONE bundle a body, along the line from the knight through
 * the body, its bright end toward the body and `PULSE.streakNear` of the body's radius short of its middle, as
 * long as `pushL` (the plan's requested push, `mutation_steel_ironclad`, the third number), as tall as painted
 * and never under `PULSE.streakTall` of the body. Paint, once; no light, no spark; as strong as the crescents
 * at the same share of life. Nothing where the book does not hold the key.
 * WHO LISTS THE ITEM: nobody yet (asked: kit/REQUESTS.md, R114); a painter sees no body of its own accord.
 */
export function pushStreak(book: FrameBook, settings: SettingsOf, pushL: number): WorldPainter {
  const name = `${PULSE_PART}/streak`;
  return (item: WorldItem, sink: WorldSink): void => {
    const f = book(name);
    if (!f || !(f.wL > 0) || !(item.size > 0) || !(pushL > 0)) return;
    const t = clamp01(item.t);
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const far = Math.hypot(dx, dy);
    if (!(far > 0)) return;
    const alpha = (1 - PULSE.fade * t * t * t) * clamp01(settings(sink).brightness);
    if (!(alpha > 0)) return;
    const ux = dx / far, uy = dy / far;
    const tall = Math.max((pushL * f.hL) / f.wL, 2 * item.size * PULSE.streakTall);
    sink.picture(name, item.x2 - ux * item.size * PULSE.streakNear, item.y2 - uy * item.size * PULSE.streakNear, pushL, tall, Math.atan2(uy, ux), WHITE, alpha, f.ax, f.ay, false);
  };
}

// PICKS of the frost line's breath from its keys (the keys' sheet, RULED by the lead on Dec 4, 2026, 9:21 AM MT): shares.
export const FROST = {
  /**
   * The breath's most opacity, all its pictures as one. RULED (the lead, Dec 4, 2026, 9:21 AM MT: "FROST AT THE
   * MOST 0.45: YES. At 0.7 the third stage hides the hounds' outline, which no weapon's light may; at 0.45 every
   * outline reads on your sheet").
   */
  most: 0.45,
  /**
   * The breath is its front alone on the tick it is laid and its whole key from this share of its shown life; until then the whole
   * key comes in under the front EVENLY, by the share of that time gone.
   * PICK of the effects painter (ROW O1147, the lead's fx195a of Dec 13, 2026, 3:05 PM MT: the pop is a fault whose cure is code; no
   * line of the plan names a pace for the breath's paint): 0.4, evenly. Until Dec 13 it was 0.35 by the cube of what was left, and
   * over the scene's kept ticks the cone went from next to nothing on the rules' tick to 0.86 of the most one tick later (MEASURED:
   * tests/world/effects/keys.test.ts, NO POP). To undo: 0.35 here and, in frostBreath, `most * (1 - u * u * u)` with
   * `u = 1 - clamp01(t / FROST.outBy)` in the place of `most * (t / FROST.outBy)`.
   */
  outBy: 0.4,
  /** From this share of its life the near part goes, from the knight outward. */
  tailFrom: 0.5,
  /**
   * At the end of its life the breath has lost this share of its opacity.
   * PICK of the effects painter (ROW O1147, the same word of the lead): 0.8, so the last picture, the far part alone, is a fifth of
   * the most and what goes out after it is little. Until Dec 13 it was 0.5: the far part stood at half the most on its last tick
   * and was gone on the next. To undo: 0.5.
   */
  fade: 0.8,
} as const;

/** A stage of the frost line as the data names it: the breath's whole angle in degrees and its length in L (index.ts, frostStagesOfTheData). */
export interface FrostStage { readonly deg: number; readonly lengthL: number }

/**
 * The place the breath's keys were baked with, written by the cut script and never by hand (assets-src/fx-frost/cut.py;
 * tests/world/effects/keys.test.ts holds it to the script's own record). `muzzleL`: the horse's muzzle in the PICTURE,
 * [L ahead of the knight's place, L down the screen; above the ground line is under 0], the mean of the gallop keys
 * as the knight's painter measured them.
 */
export const FROST_PLACES: { readonly madeBy: string; readonly muzzleL: readonly number[] } = frostPlaces;

/**
 * The frost line's breath from its keys (the part fx-frost). It reads: x, y = the cone's point (the knight);
 * size = its length; angle = its direction; arc = its HALF angle, in radians; t = the share of its shown life;
 * x2, y2 = THE MUZZLE'S POINT in the picture where the scene names one (another place than x, y), else the
 * knight's place, and then the muzzle of the keys is taken (`FROST_PLACES`). The scene names it (src/scenes/level/model.ts,
 * the rider's `aimAt(..., 'muzzle')`: the painted muzzle turned about his middle to the breath's way); where that point does
 * not stand over the cone's upper side there is NO FALL (below), so the breath a player sees then begins where the cone's own
 * keys begin: at the rider's body's round (ROW O1147, cut.py: one more plume from the cone's point).
 * `muzzle` = WHERE THE MUZZLE IS DRAWN (src/contracts/world.ts, WorldItem.muzzle, the scene builder's row O3849), read
 * only where the item carries it, and never written: then the fall's anchor is on it and not on x2, y2 (ROW O3839; the
 * PICK is marked at the line that reads it). The cone knows nothing of the word: it begins where it began before it.
 * `stages`: the stages of the data, for each of which cut.py made four keys named by the stage's angle: the
 * whole key, its front (the near part), its tail (the far part), and the fall.
 * `roundL`: the radius of the rider's body (`rider_body_radius_L`), which the game's painter is handed (index.ts, mutationLines);
 * absent, the keys are sized from the cone's point as they were baked.
 * AT A REACH THAT IS NOT THE STAGE'S OWN (ROW O1147, the second head; the rules' reach of a breath runs between the two bounds of
 * `mutation_reach_mult_bounds`): ALONG the cone the keys are stretched FROM THE RIDER'S ROUND, not from the cone's point, so the
 * place of the key that stands on the round at its own size stands on the round at every reach, and the key's place at the stage's
 * length stands at the rules' reach. ACROSS they are as broad as the reach makes the cone, as before, so the far end fills the
 * rules' cone to its sides. A reach no longer than the round lays nothing.
 * PICK of the effects painter (no line of the plan says how the breath's paint follows a reach other than the stage's own; a working
 * look's, under the lead's fx20 and fx196a (3)): along from the round, across by the reach. What it costs: between the round and the
 * far end the key's sides stand off the rules' two lines, most at the round, by (the reach's share - 1) x roundL x tan(the half
 * angle), outside at a grown reach and inside at a lesser, and nothing at the far end. To undo: hand no `roundL` in index.ts.
 * THE CONE (the hit shape, which stays the rules': BUILD-57, point 8): the keys of the stage whose angle is
 * nearest are laid from the knight's place along the cone, at the size of the rules' length and made wider or
 * narrower by what is left of the angle, so the frost fills the cone of the rules and no more; nothing of a key
 * lies inside the rider's body's round.
 * RIGHT OR LEFT (BUILD-57: "the breath follows the picture, right or left; no up and down"): a cone that points
 * to the left half of the screen is the right one's true mirror (a negative width), never the picture turned
 * upside down: the fall stays above the cone.
 * THE FALL (the paint begins at the muzzle; "the slant from the muzzle down to the ground line stands: cold air
 * falls", the lead, Dec 4, 2026, 1:14 PM MT): the key `fall` is the plumes' beginning above the cone, its anchor
 * the muzzle, its lower edge cut on the cone's upper side. It is laid with its anchor ON the muzzle, unturned
 * against the cone, as much larger or smaller as that muzzle stands higher or lower over the cone's upper side
 * than the keys' own, so its lower edge lies on that side whatever the horse's key; the cone's sides are the
 * same two lines at every reach of the rules, so the fall is not sized by the reach. A muzzle under that side
 * has no fall. It is as strong as the cone's near part.
 * THE SINK LAYS WHOLE PICTURES AND CUTS NONE, so the breath runs out and goes by two pictures crossed: until
 * `FROST.outBy` the whole key comes in under the front; from `FROST.tailFrom` the whole key thins under the
 * tail. The second picture's opacity is what is wanting for the two AS ONE to be the opacity meant, so at no
 * moment and in no place is the cone over `FROST.most`; the fall has paint where the cone's keys have none
 * (measure.py). Paint, once; no light is added: a body in the breath is read through it. A book without the
 * keys lays nothing (until Dec 10, 2026 it was answered with the Frost Horn's gust; that fall-back is gone, O2533:
 * no line that is no weapon's asks a weapon's picture).
 */
export function frostBreath(book: FrameBook, settings: SettingsOf, stages: readonly FrostStage[], places: { readonly muzzleL: readonly number[] } = FROST_PLACES, roundL = 0): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (stages.length === 0) return;
    const asked = (item.arc * 2) / DEG;
    let stage = stages[0] as FrostStage;
    for (const s of stages) if (Math.abs(s.deg - asked) < Math.abs(stage.deg - asked)) stage = s;
    const names = { whole: `${FROST_PART}/breath-${stage.deg}`, front: `${FROST_PART}/front-${stage.deg}`, tail: `${FROST_PART}/tail-${stage.deg}`, fall: `${FROST_PART}/fall-${stage.deg}` };
    const whole = book(names.whole), front = book(names.front), tail = book(names.tail), fall = book(names.fall);
    if (!whole || !front || !tail || !fall) return;
    if (!(item.size > 0) || !(item.arc > 0) || !(stage.lengthL > 0)) return;
    const t = item.t < 0 ? 0 : item.t;
    // the whole of its life is a picture too: the last tick a scene that names `keptUntil` lists it (R94), the far part alone; past it nothing
    if (t > 1) return;
    const bright = clamp01(settings(sink).brightness);
    if (bright <= 0) return;
    const k = item.size / stage.lengthL;
    // along the cone the keys are stretched from the rider's round (the PICK is marked in the note over this painter); no round, or one
    // as long as the stage's own length: from the cone's point, and then `along` is `k` to the letter
    const round = roundL > 0 && roundL < stage.lengthL ? roundL : 0;
    if (!(item.size > round)) return;
    const along = (item.size - round) / (stage.lengthL - round);
    const half = (stage.deg * DEG) / 2;
    const wide = Math.tan(item.arc) / Math.tan(half);
    // right or left: a cone to the left is the right one's mirror, turned by what its direction lacks of straight left
    const side = Math.cos(item.angle) < 0 ? -1 : 1;
    const rot = side > 0 ? item.angle : item.angle - Math.PI;
    const late = clamp01((t - FROST.tailFrom) / (1 - FROST.tailFrom));
    // the opacity meant where the breath is whole, and the whole key's share of it
    const most = FROST.most * bright * (1 - FROST.fade * late);
    // evenly (ROW O1147; the PICK is marked at FROST.outBy)
    // A mounted cast chills the entire sector at once. Show its reach beneath the
    // muzzle plume even on the first tick, then crossfade as before.
    const opening = item.muzzle ? 0.4 : 0;
    const under = t < FROST.outBy ? most * (opening + (1 - opening) * t / FROST.outBy) : most * (1 - late);
    // the picture over it: what is wanting for the two as one to be `most`
    const second = under < most ? (most - under) / (1 - under) : 0;
    const lay = (name: string, f: { wL: number; hL: number; ax: number; ay: number }, alpha: number): void => {
      // the anchor that keeps the key's place `round` L from its own anchor at `round` L from the cone's point; at the stage's own reach the key's own
      const ax = f.ax + (round / f.wL) * (1 - 1 / along);
      if (alpha > 0) sink.picture(name, item.x, item.y, side * f.wL * along, f.hL * k * wide, rot, WHITE, alpha, ax, f.ay, false);
    };
    lay(names.whole, whole, under);
    if (t < FROST.outBy) lay(names.front, front, second);
    else lay(names.tail, tail, second);
    // the fall, from the muzzle: as strong as the cone's near part (the most while the breath runs out and stands; then what the whole key is left)
    const near = t < FROST.outBy ? most : under;
    const own = places.muzzleL;
    const ox = own[0] ?? 0, oy = own[1] ?? 0;
    if (!(near > 0) || item.muzzle?.released) return;
    const c = Math.cos(rot), s = Math.sin(rot);
    const named = item.x2 !== item.x || item.y2 !== item.y;
    // PICK (ROW O3839): where the item carries `muzzle`, the place where the horse's muzzle is DRAWN, the fall's anchor is on it and not on x2, y2 (the
    // muzzle turned to the breath's way), so the fall hangs from the head a player sees at a steep aim. It rests on the lead's ruling scene254 of Dec 13,
    // 2026, 7:24 PM MT ("you read muzzle only where it is there") and src/contracts/world.ts, WorldItem.muzzle ("By it a painter may stand the breath's
    // puff on the head while he rides."). THE GUARD of that ruling is kept: the word is read and never written, x2 and y2 are read as before where the
    // word is not there, and the cone above is laid before this line and does not know it, so the breath begins where it began. A drawn muzzle that
    // lies inside the cone needs no fall. On steep turns the nearer edge may be the lower one in the key's frame.
    const drawn = item.muzzle;
    // the muzzle on the ground plane of the screen, and the same in the key's own frame (ahead, down)
    const mx = drawn ? drawn.x : named ? item.x2 : item.x + c * side * ox - s * oy, my = drawn ? drawn.y : named ? item.y2 : item.y + s * side * ox + c * oy;
    const ahead = side * (c * (mx - item.x) + s * (my - item.y)), down = -s * (mx - item.x) + c * (my - item.y);
    // how far over the cone's upper side a place stands; the cone as laid is `wide` times the key across
    const over = (x: number, y: number): number => -(Math.cos(half) * y + Math.sin(half) * x);
    // Mirror only the connecting plume across the strike axis, never the sector or its origin.
    const across = drawn && down > 0 ? -1 : 1;
    const ownOver = over(ox, oy), nowOver = over(ahead, across * down / wide);
    if (!(ownOver > 0) || !(nowOver > 0)) return;
    const scale = nowOver / ownOver;
    sink.picture(names.fall, mx, my, side * fall.wL * scale, across * fall.hL * scale * wide, rot, WHITE, near, fall.ax, fall.ay, false);
  };
}

/** The painters the fit names, as index.ts builds them. */
export interface MutationPainters {
  trail(settings: SettingsOf): WorldPainter;
  gust(settings: SettingsOf): WorldPainter;
  wave(settings: SettingsOf): WorldPainter;
  sparks(settings: SettingsOf): WorldPainter;
  wing(settings: SettingsOf): WorldPainter;
  puff(settings: SettingsOf): WorldPainter;
  /** The streaks by a body the steel line's pulse pushed (pushStreak), on the look's capsule; a fit without it lays nothing there. */
  streak?(settings: SettingsOf): WorldPainter;
  /** The wing sweep's light as a spread wing (wingLight), on a box that tells his way; a fit without it lays the look as built on every box. */
  wingLight?(settings: SettingsOf): WorldPainter;
}

/** A capsule of ONE tick under a painter that reads its two ends, its size and `t`: its `t` counted as `flashT` says. */
export function pushOf(painter: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'capsule') return;
    const t = flashT(item, sink, facts);
    if (t >= 0) painter({ ...item, t }, sink);
  };
}

/** A circle of ONE tick under a painter that reads x, y, size and `t`: its `t` counted as `flashT` says. */
export function flashOf(painter: WorldPainter, facts: MutationFacts): WorldPainter {
  return (item, sink): void => {
    if (item.shape !== 'circle') return;
    const t = flashT(item, sink, facts);
    if (t >= 0) painter({ ...item, t }, sink);
  };
}

/** The lines of the register: the six mutations' shapes (the lines of mutation.ts that lay one), in every form. */
export function mutationShapeLines(of: MutationPainters, settings: SettingsOf, facts: MutationFacts): { look: string; painter: WorldPainter }[] {
  const trail = of.trail(settings);
  const sparks = of.sparks(settings);
  const scan = flashOf(sparks, facts), arc = pushOf(sparks, facts);
  const pulse = pulseOf(of.wave(settings), facts), streak = of.streak ? pushOf(of.streak(settings), facts) : null;
  // every line is LISTED (WorldPainter.dimInMark; the manager's BUILD-56: "Inside a danger mark and round a drawn enemy shot the field effects of a mutation
  // line draw at effect_in_mark_alpha 0.40, and the mark itself is never dimmed"): the scene's sink holds their pictures down there, nothing here does
  const lines: { look: string; painter: WorldPainter }[] = [
    { look: MUTATION_FIRE, painter: (item, sink): void => { if (item.shape === 'capsule') trail(item, sink); } },
    { look: MUTATION_FROST, painter: breathOf(of.gust(settings), facts) },
    { look: MUTATION_STEEL, painter: streak ? (item, sink): void => { if (item.shape === 'capsule') streak(item, sink); else pulse(item, sink); } : pulse },
    { look: MUTATION_STORM, painter: (item, sink) => (item.shape === 'capsule' ? arc : scan)(item, sink) },
    { look: MUTATION_HOLY, painter: wingsAs(of.wingLight ? of.wingLight(settings) : null, wingsOf(of.wing(settings), facts)) },
    { look: MUTATION_BLIGHT, painter: flashOf(of.puff(settings), facts) },
  ];
  return lines.map((l) => ({ look: l.look, painter: listed(l.painter) }));
}
