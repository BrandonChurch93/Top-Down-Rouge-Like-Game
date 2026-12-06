// THE PACK FLANKER'S SIDES AGAINST A RIDER WHO STANDS, on the real loop (addendum 036, rule 6: "A rule outside
// the weapons that reads `rider.facing` where the plan's words mean the facing reads the way forward"; the
// lead's mail of Dec 5, 2026, 10:44 PM MT and his taking of my picks at 10:57 PM MT: "the Pack Flankers sides
// against a rider who stands read the way forward (rider.dir, or the told side level while rider.faceTold
// stands), a rider who moves gives his velocity as today").
// game-plan/ENEMIES-behaviours.md l.125: "Approach that point from a `flanker_side_offset_L` 0.85 L on the
// side assigned at spawn ... With the rider still, use its last facing to pick sides; within 1.70 L seek the
// attack or continue at Run toward that side." l.129, the Cut-in's When: "after approaching the assigned half
// of the rider's facing line". game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he
// keeps it while standing still."
// Every module is the game's own (buildModules): the knight is steered up the screen by inputs and let stand,
// so the rider's own step writes rider.dir; the side his picture shows stays as the run began it. A made
// case: the Flanker is put by the test, through the enemies' own door, and where a clause asks where a tell
// begins from it is kept at its place and whole by the test (the knight's weapons are the game's and strike
// it). No number of the game is typed: every distance is a card's or a setting's by its name.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, wayForward } from '../../../src/sim/contract/index';
import type { Enemy, InputBody, RunStart, Vec } from '../../../src/sim/contract/index';
import { bodyId } from '../../../src/sim/enemies/index';
import { planNumber } from '../../../src/sim/enemies/plan';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { BED_SEEDS, start } from '../integration/bed';
// The file's time limit is the bed's named one (driver.ts, RIDE_LIMIT_MS: a test that rides the real loop).
import { cardOf, nearOf } from './driver';

const LAND = 'LA1';
const HOUND = 'Gargoyle Hound';
const SEED = BED_SEEDS[0];
const HALF = 1 / 2;

interface Ride { sim: Sim; side: 1 | -1 }

/** The steering of a tick: the stick held straight up the screen (the lesser y), or let go. */
const UP: InputBody = { type: 'steer', x: 0, y: -STEER_GRID };
const LET_GO: InputBody = { type: 'steer', x: 0, y: 0 };

/** One step of the real loop, the knight kept whole: the test asks the Flanker's sides, not his life. */
function step(r: Ride, inputs: readonly InputBody[] = []): void {
  r.sim.state.rider.hp = r.sim.state.rider.maxHp;
  r.sim.step(inputs);
}

/**
 * A run of the real loop at the view of 1 by name (the test is not about the view), the knight ridden
 * straight up the screen until he is at speed and then let stand: he stands, his way forward is up, and
 * his picture shows the side the run began with.
 */
function rodeUpAndStands(): Ride {
  const s: RunStart = { ...start, firstRun: false, fieldZoomStart: ZOOM_NONE };
  const sim = createSim(s, SEED, 'computer', buildModules());
  const r: Ride = { sim, side: sim.state.rider.facing };
  const rider = sim.state.rider;
  const gallop = sim.ctx.ticks(settingNumber('rider_accel_s')) + sim.ctx.ticks(settingNumber('rider_stop_s'));
  for (let i = 0; i < gallop; i++) step(r, [UP]);
  expect(hypot(rider.vel.x, rider.vel.y)).toBeGreaterThan(0);
  step(r, [LET_GO]);
  for (let i = 0; i < gallop && hypot(rider.vel.x, rider.vel.y) > 0; i++) step(r);
  expect(hypot(rider.vel.x, rider.vel.y), 'he stands').toBe(0);
  return r;
}

/** Which half of a line through the knight a place lies on: over 0 on the half a side of +1 is given, 0 on the line. */
function across(r: Ride, line: Vec, at: Vec): number {
  const rider = r.sim.state.rider.pos;
  return (at.y - rider.y) * line.x - (at.x - rider.x) * line.y;
}

/** The line of the side his picture shows, level: what the Flanker read before the addendum. */
const pictureLine = (r: Ride): Vec => ({ x: r.sim.state.rider.facing, y: 0 });

/**
 * A place at the middle of the Cut-in's range from the knight, on the half `onA` of the line `a` and the
 * half `onB` of the line `b` (the two lines are square to each other here): the corner between the halves.
 */
function corner(r: Ride, a: Vec, onA: number, b: Vec, onB: number): Vec {
  const rider = r.sim.state.rider.pos;
  const d = nearOf(cardOf('Cut-in')) * Math.SQRT1_2;
  // The half of a line (x, y) that `across` counts over 0 lies along (-y, x) from the knight.
  return { x: rider.x + d * (-a.y * onA - b.y * onB), y: rider.y + d * (a.x * onA + b.x * onB) };
}

/** A regular Flanker of land 1, put at a place through the enemies' own door. */
function houndAt(r: Ride, at: Vec): Enemy {
  const { state, ctx, data } = r.sim;
  const e = ctx.modules.enemies.spawn(state, ctx, { body: bodyId(data, LAND, HOUND), form: 'regular', pos: at, hpMult: 1, hp: null, slot: -1 });
  e.pos = { ...at };
  e.prev = { ...at };
  return e;
}

/** Long enough for a body that stands where its card's "When" holds to begin: its arrival grace and the far delay. */
const waitOf = (r: Ride): number => r.sim.ctx.ticks(settingNumber('arrival_grace_s')) + r.sim.ctx.ticks(settingNumber('despawn_far_delay_s'));

/**
 * Step the loop for the watch with the body kept at its place and whole (the made case: the knight's weapons
 * are the game's own and strike it). True when its tell began in the watch; the body then stands where it began.
 */
function beginsFrom(r: Ride, e: Enemy, at: Vec, inputs: readonly InputBody[] = []): boolean {
  const wait = waitOf(r);
  for (let i = 0; i < wait; i++) {
    e.pos = { ...at };
    e.prev = { ...at };
    e.hp = e.maxHp;
    step(r, inputs);
    expect(e.gone, `tick ${i}: the body outlives the watch`).toBe(false);
    if (e.act?.state === 'tell') return true;
  }
  return false;
}

describe('the Pack Flanker\'s sides against a rider who stands are those of the way forward (ENEMIES-behaviours.md l.125, l.129; addendum 036, rule 6)', () => {
  it('the made ride: he rode up the screen and stands; rider.dir is straight up, of length 1, and his picture shows the side the run began with', () => {
    const r = rodeUpAndStands();
    const rider = r.sim.state.rider;
    expect(rider.dir.x).toBe(0);
    expect(rider.dir.y).toBeLessThan(0);
    expect(hypot(rider.dir.x, rider.dir.y)).toBe(1);
    expect(rider.facing).toBe(r.side);
    expect(rider.faceTold).toBeUndefined();
  });

  it('on its half of the way forward it begins its Cut-in from where it stands, though that is the other half of the side his picture shows (l.129)', () => {
    const r = rodeUpAndStands();
    const way = { ...r.sim.state.rider.dir };
    const e = houndAt(r, r.sim.state.rider.pos);
    const side = e.ai['side'] as number;
    const at = corner(r, way, side, pictureLine(r), -side);
    expect(Math.sign(across(r, way, at))).toBe(side);
    expect(Math.sign(across(r, pictureLine(r), at))).toBe(-side);
    expect(beginsFrom(r, e, at)).toBe(true);
    expect(e.act?.card.split(',')[0]).toBe('Cut-in');
  });

  it('on the other half of the way forward it begins none where it stands, though that is its half of the side his picture shows; let go, it comes to its half and begins there (l.129)', () => {
    const r = rodeUpAndStands();
    const way = { ...r.sim.state.rider.dir };
    const e = houndAt(r, r.sim.state.rider.pos);
    const side = e.ai['side'] as number;
    const at = corner(r, way, -side, pictureLine(r), side);
    expect(Math.sign(across(r, way, at))).toBe(-side);
    expect(Math.sign(across(r, pictureLine(r), at))).toBe(side);
    expect(beginsFrom(r, e, at)).toBe(false);
    // Let go: the test's own allowance, the watch again for the way round and again to begin.
    const wait = waitOf(r);
    let began = false;
    for (let i = 0; i < wait + wait + wait && !began; i++) {
      e.hp = e.maxHp;
      step(r);
      expect(e.gone, `tick ${i}: the body outlives the watch`).toBe(false);
      began = e.act?.state === 'tell';
    }
    expect(began).toBe(true);
    expect(Math.sign(across(r, way, e.pos))).toBe(side);
  });

  it('it Runs toward its side of the way forward: from straight behind him its first step heads for the point flanker_side_offset_L off the knight on that side (l.125)', () => {
    const r = rodeUpAndStands();
    const rider = r.sim.state.rider;
    const way = { ...rider.dir };
    const e = houndAt(r, rider.pos);
    const side = e.ai['side'] as number;
    // Straight behind him on the line of the way forward, a quarter of the view's lesser side off: on screen, on neither half.
    const back = Math.min(r.sim.state.view.w, r.sim.state.view.h) * HALF * HALF;
    const from = { x: rider.pos.x - way.x * back, y: rider.pos.y - way.y * back };
    expect(back).toBeGreaterThan(planNumber('flank_near_L'));
    e.pos = { ...from };
    e.prev = { ...from };
    const off = planNumber('flanker_side_offset_L') * side;
    // He stands: the lead point is his own place. Its side of the way forward lies along (-y, x) of it.
    const goal = { x: rider.pos.x - way.y * off, y: rider.pos.y + way.x * off };
    e.hp = e.maxHp;
    step(r);
    const went = { x: e.pos.x - from.x, y: e.pos.y - from.y };
    const len = hypot(went.x, went.y);
    expect(len).toBeGreaterThan(0);
    const want = { x: goal.x - from.x, y: goal.y - from.y };
    const far = hypot(want.x, want.y);
    expect(went.x / len).toBeCloseTo(want.x / far);
    expect(went.y / len).toBeCloseTo(want.y / far);
    // And so off the line toward its own half, which the side his picture shows would not ask of it.
    expect(Math.sign(across(r, way, e.pos))).toBe(side);
  });

  it('while a side is told (the option of GAME-PLAN-systems.md l.93) the way forward is that side, level: its half is the told side\'s, not the half of the direction he rode', () => {
    const r = rodeUpAndStands();
    const rider = r.sim.state.rider;
    const way = { ...rider.dir };
    const told = -r.side as 1 | -1;
    const face: InputBody = { type: 'face', side: told };
    step(r, [face]);
    expect(rider.faceTold).toBe(told);
    expect(rider.dir).toEqual(way);
    const e = houndAt(r, rider.pos);
    const side = e.ai['side'] as number;
    const line = { x: told, y: 0 };
    const at = corner(r, line, side, way, -side);
    expect(Math.sign(across(r, line, at))).toBe(side);
    expect(Math.sign(across(r, way, at))).toBe(-side);
    expect(beginsFrom(r, e, at, [face])).toBe(true);
  });

  it('where the telling carries a bearing (addendum 036, the contract\'s row of T51, rider.faceToldDir) the line is that bearing: the reader keeps no copy of the rule, it asks the contract\'s wayForward', () => {
    const r = rodeUpAndStands();
    const rider = r.sim.state.rider;
    const told = -r.side as 1 | -1;
    // The bearing told: straight down the screen, the turn-about of the way he rode, square to the told side.
    const bearing = { x: 0, y: 1 };
    const face: InputBody = { type: 'face', side: told, ...bearing };
    step(r, [face]);
    expect(rider.faceTold).toBe(told);
    expect(rider.faceToldDir).toEqual(bearing);
    expect(wayForward(r.sim.state)).toEqual(bearing);
    const e = houndAt(r, rider.pos);
    const side = e.ai['side'] as number;
    const level = { x: told, y: 0 };
    const at = corner(r, bearing, side, level, -side);
    expect(Math.sign(across(r, bearing, at))).toBe(side);
    expect(Math.sign(across(r, level, at))).toBe(-side);
    expect(Math.sign(across(r, rider.dir, at))).toBe(-side);
    expect(beginsFrom(r, e, at, [face])).toBe(true);
  });
});
