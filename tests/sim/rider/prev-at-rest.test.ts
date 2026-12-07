// A body that does not move has prev equal to pos (the lead's word of Dec 4, 2026, 12:23 AM MT, on the
// scene's finding: over the last ticks of a ride that ends by a Clear rider.pos stood still and rider.prev
// stayed a stride off, so a drawing between the two states slid him a stride and back on every tick).
//
// THE SETTLING (the fly-in after a Clear, game-plan/GAME-PLAN-exact-rules.md F4): the world's tick goes on
// and the loop runs no step 5 of his, only settleCamera. From its first tick his prev is his pos.
//
// UNDER A CLOSED GATE (a hand, the revive prompt, Pause, a run that is over) no tick of the world runs and
// no module is called: the state stands as its last tick left it, his prev the place he rode that last
// stride from. Held here as it is built, and RULED so (OWED O931; the lead's ruling of Dec 4, 2026, 12:44 AM
// MT, as src/scenes/level/model.ts, shareOf, and tests/scenes/level/stands-at-one.test.ts carry it: "no rule
// of the sim moves for those four; the drawing lays every body at its place (alpha 1) while the gate is
// closed"). The ruling took the reading this file had named as the easiest to undo: the cure is the
// drawing's, a world that stands is drawn at its pos (held by the scene's test above). So the wanted
// reading that stood here as four tests that fail ("prev equals pos while the gate is closed", the lead's
// word of 12:23 AM, twenty-one minutes before his ruling) is no longer wanted and is taken out; the four
// pins AS BUILT stay, and would turn red if a rule of the sim were moved for these states after all.
// Why the rules were left: src/sim/loop/sim.ts runs nothing of the rider under a closed gate, and at a
// Pause nothing at all; to mend it there the loop would have to call the rider at a closing gate, every
// stored checkpoint `beforeHand`, `beforeChest`, `pause` and `revivePrompt` would move, and the picture of
// the gate's last tick would lose its stride; and every enemy's prev stands the same way under the same gate.
//
// The real rider and the real field in the loop of the rules, every other module a stub. No expected
// number is typed: the fly-in's length is victory_settle_s.
import { describe, expect, it, vi } from 'vitest';
import { settingNumber } from '../../../src/data/index';
import { STEER_GRID, createSim, firstRideStart, gateClosed, stubModules, ticksOf } from '../../../src/sim/index';
import type { Modules, Overlay, RunStart, Sim } from '../../../src/sim/index';
import { field } from '../../../src/sim/field/index';
import { rider } from '../../../src/sim/rider/index';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

const SEED = 1;
const SETTLE = ticksOf(settingNumber('victory_settle_s'));
/** Long enough to come to speed. */
const RUN_UP = ticksOf(settingNumber('rider_accel_s')) + ticksOf(settingNumber('rider_stop_s'));

/** The registry: the real rider and field. With `hand`, cards that open a hand for a queued one. */
function modules(hand = false): Modules {
  const stubs = stubModules();
  return {
    ...stubs, rider, field,
    cards: !hand ? stubs.cards : {
      ...stubs.cards,
      // The double's hand: the overlay alone, which closes the gate. Nothing reads its cards here.
      openHand(state) {
        state.xp.handQueue.shift();
        state.run.overlay = { kind: 'hand' } as unknown as Overlay;
      },
    },
  };
}
const start = (over: Partial<RunStart> = {}): RunStart => ({ ...firstRideStart(), ...over });
const placeOf = (sim: Sim): { x: number; y: number } => ({ x: sim.state.rider.pos.x, y: sim.state.rider.pos.y });
const fromOf = (sim: Sim): { x: number; y: number } => ({ x: sim.state.rider.prev.x, y: sim.state.rider.prev.y });
/** How far he rode on the last tick of his: the length from prev to pos. */
const stride = (sim: Sim): number => Math.hypot(sim.state.rider.pos.x - sim.state.rider.prev.x, sim.state.rider.pos.y - sim.state.rider.prev.y);
/** He rides to the right, the stick held, until `until` or the level's length twice over. */
function rideRight(sim: Sim, until: (sim: Sim) => boolean): void {
  const level = sim.ctx.data.level(sim.state.meta.start.level);
  const most = (1 + 1) * ticksOf(level.quarterMarksS.at(-1)! + settingNumber('victory_settle_s'));
  sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
  for (let i = 0; i < most && sim.state.run.end === null && !until(sim); i++) sim.step();
}

describe('the settling after a Clear: he is not stepped, and his prev is his pos', () => {
  it('a ride to the right that ends by a Clear: on every tick of the fly-in, and after the end, pos stands and prev equals it', () => {
    const sim = createSim(start(), SEED, 'computer', modules());
    rideRight(sim, (s) => s.state.run.phase !== 'live');
    expect(sim.state.run.phase).toBe('settling');
    expect(sim.state.clock.held).toBe('cleared');
    // The tick of the Clear was a tick of his: he rode a stride on it, and the drawing shows it.
    expect(stride(sim)).toBeGreaterThan(0);
    const at = placeOf(sim);
    let ticks = 0;
    while (sim.state.run.end === null && ticks <= SETTLE) {
      const tick = sim.state.clock.tick;
      sim.step();
      expect(sim.state.clock.tick).toBe(tick + 1);
      expect(placeOf(sim)).toEqual(at);
      expect(fromOf(sim)).toEqual(at);
      ticks += 1;
    }
    expect(ticks).toBe(SETTLE);
    expect(sim.state.run.phase).toBe('victory');
    expect(sim.state.run.end?.route).toBe('clear');
    // After the end the gate is closed: nothing moves him.
    sim.step();
    expect(placeOf(sim)).toEqual(at);
    expect(fromOf(sim)).toEqual(at);
  });

  it('settleCamera, called as the loop calls it, lays prev on pos and moves no place of his, no speed and no facing', () => {
    const sim = createSim(start(), SEED, 'computer', modules());
    rideRight(sim, (s) => s.state.clock.tick >= RUN_UP);
    expect(stride(sim)).toBeGreaterThan(0);
    const r = sim.state.rider;
    const kept = { pos: placeOf(sim), vel: { ...r.vel }, facing: r.facing, steer: { ...r.steer }, hp: r.hp };
    sim.state.run.phase = 'settling';
    sim.state.clock.tick += 1;
    rider.settleCamera!(sim.state, sim.ctx);
    expect({ pos: placeOf(sim), vel: { ...r.vel }, facing: r.facing, steer: { ...r.steer }, hp: r.hp }).toEqual(kept);
    expect(fromOf(sim)).toEqual(kept.pos);
  });

  it('a step of live play is not moved by it: prev is the place before the stride, on every tick to the Clear', () => {
    const sim = createSim(start(), SEED, 'computer', modules());
    sim.step([{ type: 'steer', x: STEER_GRID, y: 0 }]);
    let strides = 0;
    for (let i = 0; i < RUN_UP + RUN_UP; i++) {
      const was = placeOf(sim);
      sim.step();
      expect(fromOf(sim)).toEqual(was);
      if (stride(sim) > 0) strides += 1;
    }
    expect(strides).toBeGreaterThan(RUN_UP);
  });
});

interface Hold { name: string; start?: Partial<RunStart>; hand?: boolean; close: (sim: Sim) => void }
/** The states that close the gate while he rides. */
const HOLDS: readonly Hold[] = [
  { name: 'a hand', hand: true, close: (sim) => { sim.state.xp.handQueue.push({ level: sim.state.xp.level, cost: 0 }); sim.step(); } },
  { name: 'the revive prompt', start: { purchases: { extraReroll: false, chestRedraw: false, revive: true } }, close: (sim) => { sim.state.rider.hp = 0; sim.step(); } },
  { name: 'Pause', close: (sim) => { sim.step([{ type: 'pause' }]); } },
  { name: 'the death moment (the run over, Defeat)', close: (sim) => { sim.state.rider.hp = 0; sim.step(); } },
];
/** A ride to speed, then the gate closed by `hold`. */
function closed(hold: Hold): Sim {
  const sim = createSim(start(hold.start), SEED, 'computer', modules(hold.hand === true));
  rideRight(sim, (s) => s.state.clock.tick >= RUN_UP);
  hold.close(sim);
  expect(gateClosed(sim.state)).toBe(true);
  return sim;
}

describe('under a closed gate the world stands: no tick, and no step of his', () => {
  for (const hold of HOLDS) {
    it(`${hold.name}, AS BUILT: the state stands as its last tick left it, prev the place that tick's stride began at`, () => {
      const sim = closed(hold);
      const tick = sim.state.clock.tick;
      const at = placeOf(sim);
      const from = fromOf(sim);
      expect(stride(sim)).toBeGreaterThan(0);
      for (let i = 0; i < SETTLE; i++) {
        sim.step();
        expect(sim.state.clock.tick).toBe(tick);
        expect(placeOf(sim)).toEqual(at);
        expect(fromOf(sim)).toEqual(from);
      }
    });
  }
});
