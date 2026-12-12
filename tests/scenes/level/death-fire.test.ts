// THE RIDE OF THE STILL OF THE KNIGHT'S DEATH INSIDE HIS OWN FIREBALL'S BLAST (the mapper's row O1831; the
// keeper's word of Dec 11, 2026, 8:38 AM MT: "a look that shows the fire across the horse's legs needs
// Fireball put in the hand by a seeded state"; src/scenes/level/dev/death-fire-still.mjs).
// The order itself is held on hand-laid shapes by fireball-under-knight-at-death.test.ts. Here the WHOLE is
// ridden as the tool rides it: the real rules on the first Ride, the Fireball laid into the build beside the
// starter at the first tick, the stick never touched, the knight not kept alive (dev.ts, deathFireRide).
// WHAT IS HELD:
//  - the tool's own asks (still-asks.mjs) find a ride: the run ends by death and a blast of the Fireball in the
//    rules' list holds the knight's own place at the felling step;
//  - in the scene's list at that step and at every step of the death moment after it, the world standing, each
//    such blast is listed, under the knight;
//  - THE CONTROL of the still: with the Fireball's circle taken out of the shapes under the knight, as the page
//    does it, the same blast is listed over him. The list is given back whole.
// No pack is read and no picture made. Every number is read from the data or from the tool's asks by its name.
import { describe, expect, it } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { CAP_ROW_NAMES, buildModules, createSim, firstRideStart, ticksOf, viewOf } from '../../../src/sim/index';
import type { Sim, State } from '../../../src/sim/index';
import { blastsAtKnight, deathFireRideOf } from '../../../src/scenes/level/dev/death-fire';
import { FIRE_MOST, FIRE_SEED, FIRE_SEEDS } from '../../../src/scenes/level/dev/still-asks.mjs';
import { FIREBALL_LOOK, SHAPES_UNDER_THE_KNIGHT, isKnight } from '../../../src/scenes/level/kinds';
import type { DrawItem } from '../../../src/scenes/level/kinds';
import { SceneModel } from '../../../src/scenes/level/model';
import { PHASE_1_WINDOWS, aspectOf, copy, firsts } from './run';

const MOMENT = ticksOf(settingNumber('death_moment_s'));
const TEST_MS = 240_000;
const CIRCLE = 'circle';

/** The page's own sim (dev.ts, deathFireRide): the first Ride, the Fireball beside the starter, not kept alive. */
function makerOf(name: string): (seed: number) => Sim {
  return (seed) => {
    const modules = buildModules();
    const sim = createSim({ ...firstRideStart(), view: viewOf(aspectOf(name)), keptAlive: false }, seed, CAP_ROW_NAMES[0]!, modules);
    const first = sim.state.build.weapons[0]!;
    sim.state.build.weapons.push({ item: FIREBALL_LOOK as typeof first.item, rank: first.rank, form: 'base', since: sim.state.clock.tick, own: {} });
    modules.weapons.rebuild(sim.state, sim.ctx);
    return sim;
  };
}

/** The ids of the Fireball's circles in the rules' list that hold the knight's own place. */
function blastIds(state: State): number[] {
  const { x, y } = state.rider.pos;
  return state.shapes.filter((s) => s.weapon === FIREBALL_LOOK && s.shape.kind === CIRCLE && Math.hypot(s.shape.x - x, s.shape.y - y) <= s.shape.r).map((s) => s.id);
}

/** Where each blast stands in a picture's list against the knight: before him (under) or not. */
function under(list: DrawItem[], ids: number[], where: string): boolean[] {
  const knight = list.findIndex(isKnight);
  expect(knight, `${where}: the knight is listed`).toBeGreaterThanOrEqual(0);
  return ids.map((id) => {
    const at = list.findIndex((it) => it.kind === 'shape' && it.id === id);
    expect(at, `${where}: blast ${id} is listed`).toBeGreaterThanOrEqual(0);
    return at < knight;
  });
}

describe('the ride of the still of the knight\'s death inside his own Fireball\'s blast (O1831)', () => {
  it('the tool\'s asks find a ride of the real rules that ends by death with a blast about the knight\'s place; the scene lists it under him through the death moment, and over him in the still\'s control', () => {
    const name = PHASE_1_WINDOWS[0]!;
    const model = new SceneModel();
    let made = 0;
    const make = makerOf(name);
    const got = deathFireRideOf((seed) => { made++; model.reset(); return make(seed); }, { seed: FIRE_SEED, seeds: FIRE_SEEDS, most: FIRE_MOST, hz: settingNumber('sim_step_hz') }, (state, events) => model.tick(state, events));
    expect(got.found, `found (${got.end}, seed ${got.seed}, ${got.steps} steps, ${got.blasts} blasts)`).toBe(true);
    expect(got.tried).toBe(made);
    const sim = got.sim;
    const state = sim.state;
    expect(state.run.end?.route).toBe('death');
    expect(state.build.weapons.some((w) => w.item === FIREBALL_LOOK), 'the Fireball in his build').toBe(true);
    const ids = blastIds(state);
    expect(ids.length).toBe(got.blasts);
    expect(ids.length).toBe(blastsAtKnight(state));
    expect(ids.length).toBeGreaterThan(0);
    const rows = SHAPES_UNDER_THE_KNIGHT as (readonly [string, string])[];
    const whole = [...rows];
    const worldTick = state.clock.tick;
    try {
      for (let k = 0; k <= MOMENT; k++) {
        if (k > 0) model.tick(state, sim.step([]).events);
        expect(state.clock.tick, 'the world stands').toBe(worldTick);
        const where = `${k} steps after the felling step`;
        expect(under(firsts(copy(model.list(state, 0))), ids, where), `${where}: under him`).toEqual(ids.map(() => true));
        // The control, as the page makes it (dev.ts, deathFireUnder).
        rows.length = 0;
        rows.push(...whole.filter((r) => !(r[0] === FIREBALL_LOOK && r[1] === CIRCLE)));
        expect(under(firsts(copy(model.list(state, 0))), ids, `${where}, the control`), `${where}: the control, over him`).toEqual(ids.map(() => false));
        rows.length = 0;
        rows.push(...whole);
      }
    } finally {
      rows.length = 0;
      rows.push(...whole);
    }
  }, TEST_MS);
});
