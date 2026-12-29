// WHERE THE KNIGHT'S OWN WEAPONS STRIKE (the lead's ruling of Dec 6, 2026, 10:35 AM MT, on the sheet of
// assets-src/fx-greatsword/proof/, "Where his weapons strike"):
// "(a) GREATSWORD: YES, the stronger fill 0.32, under the bodies and under every danger mark, its two sides
// softened until no ruled line shows at 300 percent, whole from the first live step and gone with the cut's
// light, never after it. BOUND: it must not read as a danger mark: no rim, no red, the cut's own pale steel.
// (b) LANCE: YES, the held light as a pale band of the lane's own width, with this BOUND ...: the band lies in
// the world where the thrust was live at its last live step and does NOT turn or travel with him afterwards;
// it fades over the kept steps; no stronger than the Greatsword's fill. (c) HATCHETS: YES, leave as today."
// AND OF 2:14 PM MT the same day, on the sheet of the palest paving: the fill at 0.5 (REACH.alpha), the band
// rising with it, the sides softened near him (REACH.softNear).
//
// WHO LISTS WHAT. The scene lists the Greatsword's sector a second time, on the ground under the marks, with
// the word `reach` for its state and every other number the cut's own (the scene builder's mail of Dec 6,
// 2026, 10:37 AM MT); the fill is laid for that item and for no other, so where it lies among the bodies and
// the marks is the scene's. The Lance's band is laid for the lane's own item, which the scene lists under the
// knight and keeps, where it lay on its last live tick, for the steps after (`endAt`, `keptUntil`).
//
// Every number here is a share (of an alpha, of a radius, of a half width), an angle of the softening, a count
// of layers or a colour: no length and no time of the game. The wedge's radius, its middle and its half angle,
// the lane's ends and its half width, and the ticks are the item's own.
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { lanceOutL } from './lance-reach';

/** The word of the scene for the item that is the reach of a blow, listed on the ground under the marks (the scene builder's mail of Dec 6, 2026, 10:37 AM MT). */
export const REACH_STATE = 'reach';

/** THE PICKS, each one line. The strength and the colour are ruled; the softening is mine, looked at on the sheet. */
export const REACH = {
  /** The fill's colour: the cut's own pale steel, no red in it (the ruling: "no rim, no red, the cut's own pale steel"). */
  colour: 0xe4ecf6,
  /**
   * The fill's strength where its layers lie over each other. RULED Dec 6, 2026, 2:14 PM MT on the sheet of the palest paving
   * (assets-src/fx-greatsword/proof/, "Greatsword reach on the palest paving"): "YOUR PICK YES: the fill at 0.5, one setting, no line. Today I find
   * the wedge only by knowing where it lies; at 0.5 the far arc is found at the first step and the stones read through it; 0.64 is past the bound".
   * Before: 0.32 (the ruling of 10:35 AM). The Lance's band rises with it (`band` stays 1).
   */
  alpha: 0.5,
  /** The fill is laid in this many thin layers of one strength, so that no step of it is a line (none stronger than a thirtieth: at 0.5 that asks 21 or more; 16 before); fewer where it fades (`least`). */
  layers: 24,
  /**
   * No layer is laid weaker than this: where the fill or the band fades it wears fewer layers, down to one. MEASURED on the stills of Dec 6, 2026
   * (step 10 of a cut, the computer and the upright phone, the darkest floor): sixteen layers of a fill at two fifths of its strength lifted the
   * floor's red by 0.0 and its green by 0.1 of 255 and its blue by 14.7, where one layer of the same strength lifted them by 4.1, 7.9 and 18.0: the
   * glass has 256 levels and a layer too weak is rounded away, colour by colour, so the steel went out blue. My PICK, under a whole fill's layer.
   */
  least: 0.02,
  /** The rim: the layers' radii go evenly from the rules' radius down to this share less of it. */
  softR: 0.12,
  /**
   * The two sides: each layer is the wedge narrowed by this angle and turned, evenly from this angle one way to this angle the other; so each side
   * comes up over twice this angle, inside the rules' wedge. RULED Dec 6, 2026, 2:14 PM MT: "REACH.softRad is widened until no ruled line shows at
   * 300 percent near him". MEASURED on stills of that afternoon (the computer, the palest paving, the fill at 0.5, `softNear` as below, looked at at
   * 300 and 400 percent): at 0.06 the upright side behind his plume still read as a ruled line, at 0.12 as a faint one, at 0.15 and 0.2 as none.
   * My PICK: the least of those, since a wider soft side makes the wedge read narrower than the rules' own. Before: 0.06.
   */
  softRad: 0.15,
  /**
   * The two sides NEAR HIM: the layers' points are set forward along the wedge's middle line, evenly from the rules' own point to this share of the
   * rules' radius, so that each side comes up over a band of ONE width from his feet to the rim (this share of the radius by the sine of the half
   * angle), and the fill begins softly before him. A softening by an angle alone is no softening at the point: its band is as wide as the angle by
   * the distance from him, nothing at his feet (MEASURED on the stills of Dec 6, 2026, the fill at 0.5: with `softRad` at 0.12, 0.2 and 0.3 and no
   * `softNear` a ruled corner stood beside the horse each time).
   */
  softNear: 0.1,
  /**
   * The Lance's band at its strongest, as a share of the fill's strength (the ruling: "no stronger than the Greatsword's fill"). RULED Dec 6, 2026,
   * 12:03 PM MT on the build's sheet and films: at three quarters the band is found on the darkest floor and "NOT found by my eye" on the palest
   * paving, "SO ... REACH.band 1 (the fill s own strength), one setting, inside the bound, no rule moved". Before: 0.75 (my pick).
   */
  band: 1,
  /** The band's layers (none stronger than a thirtieth, as the fill's; 12 before the fill stood at 0.5). */
  bandLayers: 24,
  /**
   * The band's two sides and its two ends: the layers go evenly from the lane's whole width down to this share less of it, and each is shorter at the
   * far end by the same share of the lane's half width, and no longer than the lane's round end allows at its width (MEASURED on the drawn stills of
   * Dec 6, 2026, 2:40 PM MT: 378 and 335 px of the band lay outside the rules' lane at the two corners of its far end; 0 since). Since Dec 10, 2026
   * each begins after the near end by the same share too (layBand): no ruled line at his hooves.
   */
  bandSoft: 0.5,
  /**
   * THE RIM of a round about him (the Pyre Nova, the Pyre of Kings, the Maelstrom): THE LEAD'S RULING of Dec 6, 2026, 6:38 PM MT on the sheet of the
   * round three ways (assets-src/fx-tell/proof/, the round as it is, half, the rim): "RULED, a working value until Brandon has seen it move: YOUR PICK,
   * RIM, for a round about him ...; the small round of the dive stays whole. AS IT IS is dropped for a round about him ...; HALF is the fallback."
   * Each layer of the round is a ring of its own outer radius; its inner share goes evenly from `rimFrom` (the first layer) to `rimTo` (the last), so
   * the middle is clear, the fill rises evenly and stands whole from `rimTo` of the radius out to the soft rim. PICKS, both, of the sheet's trial
   * (no plan line gives a tell a look); MEASURED on that sheet's stills: nothing laid inside 0.40 of the radius.
   */
  rimFrom: 0.45,
  rimTo: 0.8,
} as const;

/**
 * The rounds about him, by the weapon's or the fusion's id of the data: the looks whose tell's round is laid as the rim (the lead's ruling above: "a
 * round about him (Pyre Nova, Pyre of Kings, the Maelstroms)"; the Pyre of Kings is the Pyre Nova's evolved form, one look). A dive's round at a foe
 * (the Falcons, the Eagles, the Wild Hunt) is not among them and stays whole. Read by the line that names a tell's painter, when one is switched on.
 */
export const ROUND_ABOUT_HIM: readonly string[] = ['pyre_nova', 'frostfire_maelstrom'];

/** How a tell's round is laid: `whole`, the fill all the way round (a dive's small round); `rim`, the middle clear (a round about him). */
export type TellRound = 'whole' | 'rim';

/** One layer's strength, for `n` layers of one strength to stand at `whole` where they all lie over each other. */
function each(whole: number, n: number): number {
  const a = whole < 0 ? 0 : whole > 1 ? 1 : whole;
  return 1 - Math.pow(1 - a, 1 / n);
}

/**
 * The order the radii are dealt to the layers in: every place once (the stride shares no factor with the
 * count), so that a layer turned far to one side is not always a short one and the two softenings do not
 * round the wedge's corners off.
 */
function dealOrder(n: number): number[] {
  const shares = (a: number, b: number): boolean => { while (b) { const r = a % b; a = b; b = r; } return a !== 1; };
  let stride = Math.floor(n / 2) + 1;
  while (stride < n && shares(stride, n)) stride++;
  // two places have no such stride: they are dealt in their own order
  if (stride >= n) return Array.from({ length: n }, (_, i) => i);
  return Array.from({ length: n }, (_, i) => (i * stride) % n);
}
/** The orders by the count of layers, made once: DEALT[n] deals n radii. */
const DEALT: readonly (readonly number[])[] = Array.from({ length: Math.max(REACH.layers, REACH.bandLayers) + 1 }, (_, n) => dealOrder(n));
/**
 * The places the points set forward are dealt in: the two layers turned as far one way as the other (the first and the last, the second and the last
 * but one) stand next to each other, so that neither side of the wedge is set further in than the other by more than one place; the pairs among
 * themselves are dealt as the radii are.
 */
function nearOrder(n: number): number[] {
  const pairs = Math.ceil(n / 2);
  const dealt = dealOrder(pairs);
  return Array.from({ length: n }, (_, i) => { const j = Math.min(i, n - 1 - i); return 2 * dealt[j]! + (i > n - 1 - i ? 1 : 0); });
}
const DEALT_NEAR: readonly (readonly number[])[] = Array.from({ length: REACH.layers + 1 }, (_, n) => nearOrder(n));

/** How many layers a strength wears: as many as `most`, fewer where each would be weaker than `least`, one at the least. */
function layersOf(whole: number, most: number): number {
  if (!(whole < 1)) return most;
  const n = Math.floor(Math.log(1 - whole) / Math.log(1 - REACH.least));
  return n < 1 ? 1 : n > most ? most : n;
}

/**
 * The rules' own wedge of a Greatsword's cut, filled: the item's sector (x, y, size, angle, arc), whole from
 * its first live tick, going out with the cut's light and never laid after it (`left`: weapons.ts, lightLeft).
 * Every layer lies INSIDE the rules' wedge; the outermost reaches its rim, its point and both its sides (one
 * layer alone, of a fill all but gone, stands on the rules' point and its middle and reaches its rim). The
 * layers of a wedge wear ONE half angle (the scene makes a shape for each half angle asked: view.ts,
 * dynamicShape), turned a little each way (`softRad`) and their points set forward along the middle line
 * (`softNear`), each as much shorter as its point is forward. A cut all the way round (the evolved third cut)
 * has no side and no way: its rim alone is softened.
 * It reads no setting of the player: it says where the blow lands, and the cut's light is what Effect
 * brightness dims (my PICK, on the sheet of Dec 6, 2026).
 */
export function greatswordReach(left: (item: WorldItem, sink: WorldSink) => number): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0) || !(item.arc > 0)) return;
    layWedge(item, item.arc, sink, REACH.alpha * left(item, sink));
  };
}

/**
 * PICK (no line of the plan speaks of a rounding; game-plan/BALANCE-weapons.md l.124 names the evolved cut "a
 * full circle"): under this much short of the half turn a half angle is the whole round, a rounding of an
 * angle and not a side.
 * The rules give the evolved cut's round as (facing + TURN - facing) / 2 (src/sim/weapons/greatsword.ts l.89 to
 * l.92), which falls a hair under pi at some facings; read as a wedge it was laid with two soft sides and left
 * a thin wedge of ground bare along his facing (row O2983, measured Dec 13, 2026). No number of the game: no
 * wedge of the data is within it of the round. To undo: `arc >= Math.PI` in layWedge.
 */
const ROUND_EPS = 1e-9;

/** The wedge of `item` (its point, its radius, its way) of the half angle `arc`, filled to the strength `whole`: the layers of greatswordReach. */
function layWedge(item: WorldItem, arc: number, sink: WorldSink, whole: number): void {
  if (!(whole > 0)) return;
  const n = layersOf(whole, REACH.layers);
  const a = each(whole, n);
  const round = arc >= Math.PI - ROUND_EPS;
  const soft = round ? 0 : Math.min(REACH.softRad, arc / 2);
  const half = round ? Math.PI : arc - soft;
  const dealt = DEALT[n]!;
  const near = DEALT_NEAR[n]!;
  const ax = Math.cos(item.angle), ay = Math.sin(item.angle);
  for (let i = 0; i < n; i++) {
    const turn = n > 1 ? soft * ((2 * i) / (n - 1) - 1) : 0;
    // the point set forward by `d` along the middle line; the radius shorter by the same, so the layer's rim on the middle line lies where it lay
    const d = n > 1 && !round ? (item.size * REACH.softNear * near[i]!) / (2 * Math.ceil(n / 2) - 1) : 0;
    const r = (n > 1 ? item.size * (1 - (REACH.softR * dealt[i]!) / (n - 1)) : item.size) - d;
    sink.add('sector', item.x + ax * d, item.y + ay * d, r, r, item.angle + turn, REACH.colour, a, half, 0);
  }
}

/**
 * The round of `item` (its middle, its radius) laid as THE RIM to the strength `whole`: the layers of the whole round (layWedge all the way round:
 * as many, of the same radii in the same order, of the same strength each), each a ring whose inner share of its own radius goes evenly from
 * REACH.rimFrom to REACH.rimTo. Every layer lies inside the rules' round; where they all lie (from rimTo of the radius to the soft rim) the fill
 * stands at `whole`; no two begin at one radius, so no ruled line shows inside.
 */
function layRim(item: WorldItem, sink: WorldSink, whole: number): void {
  if (!(whole > 0)) return;
  const n = layersOf(whole, REACH.layers);
  const a = each(whole, n);
  const dealt = DEALT[n]!;
  for (let i = 0; i < n; i++) {
    const r = n > 1 ? item.size * (1 - (REACH.softR * dealt[i]!) / (n - 1)) : item.size;
    const inner = n > 1 ? REACH.rimFrom + ((REACH.rimTo - REACH.rimFrom) * i) / (n - 1) : REACH.rimTo;
    sink.add('annulus', item.x, item.y, r, r, 0, REACH.colour, a, inner);
  }
}

/**
 * How much of a kept shape's held light stands: 1 while the rules list it and on its last live tick (`endAt`);
 * then evenly less each step the scene keeps it, to nothing on the step after the last (`keptUntil`). A shape
 * the scene keeps no step has nothing after its last live tick.
 */
export function keptLeft(item: WorldItem, sink: Pick<WorldSink, 'now'>): number {
  if (item.endAt === undefined) return 1;
  const spent = (sink.now ?? item.endAt) - item.endAt;
  if (spent <= 0) return 1;
  const kept = (item.keptUntil ?? item.endAt) - item.endAt;
  if (!(kept > 0) || spent > kept) return 0;
  return 1 - spent / (kept + 1);
}

/**
 * The Lance's held light: a pale band of the lane's own width, from the lane's near end as far as the point
 * has gone (`lanceOutL`: the thrust's own reach, the whole hit once the point is out), whole from the first
 * live tick, held where the item lies after the last and fading over the kept steps (`keptLeft`). It reads
 * the item alone: a kept lane is listed where it lay on its last live tick (the scene's), so the band neither
 * turns nor travels with him. `ready`: whether the thrust's own pictures are in the pack; a band with no
 * thrust is no weapon and is not laid. Nothing for the wind-up: the line of the register does not call it
 * (weapons.ts, notTell).
 */
export function lanceBand(ready: () => boolean): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    const dx = item.x2 - item.x, dy = item.y2 - item.y;
    const lane = Math.hypot(dx, dy);
    if (!(lane > 0) || !(item.size > 0) || !ready()) return;
    layBand(item, sink, REACH.alpha * REACH.band * keptLeft(item, sink), lanceOutL(item));
  };
}

/**
 * The lane of `item` (its two ends, its half width) as a pale band of the strength `whole`, from its near end as far as `out` along it: the layers of
 * lanceBand. Each layer is narrower by its share of REACH.bandSoft and shorter by the same length AT BOTH ENDS: the widest begins on the lane's near
 * end, the others after it, evenly (SEEN on the game's stills of Dec 10, 2026, the Lance's plain thrust: with every layer begun on the near end "a
 * pale square patch with a hard upright edge" stood at the hooves, and a kept band's near end stands in the open once he has ridden on).
 */
function layBand(item: WorldItem, sink: WorldSink, whole: number, out: number): void {
  const dx = item.x2 - item.x, dy = item.y2 - item.y;
  const lane = Math.hypot(dx, dy);
  if (!(lane > 0) || !(item.size > 0) || !(whole > 0) || !(out > 0)) return;
  const n = layersOf(whole, REACH.bandLayers);
  const a = each(whole, n);
  const ux = dx / lane, uy = dy / lane;
  const rot = Math.atan2(dy, dx);
  for (let i = 0; i < n; i++) {
    const less = n > 1 ? (REACH.bandSoft * i) / (n - 1) : 0;
    // no paint outside the rules' lane: the lane ends round, so a layer's far corners stand on the round end or before it
    const wide = 1 - less;
    const far = Math.min(out - item.size * less, lane + item.size * Math.sqrt(Math.max(0, 1 - wide * wide)));
    // no ruled line at his hooves: a layer begins as far after the lane's near end as its side lies in from the lane's side, so no two begin on one line
    const near = item.size * less;
    const long = far - near;
    if (!(long > 0)) continue;
    const mid = near + long / 2;
    sink.add('box', item.x + ux * mid, item.y + uy * mid, long, item.size * 2 * (1 - less), rot, REACH.colour, a);
  }
}

/**
 * A beam of the rules, a BOX (the scene's item of it: `x`, `y` its middle, `x2`, `y2` its far end, `size` its half width, `angle` its way): the band's own
 * layers about the box's middle, each narrower by its share of the band's softening and shorter at BOTH ends by the same length, so all four sides are soft
 * alike, no two layers end on one line and nothing lies outside the box.
 */
function layBeam(item: WorldItem, sink: WorldSink, whole: number): void {
  const long = 2 * Math.hypot(item.x2 - item.x, item.y2 - item.y);
  const wide = item.size * 2;
  if (!(long > 0) || !(wide > 0) || !(whole > 0)) return;
  const n = layersOf(whole, REACH.bandLayers);
  const a = each(whole, n);
  for (let i = 0; i < n; i++) {
    const less = n > 1 ? (wide * REACH.bandSoft * i) / (n - 1) : 0;
    if (!(long - less > 0)) continue;
    sink.add('box', item.x, item.y, long - less, wide - less, item.angle, REACH.colour, a);
  }
}

/**
 * THE TELL BEFORE THE HIT (the lead's row of Dec 6, 2026, 5:41 PM MT: "Their look is yours, the reach fill as
 * ruled for the Greatsword (fill 0.5, no line) as the start"): the shape the rules list for a tell, filled
 * with the reach's own picks, whole for as long as the tell is listed. A wedge (`sector`) as the Greatsword's
 * fill; a round (`circle`) as that fill all the way round, its rim alone softened; a lane (`capsule`) as the
 * Lance's band along the whole lane, to its round end. Any other shape: nothing (my PICK until the weapons
 * builder says what he lists). It reads no setting of the player and no tick: it says where the blow will
 * land. `round`: how a round is laid, said by the line that names the painter: `whole` (and where none is
 * said), the fill all the way round, a dive's small round at a foe; `rim`, a round about him (ROUND_ABOUT_HIM),
 * its middle clear (REACH.rimFrom, REACH.rimTo; the lead's ruling of Dec 6, 2026, 6:38 PM MT). The word moves
 * nothing of a wedge, a lane or a beam. NAMED ON NO LINE OF THE REGISTER: it is switched on only after the
 * weapons builder's sha is named and the lead has looked at the sheet.
 */
export function tellFill(round: TellRound = 'whole'): WorldPainter {
  return (item: WorldItem, sink: WorldSink): void => {
    if (!(item.size > 0)) return;
    if (item.shape === 'sector') { if (item.arc > 0) layWedge(item, item.arc, sink, REACH.alpha); }
    else if (item.shape === 'circle') { if (round === 'rim') layRim(item, sink, REACH.alpha); else layWedge(item, Math.PI, sink, REACH.alpha); }
    else if (item.shape === 'capsule') layBand(item, sink, REACH.alpha * REACH.band, Math.hypot(item.x2 - item.x, item.y2 - item.y) + item.size);
    else if (item.shape === 'box') layBeam(item, sink, REACH.alpha * REACH.band);
  };
}
