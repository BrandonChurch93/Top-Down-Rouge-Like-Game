// The two ends the death moment is counted between, as the rules stand today (kit/addenda/012, rule 4:
// "counted from the tick of the lethal hit with no revive left, or from the press of Fall. The defeat screen
// opens when it ends"; the lead's word of Dec 3, 2026, 9:30 AM MT). In the real loop with the modules the
// game holds (src/sim/index.ts, buildModules):
//   - the rider's step 12, on the tick of the lethal hit with no revive left, and the rider's answer to the
//     press of Fall settle the run in that step: field.endRun('death'), the event runEnded, the checkpoint 'end';
//   - from then no world tick is run, and the gate still counts one gate tick a step: the count of the moment.
// PICK (addendum 012, rule 4, names the moment's length and its first tick and no clock it is counted on):
// the rider and the field settle at that tick as before, and the moment is counted in gate ticks from the
// step of runEnded by whoever opens Defeat. To undo: a phase of the run in which the world ticks on, a word
// of the contract. The moment's length is the data's death_moment_s; it is not read here.
// The steps after the end and the seeds are the test's own, no numbers of the game.
import { describe, expect, it, vi } from 'vitest';
import { buildModules, createSim } from '../../../src/sim/index';
import type { InputBody, Sim, StepReport } from '../../../src/sim/index';
import { BED_SEEDS, realModules, start } from '../integration/bed';
import { RIDE_LIMIT_MS } from './ride-limit';

// A ride's time limit is the test's own and never the code's (tests/sim/rider/ride-limit.ts).
vi.setConfig({ testTimeout: RIDE_LIMIT_MS });

/** The steps looked at after the end: a length of the test. */
const AFTER = 8;

function sim(seed: number): Sim {
  return createSim({ ...start }, seed, 'computer', buildModules());
}

/** The checkpoints 'end' of the state's log. */
const ends = (s: Sim) => s.state.log.checkpoints.filter((c) => c.why === 'end');

/** After the end: no world tick, no event of a run's end again, the clock of the world stands, the gate counts one a step. */
function standsStill(s: Sim): void {
  const state = s.state;
  const tick = state.clock.tick;
  const end = { ...state.run.end! };
  let gate = state.run.gateTick;
  for (let i = 0; i < AFTER; i++) {
    const report = s.step();
    expect(report.worldTick).toBe(false);
    expect(report.events.filter((e) => e.type === 'runEnded')).toEqual([]);
    expect(state.clock.tick).toBe(tick);
    expect(state.run.gateTick).toBe(gate + 1);
    expect(state.run.end).toEqual(end);
    expect(state.run.phase).toBe('defeat');
    gate = state.run.gateTick;
  }
  expect(ends(s).length).toBe(1);
}

describe('the death moment\'s two ends in the real loop (addendum 012, rule 4)', () => {
  it('the rider and the field it rides on are the real ones', () => {
    expect(realModules()).toContain('rider');
    expect(realModules()).toContain('field');
  });

  for (const seed of BED_SEEDS) {
    it(`seed ${seed}: the lethal hit with no revive left settles the run in its own step, and the gate counts on from it`, () => {
      const s = sim(seed);
      const state = s.state;
      s.step();
      state.rider.reviveLeft = 0;
      state.rider.hp = 0; // the test's hand: the hit that took the last of his health
      const gate = state.run.gateTick;
      const report = s.step();
      const tick = state.clock.tick;
      expect(report.worldTick).toBe(true);
      expect(report.events.filter((e) => e.type === 'runEnded').map((e) => (e.type === 'runEnded' ? e.route : ''))).toEqual(['death']);
      expect(state.run.phase).toBe('defeat');
      expect(state.run.end!.route).toBe('death');
      expect(state.run.end!.tick).toBe(tick);
      // The checkpoint 'end' is written at the step's close: the gate tick of the lethal step, and one.
      expect(ends(s).map((c) => [c.gateTick, c.tick])).toEqual([[gate + 1, tick]]);
      expect(state.run.gateTick).toBe(gate + 1);
      standsStill(s);
    });

    it(`seed ${seed}: the press of Fall settles the run in the step of the press, and the gate counts on from it`, () => {
      const s = sim(seed);
      const state = s.state;
      s.step();
      state.rider.reviveLeft = 1;
      state.rider.hp = 0;
      const prompt = s.step();
      expect(prompt.events.some((e) => e.type === 'revivePrompt')).toBe(true);
      expect(state.run.end).toBeNull();
      const overlay = state.run.overlay!;
      expect(overlay.kind).toBe('revive');
      // The prompt's guard: an answer before it chooses nothing; the steps to it are counted by the gate.
      while (state.run.gateTick < overlay.inputFrom) {
        const waited: StepReport = s.step();
        expect(waited.worldTick).toBe(false);
        expect(state.run.end).toBeNull();
      }
      const tick = state.clock.tick;
      const gate = state.run.gateTick;
      const fall: InputBody = { type: 'prompt', prompt: 'revive', rise: false };
      const report = s.step([fall]);
      expect(report.events.filter((e) => e.type === 'runEnded').map((e) => (e.type === 'runEnded' ? e.route : ''))).toEqual(['death']);
      expect(state.run.phase).toBe('defeat');
      expect(state.run.end!.route).toBe('death');
      // No world tick between the prompt and the press: the run's end carries the tick of the lethal hit.
      expect(state.run.end!.tick).toBe(tick);
      expect(ends(s).map((c) => [c.gateTick, c.tick])).toEqual([[gate + 1, tick]]);
      standsStill(s);
    });
  }
});
