// THE ARC AHEAD OF A RIDER WHO STANDS, on the real loop (addendum 036, rule 6: "A rule outside the weapons that
// reads `rider.facing` where the plan's words mean the facing reads the way forward ... the director's heading
// of a rider who stands"; the lead's taking of my pick, Dec 5, 2026, 10:57 PM MT: "the directors heading the
// same": rider.dir, or the told side level while rider.faceTold stands; a rider who moves gives his velocity
// as today).
// game-plan/BALANCE.md l.338: "Half of each spawn lands in the 120 degree arc ahead of where the knight is
// riding (`spawn_ahead_share` = 0.5, `spawn_ahead_arc_deg` = 120)"; l.1313 (D13): "half ahead of travel".
// game-plan/GAME-PLAN-systems.md l.92: "Facing is the last direction ridden; he keeps it while standing still."
// Every module is the game's own (buildModules): the knight is steered up the screen by inputs and let stand,
// so the rider's own step writes rider.dir, and the side his picture shows stays as the run began it. The
// places are asked of the director's own spawnPlace on that state; which of them were drawn ahead, and where
// in the arc, is read from a twin of the stream it draws from (same seed, same name, as many numbers given).
// No number of the game is typed: the share and the arc are the settings', the radius a regular body's own.
import { describe, expect, it, vi } from 'vitest';
import { Stream } from '../../../src/core/rng';
import { atan2, cos, hypot, sin } from '../../../src/core/math';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, ZOOM_NONE, wayForward } from '../../../src/sim/contract/index';
import type { InputBody, RunStart, Vec } from '../../../src/sim/contract/index';
import { spawnPlace } from '../../../src/sim/director/index';
import { buildModules, createSim } from '../../../src/sim/index';
import type { Sim } from '../../../src/sim/index';
import { BED_SEEDS, start } from '../integration/bed';

/**
 * The time limit of one test of this file, in the machine's milliseconds (the lead's rule of Dec 4, 2026,
 * 1:22 AM MT: "at least 240,000 for a test that rides the real loop"): the least the rule names. A limit of
 * the clock only: no rule of the game reads it and no expect is moved.
 */
const RIDE_LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const SEED = BED_SEEDS[0];
const STREAM = 'spawn.place';
/** Half a turn in degrees: a unit of angle, no number of the game. */
const HALF_TURN_DEG = 180;

const UP: InputBody = { type: 'steer', x: 0, y: -STEER_GRID };
const LET_GO: InputBody = { type: 'steer', x: 0, y: 0 };

function step(sim: Sim, inputs: readonly InputBody[] = []): void {
  sim.state.rider.hp = sim.state.rider.maxHp;
  sim.step(inputs);
}

/** A run of the real loop at the view of 1 by name (the test is not about the view): he rode up the screen and stands. */
function rodeUpAndStands(): Sim {
  const s: RunStart = { ...start, firstRun: false, fieldZoomStart: ZOOM_NONE };
  const sim = createSim(s, SEED, 'computer', buildModules());
  const rider = sim.state.rider;
  const gallop = sim.ctx.ticks(settingNumber('rider_accel_s')) + sim.ctx.ticks(settingNumber('rider_stop_s'));
  for (let i = 0; i < gallop; i++) step(sim, [UP]);
  expect(hypot(rider.vel.x, rider.vel.y)).toBeGreaterThan(0);
  step(sim, [LET_GO]);
  for (let i = 0; i < gallop && hypot(rider.vel.x, rider.vel.y) > 0; i++) step(sim);
  expect(hypot(rider.vel.x, rider.vel.y), 'he stands').toBe(0);
  return sim;
}

/** A twin of the stream the places are drawn from, at the number it stands at: it gives what the director will draw. */
function twinOf(sim: Sim): Stream {
  const own = sim.ctx.stream(STREAM);
  const twin = new Stream(own.seed, own.name);
  for (let i = 0; i < own.draws; i++) twin.next();
  expect(twin.draws).toBe(own.draws);
  return twin;
}

interface Seen { ahead: number; anywhere: number }

/**
 * As many places as the level's event cap holds, asked of the director on the state as it stands. Every place
 * drawn ahead is held to its bearing about `way`: the way's own bearing and the draw's share of the arc.
 */
function placesAbout(sim: Sim, way: Vec): Seen {
  const { state, ctx } = sim;
  const twin = twinOf(sim);
  const share = settingNumber('spawn_ahead_share');
  const arc = (settingNumber('spawn_ahead_arc_deg') * Math.PI) / HALF_TURN_DEG;
  const radius = settingNumber('enemy_fodder_body_radius_L');
  const n = state.meta.capRow.event;
  const seen: Seen = { ahead: 0, anywhere: 0 };
  for (let i = 0; i < n; i++) {
    const ahead = twin.next() < share;
    const u = twin.next();
    const p = spawnPlace(state, ctx, radius);
    expect(p, `place ${i}`).not.toBeNull();
    if (!ahead) { seen.anywhere += 1; continue; }
    seen.ahead += 1;
    const want = atan2(way.y, way.x) + (u - 1 / 2) * arc;
    const got = atan2(p!.y - state.view.y, p!.x - state.view.x);
    expect(cos(got), `place ${i}, drawn ahead`).toBeCloseTo(cos(want));
    expect(sin(got), `place ${i}, drawn ahead`).toBeCloseTo(sin(want));
  }
  expect(ctx.stream(STREAM).draws, 'two numbers of the stream a place').toBe(twin.draws);
  return seen;
}

describe('the arc ahead of a rider who stands lies about the way forward (BALANCE.md l.338; addendum 036, rule 6)', () => {
  it('he rode up the screen and stands: every place drawn ahead lies in the arc about the way he rode, not about the side his picture shows', () => {
    const sim = rodeUpAndStands();
    const rider = sim.state.rider;
    expect(rider.dir.x).toBe(0);
    expect(rider.dir.y).toBeLessThan(0);
    expect(rider.faceTold).toBeUndefined();
    const seen = placesAbout(sim, rider.dir);
    expect(seen.ahead).toBeGreaterThan(0);
    expect(seen.anywhere).toBeGreaterThan(0);
  });

  it('while a side is told (the option of GAME-PLAN-systems.md l.93) the arc lies about that side, level, and rider.dir stands as he rode', () => {
    const sim = rodeUpAndStands();
    const rider = sim.state.rider;
    const way = { ...rider.dir };
    const told = -rider.facing as 1 | -1;
    step(sim, [{ type: 'face', side: told }]);
    expect(rider.faceTold).toBe(told);
    expect(rider.dir).toEqual(way);
    const seen = placesAbout(sim, { x: told, y: 0 });
    expect(seen.ahead).toBeGreaterThan(0);
  });

  it('where the telling carries a bearing (addendum 036, the contract\'s row of T51, rider.faceToldDir) the arc lies about that bearing: the reader asks the contract\'s wayForward', () => {
    const sim = rodeUpAndStands();
    const rider = sim.state.rider;
    const told = -rider.facing as 1 | -1;
    // The bearing told: straight down the screen, the turn-about of the way he rode, square to the told side.
    const bearing = { x: 0, y: 1 };
    step(sim, [{ type: 'face', side: told, ...bearing }]);
    expect(rider.faceTold).toBe(told);
    expect(wayForward(sim.state)).toEqual(bearing);
    const seen = placesAbout(sim, bearing);
    expect(seen.ahead).toBeGreaterThan(0);
  });
});
