// THE STEPS SINCE THE RUN'S END, TOLD TO THE SCENE (the lead's order of Dec 6, 2026, 7:39 AM MT: "THE KNIGHT'S
// FALL DOES NOT PLAY ON THE REAL PAGE ... the fall's age is the gate's steps since the end, and the app takes no
// step after the end ... so the painter holds the fall's first picture ... RULED: the app tells the scene the
// steps since the end (its own count beside deathMomentLeft, counting on under Defeat) by one door of the
// scene's view; no rule, hash or replay changes ... red first (a test that the count grows through the death
// moment and under Defeat)").
// The door's name and meaning are the scene builder's (his mail of 7:40 AM MT): `setSinceEnd(steps | null)` on
// the level's view; "0 on the picture of the ending step itself (the lethal hit with no revive left, or the
// press of Fall), 1 after the first call of core.step that took no step of the rules, and so on, one a call
// ... It COUNTS ON under Defeat and Victory ... `null` = not told ... While the run lives, or no run stands:
// null ... Every route of an end alike". Called "through an optional member (a TakesSinceEnd of
// src/app/world.ts, as TakesFlashing)".
// Here: the core's count (src/app/core.ts `sinceEnd`) and the teller the page calls before each drawing
// (src/app/world.ts `tellSinceEnd`). The length of the moment is the data's; no number of the game is typed.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { tellSinceEnd } from '../../src/app/world';
import type { TakesSinceEnd } from '../../src/app/world';
import { ticksOf } from '../../src/sim/index';
import { FALL } from '../../src/ui/binders/revive_prompt';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { handLimit, makeCore } from './helpers';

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
/** The count from the ending step: 0 on it, one more a call of the loop's step, through the moment and on under the results; the rules' state untouched. */
function countsOn(core: Core, results: string): void {
  const state = core.state()!;
  const hash = core.stateHash(), steps = core.replay()!.steps, gate = state.run.gateTick;
  expect(core.sinceEnd(), 'on the ending step').toBe(0);
  // Twice the moment: through it, and as long again under the results screen.
  const calls = 2 * momentTicks(core);
  for (let i = 1; i <= calls; i++) {
    expect(core.step(), 'the rules take no step after the end').toBe(false);
    expect(core.sinceEnd(), `after call ${i}`).toBe(i);
  }
  expect(core.screen().id).toBe(results);
  expect(core.sinceEnd()).toBeGreaterThan(momentTicks(core));
  expect(core.stateHash()).toBe(hash);
  expect(core.replay()!.steps).toBe(steps);
  expect(state.run.gateTick).toBe(gate);
}

describe('the steps since the run\'s end', () => {
  it('no run stands, or the run lives: not told', () => {
    const core = makeCore();
    expect(core.sinceEnd()).toBeNull();
    core.act('menu.title.ride');
    expect(core.sinceEnd()).toBeNull();
    for (let i = 0; i < momentTicks(core); i++) { core.step(); expect(core.sinceEnd()).toBeNull(); }
  }, RIDES_LOOP_MS);

  it('the lethal hit with no revive left: 0 on that step, one more a call through the death moment and on under Defeat', () => {
    const core = riding();
    struck(core, 0);
    expect(core.step()).toBe(true);
    expect(core.state()!.run.end!.route).toBe('death');
    countsOn(core, 'defeat');
  }, RIDES_LOOP_MS);

  it('the press of Fall: counted from the step that takes the press', () => {
    const core = riding();
    struck(core, 1);
    core.step();
    expect(core.screen().id).toBe('revive_prompt');
    expect(core.sinceEnd()).toBeNull();
    let n = 0;
    while (core.state()!.run.end === null && n < handLimit()) { core.act(FALL); core.step(); n += 1; }
    expect(core.state()!.run.end).not.toBeNull();
    countsOn(core, 'defeat');
  }, RIDES_LOOP_MS);

  // End the run goes to the Main menu (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8 (3); exact-rules l.113):
  // no ended ride stands for the scene to count over.
  it('an end that leaves the ride holds no count: End the run goes to Main', () => {
    const core = riding();
    for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
    expect(core.screen().id).toBe('main_menu');
    expect(core.sinceEnd()).toBeNull();
    core.step();
    expect(core.sinceEnd()).toBeNull();
  }, RIDES_LOOP_MS);

  it('a new ride after an end holds no count of the last', () => {
    const core = riding();
    struck(core, 0);
    core.step();
    for (let i = 0; i < momentTicks(core); i++) core.step();
    expect(core.sinceEnd()).toBe(momentTicks(core));
    expect(core.act('run.result.retry')).not.toBe('none');
    expect(core.sinceEnd()).toBeNull();
  }, RIDES_LOOP_MS);

  it('the teller hands the scene each word it is given, and a scene without the door is told nothing and throws nothing', () => {
    const told: (number | null)[] = [];
    const scene: TakesSinceEnd = { setSinceEnd: (steps) => { told.push(steps); } };
    const core = riding();
    tellSinceEnd(scene, core.sinceEnd());
    struck(core, 0);
    core.step();
    tellSinceEnd(scene, core.sinceEnd());
    core.step();
    tellSinceEnd(scene, core.sinceEnd());
    tellSinceEnd(scene, core.sinceEnd());
    expect(told).toEqual([null, 0, 1, 1]);
    expect(() => tellSinceEnd({}, core.sinceEnd())).not.toThrow();
  }, RIDES_LOOP_MS);
});
