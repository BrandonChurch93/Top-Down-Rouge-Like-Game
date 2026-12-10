// R101 (kit/REQUESTS.md; the lead's order of Dec 4, 2026, 9:56 AM MT; game-plan/GAME-PLAN-systems.md l.93:
// "on a computer or controller, the mouse or right stick sets the facing for forward weapons only ... When
// the right stick is let go, facing follows the riding direction again"; GAME-PLAN-settings.md l.49, l.51):
// the input `face` tells a facing side, and with no side takes the told side away. The loop stores it at
// once in state.rider.faceTold, under a closed gate too, as it stores the stick; the rider's step holds the
// told side (R102, the rider and field agent's). The shape is agreed by mail with the screens' builder
// (11:39 AM MT) and the rider and field agent.
import { describe, expect, it } from 'vitest';
import { WORLD_INPUTS, stubModules } from '../../../src/sim/contract/index';
import type { Modules, Rider } from '../../../src/sim/contract/index';
import { checkReplay } from '../../../src/sim/loop/index';
import { spied, testSim } from './doubles';
import { rideLimit } from '../integration/limits';

rideLimit();

/** The two sides, as rider.facing names them: where a run starts facing, and the other. */
const START: Rider['facing'] = testSim(stubModules()).state.rider.facing;
const OTHER = -START as Rider['facing'];

describe('the input `face`: a told facing side and its taking away', () => {
  it('is a world input, beside the stick and the window', () => {
    expect(WORLD_INPUTS).toContain('face');
  });

  it('a run that tells none holds no told side', () => {
    const sim = testSim(stubModules());
    expect('faceTold' in sim.state.rider).toBe(false);
    sim.step();
    expect('faceTold' in sim.state.rider).toBe(false);
  });

  it('a told side stands in state.rider.faceTold until another is told or it is taken away', () => {
    const sim = testSim(stubModules());
    sim.step([{ type: 'face', side: OTHER }]);
    expect(sim.state.rider.faceTold).toBe(OTHER);
    sim.step();
    expect(sim.state.rider.faceTold).toBe(OTHER);
    sim.step([{ type: 'face', side: START }]);
    expect(sim.state.rider.faceTold).toBe(START);
    sim.step([{ type: 'face' }]);
    expect('faceTold' in sim.state.rider).toBe(false);
  });

  it('is stored at once under a closed gate, with no world tick, and stands when the world goes on', () => {
    const sim = testSim(stubModules());
    sim.step([{ type: 'pause' }]);
    const told = sim.step([{ type: 'face', side: OTHER }]);
    expect(told.worldTick).toBe(false);
    expect(told.checkpoints).toEqual([]);
    expect(sim.state.rider.faceTold).toBe(OTHER);
    sim.step([{ type: 'resume' }]);
    expect(sim.step().worldTick).toBe(true);
    expect(sim.state.rider.faceTold).toBe(OTHER);
    sim.step([{ type: 'freeze' }]);
    expect(sim.step([{ type: 'face' }]).worldTick).toBe(false);
    expect('faceTold' in sim.state.rider).toBe(false);
  });

  it('the loop writes it itself: under a closed gate no function of a module is called for it', () => {
    const log: string[] = [];
    const sim = testSim(spied(stubModules(), log));
    sim.step([{ type: 'freeze' }]);
    log.length = 0;
    sim.step([{ type: 'face', side: OTHER }]);
    expect(log).toEqual([]);
    expect(sim.state.rider.faceTold).toBe(OTHER);
  });

  it('is logged with the gate\'s tick, and the replay ends on the same state', () => {
    const modules = (): Modules => stubModules();
    const sim = testSim(modules());
    sim.step();
    const first = sim.state.run.gateTick;
    sim.step([{ type: 'face', side: OTHER }]);
    sim.step();
    const second = sim.state.run.gateTick;
    sim.step([{ type: 'face' }]);
    sim.step();
    const file = sim.replay();
    expect(file.inputs.filter((i) => i.type === 'face')).toEqual([
      { type: 'face', side: OTHER, tick: first },
      { type: 'face', tick: second },
    ]);
    expect(checkReplay(file, modules()).equal).toBe(true);
  });

  it('the hash carries a told side where one stands, and only there', () => {
    const steps = (inputs: Parameters<ReturnType<typeof testSim>['step']>[0][]): string => {
      const sim = testSim(stubModules());
      for (const given of inputs) sim.step(given);
      return sim.hash();
    };
    const none = steps([[], []]);
    // told and taken away: the state holds nothing more than a ride that told none
    expect(steps([[{ type: 'face', side: OTHER }], [{ type: 'face' }]])).toBe(none);
    // a side that stands is hashed, and each side gives a hash of its own
    const other = steps([[{ type: 'face', side: OTHER }], []]);
    const start = steps([[{ type: 'face', side: START }], []]);
    expect(other).not.toBe(none);
    expect(start).not.toBe(none);
    expect(start).not.toBe(other);
  });
});
