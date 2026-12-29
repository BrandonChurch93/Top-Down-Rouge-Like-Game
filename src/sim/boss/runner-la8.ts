// Rails: the signature of the Treasury Chariot, the Runner of Dawnreach Terrace (land 8).
// Its card: game-plan/boss-cards/LA8-dawnreach-terrace.md l.197 to l.202, its record DT6; R3's row l.194.
//
//   Sees    (l.198) "the ring's floor shows the rails as gold inlay: an outer circle of radius 6.5 L, an
//                    inner circle of radius 3.0 L, and four straight spokes joining them on the compass
//                    points. The chariot drives only on the rails, at Run with its Sprint bursts. One second
//                    before each junction, a single small glint on the metal runs along the branch it will
//                    take (neutral, never the danger colour; no glow on the stone). At each junction it
//                    takes the branch that leads away from the knight."
//   Happens (l.199) "on the inner rail the curve is too tight. The chariot slows to Walk and tips up on one
//                    wheel, open (`open_bonus_boss`) for as long as it stays on the inner rail, up to
//                    `chariot.tilt_open_s` = 2.0 s a visit, then it takes the next spoke out. The escape
//                    bar keeps running."
//   Can do  (l.200) "herd it. Stand outside the outer rail ahead of a junction, so the spoke inward is the
//                    branch away from you, and it turns into the inner circle. Then cut across the chord
//                    and meet it on the tight curve."
//   Never   (l.201) "the rails never move, the glint never lies, and the chariot never leaves the rails
//                    except in Leap the Rail, whose lane is marked, and when it runs for the gate at the
//                    escape (LR32)."
//   R3      (l.194) "... then it rolls back to the nearest rail at Walk".
//   Pillars (l.27)  "On a field with pillars, the Treasury Chariot's rails are laid only where no pillar
//                    stands: a rail stretch that would cross a pillar is not drawn, and the chariot takes
//                    the other branch at the junction before it."
//
// What it gives the role (runner.ts, RunnerSeams `begin`, `stride`, `pace`, `tips`, `holds`, `halt`): the way
// of every stride of its flight, along the rails; its Walk on the inner rail and on its way back to a rail;
// and the word that it rides tipped. The role rides the stride and stands it open while it is tipped.
//
// Its state is where it is on the rails: the leg it rides (a quarter of a circle between two compass
// points, or a spoke) and which way, the branch the glint shows for the junction ahead, and the strides of
// its visit to the inner rail. The rails and the glint are neutral: no hazard, nothing among the fight's
// marks; the picture reads them from here (fight.own['runner.la8']) and the rails' two radii from the data.
//
// THE PILLARS (l.27; Land 8's difference D3, the keeper's row O2388): the stretches that are laid are
// reckoned on every tick from the solids that stand (role.ts, footingOf: the ones the role itself keeps the
// body off). A stretch is one whole leg; at a junction the chariot takes a branch that is laid, and rolls
// back only to a rail that is laid. Found by a ride of the land's Level 7: a solid lay across the outer
// rail, the role lifted the body off it each tick and this file put it back, its glint said anew each time.
//
// Every number is read by its name from src/data/. No number of the game is typed here.
//
// WAITS:
// - `chariot.rail_outer_L`, `chariot.rail_inner_L` and `chariot.glint_s` (l.198 "radius 6.5 L", "radius
//   3.0 L", "One second before each junction"): three numbers the card writes with no name. They wait
//   no more: the data names them since its DV16 (main 4d7e88cd). On a data set that lacks one of them there
//   are no rails: every seam leaves the Runner to the role's own flight.
// - The picture of l.27 ("a rail stretch that would cross a pillar is not drawn"): nothing is drawn here.
//   `laid` says of a stretch whether it is laid, for the floor's painter to read when the land is painted.
// - Nothing of l.199's opening: the role begins no attack while `tips` answers true (runner.ts, J2's rev
//   a0503367, asked for with the card's line), so the opening is whole for the visit. A tell that was
//   already running when it came onto the inner rail plays out as it was marked, and it tips after it.
import type { BossFight, Ctx, Json, Solid, Vec } from '../contract/index';
import { CLOCKWISE, firstHit, leftOf, rightOf, solidGap } from '../contract/index';
import { sayBeat, sayMoment } from './beats';
import { angleTo, dist, entryKeyBegins, footingOf, laySignOwn, namedOrNull, noRound, roundSolids, signOwn, unitOf } from './role';
import type { Ring, Signature } from './role';
import { runnerKit, runnerOwn } from './runner';
import type { RunnerSeams } from './runner';

/** The key of fight.own this signature keeps its state under. */
export const RAILS_KEY = 'runner.la8';

/** A wheel dropping onto a gold rail (game-plan/sound/cues.tsv, rail_clank), as the Chariot's entry says it: the cue's id, no measure. */
const RAIL_CLANK = 'B403';

/** The signature's name on its card (l.197), and the name its tell is said under. */
const NAME = 'Rails';

/** The compass points, and so the spokes and the quarters of a circle: no measure of the game. */
const POINTS = 4;

/** The aim to the north on the state's ground, where y grows down the screen (contract/ground.ts). */
const NORTH = leftOf(0);

/**
 * No measure of the game: two lengths no farther apart than this are one length (the rounding of a stride
 * against the way left to a junction, as SAME of runner-la1.ts).
 */
const SAME = 1e-9;

/**
 * A leg of the rails and the way the chariot rides it.
 * - 'outer', 'inner': the quarter of that circle it rides from the compass point `at` (0 north, 1 east,
 *   2 south, 3 west) to the next one, with the clock as the player sees it (`way` 1) or against it (-1).
 * - 'spoke': the spoke on the compass point `at`, outward (`way` 1) or inward (-1).
 */
export type Leg = { rail: 'outer' | 'inner' | 'spoke'; at: number; way: number };

export type RailsOwn = {
  /** True while it stands on the rails; false in a Leap the Rail, on its way back to a rail and at the gate's ride. */
  on: boolean;
  /** The leg it rides; null while off the rails. */
  leg: Leg | null;
  /** The branch the glint shows: the leg it will take at the junction ahead; null until it is lit (l.198). */
  glint: Leg | null;
  /** Distance to the junction when the branch locked, for the travelling highlight. */
  glintReach?: number;
  /** The strides it has ridden on the inner rail in this visit (l.199); nought on every other rail and off them. */
  visit: number;
  /** True from the tick the role was told it tips in this visit until the visit's end. */
  up: boolean;
};

export function railsOwn(fight: BossFight): RailsOwn {
  return signOwn<RailsOwn>(fight, RAILS_KEY);
}

/** The rails' numbers, or null while the data lacks one of them. */
function railsOf(ctx: Ctx): { outer: number; inner: number; glintS: number } | null {
  const outer = namedOrNull(ctx.data, 'chariot.rail_outer_L');
  const inner = namedOrNull(ctx.data, 'chariot.rail_inner_L');
  const glintS = namedOrNull(ctx.data, 'chariot.glint_s');
  return outer === null || inner === null || glintS === null ? null : { outer, inner, glintS };
}

const wrap = (point: number): number => ((point % POINTS) + POINTS) % POINTS;

/** The aim from the ring's middle to a compass point: north, and a quarter turn with the clock for each point on. */
function aimOf(point: number): number {
  let aim = NORTH;
  for (let i = 0; i < wrap(point); i++) aim = rightOf(aim);
  return aim;
}

/** The step of length one from the ring's middle to a compass point: each part of it whole, nought or one. */
function outOf(point: number): Vec {
  const u = unitOf(aimOf(point));
  return { x: Math.round(u.x) + 0, y: Math.round(u.y) + 0 };
}

/** The step of length one along a circle at a compass point, with the clock. */
function alongOf(point: number): Vec {
  return outOf(point + 1);
}

/** An angle brought to between a half turn against the clock and a half turn with it. */
function lean(angle: number): number {
  const halfTurn = aimOf(POINTS / 2) - aimOf(0);
  const turn = halfTurn + halfTurn;
  // The whole turns are counted once and taken off once: no loop that a number out of all bounds, or a
  // compass that turned the other way, could keep turning (a rule that never ends is no red test: it hangs).
  return angle - turn * Math.ceil((angle - halfTurn) / turn);
}

/** The radius of a leg's circle. */
function radiusOf(rails: { outer: number; inner: number }, leg: Leg): number {
  return leg.rail === 'inner' ? rails.inner : rails.outer;
}

/** The junction a leg ends at: its compass point, and its place. */
function endOf(ring: Ring, rails: { outer: number; inner: number }, leg: Leg): { point: number; x: number; y: number } {
  const point = leg.rail === 'spoke' ? wrap(leg.at) : wrap(leg.at + leg.way);
  const r = leg.rail === 'spoke' ? (leg.way > 0 ? rails.outer : rails.inner) : radiusOf(rails, leg);
  const o = outOf(point);
  return { point, x: ring.x + o.x * r + 0, y: ring.y + o.y * r + 0 };
}

/** The way left on a leg from a place on it to the junction it ends at. */
function leftOn(ring: Ring, rails: { outer: number; inner: number }, leg: Leg, p: Vec): number {
  if (leg.rail === 'spoke') {
    const r = dist(p, ring);
    return Math.max(0, leg.way > 0 ? rails.outer - r : r - rails.inner);
  }
  const turn = lean((aimOf(leg.at + leg.way) - angleTo(ring, p, aimOf(leg.at))) * leg.way * CLOCKWISE);
  return Math.max(0, turn) * radiusOf(rails, leg);
}

/** A place a length on along a leg from a place on it, and the way the chariot heads there. */
function along(ring: Ring, rails: { outer: number; inner: number }, leg: Leg, p: Vec, length: number): { x: number; y: number; head: number } {
  if (leg.rail === 'spoke') {
    const o = outOf(leg.at);
    const r = dist(p, ring) + leg.way * length;
    return { x: ring.x + o.x * r + 0, y: ring.y + o.y * r + 0, head: leg.way > 0 ? aimOf(leg.at) : aimOf(leg.at + POINTS / 2) };
  }
  const r = radiusOf(rails, leg);
  const aim = angleTo(ring, p, aimOf(leg.at)) + (leg.way * CLOCKWISE * length) / r;
  const u = unitOf(aim);
  return { x: ring.x + u.x * r + 0, y: ring.y + u.y * r + 0, head: lean(leg.way > 0 ? rightOf(aim) : leftOf(aim)) + 0 };
}

/** The step of length one a leg leaves its first place by. */
function firstStep(leg: Leg): Vec {
  const u = leg.rail === 'spoke' ? outOf(leg.at) : alongOf(leg.at);
  return { x: u.x * leg.way + 0, y: u.y * leg.way + 0 };
}

/**
 * Of the branches at a junction, the one that leads away from the knight (l.198).
 * PICK (l.198 "the branch that leads away from the knight" names no measure): the branch whose first step
 * from the junction points most along the line from the knight to the junction. Of two that lead away
 * alike, the first of the list: the rail it rides before the spoke, with the clock before against it,
 * outward before inward.
 */
function away(junction: Vec, rider: Vec, branches: Leg[]): Leg {
  let best = branches[0]!;
  let most = -Infinity;
  for (const b of branches) {
    const u = firstStep(b);
    const leads = u.x * (junction.x - rider.x) + u.y * (junction.y - rider.y);
    if (leads > most) {
      most = leads;
      best = b;
    }
  }
  return best;
}

/**
 * The branches at the junction a leg ends at. A chariot does not turn back on its rail.
 * - From the outer circle: on round the outer circle, or the spoke inward.
 * - From a spoke outward: the outer circle with the clock, or against it.
 * - From a spoke inward: the inner circle with the clock, or against it.
 * - From the inner circle: the spoke out.
 * PICK (l.199 "up to `chariot.tilt_open_s` = 2.0 s a visit, then it takes the next spoke out"; l.198 "At
 * each junction it takes the branch that leads away from the knight" names no branches of the inner rail):
 * a visit to the inner rail is one quarter of it. At the first spoke it comes to it rides out, wherever the
 * knight is: at Walk the quarter is ridden within the card's time, and a chariot that rode on round the
 * inner circle would ride a whole quarter more, closed and at Walk, before the "next spoke".
 */
function allBranchesAt(leg: Leg, point: number): Leg[] {
  if (leg.rail === 'outer') return [{ rail: 'outer', at: point, way: leg.way }, { rail: 'spoke', at: point, way: -1 }];
  if (leg.rail === 'inner') return [{ rail: 'spoke', at: point, way: 1 }];
  const rail = leg.way > 0 ? 'outer' : 'inner';
  return [{ rail, at: point, way: 1 }, { rail, at: point, way: -1 }];
}

/**
 * The branches at the junction a leg ends at that are laid (l.27: "a rail stretch that would cross a pillar
 * is not drawn, and the chariot takes the other branch at the junction before it").
 * PICK (l.27 names "the other branch" and no rule for a junction none of whose branches is laid; l.199 "the
 * next spoke out" names no rule for a spoke that is not laid): from the inner circle whose spoke out is not
 * laid it rides on round the inner circle to the next one; and where no branch at all is laid it turns back
 * on the stretch it came by, the one way that keeps it on the rails (l.201).
 */
function branchesAt(leg: Leg, point: number, open: (leg: Leg) => boolean): Leg[] {
  const branches = allBranchesAt(leg, point).filter(open);
  if (branches.length > 0) return branches;
  const on: Leg = { rail: 'inner', at: point, way: leg.way };
  if (leg.rail === 'inner' && open(on)) return [on];
  return [leg.rail === 'spoke' ? { rail: 'spoke', at: leg.at, way: -leg.way } : { rail: leg.rail, at: point, way: -leg.way }];
}

/** The quarter of its circle a leg of a circle rides: the compass point the quarter begins at, with the clock. */
function quarterOf(leg: Leg): number {
  return leg.way > 0 ? wrap(leg.at) : wrap(leg.at - 1);
}

/**
 * True where a quarter of a circle of the rails is clear of every solid for a body of radius `r`: no place
 * of the quarter is one the body cannot stand on (the contract's solidGap under nought, as placeFree reads
 * it). Reckoned, not sampled: the place of a quarter nearest a solid's spine is one of its two ends, the
 * place on the way from the ring's middle to an end of the spine or to the spine's place nearest the middle,
 * or a place the spine crosses the circle at.
 */
function quarterClear(ring: Ring, radius: number, quarter: number, solids: readonly Solid[], r: number): boolean {
  const a = outOf(quarter);
  const b = outOf(quarter + 1);
  for (const solid of solids) {
    const shape = solid.shape;
    const hx = shape.kind === 'capsule' ? shape.hx : 0;
    const hy = shape.kind === 'capsule' ? shape.hy : 0;
    // The spine's two ends, from the ring's middle.
    const ax = shape.x - hx - ring.x;
    const ay = shape.y - hy - ring.y;
    const dx = hx + hx;
    const dy = hy + hy;
    const in_ = (x: number, y: number): boolean => x * a.x + y * a.y >= 0 && x * b.x + y * b.y >= 0;
    const held = (x: number, y: number): boolean => solidGap(shape, ring.x + x, ring.y + y, r) < 0;
    if (held(a.x * radius, a.y * radius) || held(b.x * radius, b.y * radius)) return false;
    const length2 = dx * dx + dy * dy;
    const nearest = length2 > 0 ? Math.min(1, Math.max(0, -(ax * dx + ay * dy) / length2)) : 0;
    for (const t of [0, 1, nearest]) {
      const x = ax + dx * t;
      const y = ay + dy * t;
      const far = dist({ x, y }, { x: 0, y: 0 });
      if (!(far > 0) || !in_(x, y)) continue;
      if (held((x / far) * radius, (y / far) * radius)) return false;
    }
    if (!(length2 > 0)) continue;
    // Where the spine crosses the circle: (a + d t) is `radius` from the middle.
    const half = ax * dx + ay * dy;
    const disc = half * half - length2 * (ax * ax + ay * ay - radius * radius);
    if (disc < 0) continue;
    const root = Math.sqrt(disc);
    for (const sign of [-1, 1]) {
      const t = (-half + sign * root) / length2;
      if (t >= 0 && t <= 1 && in_(ax + dx * t, ay + dy * t)) return false;
    }
  }
  return true;
}

/**
 * l.27: true where the stretch of rail a leg rides is laid: no solid that stands crosses it.
 * PICK (l.27 says "a rail stretch that would cross a pillar" of the rail's line; the chariot is wider than
 * the line and "never leaves the rails", l.201): a stretch is one whole leg, junction to junction, and it
 * is laid where the chariot's body rides the whole of it clear of every solid that stands, so a pillar
 * beside the line that the body would not pass takes the stretch as one on the line does.
 */
export function laid(ring: Ring, rails: { outer: number; inner: number }, solids: readonly Solid[], r: number, leg: Leg): boolean {
  if (solids.length === 0) return true;
  if (leg.rail !== 'spoke') return quarterClear(ring, radiusOf(rails, leg), quarterOf(leg), solids, r);
  const o = outOf(leg.at);
  return firstHit(solids, ring.x + o.x * rails.inner, ring.y + o.y * rails.inner, ring.x + o.x * rails.outer, ring.y + o.y * rails.outer, r) === null;
}

/**
 * The nearest place of the rails to a place off them, and the leg it lies on, ridden the way that leads
 * away from the knight.
 * PICK (l.194 "rolls back to the nearest rail" names no rule between two rails as near): the outer circle
 * before the inner, a circle before a spoke, the spokes from north round with the clock.
 */
function nearest(ring: Ring, rails: { outer: number; inner: number }, p: Vec, rider: Vec, open: (leg: Leg) => boolean): { x: number; y: number; leg: Leg } | null {
  const aim = angleTo(ring, p, NORTH);
  const u = unitOf(aim);
  const out = dist(p, ring);
  const quarter = aimOf(1) - aimOf(0);
  let turn = lean(aim - NORTH) * CLOCKWISE;
  if (turn < 0) turn += quarter * POINTS;
  const behind = Math.min(POINTS - 1, Math.floor(turn / quarter));
  const onPoint = turn - behind * quarter <= SAME;
  let best: { x: number; y: number; leg: Leg } | null = null;
  let least = Infinity;
  const offer = (x: number, y: number, all: Leg[]): void => {
    // l.27: a stretch that is not laid is no rail to roll back to.
    const legs = all.filter(open);
    if (legs.length === 0) return;
    const far = dist(p, { x, y });
    // As near as one offered before it, to the rounding of a length: the one before stands.
    if (far >= least - SAME) return;
    least = far;
    best = { x: x + 0, y: y + 0, leg: away({ x, y }, rider, legs) };
  };
  for (const rail of ['outer', 'inner'] as const) {
    const r = rail === 'outer' ? rails.outer : rails.inner;
    const x = ring.x + u.x * r;
    const y = ring.y + u.y * r;
    // With the clock from the point behind it; against the clock from the point ahead of it (the one it is on, on a point).
    offer(x, y, [{ rail, at: behind, way: 1 }, { rail, at: wrap(onPoint ? behind : behind + 1), way: -1 }]);
  }
  for (let point = 0; point < POINTS; point++) {
    const o = outOf(point);
    const r = Math.min(rails.outer, Math.max(rails.inner, (p.x - ring.x) * o.x + (p.y - ring.y) * o.y));
    if (!(out > 0) && point > 0) continue;
    offer(ring.x + o.x * r, ring.y + o.y * r, [{ rail: 'spoke', at: point, way: 1 }, { rail: 'spoke', at: point, way: -1 }]);
  }
  // l.27: the quarter it lies by may not be laid. The other quarters of the two circles are nearest at their
  // ends, the junctions: offered last, so that where every stretch is laid none of them is ever taken (the
  // place offered first on the same circle is as near or nearer).
  for (const rail of ['outer', 'inner'] as const) {
    const r = rail === 'outer' ? rails.outer : rails.inner;
    for (let point = 0; point < POINTS; point++) {
      const o = outOf(point);
      offer(ring.x + o.x * r, ring.y + o.y * r, [{ rail, at: point, way: 1 }, { rail, at: point, way: -1 }]);
    }
  }
  return best;
}

/** True when a place lies on the rail of a leg. */
function onLeg(ring: Ring, rails: { outer: number; inner: number }, leg: Leg, p: Vec): boolean {
  const out = dist(p, ring);
  if (leg.rail !== 'spoke') return Math.abs(out - radiusOf(rails, leg)) <= SAME;
  const o = outOf(leg.at);
  const r = (p.x - ring.x) * o.x + (p.y - ring.y) * o.y;
  return Math.abs(out - r) <= SAME && r >= rails.inner - SAME && r <= rails.outer + SAME;
}

/** Distance in the next warning window. Today's stride has already consumed a burst tick.
 * Use the leg just entered, not the pace that carried the wheels into the junction. */
function glintDistance(ctx: Ctx, fight: BossFight, leg: Leg, land: number, ticks: number): number {
  if (leg.rail === 'inner') {
    return ctx.data.number('speed_walk') * ctx.data.number('knight_ride_speed_L_s') * ticks / ctx.data.stepHz;
  }
  const kit = runnerKit(ctx.data, land);
  const run = runnerOwn(fight);
  const until = ctx.ticks(kit.burstEveryS) - run.sinceBurst;
  const sprint = Math.min(ticks, Math.max(0, run.burstLeft - 1)) +
    Math.min(ctx.ticks(kit.burstS), Math.max(0, ticks - until + 1));
  return (kit.runLs * (ticks - sprint) + kit.sprintLs * sprint) / ctx.data.stepHz;
}

/** It is off the rails: it holds no leg and no glint, and its visit to the inner rail is over. */
function leave(own: RailsOwn): void {
  own.on = false;
  own.leg = null;
  own.glint = null;
  delete own.glintReach;
  own.visit = 0;
  own.up = false;
}

/** True while it rides the inner rail within the card's time of a visit (l.199). */
function tipped(ctx: Ctx, own: RailsOwn): boolean {
  return own.leg !== null && own.leg.rail === 'inner' && own.visit <= ctx.ticks(ctx.data.number('chariot.tilt_open_s'));
}

/** Rails, for the Runner's role: `runner(frame, [rails()])`. */
export function rails(): Signature<RunnerSeams> {
  return {
    land: 8,
    role: 'Runner',
    name: NAME,
    key: RAILS_KEY,
    seams: {
      begin(_state, _ctx, fight) {
        const own: RailsOwn & Record<string, Json> = { on: false, leg: null, glint: null, visit: 0, up: false };
        laySignOwn(fight, RAILS_KEY, own);
      },

      /**
       * The clank of its entry (game-plan/sound/cues.tsv, B403: "Entry key 4, and each time it rolls back
       * onto a rail after Leap the Rail"; the map of the shared entry sound, game-plan/sound/coverage.tsv:
       * "Treasury Chariot (LA8) with rail_clank at entry key 4 (line 184)"): said once under the cue's own
       * id for this body, on the first tick of the key its row names; both forms'. No rail is entered and
       * no leg taken by it: the state of the rails is `begin`'s and `stride`'s, as before.
       */
      entry(state, ctx, fight, body) {
        if (entryKeyBegins(ctx, RAIL_CLANK, state.clock.tick, runnerOwn(fight).from)) sayMoment(ctx, body, RAIL_CLANK);
      },

      /**
       * Never (l.201): "the chariot never leaves the rails except in Leap the Rail ... and when it runs for
       * the gate". On a tick it does not flee it stands or is carried by the role: a chariot that stands on
       * its rail through a tell or an opening keeps its leg and its glint; one the role has carried off its
       * leg holds none.
       */
      halt(state, ctx, fight) {
        const own = railsOwn(fight);
        // LR32: the gate replaces the promised junction before the first exit stride.
        if (runnerOwn(fight).phase === 'gate') return leave(own);
        const numbers = railsOf(ctx);
        const ring = fight.ring;
        const body = state.enemies.find((e) => e.id === fight.enemyId);
        if (numbers === null || !ring || !body || !own.on || own.leg === null) return;
        if (!onLeg(ring, numbers, own.leg, body.pos)) leave(own);
      },

      /**
       * Happens (l.199): on the inner rail it slows to Walk. R3 (l.194): it rolls back to the nearest rail
       * at Walk. Else the kit's Run and its Sprint bursts (l.198).
       * PICK (l.198 "drives only on the rails" names no way onto them at the fight's first tick, where the
       * Runner stands by the gate it came in at): it rolls to the nearest rail at Walk then as well.
       */
      pace(_state, ctx, fight, body) {
        // The gate run keeps the Runner's bursts, not the Walk back to a rail after R3.
        if (runnerOwn(fight).phase === 'gate') return null;
        const own = railsOwn(fight);
        const numbers = railsOf(ctx);
        const ring = fight.ring;
        if (numbers === null || !ring) return null;
        // On its leg of the outer circle or of a spoke: the kit's pace. The stride after this finds it off its leg as this does.
        if (own.on && own.leg !== null && own.leg.rail !== 'inner' && onLeg(ring, numbers, own.leg, body.pos)) return null;
        return ctx.data.number('speed_walk') * ctx.data.number('knight_ride_speed_L_s');
      },

      /**
       * Sees (l.198) and Never (l.201): one stride along the rails. At a junction it takes the branch the
       * glint showed, and rides the rest of the stride along it.
       * PICK (l.198 "One second before each junction" with a pace that a burst or a slow changes): the glint
       * is lit on the first tick the way left to the junction is no more than it rides in
       * `chariot.glint_s` including scheduled bursts at the current slow; a shorter leg lights on entry. The branch
       * is chosen then, against where the knight is then, and never again ("the glint never lies").
       */
      stride(state, ctx, fight, body, from, stride) {
        const own = railsOwn(fight);
        const numbers = railsOf(ctx);
        const ring = fight.ring;
        if (numbers === null || !ring) return null;
        const rider = state.rider.pos;
        let p: Vec = { x: from.x, y: from.y };
        let left = stride;
        let head = from.head;
        // l.27: the stretches that are laid, among the solids that stand on this tick.
        const footing = footingOf(state);
        const open = (l: Leg): boolean => laid(ring, numbers, footing.solids, body.radius, l);
        // The role carried it off its leg (a Leap the Rail, the fight's first tick): it is off the rails. So
        // it is on a stretch that is laid no more (a solid raised across it since it came onto it).
        if (own.on && own.leg !== null && (!onLeg(ring, numbers, own.leg, p) || !open(own.leg))) leave(own);
        let leg: Leg;
        if (!own.on || own.leg === null) {
          // Back to the nearest rail (l.194).
          const to = nearest(ring, numbers, p, rider, open);
          // PICK (l.27 names no ring whose every stretch a pillar crosses): with no rail laid there is none
          // to drive on, and the Runner is left to the role's own flight, as on a data set with no rails.
          if (to === null) return null;
          const far = dist(p, to);
          if (far > left + SAME) {
            head = angleTo(p, to, from.head);
            const u = unitOf(head);
            const wish = { x: p.x + u.x * left + 0, y: p.y + u.y * left + 0 };
            // A solid on its way to the rail is rounded as the role rounds one (role.ts, roundSolids: with
            // none felt the answer is the wish itself, bit for bit), the turn it keeps riding with the flight.
            const round = from.round ? { of: from.round.of, turn: from.round.turn, turned: from.round.turned } : noRound();
            const at = roundSolids(footing, ring, body.radius, p, wish, far, round);
            if (at === wish) return { x: wish.x, y: wish.y, head: head + 0, turn: from.turn, wall: false, round };
            return { x: at.x + 0, y: at.y + 0, head: angleTo(p, at, head) + 0, turn: from.turn, wall: false, round };
          }
          p = { x: to.x, y: to.y };
          left = Math.max(0, left - far);
          leg = to.leg;
          own.on = true;
        } else {
          leg = own.leg;
        }
        // Along the rails, over as many junctions as the stride reaches: never more than the rails have.
        for (let hops = 0; hops <= POINTS; hops++) {
          const way = leftOn(ring, numbers, leg, p);
          if (left < way - SAME) {
            const at = along(ring, numbers, leg, p, left);
            p = { x: at.x, y: at.y };
            head = at.head;
            break;
          }
          const end = endOf(ring, numbers, leg);
          const next: Leg = own.glint ?? away(end, rider, branchesAt(leg, end.point, open));
          // A visit to the inner rail begins and ends at a junction (l.199 "a visit"). It goes on where the
          // chariot rides on along the inner rail (l.27: its spoke out is not laid), its time not begun anew.
          if (!(leg.rail === 'inner' && next.rail === 'inner')) {
            own.visit = 0;
            own.up = false;
          }
          p = { x: end.x, y: end.y };
          left = Math.max(0, left - way);
          leg = next;
          own.glint = null;
          delete own.glintReach;
        }
        own.leg = leg;
        if (leg.rail === 'inner') own.visit += 1;
        // The glint (l.198).
        if (own.glint === null && leftOn(ring, numbers, leg, p) <=
            glintDistance(ctx, fight, leg, state.meta.level.land, ctx.ticks(numbers.glintS)) * body.slowMult + SAME) {
          const end = endOf(ring, numbers, leg);
          own.glintReach = dist(p, end);
          own.glint = away(end, rider, branchesAt(leg, end.point, open));
          // "junction_glint; warning (tell) of Rails" (the cue B404): the tick the glint is lit. The glint is
          // no hazard, so the tell is said here, with no hazard and no class (it hurts nothing), at the
          // junction it runs from.
          sayBeat(ctx, body, NAME, 'none', 'tell', end);
        }
        return { x: p.x + 0, y: p.y + 0, head: head + 0, turn: leg.rail === 'spoke' ? from.turn : leg.way, wall: false };
      },

      /** Happens (l.199): tipped up on one wheel, open, while it rides the inner rail, up to `chariot.tilt_open_s` a visit. */
      tips(_state, ctx, fight, body) {
        const own = railsOwn(fight);
        const up = tipped(ctx, own);
        // "chariot_tilt_screech ... key pose 2 of Rails: it reaches the inner curve and the outer wheel
        // lifts" (the cue B406): the first tick of a visit the role is told it tips. The role asks while
        // it flees with no attack under way, so a chariot that came onto the inner rail in a tell screeches
        // when the wheel lifts, after it, and one whose time ran out in the tell not at all.
        if (up && !own.up) sayMoment(ctx, body, 'B406');
        own.up = up;
        return up;
      },

      /**
       * PICK (l.199 "open ... for as long as it stays on the inner rail" against a rest that ends there):
       * its rest does not end while it rides tipped, so the loop's next attack is not looked for before the
       * wheel is down.
       */
      holds(_state, ctx, fight) {
        return tipped(ctx, railsOwn(fight));
      },
    },
  };
}
