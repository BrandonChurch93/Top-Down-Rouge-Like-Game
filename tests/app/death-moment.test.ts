// The death moment (kit/addenda/012-sizes-and-lengths.md rule 4: "The death moment lasts `death_moment_s`, the
// length of its sound. It is counted from the tick of the lethal hit with no revive left, or from the press of
// Fall. The defeat screen opens when it ends"). The rules settle the run in the lethal step and take no step
// after it (tests/sim/rider/death-moment.test.ts, the rider's builder); the app counts the moment by the steps
// its loop calls (src/app/core.ts), and the defeat screen is not open while it lasts (src/ui/flow.ts).
// The length is the data's; the state is brought to the lethal tick by the test's own hand, as the rider's test does.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { ticksOf } from '../../src/sim/index';
import { FALL } from '../../src/ui/binders/revive_prompt';
import { freshRunUi, runScreen } from '../../src/ui/flow';
import { handLimit, makeCore } from './helpers';

/** The screens that may stand under the moment: the HUD as it stood. */
const UNDER = ['hud', 'boss_bar'];
const momentTicks = (core: Core): number => ticksOf(core.data.number('death_moment_s'));

/** A ride of the first level, a step in. */
function riding(): Core {
  const core = makeCore();
  core.act('menu.title.ride');
  core.step();
  return core;
}
/** The lethal hit by the test's hand: the last of his health gone, with `revives` left. */
function struck(core: Core, revives: number): void {
  const state = core.state()!;
  state.rider.reviveLeft = revives;
  state.rider.hp = 0;
}
/** The moment from the step that ended the run: the HUD stands for the length less that step, then Defeat; the rules take no step in it. */
function momentThenDefeat(core: Core): void {
  const state = core.state()!;
  expect(state.run.end!.route).toBe('death');
  const hash = core.stateHash(), steps = core.replay()!.steps, gate = state.run.gateTick;
  const left = momentTicks(core) - 1;
  expect(left).toBeGreaterThan(0);
  for (let i = 0; i < left; i++) {
    expect(UNDER, `step ${i} of the moment`).toContain(core.screen().id);
    expect(core.step(), 'the rules take no step in the moment').toBe(false);
  }
  expect(core.screen().id).toBe('defeat');
  // The moment is the app's alone: the state, its hash and the replay are as the lethal step left them.
  expect(core.stateHash()).toBe(hash);
  expect(core.replay()!.steps).toBe(steps);
  expect(state.run.gateTick).toBe(gate);
  // And it does not come again.
  core.step();
  expect(core.screen().id).toBe('defeat');
}

describe('the death moment (addendum 012, rule 4)', () => {
  it('the data holds its length, and it is longer than a step', () => {
    const core = makeCore();
    expect(core.data.number('death_moment_s')).toBeGreaterThan(0);
    expect(momentTicks(core)).toBeGreaterThan(1);
  });

  it('the lethal hit with no revive left: the HUD stands for the moment, counted from that step, and Defeat opens when it ends', () => {
    const core = riding();
    struck(core, 0);
    expect(core.step()).toBe(true);
    momentThenDefeat(core);
  });

  it('the press of Fall: the moment is counted from the step that takes the press', () => {
    const core = riding();
    struck(core, 1);
    core.step();
    expect(core.screen().id).toBe('revive_prompt');
    // The prompt's guard: the press is taken at the first step the guard is over.
    let n = 0;
    while (core.state()!.run.end === null && n < handLimit()) {
      core.act(FALL);
      core.step();
      n += 1;
    }
    expect(core.state()!.run.end).not.toBeNull();
    momentThenDefeat(core);
  });

  // End the run goes to the Main menu (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (3); exact-rules l.113).
  it('no moment for an end that is no death: End the run leaves the ride for Main in its own step', () => {
    const core = riding();
    for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
    expect(core.ui().deathMomentLeft ?? 0).toBe(0);
    expect(core.screen().id).toBe('main_menu');
    expect(core.state()).toBeNull();
  });

  it('a state that ended in a death, with nothing of the app held: Defeat (the moment is the app\'s to start)', () => {
    const core = riding();
    struck(core, 0);
    core.step();
    expect(runScreen(core.state()!, freshRunUi()).id).toBe('defeat');
    expect(UNDER).toContain(runScreen(core.state()!, core.ui()).id);
  });

  it('a new ride after a death holds no moment of the last', () => {
    const core = riding();
    struck(core, 0);
    core.step();
    expect(core.ui().deathMomentLeft).toBeGreaterThan(0);
    for (let i = 0; i < momentTicks(core); i++) core.step();
    expect(core.act('run.result.retry')).not.toBe('none');
    expect(core.ui().deathMomentLeft ?? 0).toBe(0);
  });
});
