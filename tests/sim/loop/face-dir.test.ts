// T51, row 2 (kit/addenda/036, rule 5: "the told facing becomes a direction (the pointer's bearing from
// the knight, the right stick's own bearing), as the plan's words \"sets the facing\" ask, by the contract's
// builder, the app's builder and the rider's"; game-plan/GAME-PLAN-systems.md l.93). The contract's side of
// it: the input `face` may carry a bearing beside its side, x and y on the grid of STEER_GRID as `steer`
// holds them; the loop stores the side as before (`rider.faceTold`, the side his picture shows, R102) and
// the bearing over its length in `rider.faceToldDir`; `wayForward` gives that direction while it stands.
// A PICK of the contract (said at Rider.faceToldDir), mailed to the lead Dec 6, 2026, 12:02 AM MT.
// No number of the game is typed: the bearings are the grid's own, the lengths the core's.
import { describe, expect, it } from 'vitest';
import { hypot } from '../../../src/core/math';
import { STEER_GRID, faceToldStrays, stubModules, wayForward } from '../../../src/sim/contract/index';
import type { Modules, Rider, Vec } from '../../../src/sim/contract/index';
import { checkReplay } from '../../../src/sim/loop/index';
import { testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

const START: Rider['facing'] = testSim(stubModules()).state.rider.facing;
const OTHER = -START as Rider['facing'];

/** A bearing of the grid as a direction: its two parts over its length. */
function over(x: number, y: number): Vec {
  const len = hypot(x, y);
  return { x: x / len, y: y / len };
}

/** Bearings of the grid: the four ways, two diagonals, and two that are no round share of the grid. */
const BEARINGS: readonly (readonly [number, number])[] = [
  [STEER_GRID, 0], [-STEER_GRID, 0], [0, STEER_GRID], [0, -STEER_GRID],
  [STEER_GRID, -STEER_GRID], [-STEER_GRID, STEER_GRID], [STEER_GRID - 1, 1], [-1, -(STEER_GRID - 1)],
];

describe('the input `face` with a bearing: the told facing as a direction', () => {
  it('a side told with no bearing is as before: no direction is held and the way forward is that side, level', () => {
    const sim = testSim(stubModules());
    sim.step([{ type: 'face', side: OTHER }]);
    expect(sim.state.rider.faceTold).toBe(OTHER);
    expect('faceToldDir' in sim.state.rider).toBe(false);
    expect(wayForward(sim.state)).toEqual({ x: OTHER, y: 0 });
    expect(faceToldStrays(sim.state)).toBe(false);
  });

  it('a side told with a bearing: the side stands as before, the bearing over its length stands in rider.faceToldDir, and it is the way forward', () => {
    for (const [x, y] of BEARINGS) {
      const sim = testSim(stubModules());
      const dirWas = { ...sim.state.rider.dir };
      sim.step([{ type: 'face', side: OTHER, x, y }]);
      expect(sim.state.rider.faceTold).toBe(OTHER);
      expect([x, y, sim.state.rider.faceToldDir]).toEqual([x, y, over(x, y)]);
      expect(wayForward(sim.state)).toEqual(over(x, y));
      expect(wayForward(sim.state)).not.toBe(sim.state.rider.faceToldDir);
      expect(sim.state.rider.dir).toEqual(dirWas);
      expect(faceToldStrays(sim.state)).toBe(false);
    }
  });

  it('it stands until another is told; a telling with no bearing takes the direction away and keeps the side; no side takes both away', () => {
    const sim = testSim(stubModules());
    const [a, b] = [BEARINGS[2]!, BEARINGS[4]!];
    sim.step([{ type: 'face', side: OTHER, x: a[0], y: a[1] }]);
    sim.step();
    expect(sim.state.rider.faceToldDir).toEqual(over(a[0], a[1]));
    sim.step([{ type: 'face', side: START, x: b[0], y: b[1] }]);
    expect(sim.state.rider.faceTold).toBe(START);
    expect(sim.state.rider.faceToldDir).toEqual(over(b[0], b[1]));
    sim.step([{ type: 'face', side: START }]);
    expect(sim.state.rider.faceTold).toBe(START);
    expect('faceToldDir' in sim.state.rider).toBe(false);
    sim.step([{ type: 'face', side: OTHER, x: a[0], y: a[1] }]);
    sim.step([{ type: 'face' }]);
    expect('faceTold' in sim.state.rider).toBe(false);
    expect('faceToldDir' in sim.state.rider).toBe(false);
    expect(wayForward(sim.state)).toEqual(sim.state.rider.dir);
  });

  it('a bearing with no side tells nothing: the told side and its direction are taken away', () => {
    const sim = testSim(stubModules());
    const [x, y] = BEARINGS[0]!;
    sim.step([{ type: 'face', side: OTHER, x, y }]);
    sim.step([{ type: 'face', x, y }]);
    expect('faceTold' in sim.state.rider).toBe(false);
    expect('faceToldDir' in sim.state.rider).toBe(false);
  });

  it('a bearing of no length, of one part alone or of no number is no bearing; one off the grid is brought onto it as the stick is', () => {
    const none: { x?: number; y?: number }[] = [{ x: 0, y: 0 }, { x: Number.NaN, y: STEER_GRID }, { x: STEER_GRID, y: Number.POSITIVE_INFINITY }, { x: STEER_GRID }, { y: STEER_GRID }];
    for (const bearing of none) {
      const sim = testSim(stubModules());
      sim.step([{ type: 'face', side: OTHER, ...bearing }]);
      expect([bearing, sim.state.rider.faceTold, 'faceToldDir' in sim.state.rider]).toEqual([bearing, OTHER, false]);
    }
    const sim = testSim(stubModules());
    sim.step([{ type: 'face', side: OTHER, x: STEER_GRID + STEER_GRID, y: -(STEER_GRID + STEER_GRID + STEER_GRID) }]);
    expect(sim.state.rider.faceToldDir).toEqual(over(STEER_GRID, -STEER_GRID));
    const half = testSim(stubModules());
    half.step([{ type: 'face', side: OTHER, x: STEER_GRID - 1 / 2, y: 0 }]);
    expect(half.state.rider.faceToldDir).toEqual(over(STEER_GRID, 0));
  });

  it('is stored at once under a closed gate, with no world tick, and stands when the world goes on', () => {
    const sim = testSim(stubModules());
    const [x, y] = BEARINGS[3]!;
    sim.step([{ type: 'pause' }]);
    const told = sim.step([{ type: 'face', side: OTHER, x, y }]);
    expect(told.worldTick).toBe(false);
    expect(sim.state.rider.faceToldDir).toEqual(over(x, y));
    sim.step([{ type: 'resume' }]);
    expect(sim.step().worldTick).toBe(true);
    expect(sim.state.rider.faceToldDir).toEqual(over(x, y));
  });

  it('is logged as it was given, and the replay ends on the same state', () => {
    const modules = (): Modules => stubModules();
    const sim = testSim(modules());
    const [x, y] = BEARINGS[5]!;
    sim.step();
    const first = sim.state.run.gateTick;
    sim.step([{ type: 'face', side: OTHER, x, y }]);
    sim.step();
    const file = sim.replay();
    expect(file.inputs.filter((i) => i.type === 'face')).toEqual([{ type: 'face', side: OTHER, x, y, tick: first }]);
    expect(checkReplay(file, modules()).equal).toBe(true);
  });

  it('the hash: a side with no bearing hashes as before the word; a bearing that stands is hashed, each its own', () => {
    const steps = (inputs: Parameters<ReturnType<typeof testSim>['step']>[0][]): string => {
      const sim = testSim(stubModules());
      for (const given of inputs) sim.step(given);
      return sim.hash();
    };
    const side = steps([[{ type: 'face', side: OTHER }], []]);
    const seen = new Set([side]);
    for (const [x, y] of BEARINGS) {
      const hash = steps([[{ type: 'face', side: OTHER, x, y }], []]);
      expect([x, y, seen.has(hash)]).toEqual([x, y, false]);
      seen.add(hash);
    }
    // told with a bearing and then with none: nothing more than a ride that told the side alone
    const [x, y] = BEARINGS[1]!;
    expect(steps([[{ type: 'face', side: OTHER, x, y }], [{ type: 'face', side: OTHER }]])).toBe(side);
  });

  it('the guard: a told direction stands only beside a told side and is of length 1', () => {
    const sim = testSim(stubModules());
    const [x, y] = BEARINGS[6]!;
    sim.step([{ type: 'face', side: OTHER, x, y }]);
    expect(faceToldStrays(sim.state)).toBe(false);
    const d = over(x, y);
    sim.state.rider.faceToldDir = { x: d.x + d.x, y: d.y + d.y };
    expect(faceToldStrays(sim.state)).toBe(true);
    sim.state.rider.faceToldDir = { x: 0, y: 0 };
    expect(faceToldStrays(sim.state)).toBe(true);
    sim.state.rider.faceToldDir = d;
    delete sim.state.rider.faceTold;
    expect(faceToldStrays(sim.state)).toBe(true);
    delete sim.state.rider.faceToldDir;
    expect(faceToldStrays(sim.state)).toBe(false);
  });
});
