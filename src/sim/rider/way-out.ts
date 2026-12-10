// KEEP A WAY OUT (game-plan/ENEMIES-behaviours.md l.39; lead rulings LR458 and LR471 (1), game-plan/
// LEAD-RULINGS.md l.581 and l.594): one pure function of the sim's state. A hand that would start an attack
// passes the damage shapes of its card with their first and last tick; they are laid over the hazards that
// stand and the solids, and the answer is whether the rider has a way out by that line, and where.
// It writes nothing, draws no random number and tells no event; every number is the plan's, read by name.
//
// THE LINE, word by word, and where each word stands below:
//  - "reachable space at the rider's actual speed after any crowd yield or Briar Snags slow": paceAt.
//  - "Add `ClearancePad` to the rider's body circle against solids and to the rider's hurt circle against
//    damage": rides, stays.
//  - "Do not rely on hit safety to approve a new warning": nothing here reads his safety or his grace.
//  - "`route_probe_step_s` and `route_probe_directions` equal compass bearings plus stopping": probeStepS,
//    probeBearings, the loop of wayOut.
//  - "Follow free points reachable from the rider across those steps, checking swept travel against solids
//    and hazard start/end times, through the latest scheduled hit": the loop of wayOut.
//  - the three widths, "a clear disk 1.16 L across", "in reach when the rider's ground pivot can get to any
//    point of that disk": diskAt, diskCounts.
//  - "A standstill answer counts if it remains safe and has that same open space to move out": the first
//    lines of wayOut.
//  - "a slow patch ... counts as a solid for these widths ... riding through a patch stays legal and slowed":
//    diskAt (the widths), paceAt (the slow); a patch stops no travel.
//  - a solid to be (a hazard of effect 'solid' in its tell, the Sand Ridges, l.561, l.562; not of the line):
//    gather (solidToBe), diskAt (the widths), rides and stays (the swept travel, from the tick it stands).
//  - a barrier alone (l.564, the Sand Ridge's strike, "at least one complete reachable route stays open
//    through the full 2.00 s solid window", names no danger; OWED O611, the lead's order of Dec 5, 2026,
//    3:53 AM MT; not of the line): where nothing hurts and nothing is laid but a solid to be is warned, the
//    same probe is ridden through that solid's whole window: wayOut, "A barrier alone".
//  - the walls' clip (`Hazard.clip`, the elites' line and the lead's order of Dec 3, 2026, 5:31 PM MT; not of
//    the line): a hazard that carries it "is no danger to the way out, at a place whose line of no width
//    from the shape's centre ... is cut by a solid of class 'wall'", read "from the shape's centre to the
//    rider's ground pivot" by the contract's clipCuts: cutAt, asked wherever a place of his pivot is asked
//    of a shape that hurts (stays, rides, diskAt).
//  - the shape with a hole (the contract's HazardShape; game-plan/boss-cards/LA7-gloaming-glade.md l.54,
//    "the band passes on both sides of the stone and the strip behind it stays safe"; the lead's ruling of
//    Dec 4, 2026, 1:41 AM MT: the way out TESTS the hole, "an attack denied where the plan leaves a way is
//    a fault"; not of the line): the strip is a way. Every place asked of a shape is asked by the
//    contract's one rule (touchesHoled), as a touch (stays, rides: geometry.ts, shapeTouchesRider) and as
//    a length (diskAt, diskCounts, paceAt: geometry.ts, shapeGap and shapeAway); the least ride out of a
//    shape is the lesser of the ride out of the whole and the ride into the hole (rideClear). Only what a
//    shape IS is read with the hole filled (wholeOf): a circle about it, its thickest, its centre.
import { clipCentre, clipCuts, clipWalls, firstHit, placeFree, pushOut, seenSpent, solidCircle, solidGap, solidsOf, stepSeconds, wholeOf } from '../contract/index';
import { WAY_OUT_OUTCOMES } from '../contract/index';
import type { Bounds, Ctx, Hazard, HazardShape, LaidShape, Solid, State, Tick, Vec, WayOut, WayOutOutcome } from '../contract/index';
import { settingNumber } from '../../data/index';
import { cos, hypot, sin } from '../../core/math';
import { holeRide, shapeAway, shapeDeepest, shapeDepth, shapeGap, shapeTouchesRider } from './geometry';
import { bodiesShare, passed, standOf } from './stand';
import { hurts } from './words';

// The words of the way out are the contract's (Contract 3A5, src/sim/contract/modules.ts: LaidShape, WayOut,
// WayOutOutcome, WAY_OUT_OUTCOMES).
export { WAY_OUT_OUTCOMES };
export type { WayOut, WayOutOutcome };

/**
 * A damage shape as a hand lays it, and the one type of every list the probe keeps (the shapes that hurt,
 * the slow patches, the solids to be): the contract's LaidShape with its shape as wide as a hazard's may come
 * to be, the contract's HazardShape (the lead's row of Dec 6, 2026, 5:29 PM MT, the named limit of O1300:
 * "your way out types its list by HazardShape ... BEFORE the first holed hazard rides"). So a holed shape is
 * handed here with no cast and its hole is TESTED (this file's head), and the day `Hazard.shape` is a
 * HazardShape the gathering compiles as it stands. Every LaidShape is one, so the rider's module as the
 * contract types it takes what it took. The ticks are the contract's own, word for word.
 * (The contract's LaidShape itself still names an AnyShape: a hand that asks through `ctx.modules.rider`
 * hands a holed shape only when its owner widens that word; tests/sim/rider/holed-list.test.ts.)
 */
export interface Laid extends Omit<LaidShape, 'shape'> {
  shape: HazardShape;
}

let stepS: number | null = null;
let bearings: readonly Vec[] | null = null;

/** `route_probe_step_s`: the seconds of one step of the probe (the data's setting since DV20). */
export function probeStepS(): number {
  return (stepS ??= settingNumber('route_probe_step_s'));
}

/** A whole turn, in radians. */
const TURN = Math.PI + Math.PI;

/** `route_probe_directions` equal compass bearings, as unit vectors; the first along +x, each next a like part of a turn on. */
export function probeBearings(): readonly Vec[] {
  if (bearings === null) {
    const count = settingNumber('route_probe_directions');
    const made: Vec[] = [];
    for (let i = 0; i < count; i++) made.push({ x: cos((TURN * i) / count), y: sin((TURN * i) / count) });
    bearings = made;
  }
  return bearings;
}

/**
 * The width of the arithmetic, in L: a place that TOUCHES the distance it must keep counts, as the bosses'
 * and the lords' checks have it (two shapes laid EscapeGap apart "with no margin" leave one line of places
 * at exactly the distance from both, and without this the rounding of the last digit decided). Far under
 * any size of the game; no setting.
 */
const HAIR = Math.sqrt(Number.EPSILON);

/**
 * How often at most the middle of a disk is put out of what it lies too near to. A count of the code, not
 * a number of the game: between two things one putting is enough; in a corner each is a part of the last.
 * The count only ends a loop that a pocket with no room could else spin.
 */
const FIT_PASSES = 8;

/**
 * The squares of the probe are numbered from his own, this many to a side at most: a count of the code, far
 * past any reach (a square is one step of his mount; the probe ends at the latest hit). A ride past them is
 * not followed. The count keeps a square's number a small whole number, which the lookup is quick with.
 */
const SPAN = 1 << 15;
const HALF_SPAN = SPAN >> 1;

/**
 * THE CLOSER LOOK (OWED O447, "a door narrower than about a step may be missed (errs to no way out)"; the
 * lead's ruling of Dec 6, 2026, 11:54 AM MT: "a second, closer look at a third of the step ONLY where the
 * squares answer none"; "That route_probe_step_s 0.10 s names the first look's step is the lead's reading;
 * the third is a PICK"). Where the first look, by the plan's step, answers none, the same probe is ridden
 * once more with its step, and so its squares, this many times smaller.
 * PICK (game-plan/ENEMIES-behaviours.md l.39, "Use `route_probe_step_s` 0.10 s", names one step and no
 * second look): the parts are three. A count of the code and no number of the game: by the made doors
 * (tests/sim/rider/way-out-door.test.ts) a third is the least that finds a door as wide as the plan's
 * least open route between two solids (`way_out_clear_L`) at every place, at the mount's two speeds; a
 * half misses it at some. Only an asking the first look answers none pays for it (the report of Dec 6,
 * 2026, has the measures of the rides and of the made doors). To undo: one part, and the second look is gone.
 */
const CLOSER_PARTS = 3;

/**
 * The most squares the probe keeps in one table laid out for its whole reach (a count of the code: where
 * the latest hit is so far off that its reach has more squares, they are kept by their numbers instead).
 */
const TABLE = 1 << 14;

interface Patch extends Laid {
  share: number;
  /** The hazard, where it carries the walls' clip: the patch slows nothing and bears on no disk where a wall cuts it from the place. */
  cut?: Hazard;
}

/** A solid to be, with a circle about its whole shape: what lies farther from it than that circle is not asked of the shape. */
interface Ridge extends Laid {
  ax: number;
  ay: number;
  ar: number;
}

/**
 * A circle about the whole of a shape: its middle and its radius. No less than the shape; it may be more.
 * A shape with a hole is read FILLED (the contract's wholeOf): the circle is about what the shape reaches.
 */
function circleAbout(shape: HazardShape): { x: number; y: number; r: number } {
  const whole = wholeOf(shape);
  switch (whole.kind) {
    case 'circle':
      return { x: whole.x, y: whole.y, r: whole.r };
    case 'capsule':
      return { x: (whole.x0 + whole.x1) / (1 + 1), y: (whole.y0 + whole.y1) / (1 + 1), r: hypot(whole.x1 - whole.x0, whole.y1 - whole.y0) / (1 + 1) + whole.r };
    case 'box':
      return { x: whole.x, y: whole.y, r: hypot(whole.hx, whole.hy) + whole.w };
    case 'sector':
    case 'ring':
      return { x: whole.x, y: whole.y, r: whole.rOuter };
  }
}

interface Body {
  x: number;
  y: number;
  r: number;
  small: boolean;
}

/** A shape that hurts; `cut` is the hazard it is of where that hazard carries the walls' clip (Hazard.clip). */
interface Hurt extends Laid {
  cut?: Hazard;
}

/** The ground of one asking: every thing the probe reads, gathered once. */
interface Ground {
  damage: Hurt[];
  /** The walls a clip is cut by (the contract's clipWalls); none where no hazard that hurts or slows carries the key. */
  walls: readonly Solid[];
  patches: Patch[];
  /** The solids to be: each shape with the tick it stands from and the tick it stands until. */
  ridges: Ridge[];
  solids: readonly Solid[];
  /** How far from his place the solids are known, in L (the field's solidsNear is asked again past it). */
  known: number;
  bodies: Body[];
  bounds: Bounds | undefined;
  ring: { x: number; y: number; r: number } | null;
  /** rider_body_radius_L and rider_hurt_radius_L. */
  body: number;
  hurt: number;
  pad: number;
  /** The least the middle of a clear disk keeps from a damage shape and from a solid or a patch. */
  fromDamage: number;
  fromSolid: number;
  /** His speed with no body and no patch on him, in L a tick. */
  pace: number;
  /** Where the probe starts: his place, or the rim's place of a body that blocks and that he lies over (startOf). */
  at: Vec;
  /** True when the start is not his own place: he lay over a body that blocks and was put on its rim. */
  moved: boolean;
  /** What lies near one pivot, of each kind: lists of the disk's fitting alone, filled anew at each pivot. */
  /** For each damage shape, the ticks he rides from its deepest place to be clear of it, at his whole speed. */
  lead: number[];
  nearDamage: Laid[];
  nearPatches: Laid[];
  nearSolids: Solid[];
}

/**
 * The two distances of a clear disk (LR471 (1), point 1, game-plan/LEAD-RULINGS.md l.594: "A place counts as
 * a way out when a clear disk 1.16 L across fits there: the disk's centre is 1.05 L or more from every
 * damage shape and 0.58 L or more from every solid. Shapes are the cards' shapes, not the paint. ... It
 * gives the three widths"): half of `EscapeGap` from every damage shape, half of `way_out_clear_L` from
 * every solid; their sum is `way_out_solid_L`, which the data holds by its own name (the test holds the sum).
 */
export function diskDistances(ctx: Ctx): { fromDamage: number; fromSolid: number } {
  return { fromDamage: ctx.data.number('EscapeGap') / (1 + 1), fromSolid: ctx.data.number('way_out_clear_L') / (1 + 1) };
}

/**
 * True when a clear disk counts with its middle at a place (LR471 (1), point 1): `fromDamage` or more from
 * every damage shape, `fromSolid` or more from every solid and from every slow patch ("a slow patch ...
 * counts as a solid for these widths", l.39). Plain geometry: the shapes and the solids are the caller's,
 * so a boss's check and a lord's can ask it with their own lists and their own named distance.
 * A shape with a hole is TESTED (geometry.ts, shapeGap): a disk that fits in the hole counts.
 */
export function diskCounts(at: Vec, damage: readonly HazardShape[], fromDamage: number, solids: readonly Solid[], patches: readonly HazardShape[], fromSolid: number): boolean {
  for (const s of damage) if (shapeGap(s, at.x, at.y) < fromDamage - HAIR) return false;
  for (const s of patches) if (shapeGap(s, at.x, at.y) < fromSolid - HAIR) return false;
  return placeFree(solids, at.x, at.y, 0, fromSolid - HAIR);
}

/** The locked ring's wall, as the rider's step reads it (index.ts, holdInRing). */
function ringOf(state: State): Ground['ring'] {
  const fight = state.boss;
  if (fight === null || fight.ring === null || !fight.ring.locked || fight.stage === 'dead') return null;
  return { x: fight.ring.x, y: fight.ring.y, r: fight.ring.r };
}

/**
 * The solids about his place: the field's (the live barriers among them, but for one he still passes),
 * and the bodies that block ("A solid here is a wall, a pillar, a ring wall or a body that blocks", l.39):
 * a giant's, a boss's and a lord's, as his own step has them (stand.ts).
 * PICK (l.39 gives no rule for where a body will be): each body is taken where it stands at the asking. To
 * undo: nothing; a hand that knows where its body goes lays that ground as a shape.
 */
function solidsAbout(state: State, ctx: Ctx, at: Vec, reach: number): readonly Solid[] {
  const near = ctx.modules.field.solidsNear?.(state, ctx, at, reach) ?? solidsOf(state);
  // On a walled map the map's own walls and gates are held off him by the bounds (inWalls, and the disk's
  // own reading of them), as in his step 5 (index.ts, heldByBounds): none is read twice here.
  const edge = state.field.bounds !== undefined && state.field.bounds !== null;
  const solids: Solid[] = near.filter((s) => !passed(s) && !(edge && (s.class === 'wall' || s.class === 'gate')));
  let id = 0;
  for (const e of state.enemies) {
    if (e.gone || standOf(state, e) !== 'solid') continue;
    id -= 1;
    solids.push({ id, class: 'small', shape: solidCircle(e.pos.x, e.pos.y, e.radius) });
  }
  return solids;
}

/**
 * True for a hazard that will be a solid: `effect: 'solid'` (L1's ask of Dec 3, 2026, 9:52 AM MT, and the
 * contract's answer of 9:54 AM MT: the shape is the very footprint of the barrier its maker raises, liveAt
 * and endAt the ticks it stands from and until; once live, a path reader reads the field's barrier alone; a
 * ridge that crumbles at the tell's end is spent or removed on that tick).
 * What the probe reads of it: for the widths it counts as a solid, way_out_clear_L / 2 from a disk's middle;
 * on the ticks it stands, his body with its pad meets it on no travel, and a place nearer to it than that
 * is no free point.
 * PICK (ENEMIES-behaviours.md l.561, "No solid collision in the tell", and l.39 give no rule for a width
 * beside a solid that does not stand yet): it counts for the widths from the asking until it ends, as a
 * slow patch and a damage shape do whatever their start; so no way out rests on ground it will close. To
 * undo: `s.from <= tick` beside `s.to > tick` in diskAt.
 * PICK (l.562 has a ridge crumble where the rider overlaps it at the tell's end, and so never stand on him;
 * the probe cannot know that he will): a place he stands on within his body and its pad of it as it comes
 * to stand is followed no more, as one a shape comes to hurt. It errs to no way out. To undo: the loop of
 * the ridges in stays.
 * The word is the contract's (Hazard.effect, HazardEffect: contract 3B).
 */
function solidToBe(h: Hazard): boolean {
  return h.effect === 'solid';
}

/**
 * Where the probe starts. His own place; but where he lies over a body that blocks (a giant's, a boss's, a
 * lord's: stand.ts) deeper than the arithmetic is wide, the place his own step will put him on: straight out
 * of the body, on its rim. The way out is the shove's of his step (index.ts, shoveOff): along the line of
 * the two middles, and by his facing where they are one. OWED O447.
 * Before this the probe started inside the body, its first travel met the body at once on every bearing,
 * and every hand whose shapes he had to ride out of was answered null for as long as he lay there: a knight
 * pressed by a giant shut those warned attacks by that alone.
 * PICK (ENEMIES-behaviours.md l.39, "Follow free points reachable from the rider across those steps,
 * checking swept travel against solids", has no word for a rider who is asked inside a solid; the lead's
 * ruling of Dec 3, 2026, 4:05 PM MT, (a): "the probe starts where his step will put him, straight out to
 * the body's rim, first travel by his bare body; null only where the rim's place is not free"): the start
 * is put out of each such body in the order of the state's list, once each (as the shove takes them), the
 * whole way to the rim though the shove of one tick may take a part of it. wayOut answers null where the place the start ends on is not free for his bare body (a solid, another
 * body that blocks, a wall of the map, the ring's wall). The state is not written: the start is a copy.
 * To undo: this one function returns his place, not moved.
 */
function startOf(state: State, body: number): { at: Vec; moved: boolean } {
  const at = { x: state.rider.pos.x, y: state.rider.pos.y };
  let moved = false;
  for (const e of state.enemies) {
    if (e.gone || standOf(state, e) !== 'solid') continue;
    const reach = body + e.radius;
    const dx = at.x - e.pos.x;
    const dy = at.y - e.pos.y;
    const d = hypot(dx, dy);
    if (!(d < reach - HAIR)) continue;
    at.x = e.pos.x + (d > 0 ? dx / d : state.rider.facing) * reach;
    at.y = e.pos.y + (d > 0 ? dy / d : 0) * reach;
    moved = true;
  }
  return { at, moved };
}

function gather(state: State, ctx: Ctx, laid: readonly Laid[]): Ground {
  const now = state.clock.tick;
  const damage: Hurt[] = [];
  let clipped = false;
  const patches: Patch[] = [];
  const ridges: Ridge[] = [];
  for (const l of laid) if (l.to > now && l.to > l.from) damage.push(l);
  for (const h of state.hazards) {
    // (Spent by its phase, or seen and hurting no more: Hazard.seen, read by the contract's one reading.)
    if (h.phase === 'spent' || seenSpent(h) || !(h.endAt > now)) continue;
    const from = h.phase === 'live' ? now : h.liveAt;
    if (hurts(h)) {
      if (h.clip === undefined) damage.push({ shape: h.shape, from, to: h.endAt });
      else {
        damage.push({ shape: h.shape, from, to: h.endAt, cut: h });
        clipped = true;
      }
    }
    else if (h.effect === 'slow') {
      const p: Patch = { shape: h.shape, from, to: h.endAt, share: h.share !== undefined && h.share > 0 && h.share < 1 ? h.share : 1 };
      // The walls' cut of a slow patch (words.ts, slowShare: his own step reads it at his pivot).
      // PICK (the lead's row of Dec 6, 2026, 2:41 PM MT names slowShare alone; game-plan/ENEMIES-behaviours.md
      // l.39, the way out is probed "at the rider's actual speed after any crowd yield or Briar Snags slow"):
      // the probe reads the cut as his step does, at each place it rides from, and a patch cut from a pivot
      // bears on no disk about it, as a damage shape cut from it bears on none. To undo: no `cut` on a patch.
      if (h.clip !== undefined) {
        p.cut = h;
        clipped = true;
      }
      patches.push(p);
    }
    // A solid to be (the Sand Ridges, ENEMIES-behaviours.md l.561, l.562: "No solid collision in the tell",
    // then "its exact footprint is solid"): in its tell it is read from the tick it will stand to the tick
    // it stands until. Once it stands, the field's barrier is read and the hazard is not (solidsAbout).
    else if (solidToBe(h) && h.phase === 'tell' && h.endAt > h.liveAt) {
      const about = circleAbout(h.shape);
      ridges.push({ shape: h.shape, from: h.liveAt, to: h.endAt, ax: about.x, ay: about.y, ar: about.r });
    }
  }
  const bodies: Body[] = [];
  for (const e of state.enemies) {
    if (e.gone) continue;
    const stand = standOf(state, e);
    if (stand === 'small' || stand === 'heavy') bodies.push({ x: e.pos.x, y: e.pos.y, r: e.radius, small: stand === 'small' });
  }
  const body = ctx.data.number('rider_body_radius_L');
  const pad = ctx.data.number('ClearancePad');
  const hurt = ctx.data.number('rider_hurt_radius_L');
  const { fromDamage, fromSolid } = diskDistances(ctx);
  const pace = state.build.derived.mountSpeed * stepSeconds();
  const { at, moved } = startOf(state, body);
  const field = ctx.modules.field.solidsNear !== undefined;
  const known = field ? pace * ctx.ticks(probeStepS()) + body + pad + fromSolid + fromSolid : Infinity;
  return {
    damage, patches, ridges, bodies, body, pad, fromDamage, fromSolid, pace, at, moved, known,
    walls: clipped ? clipWalls(state) : [],
    nearDamage: [], nearPatches: [], nearSolids: [],
    lead: damage.map((s) => (hurt + pad + shapeDeepest(s.shape)) / pace),
    solids: solidsAbout(state, ctx, at, known),
    bounds: state.field.bounds,
    ring: ringOf(state),
    hurt,
  };
}

/**
 * True where a shape that hurts is no danger to a place of his pivot: its hazard carries the walls' clip and
 * the line of no width from the shape's centre to the place is cut by a wall (the contract's clipCuts: the
 * one reading his step 10 and the scene's picture take). A shape a hand would lay carries no key (the
 * contract's LaidShape has none): it counts whole, which errs toward danger alone.
 */
function cutAt(g: Ground, s: Hurt, x: number, y: number): boolean {
  return s.cut !== undefined && clipCuts(g.walls, s.cut, x, y);
}

/** True where a shape hurts on some tick after `a` and up to `b`. */
function hurtsIn(s: Laid, a: Tick, b: Tick): boolean {
  return s.from <= b && s.to > a + 1;
}

/** How far he rides in one tick from a place, in L: `free` with no Heavy or Elite in his way, `held` riding into one. */
interface Pace { free: number; held: number }

/**
 * How far he rides in one tick from a place, in L: "the rider's actual speed after any crowd yield or Briar
 * Snags slow" (l.39). His mount's speed (state.build.derived.mountSpeed), times the share the bodies about
 * the place leave him (BALANCE-feel.md l.249, l.250; stand.ts, the one reading his own step takes), times
 * the least share of the slow patches his pivot is in at that tick (ENEMIES-behaviours.md l.542; words.ts).
 * A Heavy or an Elite his circle overlaps slows him as it slows his own step (index.ts, throughBodies;
 * BALANCE-feel.md l.250: "pushing directly against one slides the knight smoothly around its circular flank
 * at `rider_heavy_block_mult`"): on a bearing that rides into it, and on no other; from its very centre
 * no bearing rides into it. `flanks` is filled with the line from the place to each such body, x and y by
 * turns, for the caller to hold each bearing against (ridesInto).
 * PICK (l.39 names the crowd's yield and gives no rule for where the crowd will be): the bodies are counted
 * where they stand at the asking, at each place the probe rides from. To undo: count the bodies at his own
 * place alone, here.
 * PICK (BALANCE-feel.md l.250 gives the slide's speed, not the probe's path through it): a bearing that
 * rides into a Heavy or an Elite is ridden straight on at the slide's speed, not turned along the flank
 * (his own step turns it). To undo: turn the stride along the tangent in the probe's loop, as throughBodies
 * does.
 */
function paceAt(ctx: Ctx, g: Ground, x: number, y: number, tick: Tick, flanks: number[], out: Pace): void {
  let small = 0;
  flanks.length = 0;
  for (const b of g.bodies) {
    const dx = b.x - x;
    const dy = b.y - y;
    const reach = g.body + b.r;
    if (dx * dx + dy * dy > reach * reach) continue;
    if (b.small) small += 1;
    else flanks.push(dx, dy);
  }
  let slow = 1;
  for (const p of g.patches) {
    if (p.share >= slow || p.from > tick || p.to <= tick) continue;
    if (!(shapeGap(p.shape, x, y) > HAIR) && !(p.cut !== undefined && clipCuts(g.walls, p.cut, x, y))) slow = p.share;
  }
  let free = small > 0 ? bodiesShare(ctx, small, false) : 1;
  free *= slow;
  out.free = g.pace * free;
  if (flanks.length === 0) {
    out.held = out.free;
    return;
  }
  let held = bodiesShare(ctx, small, true);
  held *= slow;
  out.held = g.pace * held;
}

/** True where a bearing rides into one of the bodies of `flanks` (paceAt): toward it, as his own step reads it (index.ts, throughBodies: "riding away from it, or along it" is not slowed). */
function ridesInto(way: Vec, flanks: readonly number[]): boolean {
  for (let i = 0; i + 1 < flanks.length; i += 1 + 1) {
    if (way.x * flanks[i]! + way.y * flanks[i + 1]! > 0) return true;
  }
  return false;
}

/** True where his body with its pad stands inside the map's walls and the ring's wall; with `keep`, a circle of his of that radius. */
function inWalls(g: Ground, x: number, y: number, keep = g.body + g.pad - HAIR): boolean {
  const w = g.bounds;
  if (w !== undefined) {
    if ((w.x0 !== null && x < w.x0 + keep) || (w.x1 !== null && x > w.x1 - keep)) return false;
    if ((w.y0 !== null && y < w.y0 + keep) || (w.y1 !== null && y > w.y1 - keep)) return false;
  }
  return g.ring === null || hypot(x - g.ring.x, y - g.ring.y) <= g.ring.r - keep;
}

/** True where his hurt circle with its pad, standing at a place, is clear of every shape that hurts after `a` and up to `b`. */
function stays(g: Ground, x: number, y: number, a: Tick, b: Tick, spot: Vec): boolean {
  spot.x = x;
  spot.y = y;
  for (const s of g.damage) {
    if (hurtsIn(s, a, b) && shapeTouchesRider(s.shape, spot, spot, g.hurt + g.pad - HAIR) && !cutAt(g, s, x, y)) return false;
  }
  // A solid to be that comes to stand within the step, nearer than his body with its pad: he stands in it.
  for (const s of g.ridges) {
    if (hurtsIn(s, a, b) && shapeGap(s.shape, x, y) < g.body + g.pad - HAIR) return false;
  }
  return true;
}

/**
 * True where some solid lies near enough to a travel to be met by it: a circle about the solid's whole
 * shape, against a circle about the whole travel of his body with its pad. Where it is false no solid can
 * be met, and the sweep is not asked; it changes no answer.
 */
function solidNear(g: Ground, px: number, py: number, qx: number, qy: number): boolean {
  const mx = (px + qx) / (1 + 1);
  const my = (py + qy) / (1 + 1);
  const about = hypot(qx - px, qy - py) / (1 + 1) + g.body + g.pad;
  for (const s of g.solids) {
    const shape = s.shape;
    const reach = about + shape.r + (shape.kind === 'capsule' ? hypot(shape.hx, shape.hy) : 0);
    const dx = shape.x - mx;
    const dy = shape.y - my;
    if (dx * dx + dy * dy <= reach * reach) return true;
  }
  return false;
}

/**
 * True where the travel from one free point to the next is free ("checking swept travel against solids and
 * hazard start/end times"): his body with its pad, swept the whole way, meets no solid and ends inside the
 * walls; his hurt circle with its pad meets no shape that hurts within the step. The hurt circle is read at
 * points of the way no farther apart than its own padded radius, so no shape passes between two of them
 * deeper than the pad is wide.
 * `leaning` is true for the first travel of a rider who stands nearer to a solid than the pad at the asking
 * (he leans on a pillar, he is held on a wall): his way off it is swept by his body alone and must end the
 * pad clear. `first` is true for the first travel of all: where he stands as he is asked is the hit rule's
 * for this tick, and the probe begins with his ride.
 * PICK (l.39 pads every free point and does not say what a rider who is asked inside the pad does): he is
 * where he is, and rides off. To undo: sweep the first travel padded too, and a knight on a wall has none.
 */
function rides(g: Ground, px: number, py: number, qx: number, qy: number, a: Tick, b: Tick, leaning: boolean, first: boolean, spot: Vec): boolean {
  if (!inWalls(g, qx, qy)) return false;
  if (solidNear(g, px, py, qx, qy) && firstHit(g.solids, px, py, qx, qy, leaning ? g.body - HAIR : g.body + g.pad - HAIR) !== null) return false;
  if (leaning && !placeFree(g.solids, qx, qy, g.body, g.pad - HAIR)) return false;
  const reach = g.hurt + g.pad;
  const parts = Math.max(1, Math.ceil(hypot(qx - px, qy - py) / reach));
  for (const s of g.damage) {
    if (!hurtsIn(s, a, b)) continue;
    for (let j = first ? 1 : 0; j <= parts; j++) {
      spot.x = px + ((qx - px) * j) / parts;
      spot.y = py + ((qy - py) * j) / parts;
      if (shapeTouchesRider(s.shape, spot, spot, reach - HAIR) && !cutAt(g, s, spot.x, spot.y)) return false;
    }
  }
  // The solids to be that stand within the step: his body with its pad is read at points of the way so near
  // to each other that his bare body meets no shape between two of them (the chord of the padded circle
  // that lies a body's radius from its middle).
  const keep = g.body + g.pad;
  let long = -1;
  let steps = 1;
  for (const s of g.ridges) {
    if (!hurtsIn(s, a, b)) continue;
    if (long < 0) {
      long = hypot(qx - px, qy - py);
      const chord = (1 + 1) * Math.sqrt(keep * keep - g.body * g.body);
      steps = Math.max(1, Math.ceil(long / (chord > 0 ? chord : keep)));
    }
    // Too far from the whole travel to be met by it: not asked; it changes no answer.
    const span = long / (1 + 1) + keep + s.ar;
    const dx = s.ax - (px + qx) / (1 + 1);
    const dy = s.ay - (py + qy) / (1 + 1);
    if (dx * dx + dy * dy > span * span) continue;
    for (let j = first ? 1 : 0; j <= steps; j++) {
      if (shapeGap(s.shape, px + ((qx - px) * j) / steps, py + ((qy - py) * j) / steps) < keep - HAIR) return false;
    }
  }
  return true;
}

/**
 * The least he rides from a place to have a circle of his, `keep` in radius, clear of a shape, in L: 0 where
 * it is clear already. A floor: his way may be longer (a solid in it, a body on him), never shorter.
 * A shape with a hole: he is clear of it out of the whole shape, or in the hole with that circle wholly
 * inside it (the contract's rule); the floor is the lesser of the two rides, the first by the whole shape's
 * own floor (the hole FILLED, wholeOf), the second the hole's own (TESTED: geometry.ts, holeRide). So a
 * place under the band from which the strip is nearer than the band's edge is not felled for the edge's sake.
 */
function rideClear(s: Hurt, x: number, y: number, keep: number): number {
  const whole = wholeOf(s.shape);
  const away = shapeGap(whole, x, y);
  const out = away > HAIR ? Math.max(0, keep - away) : keep + shapeDepth(whole, x, y);
  return Math.min(out, holeRide(s.shape, x, y, keep));
}

/**
 * True where a point he comes to at a tick is lost already: it lies in a shape that has not begun to hurt,
 * deeper than he can ride out of before it does, at his mount's whole speed and with nothing in his way.
 * Such a point falls when the shape begins and no disk counts at it or at any point he comes to from it
 * before then: it is followed no more. Nothing of the answer changes by it; the probe is spared the ground
 * under a shape that he can never leave in time.
 */
function lost(g: Ground, x: number, y: number, tick: Tick): boolean {
  // The lesser of the two widths that say so: within it of a shape he is hurt when it begins, and no disk
  // counts at his pivot before.
  const keep = Math.min(g.hurt + g.pad, g.fromDamage - g.fromSolid) - HAIR;
  const damage = g.damage;
  for (let i = 0; i < damage.length; i++) {
    const s = damage[i]!;
    // A shape with the walls' clip fells no point here: his ride out of it may end behind a wall, sooner
    // than the floor rideClear gives for the whole shape. Its points are followed, and rides and stays ask it.
    if (s.cut !== undefined) continue;
    // Not begun, and so near its start that a rider at its deepest could not be out of it in time.
    if (!(s.from > tick) || !(tick + g.lead[i]! > s.from) || !(s.to > s.from + 1)) continue;
    const ride = rideClear(s, x, y, keep);
    if (ride > 0 && tick + ride / g.pace > s.from) return true;
  }
  return false;
}

/**
 * The clear disk in reach of a free point his pivot comes to at a tick, or null: its middle (LR471 (1),
 * points 1 and 2: "in reach when the rider's ground pivot can get to any point of such a disk"; so the
 * middle lies no farther from his pivot than the disk's half). The middle starts on his pivot and is put
 * straight out of each thing it lies too near to: a damage shape not ended as he comes, a patch, a solid,
 * a wall, the ring's wall.
 * A pivot nearer to such a shape than the disk's two distances differ lies in no disk that counts, and is
 * not tried.
 */
function diskAt(g: Ground, px: number, py: number, tick: Tick): Vec | null {
  // What can bear on a disk about this pivot: the things nearer to the pivot than the disk's half and their
  // own distance together. A thing farther off is far enough from every middle the pivot can reach.
  const span = g.fromSolid + HAIR + HAIR;
  const nearDamage = g.nearDamage;
  const nearPatches = g.nearPatches;
  const nearSolids = g.nearSolids;
  let damageNear = 0;
  let patchesNear = 0;
  let solidsNear = 0;
  for (const s of g.damage) {
    if (!(s.to > tick)) continue;
    // Cut off from his pivot by a wall: no danger to this place, and it bears on no disk about it.
    if (cutAt(g, s, px, py)) continue;
    const gap = shapeGap(s.shape, px, py);
    if (!(gap > g.fromDamage - g.fromSolid - HAIR)) return null;
    if (gap < g.fromDamage + span) nearDamage[damageNear++] = s;
  }
  // (A patch cut off from his pivot by a wall bears on no disk about it, as a damage shape so cut.)
  for (const s of g.patches) {
    if (s.to > tick && shapeGap(s.shape, px, py) < g.fromSolid + span && !(s.cut !== undefined && clipCuts(g.walls, s.cut, px, py))) nearPatches[patchesNear++] = s;
  }
  // A solid to be counts for the widths as a patch does: from the asking until it ends.
  for (const s of g.ridges) {
    if (!(s.to > tick)) continue;
    const most = g.fromSolid + span + s.ar;
    if ((s.ax - px) * (s.ax - px) + (s.ay - py) * (s.ay - py) > most * most) continue;
    if (shapeGap(s.shape, px, py) < g.fromSolid + span) nearPatches[patchesNear++] = s;
  }
  for (const s of g.solids) if (solidGap(s.shape, px, py) < g.fromSolid + span) nearSolids[solidsNear++] = s;
  let cx = px;
  let cy = py;
  for (let pass = 0; pass <= FIT_PASSES; pass++) {
    let put = false;
    for (let j = 0; j < damageNear; j++) {
      const s = nearDamage[j]!;
      const away = shapeAway(s.shape, cx, cy);
      const short = g.fromDamage - away.d;
      if (!(short > HAIR)) continue;
      cx += away.nx * short;
      cy += away.ny * short;
      put = true;
    }
    for (let j = 0; j < patchesNear; j++) {
      const s = nearPatches[j]!;
      const away = shapeAway(s.shape, cx, cy);
      const short = g.fromSolid - away.d;
      if (!(short > HAIR)) continue;
      cx += away.nx * short;
      cy += away.ny * short;
      put = true;
    }
    for (let j = 0; j < solidsNear; j++) {
      const s = nearSolids[j]!;
      if (!(g.fromSolid - solidGap(s.shape, cx, cy) > HAIR)) continue;
      const out = pushOut(s.shape, cx, cy, 0, g.fromSolid);
      cx = out.x;
      cy = out.y;
      put = true;
    }
    const w = g.bounds;
    if (w !== undefined) {
      if (w.x0 !== null && w.x0 + g.fromSolid - cx > HAIR) { cx = w.x0 + g.fromSolid; put = true; }
      if (w.x1 !== null && cx - (w.x1 - g.fromSolid) > HAIR) { cx = w.x1 - g.fromSolid; put = true; }
      if (w.y0 !== null && w.y0 + g.fromSolid - cy > HAIR) { cy = w.y0 + g.fromSolid; put = true; }
      if (w.y1 !== null && cy - (w.y1 - g.fromSolid) > HAIR) { cy = w.y1 - g.fromSolid; put = true; }
    }
    if (g.ring !== null) {
      const far = hypot(cx - g.ring.x, cy - g.ring.y);
      const most = g.ring.r - g.fromSolid;
      if (far - most > HAIR) {
        if (!(most > 0)) return null;
        cx = g.ring.x + ((cx - g.ring.x) * most) / far;
        cy = g.ring.y + ((cy - g.ring.y) * most) / far;
        put = true;
      }
    }
    if (!put) return hypot(cx - px, cy - py) <= g.fromSolid + HAIR ? { x: cx, y: cy } : null;
  }
  return null;
}

/**
 * KEEP A WAY OUT (game-plan/ENEMIES-behaviours.md l.39). `laid` is what a hand would lay: its card's damage
 * shapes as they will lie, each with the tick it first hurts and the tick it ends. Asked BEFORE any mark or
 * wind-up shows. Null: there is no way out, and the hand delays its attack, or cancels it ("If none exists,
 * delay the later attack, or cancel it before showing any mark or wind-up"), whatever a cap would allow.
 *
 * The free points. From his pivot, in steps of `route_probe_step_s`, each point is followed along each of
 * the `route_probe_directions` bearings and by stopping, at his actual speed there (paceAt). A travel is
 * free by `rides`; a stop by `stays`. A point that a shape comes to hurt is followed no more.
 * PICK (l.39, "Follow free points reachable from the rider across those steps", gives no rule for two
 * points that come to the same ground by two ways): the ground is read in squares one bare step of his
 * mount to a side (his pace times the step's ticks), his own place in the middle of one. A point is followed
 * where no point of an earlier travel holds its square; the bearings of one step from one point are all
 * followed, so each followed point rides all its bearings. A square is entered again once its point was
 * hurt. The reading errs to one side only: every point followed is a ride he can make, so it finds no way
 * out that is none; it may find one a step late, or miss one a full tree would thread. It is what holds the
 * tick (the report has the measures). To undo: a smaller square, in the one line that makes `cell`.
 * The closer look. Where that look answers none it is made once more with a step, and so a square, of a
 * third (CLOSER_PARTS, with its PICK): a door between two solids that the squares of one step ride past is
 * found by the smaller ones. Every point of either look is a ride he can make, so the second look too finds
 * no way out that is none; an asking the first look finds a way for is answered by it and costs no more.
 *
 * The end. The probe runs "through the latest scheduled hit": to the latest end among the laid shapes and
 * the hazards that hurt (the lead's mail of Dec 3, 2026, 7:12 AM MT, point 1), and stops at the first disk
 * that counts.
 * PICK (the same words; a place he comes to at or past the latest end has nothing left to hurt it, and the
 * three widths would ask nothing): a disk counts where his pivot comes to it BEFORE the latest end, against
 * every shape not ended as he comes (a hazard that ends before he arrives closes no floor). To undo: let
 * the last arrival count too, in the loop's bound.
 *
 * The standstill answer ("counts if it remains safe and has that same open space to move out"): asked
 * first. He need not move where a clear disk is in reach of his pivot as he stands, against every shape
 * laid or standing, whatever its start: no shape can come nearer to a place of that disk than the hurt
 * circle's pad, so it remains safe. Standing on, waiting a shape out, makes no place a way out: a disk is
 * asked for where his pivot COMES to a place, never again while he stays there.
 * PICK (the same sentence; LR471 (1), point 4, "A gap or pocket that does not count may still be ... ridden
 * and survived. No attack may rest on it"): so a knight who would stand in a tight gap until its two shapes
 * end has no way out by standing. To undo: ask the disk again for every point that stands, at each step.
 *
 * A barrier alone (ENEMIES-behaviours.md l.564, the Sand Ridge's strike: "At tell end recheck no rider or
 * ground body overlaps and at least one complete reachable route stays open through the full 2.00 s solid
 * window. If either fails, go straight to harmless crumble"; the lead's order of Dec 5, 2026, 3:53 AM MT,
 * OWED O611: "names no danger, so the route is asked of a knight nothing threatens too ... a ridge that
 * would pen a knight nothing threatens goes to the harmless crumble"). Where nothing hurts and nothing is
 * laid, and no solid to be is warned either, there is nothing to get out of and he is where he is. Where a
 * solid to be is warned, the same two askings are made as before a danger: the standstill answer, with the
 * solid to be counted for the widths; then the probe, the solid to be a wall to his travel from the tick
 * it stands, to the latest end among the solids to be. Null is the pen: the asker sends the ridge to the
 * crumble (src/sim/enemies/ridges.ts, routeOpen; and at a lay, src/sim/enemies/index.ts, followUp).
 * PICK (l.564 names "one complete reachable route" and not where a route leads): a route is a way to a
 * place that counts as a way out by l.39, a clear disk `way_out_clear_L` across in reach of his pivot; so a
 * knight shut in ground that holds such a disk is not penned, and one with no such disk in reach is. To
 * undo: the first return of wayOut, for no damage whatever the solids to be.
 * PICK (the same words, "stays open through the full 2.00 s solid window"): the probe ends with the solid's
 * window, and a place his pivot comes to only when the window is over is no route through it (the bound
 * of "The end" above, kept). To undo: the latest end among the solids to be, taken a step later.
 * PICK (the same words name the route that "stays open" and no rule for a knight who had none before the
 * ridge, walled in by the map alone): the ridge is not asked whether it is the cause; where he has no clear
 * disk in reach through the window the answer is null, and the ridge crumbles. It errs to the harmless
 * crumble and never to a pen. To undo: ask a second time with the solids to be left out, and answer null
 * only where that asking finds a way.
 * Before a danger nothing moves: with a shape that hurts laid or standing the probe ends with the latest
 * hit as it did, whatever the solids to be.
 */
export function wayOut(state: State, ctx: Ctx, laid: readonly Laid[]): WayOut | null {
  return ask(state, ctx, laid, true);
}

/**
 * The same asking with the first look alone, as the way out stood before the closer look: the measure of
 * what the closer look is worth and of what it costs (tests/sim/rider/way-out-door.test.ts and
 * way-out-door-rides.test.ts). No hand of the game asks it. Where it finds a way, wayOut's answer is that
 * answer; where it finds none, wayOut looks once more.
 */
export function wayOutFirstLook(state: State, ctx: Ctx, laid: readonly Laid[]): WayOut | null {
  return ask(state, ctx, laid, false);
}

/** How many times smaller the closer look's step is than the first look's (CLOSER_PARTS, with its PICK). */
export function closerParts(): number {
  return CLOSER_PARTS;
}

function ask(state: State, ctx: Ctx, laid: readonly Laid[], closer: boolean): WayOut | null {
  // While a carry stands (the contract's Rider.carry, OWED O885; game-plan/boss-cards/LA7-gloaming-glade.md
  // l.82) he can ride nowhere, and where he will stand is not where he stands: no way out is answered until
  // he is out. The lead's ruling of Dec 3, 2026, 10:48 PM MT (a pick of the lead: the plan's line of the way
  // out, ENEMIES-behaviours.md l.39, has no word of a carried knight): "wayOut while a carry stands: NULL
  // ... no strike is formed on a carried knight; asked again after". To undo: this line, or the asking made
  // from `carry.to` with his travel begun at `carry.at`.
  if (state.rider.carry !== undefined) return null;
  const g = gather(state, ctx, laid);
  const now = state.clock.tick;
  // Nothing is laid, nothing hurts and no solid is to be: there is nothing to get out of, and he is where
  // he is. A solid to be alone is asked of below ("A barrier alone", l.564).
  if (g.damage.length === 0 && g.ridges.length === 0) return { place: { x: state.rider.pos.x, y: state.rider.pos.y }, at: now, still: true };
  // He lies over a body that blocks (startOf): the probe starts on its rim, where his step will put him;
  // and there is no way out where that place is not free for his bare body.
  if (g.moved && !(inWalls(g, g.at.x, g.at.y, g.body - HAIR) && placeFree(g.solids, g.at.x, g.at.y, g.body, -HAIR))) return null;
  const here = diskAt(g, g.at.x, g.at.y, now);
  if (here !== null) return { place: here, at: now, still: true };

  let last = now;
  for (const s of g.damage) if (s.to > last) last = s.to;
  // A barrier alone: the route is asked through the whole window of the solids to be.
  if (g.damage.length === 0) for (const s of g.ridges) if (s.to > last) last = s.to;
  // A clipped shape no wall can cut at any place he can come to counts whole from here on: it is read as
  // the same shape with no key is, to the bit, and the probe's two prunings hold for it again (the cost:
  // such a shape that floods his ground had the whole probe ridden; the report of Dec 3, 2026, has the
  // measures, and how seldom the probe's squares give another ride than the unpruned reading). Every place the probe asks of lies nearer to his start than he rides at his mount's
  // whole speed before the latest end, so the line from the shape's centre to such a place stays within
  // that width of the line from the centre to his start: where a circle that wide, swept from the centre
  // to his start, meets no wall (and on a field with no wall), no such line is cut. His body and its pad
  // are added for the rounding's sake. A centre in a wall is met at once: it stays cut. A shape the
  // contract names no centre for is cut nowhere (clipCuts): whole.
  const width = g.pace * (last - now) + g.body + g.pad;
  for (const s of g.damage) {
    if (s.cut === undefined) continue;
    // The hole moves no centre: the clip is read from the whole shape's (wholeOf).
    const centre = clipCentre(wholeOf(s.cut.shape));
    if (centre === null || firstHit(g.walls, centre.x, centre.y, g.at.x, g.at.y, width) === null) delete s.cut;
  }
  // A clipped patch no wall can cut at any place he can come to slows as the same patch with no key, by the
  // same reckoning.
  for (const p of g.patches) {
    if (p.cut === undefined) continue;
    const centre = clipCentre(wholeOf(p.cut.shape));
    if (centre === null || firstHit(g.walls, centre.x, centre.y, g.at.x, g.at.y, width) === null) delete p.cut;
  }
  // The soonest a disk can count: for each shape, when it ends or when his pivot can first be as far from it
  // as a disk's pivot lies, whichever is sooner; and of those the latest. At or past the latest end, none.
  if (!(g.pace > 0)) return null;
  let soon = now;
  for (const s of g.damage) {
    // A shape with the walls' clip sets no floor: a place behind a wall may count at once.
    if (s.cut !== undefined) continue;
    const clear = now + rideClear(s, g.at.x, g.at.y, g.fromDamage - g.fromSolid - HAIR) / g.pace;
    soon = Math.max(soon, Math.min(s.to, clear));
  }
  if (!(soon < last)) return null;
  const leaning = !inWalls(g, g.at.x, g.at.y) || !placeFree(g.solids, g.at.x, g.at.y, g.body, g.pad - HAIR);
  // The first look, by the plan's step; and where it answers none, the closer look (CLOSER_PARTS).
  const firstTicks = Math.max(1, ctx.ticks(probeStepS()));
  const found = look(state, ctx, g, now, last, firstTicks, leaning);
  if (found !== null || !closer) return found;
  const closerTicks = Math.max(1, Math.round(firstTicks / CLOSER_PARTS));
  return closerTicks < firstTicks ? look(state, ctx, g, now, last, closerTicks, leaning) : null;
}

/**
 * One look of the probe: the free points followed from his place in steps of `stepTicks`, through `last`
 * (wayOut, "The free points" and "The end"). It reads the ground gathered and writes nothing of it but the
 * solids it has asked the field for (they only grow), so a second look rides the same ground.
 */
function look(state: State, ctx: Ctx, g: Ground, now: Tick, last: Tick, stepTicks: number, leaning: boolean): WayOut | null {
  const spot: Vec = { x: 0, y: 0 };
  const compass = probeBearings();
  const cell = g.pace * stepTicks;
  if (!(cell > 0)) return null;

  // The free points: their places, whether each still stands, and the square each holds.
  const xs: number[] = [g.at.x];
  const ys: number[] = [g.at.y];
  const stands: boolean[] = [true];
  // Which point holds a square. He rides no farther than a square a step, so his whole reach to the
  // latest end is a table of squares about his own; a reach too wide for the table is kept by number.
  const reach = Math.ceil((last - now) / stepTicks) + 1 + 1;
  const side = reach + reach + 1;
  const table = side * side <= TABLE ? new Int32Array(side * side) : null;
  const byNumber = table === null ? new Map<number, number>() : null;
  const middle = table === null ? HALF_SPAN : reach;
  const span = table === null ? SPAN : side;
  const keys: number[] = [middle * span + middle];
  if (table !== null) table[keys[0]!] = 1;
  else byNumber!.set(keys[0]!, 0);
  const half = 1 / (1 + 1);
  const ox = g.at.x;
  const oy = g.at.y;
  let front: number[] = [0];
  const flanks: number[] = [];
  const pace: Pace = { free: 0, held: 0 };

  for (let k = 0; ; k++) {
    const a = now + k * stepTicks;
    const b = a + stepTicks;
    if (!(b < last)) return null;
    const born = xs.length;
    for (const i of front) {
      if (!stands[i]) continue;
      const px = xs[i]!;
      const py = ys[i]!;
      paceAt(ctx, g, px, py, a, flanks, pace);
      const mine = xs.length;
      for (const way of compass) {
        const stride = (ridesInto(way, flanks) ? pace.held : pace.free) * stepTicks;
        if (!(stride > 0)) continue;
        const qx = px + way.x * stride;
        const qy = py + way.y * stride;
        const ix = Math.floor((qx - ox) / cell + half) + middle;
        const iy = Math.floor((qy - oy) / cell + half) + middle;
        if (!(ix >= 0 && ix < span && iy >= 0 && iy < span)) continue;
        const key = ix * span + iy;
        const holder = table !== null ? table[key]! - 1 : (byNumber!.get(key) ?? -1);
        if (holder >= 0 && holder < mine) continue;
        const far = hypot(qx - g.at.x, qy - g.at.y) + g.body + g.pad + g.fromSolid + g.fromSolid;
        if (far > g.known) {
          // The probe has ridden past the solids it asked the field for: ask again, twice as far.
          g.known = far + far;
          g.solids = solidsAbout(state, ctx, g.at, g.known);
        }
        if (lost(g, qx, qy, b)) continue;
        if (!rides(g, px, py, qx, qy, a, b, leaning && i === 0, k === 0 && i === 0, spot)) continue;
        if (table !== null) table[key] = xs.length + 1;
        else byNumber!.set(key, xs.length);
        xs.push(qx);
        ys.push(qy);
        keys.push(key);
        stands.push(true);
      }
    }
    // A point he came to earlier and stood on: the shapes that come to hurt in this step end it.
    let fell = false;
    let hurting = false;
    for (const s of g.damage) if (hurtsIn(s, a, b)) hurting = true;
    // A solid to be fells the points under it in the step it comes to stand in, and none after: no travel
    // ends within his body and its pad of one that stands (rides), and none leaves a place within them.
    for (const s of g.ridges) if (hurtsIn(s, a, b) && !hurtsIn(s, a - stepTicks, a)) hurting = true;
    for (let i = 0; hurting && i < born; i++) {
      if (!stands[i] || stays(g, xs[i]!, ys[i]!, a, b, spot)) continue;
      stands[i] = false;
      if (table !== null) table[keys[i]!] = 0;
      else byNumber!.delete(keys[i]!);
      fell = true;
    }
    // The points he comes to at the step's end: the first with a clear disk in reach is the way out.
    for (let i = born; i < xs.length; i++) {
      const place = diskAt(g, xs[i]!, ys[i]!, b);
      if (place !== null) return { place, at: b, still: false };
    }
    // What is followed in the next step: the points just come to; every standing point where ground opens
    // or his speed changes with it (a shape ends, a patch starts or ends, or a point fell and its square is
    // free again). A shape that begins opens nothing: every ride of a standing point that it leaves free
    // was free before it and is ridden already, so the points are not ridden again for it.
    const next = b + stepTicks;
    let changed = fell;
    for (const s of g.damage) if (hurtsIn(s, a, b) && !hurtsIn(s, b, next)) changed = true;
    for (const s of g.ridges) if (hurtsIn(s, a, b) && !hurtsIn(s, b, next)) changed = true;
    for (const p of g.patches) if ((p.from <= a && p.to > a) !== (p.from <= b && p.to > b)) changed = true;
    front = [];
    for (let i = changed ? 0 : born; i < xs.length; i++) if (stands[i]) front.push(i);
    if (front.length > 0) continue;
    // Nothing is left to follow at this step: go on at the step in which the ground next changes, if any
    // point still stands and any change is ahead; else there is no way out. Every change after this step
    // counts, the very next step's too: a shape that begins in it fells the points under it, and one that
    // ends in it frees the step after.
    let soonest = Infinity;
    for (const s of g.damage) {
      if (s.from > b && s.from < soonest) soonest = s.from;
      if (s.to > b + 1 && s.to < soonest) soonest = s.to;
    }
    for (const s of g.ridges) {
      if (s.from > b && s.from < soonest) soonest = s.from;
      if (s.to > b + 1 && s.to < soonest) soonest = s.to;
    }
    for (const p of g.patches) {
      if (p.from > b && p.from < soonest) soonest = p.from;
      if (p.to > b && p.to < soonest) soonest = p.to;
    }
    if (soonest === Infinity) return null;
    for (let i = 0; i < xs.length; i++) if (stands[i]) front.push(i);
    if (front.length === 0) return null;
    k = Math.max(k, Math.ceil((soonest - now) / stepTicks) - (1 + 1));
  }
}

/** The capture's reading of a ride: how the starts that asked the way out went. Plain data, in the rider's own bag. */
export type WayOutCounts = Record<WayOutOutcome, number>;

/**
 * ONE teller (the capture's asks of Dec 3, 2026, 7:20 and 7:30 AM MT): a hand of the enemies or of the elites
 * tells how a start went. A start is each warning that asks wayOut: a card's start, and each later warning
 * of the same card that asks again. Each start tells exactly one end, once:
 *  - 'begun': a way out was found and the attack began; 'cancelled': none, and it was given up;
 *    'begunWithNone': none, and it began all the same (the count the judged list wants at nothing).
 * And beside its end, at most once, the first time it is held: 'delayed' (none yet, and the attack waits).
 * So the starts that asked are begun + cancelled + begunWithNone, and `delayed` says how many were held first.
 * It counts into state.rider.own.wayOut, the rider's own bag: plain data, so a save and a replay hold it.
 * The key is absent until the first tell.
 */
export function tellWayOut(state: State, outcome: WayOutOutcome): void {
  const own = state.rider.own as { wayOut?: WayOutCounts };
  const counts = (own.wayOut ??= { begun: 0, delayed: 0, cancelled: 0, begunWithNone: 0 });
  counts[outcome] += 1;
}

/** What was told so far: four whole numbers. */
export function wayOutCounts(state: State): WayOutCounts {
  const counts = (state.rider.own as { wayOut?: WayOutCounts }).wayOut;
  return { begun: counts?.begun ?? 0, delayed: counts?.delayed ?? 0, cancelled: counts?.cancelled ?? 0, begunWithNone: counts?.begunWithNone ?? 0 };
}
