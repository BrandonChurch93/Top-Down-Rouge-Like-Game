// Between the Stilts in a ridden game (OWED O263; the card, game-plan/boss-cards/LA7-gloaming-glade.md l.166:
// "While the stilts are planted wide the Herald's body gives no shove ... and the stilts are thin posts that
// do not block the knight"; l.167 "ride straight under it between the stilts").
//
// The real loop (src/sim/loop/) with every real module of the registry, the rider's and the boss's too: no
// role and no signature is handed in by the test, and the knight is moved by his inputs alone. The level is
// the data's first whose fight is the Warlord's in land 7, in each form (role-helpers.ts, fightOf). The hand
// of the measure, as tests/sim/boss/warlord-ride.ts has it: the knight starts as a first ride starts, the
// wave's clock is put one tick before the Herald's fight and the fights before it are marked done, and his
// health is filled before every tick (he rides in among the guards: whether he lives there is not asked).
// No number of the game is typed here.
import { describe, expect, it, vi } from 'vitest';
import { BETWEEN_THE_STILTS_KEY, stiltsOwn } from '../../../src/sim/boss/warlord-la7';
import { placeFree, solidsOf, stepSeconds, stopsGround, ticksOf } from '../../../src/sim/contract/index';
import type { Enemy, State } from '../../../src/sim/contract/index';
import { STEER_GRID, buildModules, createSim } from '../../../src/sim/index';
import { phasing } from '../../../src/sim/rider/index';
import type { InputBody } from '../../../src/sim/index';
import { BED_SEEDS, EveryTickRider, data, start } from '../integration/bed';
import type { BedRider } from '../integration/bed';
import { fightOf } from './role-helpers';

/** The time limit of a test of this file, in the machine's milliseconds: it rides the real loop with every real module (the lead's rule of Dec 4, 2026, 1:22 AM MT: at least 240,000 for such a test); no number of the game. */
const REAL_RIDE_MS = 240_000;
vi.setConfig({ testTimeout: REAL_RIDE_MS });

const LAND = 7;
/**
 * The longest a ride of this file may take on a loaded machine, in ms: a limit of the test, a number of its
 * own (the lead's rule 1 of Dec 4, 2026, 1:22 AM MT: at least 240,000 for a test that rides the real loop).
 */
const LONG = 240_000;
const far = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.sqrt((a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y));

/** A length under which two places are one to this file's reading: a slack of the test, no number of the game. */
const HAIR = 1e-6;

/**
 * A rider who does what the card's "Can do" says: he rides at the Herald, and while its stilts are planted
 * wide he rides straight on over the line between its feet, to the side he did not come from.
 */
class UnderTheHerald implements BedRider {
  /** The side of the feet's line he rides for while they are planted; 0 while they are not. */
  private toSide = 0;

  /** `under` false is the other rider, the control: he rides at the Herald as well, and away from it for as long as its stilts are planted. */
  constructor(private readonly bed: BedRider, private readonly under = true) {}

  inputs(state: State): InputBody[] {
    const fight = state.boss;
    if (state.run.overlay !== null || fight === null || fight.stage !== 'fight' || fight.own[BETWEEN_THE_STILTS_KEY] === undefined) return this.bed.inputs(state);
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) return this.bed.inputs(state);
    const own = stiltsOwn(fight);
    const at = state.rider.pos;
    let to = body.pos;
    if (own.wide && !this.under) {
      // The other rider: away from it for as long as they are planted.
      to = { x: at.x + (at.x - body.pos.x), y: at.y + (at.y - body.pos.y) };
    } else if (own.wide) {
      // Across the line of the feet, through its middle.
      const along = { x: own.x1 - own.x0, y: own.y1 - own.y0 };
      const gap = far(along, { x: 0, y: 0 });
      const across = { x: -along.y / gap, y: along.x / gap };
      const mid = { x: (own.x0 + own.x1) / 2, y: (own.y0 + own.y1) / 2 };
      const side = (at.x - mid.x) * across.x + (at.y - mid.y) * across.y;
      if (this.toSide === 0) this.toSide = side > 0 ? -1 : 1;
      to = { x: mid.x + across.x * this.toSide * gap, y: mid.y + across.y * this.toSide * gap };
    } else {
      this.toSide = 0;
    }
    const d = far(to, at);
    if (d <= 0) return [];
    // `+ 0`: no minus zero goes into an input (as the bed's riders have it).
    return [{ type: 'steer', x: Math.round(((to.x - at.x) / d) * STEER_GRID) + 0, y: Math.round(((to.y - at.y) / d) * STEER_GRID) + 0 }];
  }
}

interface Ride {
  level: string;
  /** The times the stilts were planted wide in the ride. */
  planted: number;
  /** The topples earned: how far his middle was from the Herald's on that tick, in L; whether the Herald stood open; whether his grace ran. */
  topples: { away: number; open: boolean; grace: boolean }[];
  /**
   * HIS steps deeper into the Herald's body circle (`stepOf`: his circle over the circle the body stood on
   * before the step, and nearer its middle than he stood before it), by what stood then: the stilts planted
   * wide and no grace of a hit running; a grace running (BALANCE-feel.md l.251 frees him of every body);
   * neither.
   */
  into: { wide: number; grace: number; neither: number };
  /**
   * The body's own strides at him (`stepOf`: the body's step laid its circle over the place he stood on, or
   * deeper over it), stilts not planted wide and no grace running: no step of his, counted beside his and
   * printed (the lead's ruling of Dec 7, 2026, 5:49 AM MT).
   */
  strides: number;
  /**
   * The standing knight, a measure and no check (no line of the plan says how deep or how long a walking
   * body may stand over a knight: ENEMIES-bosses.md l.128 speaks of walking into a RESTING boss, BALANCE-feel.md
   * l.250 of the slide): the times a stride of the body laid its circle over him from the rim or from clear
   * of it; the deepest he then stood inside the rim, in L; the most ticks running before he was on the rim
   * or clear again (or the stilts were planted, or a grace ran).
   */
  stood: { times: number; deepestL: number; longestTicks: number };
  /**
   * THE CARRY (the lead's bound of Dec 7, 2026, 7:55 AM MT; `beyondStride`): on the strides of the body at
   * him after which he stood inside its rim, stilts not planted wide and no grace running, where a stride of
   * the body began that overlap (the footing of `stood`; `beyondShed` has the reading): how many stood in
   * the open and were asked the bound; how many stood at the ring's wall or at a solid (`inTheOpen`), where
   * kit/addenda/008-a-boss-over-the-knight.md answers and the bound is not asked; the most he stood deeper
   * inside the rim than the body moved on that same step, in L, over the strides asked (0 where never deeper).
   */
  carry: { asked: number; atWall: number; beyondL: number };
  /**
   * THE OVERLAP NO STRIDE BEGAN, counted apart from the carry (found by floor reader 5 and the enemies'
   * builder, Dec 11, 2026, in the stronger form on seed 20261202 over a head whose guards walk another way:
   * a guard's touch starts a grace, he rides into the body under it, BALANCE-feel.md l.251, and the grace
   * ends with him deep inside the rim). The ticks, stilts not planted wide and no grace running, after which
   * he stood inside the rim where he stood inside it before the step already and no standing of a stride
   * ran; the deepest he then stood inside the rim, in L; how many of those ticks stood in the open and were
   * asked the built pace (`beyondShed`); how many stood at the ring's wall or at a solid (`inTheOpen`), where
   * kit/addenda/008-a-boss-over-the-knight.md answers; the most he stood deeper after a tick asked than the
   * pace leaves, in L (0 where never deeper).
   */
  left: { ticks: number; deepestL: number; asked: number; atWall: number; slowL: number };
  /** The ticks he stood on its rim (his circle touching its), stilts not planted and no grace running. */
  onRim: number;
  /** The Herald's body circle, in L. */
  bodyR: number;
}

type Place = { x: number; y: number };
/**
 * Whose step a tick was, read against the places of BEFORE the step (the lead's ruling of Dec 7, 2026,
 * 5:49 AM MT, on J2's finding: the Herald steps back toward its banner over a knight who stands on its rim,
 * and the distance between them falls with no step of his).
 * his: he ended inside the circle the body stood on before the step (`rim`: the two radii), and nearer its
 * middle than he stood before the step.
 * bodys: the body ended with its circle over the place he stood on before the step, and nearer that place
 * than it stood before the step.
 */
function stepOf(riderWas: Place, riderNow: Place, bodyWas: Place, bodyNow: Place, rim: number): { his: boolean; bodys: boolean } {
  const hisNow = far(riderNow, bodyWas);
  const bodysNow = far(riderWas, bodyNow);
  return {
    his: hisNow < rim - HAIR && hisNow < far(riderWas, bodyWas) - HAIR,
    bodys: bodysNow < rim - HAIR && bodysNow < far(riderWas, bodyWas) - HAIR,
  };
}

/**
 * How much deeper inside the body's rim he stands after a step than the body moved on that same step, in L
 * (under 0 where he stands less deep than the stride).
 * PICK (the lead's, his ruling of Dec 7, 2026, 7:55 AM MT, a working bound; the plan gives the case no
 * number): in the open, on a step where the body strides at him, he stands inside the body's circle after
 * that step by no more than the length the body moved on that same step, plus this file's HAIR. It follows
 * from the built rule and from no guess: game-plan/ENEMIES-bosses.md l.128 "Walking into a resting boss
 * gives a soft shove, no damage"; game-plan/BALANCE-feel.md l.250 "Giant, Boss, and Lord bodies are
 * solid-slide (tangent slide at full tangent speed, zero hard pin)"; src/sim/rider/index.ts, shoveOff's
 * PICK of Dec 2, 2026, 9:45 PM MT: "a body that walks onto him carries him at its front and never stands
 * over him". The shove of a tick brings him to the rim after his own step; the body's step of that tick is
 * all that can lie over him at its end. To undo: take the check on `carry.beyondL` out; the print stays.
 */
function beyondStride(riderNow: Place, bodyWas: Place, bodyNow: Place, rim: number): number {
  return rim - far(riderNow, bodyNow) - far(bodyNow, bodyWas);
}

/**
 * How much deeper inside the body's rim he stands after a tick than the shove's pace leaves of an overlap he
 * stood in before it, in L (under 0 where he stands less deep): what he stands inside the rim after the
 * step, less the length the body moved on that step, less what is left of what he stood inside the rim
 * before the step when `paceL`, the tick's share of the soft pace, is taken from it.
 * PICK (the lead's bound, `beyondStride`, has the shove of a tick bring him to the rim; the built rule
 * brings him a pace nearer it and no more where he stands deeper than a pace: src/sim/rider/index.ts,
 * shoveOff's own words of Dec 2, 2026, 9:45 PM MT, "each tick by the smaller of the overlap and the tick's
 * share of a pace; the pace is the larger of enemy_sep_push_L_s (the plan's one soft pace, BALANCE-feel.md
 * l.248) and the body's own speed toward him on that tick"; game-plan/BALANCE-feel.md l.251, "the knight
 * phases freely through enemy bodies", lets him deep into the body under a hit's grace and gives the way
 * out no pace): the carry's bound is asked of an overlap a stride of the body began, from the rim or from
 * clear of it, and while that standing runs, the footing of `stood`; an overlap he stood in before the
 * step with no such standing running, which a grace or the planted stilts left, is asked the built pace
 * here instead, and counted apart (`left`). The enemies' builder's reading of Dec 11, 2026, 1:57 PM MT,
 * taken here; the bound's footing is the lead's to rule. To undo: `began` out of the ride's loop, so that
 * every stride is asked `beyondStride` again, and the check on `left.slowL` out; the print stays.
 */
function beyondShed(riderWas: Place, riderNow: Place, bodyWas: Place, bodyNow: Place, rim: number, paceL: number): number {
  return rim - far(riderNow, bodyNow) - far(bodyNow, bodyWas) - Math.max(0, rim - far(riderWas, bodyWas) - paceL);
}

/** A ride's measure of the overlap no stride began, in words. */
const leftSaid = (r: { left: { ticks: number; deepestL: number; asked: number; atWall: number; slowL: number } }): string => `ticks inside the rim with no stride's standing ${r.left.ticks}; deepest inside the rim ${r.left.deepestL} L; ticks asked the built pace in the open ${r.left.asked}, at a wall or a solid ${r.left.atWall}; deepest beyond what the pace leaves ${r.left.slowL} L`;

/**
 * IN THE OPEN, or at a wall or a solid: told by the places alone, and not by the shove (a test of the shove
 * may not ask the shove where it is free). The place the shove straight out would bring him to, on the
 * body's rim on the line from the body's middle through him, is free for his circle: inside the fight's
 * locked ring by his radius (the rider's holdInRing), inside the level's ground by his radius where it has
 * a bound (holdInWalls), and clear of every solid near it that stops a body on the ground (the field's
 * solidsNear, or the state's list where the field has none; solids.ts, placeFree). Where it is not, a wall
 * or a solid stops the shove: there kit/addenda/008-a-boss-over-the-knight.md answers (rule 1: the part it
 * cannot push goes sideways round the body) and the lead's bound is not asked.
 */
function inTheOpen(sim: ReturnType<typeof createSim>, body: Enemy, rim: number, riderR: number): boolean {
  const state = sim.state;
  const him = state.rider.pos;
  const away = far(him, body.pos);
  if (away <= HAIR) return false;
  const out = { x: body.pos.x + ((him.x - body.pos.x) / away) * rim, y: body.pos.y + ((him.y - body.pos.y) / away) * rim };
  const ring = state.boss === null ? null : state.boss.ring;
  if (ring !== null && ring.locked && far(out, ring) > ring.r - riderR + HAIR) return false;
  const ground = state.field.bounds;
  if (ground !== undefined) {
    if (ground.x0 !== null && out.x < ground.x0 + riderR - HAIR) return false;
    if (ground.x1 !== null && out.x > ground.x1 - riderR + HAIR) return false;
    if (ground.y0 !== null && out.y < ground.y0 + riderR - HAIR) return false;
    if (ground.y1 !== null && out.y > ground.y1 - riderR + HAIR) return false;
  }
  const near = sim.modules.field.solidsNear?.(state, sim.ctx, out, riderR) ?? solidsOf(state);
  return placeFree(near.filter((solid) => stopsGround(solid)), out.x, out.y, riderR, -HAIR);
}

/** The topples a ride is ridden to: a count of the test, no number of the game. */
const TOPPLES = 3;

/** A ridden fight of the Herald, to `plantings` plantings of its stilts or, where none is given, to TOPPLES topples; a level's length of fight at the most. */
function ride(strong: boolean, seed: number, under: boolean, plantings?: number): Ride {
  const where = fightOf('Warlord', strong, LAND);
  const row = data.level(where.level);
  const who = where.fight;
  const sim = createSim({ ...start, level: where.level, firstRun: false }, seed, 'computer', buildModules());
  const state = sim.state;
  state.fightsDone = row.fights.map((_, i) => i).filter((i) => i < who);
  state.clock.wave = ticksOf(row.fights[who]!.atS) - 1;
  const rider = new UnderTheHerald(new EveryTickRider(seed), under);
  const out: Ride = { level: where.level, planted: 0, topples: [], into: { wide: 0, grace: 0, neither: 0 }, strides: 0, stood: { times: 0, deepestL: 0, longestTicks: 0 }, carry: { asked: 0, atWall: 0, beyondL: 0 }, left: { ticks: 0, deepestL: 0, asked: 0, atWall: 0, slowL: 0 }, onRim: 0, bodyR: 0 };
  // The guard of the ride: as long as the level's waves last, a length of the data.
  const cap = ticksOf(row.lengthS);
  const riderR = data.number('rider_body_radius_L');
  // The tick's share of the plan's one soft pace, in L (BALANCE-feel.md l.248; the rider's shoveOff).
  const paceL = data.number('enemy_sep_push_L_s') * stepSeconds();
  let fought = 0;
  let wasWide = false;
  let wasDown = false;
  // The ticks running he has stood inside the rim since a stride of the body laid its circle over him; 0 while none runs.
  let standing = 0;
  // The steps of the gate (a reward's pause is a step and no tick): twice the ride's ticks at the most, as the bed.
  for (let steps = 0; state.run.end === null && fought < cap && steps < 4 * cap; steps++) {
    state.rider.hp = state.rider.maxHp;
    const tick = state.clock.tick;
    // The places of before the step: his, and the body's where the Herald stands in the fight already.
    const riderWas = { ...state.rider.pos };
    const fightWas = state.boss;
    const stoodBody = fightWas === null ? undefined : state.enemies.find((e) => e.id === fightWas.enemyId && !e.gone);
    const bodyWas = stoodBody === undefined ? null : { ...stoodBody.pos };
    const events = sim.step(rider.inputs(state)).events;
    if (events.some((e) => e.type === 'bossKilled' && e.fight === who)) break;
    const fight = state.boss;
    if (fight === null || fight.fight !== who || fight.stage !== 'fight' || fight.own[BETWEEN_THE_STILTS_KEY] === undefined) continue;
    const body = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
    if (body === undefined) continue;
    if (state.clock.tick !== tick) fought += 1;
    const own = stiltsOwn(fight);
    const away = far(state.rider.pos, body.pos);
    const rim = body.radius + riderR;
    const grace = phasing(state);
    out.bodyR = body.radius;
    if (own.wide && !wasWide) out.planted += 1;
    const step = bodyWas === null ? { his: false, bodys: false } : stepOf(riderWas, state.rider.pos, bodyWas, body.pos, rim);
    if (step.his) {
      // The stilts are drawn in on the tick of the topple: the step that earned it was taken while they stood.
      if (own.wide || wasWide) { if (!grace) out.into.wide += 1; }
      else if (grace) out.into.grace += 1;
      else out.into.neither += 1;
    }
    const bare = !own.wide && !wasWide && !grace;
    if (step.bodys && bare) out.strides += 1;
    // He stood at the rim or clear of it before the step.
    const fromRim = bodyWas !== null && far(riderWas, bodyWas) >= rim - HAIR;
    // An overlap a stride of the body began: one whose standing runs, or this step's own (`beyondShed`).
    const began = standing > 0 || (step.bodys && fromRim);
    // The carry: asked of a stride after which he stands inside the rim, where he stands in the open.
    if (step.bodys && began && bare && bodyWas !== null && away < rim - HAIR) {
      if (inTheOpen(sim, body, rim, riderR)) {
        out.carry.asked += 1;
        out.carry.beyondL = Math.max(out.carry.beyondL, beyondStride(state.rider.pos, bodyWas, body.pos, rim));
      } else out.carry.atWall += 1;
    }
    // The overlap no stride began: he stood inside the rim before the step and stands inside it after, no
    // standing running; asked the built pace where he stands in the open, whether the body strode or not.
    if (!began && !fromRim && bare && bodyWas !== null && away < rim - HAIR) {
      out.left.ticks += 1;
      out.left.deepestL = Math.max(out.left.deepestL, rim - away);
      if (inTheOpen(sim, body, rim, riderR)) {
        out.left.asked += 1;
        out.left.slowL = Math.max(out.left.slowL, beyondShed(riderWas, state.rider.pos, bodyWas, body.pos, rim, paceL));
      } else out.left.atWall += 1;
    }
    // The standing knight: begun by a stride over him from the rim or from clear of it; it runs while he stands inside the rim.
    if (!bare || away >= rim - HAIR) standing = 0;
    else if (standing > 0) standing += 1;
    else if (step.bodys && bodyWas !== null && far(riderWas, bodyWas) >= rim - HAIR) { standing = 1; out.stood.times += 1; }
    if (standing > 0) {
      out.stood.deepestL = Math.max(out.stood.deepestL, rim - away);
      out.stood.longestTicks = Math.max(out.stood.longestTicks, standing);
    }
    if (!own.wide && !grace && Math.abs(away - rim) <= HAIR) out.onRim += 1;
    if (own.down && !wasDown) out.topples.push({ away, open: fight.open, grace });
    wasWide = own.wide;
    wasDown = own.down;
    if (plantings === undefined ? out.topples.length >= TOPPLES : out.planted > plantings) break;
  }
  return out;
}

const RIDES = [false, true].flatMap((strong) => BED_SEEDS.map((seed) => ({ strong, seed, name: `${strong ? 'the stronger form' : 'the plain form'}, seed ${seed}` })));

describe('Between the Stilts in a ridden game of land 7 (l.166, l.167; OWED O263)', () => {
  for (const r of RIDES) {
    it(`${r.name}: the knight rides at the Herald, under it while its stilts are planted wide, and it topples, open; no hit's grace carried him in`, () => {
      const got = ride(r.strong, r.seed, true);
      expect(got.planted).toBeGreaterThan(0);
      // Earned, and again in the loops after: the ride ends at its last.
      expect(got.topples).toHaveLength(TOPPLES);
      expect(got.topples.length).toBeLessThanOrEqual(got.planted);
      for (const t of got.topples) {
        // He was under it: his middle inside its body circle, where a solid body lets no step of his end.
        expect(t.away).toBeLessThan(got.bodyR);
        expect(t.open).toBe(true);
      }
      // "the Herald's body gives no shove ... and the stilts ... do not block the knight": steps deeper into
      // its body with no grace running, and a topple earned so.
      expect(got.into.wide).toBeGreaterThan(0);
      expect(got.topples.some((t) => !t.grace)).toBe(true);
      expect(got.carry.beyondL).toBeLessThanOrEqual(HAIR);
      expect(got.left.slowL).toBeLessThanOrEqual(HAIR);
    }, LONG);

    it(`${r.name}: while the stilts are not planted wide its body stands solid against him: with no grace running he rides onto its rim and no step of his goes deeper`, () => {
      const under = ride(r.strong, r.seed, true);
      expect(under.into.neither).toBe(0);
      expect(under.onRim).toBeGreaterThan(0);
      expect(under.carry.beyondL).toBeLessThanOrEqual(HAIR);
      expect(under.left.slowL).toBeLessThanOrEqual(HAIR);
      // The other rider, who rides at it all the same and away while the stilts are planted, through as many plantings.
      const other = ride(r.strong, r.seed, false, under.planted);
      expect(other.planted).toBeGreaterThan(under.planted);
      expect(other.into.neither).toBe(0);
      expect(other.onRim).toBeGreaterThan(0);
      expect(other.carry.beyondL).toBeLessThanOrEqual(HAIR);
      // An overlap a grace left is shed at the built pace (beyondShed), and printed: another turn of the guards makes another ride.
      expect(other.left.slowL).toBeLessThanOrEqual(HAIR);
      console.info(`READING the overlap no stride began, ${r.name}: the rider under it: ${leftSaid(under)}; the other rider: ${leftSaid(other)}`);
    }, LONG);
  }
});

/**
 * The seeds where the Herald's body strides at a knight who stands on its rim (found by riding seeds 20261202
 * to 20261261 in both forms with both riders on main 82bb6099; BED_SEEDS meet no such stride there): seeds
 * of the test, no number of the game.
 */
const STRIDE_SEEDS = [20261207, 20261252] as const;
/** The parts of the knight's radius a step of the pure cases is: a count of the test, no number of the game. */
const PARTS = 4;
/** A ride's count of the body's strides and its measure of the standing knight, in words. */
const said = (r: Ride): string => `the body's strides at him ${r.strides}; laid over him ${r.stood.times} times; deepest inside the rim ${r.stood.deepestL} L; most ticks running ${r.stood.longestTicks}; strides asked the carry's bound in the open ${r.carry.asked}, at a wall or a solid ${r.carry.atWall}; deepest beyond the body's own stride ${r.carry.beyondL} L`;

describe('Between the Stilts: a stride of the Herald\'s body at a standing knight is no step of his (the lead\'s ruling of Dec 7, 2026, 5:49 AM MT)', () => {
  for (const seed of STRIDE_SEEDS) {
    it(`the plain form, seed ${seed}, the other rider: no step of his goes deeper into its body while the stilts are not planted wide and no grace runs`, () => {
      const under = ride(false, seed, true);
      const other = ride(false, seed, false, under.planted);
      expect(other.planted).toBeGreaterThan(under.planted);
      expect(other.into.neither).toBe(0);
      expect(other.onRim).toBeGreaterThan(0);
      // The lead's bound (beyondStride): in the open the body's stride lies over him by no more than the stride.
      expect(under.carry.beyondL).toBeLessThanOrEqual(HAIR);
      expect(other.carry.beyondL).toBeLessThanOrEqual(HAIR);
      expect(under.left.slowL).toBeLessThanOrEqual(HAIR);
      expect(other.left.slowL).toBeLessThanOrEqual(HAIR);
      // Printed, not held: the rides are the rules' own and another turn of the guards makes another ride.
      console.info(`READING the standing knight, the plain form, seed ${seed}, the other rider: ${said(other)}; ${leftSaid(other)}`);
    }, LONG);
  }

  // The reading itself, on places laid by hand: lengths of the test in the knight's own radius, no number typed.
  const R = data.number('rider_body_radius_L');
  const RIM = R + R;
  const STRIDE = R / PARTS;
  const bodyAt = { x: 0, y: 0 };
  const onRim = { x: RIM, y: 0 };
  it('a body that strides at a knight who stands on its rim: the body\'s stride, no step of his', () => {
    expect(stepOf(onRim, onRim, bodyAt, { x: STRIDE, y: 0 }, RIM)).toEqual({ his: false, bodys: true });
  });
  it('a knight who steps into a body that rests: a step of his, no stride of the body', () => {
    expect(stepOf(onRim, { x: RIM - STRIDE, y: 0 }, bodyAt, bodyAt, RIM)).toEqual({ his: true, bodys: false });
  });
  it('both step at each other: both are counted; neither moves, or each steps away: none', () => {
    expect(stepOf(onRim, { x: RIM - STRIDE, y: 0 }, bodyAt, { x: STRIDE, y: 0 }, RIM)).toEqual({ his: true, bodys: true });
    expect(stepOf(onRim, onRim, bodyAt, bodyAt, RIM)).toEqual({ his: false, bodys: false });
    expect(stepOf(onRim, { x: RIM + STRIDE, y: 0 }, bodyAt, { x: -STRIDE, y: 0 }, RIM)).toEqual({ his: false, bodys: false });
  });
  it('the carry: a body that strides once at a knight on its rim lies over him by its stride and no more; one that strides again with no shove between lies deeper than its stride', () => {
    const once = { x: STRIDE, y: 0 };
    const twice = { x: STRIDE + STRIDE, y: 0 };
    expect(Math.abs(beyondStride(onRim, bodyAt, once, RIM))).toBeLessThanOrEqual(HAIR);
    expect(beyondStride(onRim, once, twice, RIM)).toBeGreaterThan(HAIR);
    // Carried at its front: he is on the rim again before the next stride, and that stride is all that lies over him.
    expect(Math.abs(beyondStride({ x: RIM + STRIDE, y: 0 }, once, twice, RIM))).toBeLessThanOrEqual(HAIR);
  });
  it('the overlap a grace left: a knight deep inside the rim who is brought out by a pace a tick stands no deeper than the pace leaves; one who is not brought out stands deeper by the pace; from the rim the reading is the carry\'s', () => {
    const PACE = STRIDE;
    const deep = { x: RIM - PARTS * PACE, y: 0 };
    const shed = { x: RIM - PARTS * PACE + PACE, y: 0 };
    const once = { x: STRIDE, y: 0 };
    // The body rests: brought out by the pace he stands as deep as the pace leaves; not brought out, deeper by the pace.
    expect(Math.abs(beyondShed(deep, shed, bodyAt, bodyAt, RIM, PACE))).toBeLessThanOrEqual(HAIR);
    expect(Math.abs(beyondShed(deep, deep, bodyAt, bodyAt, RIM, PACE) - PACE)).toBeLessThanOrEqual(HAIR);
    // The body strides at him on the same tick: its stride lies over him besides, and no more.
    expect(Math.abs(beyondShed(deep, shed, bodyAt, once, RIM, PACE))).toBeLessThanOrEqual(HAIR);
    // Less deep than a pace: the shove brings him to the rim, and what is left is nothing.
    const shallow = { x: RIM - PACE / PARTS, y: 0 };
    expect(Math.abs(beyondShed(shallow, onRim, bodyAt, bodyAt, RIM, PACE))).toBeLessThanOrEqual(HAIR);
    // From the rim, where no overlap stood before the step, it is the carry's own reading.
    expect(Math.abs(beyondShed(onRim, onRim, bodyAt, once, RIM, PACE) - beyondStride(onRim, bodyAt, once, RIM))).toBeLessThanOrEqual(HAIR);
  });
  it('a knight who rides at a body from clear of it and stops short of the circle it stood on, while the body strides over him: the body\'s stride alone', () => {
    const clear = { x: RIM + STRIDE + STRIDE, y: 0 };
    const nearer = { x: RIM + STRIDE, y: 0 };
    expect(stepOf(clear, nearer, bodyAt, { x: PARTS * STRIDE, y: 0 }, RIM)).toEqual({ his: false, bodys: true });
  });
});
