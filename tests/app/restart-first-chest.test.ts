// THE FIRST CHEST OF A LATER RUN HOLDS ITS OWN ROLL, NOT THE TEACHING COUNT (row O2194 of the keeper's list, a
// fault of the first ten minutes: "EACH RESTART OF A FIRST RIDE GIVES THE TEACHING CHEST AGAIN").
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.49, D2 ("On first opening of the first run, the first chest uses
// `first_chest_rank_count` instead of its baseline roll ... If no chest was touched in that run, the teaching
// count is not transferred to a later run"); l.227, J21 ("no later run gets the first-run count override").
// THE RULING (the lead, Dec 9, 2026, 12:32 AM MT): "a Restart ends a run and begins a later one".
//
// WHY THIS FILE: tests/app/restart-begins.test.ts holds the START a Restart begins with (firstRun false);
// tests/sim/integration/restart-start.test.ts says of itself "NOT HELD HERE: the first chest of the ride after a
// Restart (the chests' own reading of `firstRun`)". Here the chest itself is opened, on the page's own core with
// the rules of the game whole, and its count is read where the rules lay it (the chest's overlay), beside the
// chest's own roll kept at its drop (the draw `chestDrop`):
//  (1) the first ride's first chest holds the teaching count, which is not its roll (else nothing is proved);
//  (2) after a Restart of that ride, and after a second, the first chest holds its roll (a chest was touched);
//  (3) the same where no chest was touched in the first ride (the Restart asked before one fell);
//  (4) the same after a Defeat, by Retry and the Loadout's Ride out;
//  (5) the same after End the run, by Main and the map; and, where Main offers the way back, the Title behind it
//      offers no Ride: the windows that walked that Title are counted, and the last case asks more than none.
// NOT HELD HERE: a run of a profile kept by a save (the page's store alone stands here); Resume.
// No number of the game is typed: the teaching count is the data's setting, the second is the data's step rate.
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { buildModules, stepHz } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { SEED, composed, handLimit, toDefeat, windowOf } from './helpers';

const RIDE = 'menu.title.ride';
/** The first tick of a ride, and a tick a second in: a Restart can be asked before a chest falls there. */
const FIRST = [RIDE].length;
const LATER = stepHz();
/** The teaching count (exact-rules D2). */
const TEACHING = settingNumber('first_chest_rank_count');

/** The rules of the game with a chest dropped under the rider at a tick of every ride (as tests/app/chest-lesson.test.ts lays one). */
const chestAt = (tick: number) => (): Modules => {
  const base = buildModules();
  return {
    ...base,
    enemies: {
      ...base.enemies,
      init() {},
      move(state: State, ctx: Ctx) {
        if (state.clock.tick === tick) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, 'elite');
      },
    },
  };
};
/** A first ride of a new profile, begun by the Title's Ride. */
function firstRide(window: string, tick: number): Core {
  const core = createCore({ window: windowOf(window), seed: SEED, modules: chestAt(tick) });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  expect(core.state()!.meta.start.firstRun, `${window}: the Title's Ride of a new profile begins a first run`).toBe(true);
  return core;
}
/** Steps until `done` says so; throws past the hand's own limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = [].length; n < handLimit(); n += [what].length) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** The ride's first chest, opened: what the rules lay in it, and what the chest rolled at its drop. */
function firstChest(core: Core, at: string): { count: number; rolled: number; first: boolean } {
  until(core, () => core.state()?.run.overlay?.kind === 'chest', `${at}: a chest opens`);
  const state = core.state()!;
  const open = state.run.overlay!;
  if (open.kind !== 'chest') throw new Error(`${at}: no chest`);
  expect(state.stats.chests, `${at}: it is the ride's first chest`).toBe(FIRST);
  const roll = state.draws.chestDrop.find((d) => d.object === open.chestId);
  expect(roll, `${at}: the chest's roll, kept at its drop`).toBeDefined();
  return { count: open.count, rolled: (roll!.outcome as { count: number }).count, first: state.meta.start.firstRun };
}
/** Pause's Restart and its confirm: a new ride stands. */
function restart(core: Core, at: string): void {
  if (core.state()!.run.pause === null) { expect(core.act('pause'), `${at}: Pause`).toBe('input'); core.step(); }
  expect(core.screen().id, at).toBe('pause');
  core.act('run.pause.restart');
  core.step();
  expect(core.screen().id, at).toBe('restart_confirm');
  const tick = core.state()!.clock.tick;
  core.act('run.pause.restart_btn');
  core.step();
  expect(core.state()!.run.end, `${at}: a ride stands after the confirm`).toBeNull();
  expect(core.state()!.clock.tick, `${at}: and it is a new one`).toBeLessThanOrEqual(tick);
  expect(core.state()!.stats.chests, `${at}: no chest of it is opened yet`).toBe([].length);
}
/** A later run's first chest: the chest's own roll, and no first run. */
function ownRoll(core: Core, at: string): void {
  const chest = firstChest(core, at);
  expect(chest.first, `${at}: no first run (exact-rules l.227, J21)`).toBe(false);
  // Else the line below proves nothing: the roll of this chest is not the teaching count.
  expect(chest.rolled, `${at}: the chest's own roll is not the teaching count ${TEACHING}`).not.toBe(TEACHING);
  expect(chest.count, `${at}: the first chest holds its own roll, not the teaching count ${TEACHING} (exact-rules l.49, D2)`).toBe(chest.rolled);
}
const TIMES = ['a Restart', 'a second Restart'];

describe('the first chest of a later run holds its own roll, not the teaching count (O2194)', () => {
  /** The windows on which the case of End the run walked the Title behind Main: counted by the last case. */
  const walked: string[] = [];
  for (const window of WINDOWS) {
    it(`${window}: the first ride's first chest holds the teaching count; after a Restart, and a second, the first chest holds its roll`, () => {
      const core = firstRide(window, FIRST);
      const taught = firstChest(core, `${window}, the first ride`);
      expect(taught.count, `${window}: the first chest of the first run (D2)`).toBe(TEACHING);
      // Else the test proves nothing: the roll of this chest is not the teaching count.
      expect(taught.rolled, `${window}: the chest's own roll`).not.toBe(TEACHING);
      for (const time of TIMES) {
        restart(core, `${window}, ${time}`);
        ownRoll(core, `${window}, after ${time}`);
      }
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: no chest touched in the first ride, then a Restart, or two: the teaching count is not carried to the later run`, () => {
      const once = firstRide(window, LATER);
      expect(once.state()!.stats.chests, `${window}: no chest was touched in the first ride`).toBe([].length);
      restart(once, `${window}, a Restart`);
      ownRoll(once, `${window}, after a Restart with no chest touched`);
      const twice = firstRide(window, LATER);
      for (const time of TIMES) {
        expect(twice.state()!.stats.chests, `${window}: no chest was touched before ${time}`).toBe([].length);
        restart(twice, `${window}, ${time}`);
      }
      ownRoll(twice, `${window}, after two Restarts with no chest touched`);
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: after a Defeat, Retry and the Loadout's Ride out begin a later run: its first chest holds its roll`, () => {
      const core = firstRide(window, LATER);
      toDefeat(core);
      until(core, () => core.screen().id === 'defeat', `${window}: Defeat stands`);
      expect(core.act('run.result.retry'), `${window}: Retry`).toBe('screen');
      expect(core.screen().id, `${window}: Retry opens the Loadout (exact-rules l.110)`).toBe('loadout');
      expect(core.act(RIDE_OUT), `${window}: Ride out`).toBe('screen');
      core.step();
      expect(core.state(), `${window}: a ride stands`).not.toBeNull();
      ownRoll(core, `${window}, after Retry`);
    }, RIDES_REAL_LOOP_MS);

    it(`${window}: after End the run Main stands, the Title behind it offers no Ride where Main offers the way back, and a ride from the map is a later run: its first chest holds its roll`, () => {
      const core = firstRide(window, LATER);
      for (const id of ['pause', 'run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { expect(core.act(id), `${window}: ${id}`).toBe('input'); core.step(); }
      expect(core.screen().id, `${window}: End the run lands on Main (exact-rules l.113)`).toBe('main_menu');
      expect(core.state(), `${window}: no ride stands`).toBeNull();
      // The way back to the Title, where Main offers one: no Ride of a first run stands there again.
      if (composed(core).controls.some((c) => c.id === 'back' && c.enabled)) {
        expect(core.act('back'), `${window}: Back`).toBe('screen');
        expect(core.screen().id, `${window}: Back on Main opens the Title`).toBe('title');
        expect(composed(core).controls.map((c) => c.id), `${window}: the Title of a profile that rode`).not.toContain(RIDE);
        expect(core.act(RIDE), `${window}: and its press is taken by nothing`).toBe('none');
        expect(core.act('menu.title.main_menu'), `${window}: the Title leads to Main`).toBe('screen');
        walked.push(window);
      }
      for (const id of ['level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT]) expect(core.act(id), `${window}: ${id}`).toBe('screen');
      core.step();
      expect(core.state(), `${window}: a ride stands`).not.toBeNull();
      ownRoll(core, `${window}, after End the run`);
    }, RIDES_REAL_LOOP_MS);
  }

  // THE WALK IS COUNTED: the cases of End the run above ask the Title only where Main offers the way back; were it
  // offered on no window, they would pass with the Title never asked. This case leans on the order as written (it
  // stands last and reads what the cases above noted): ridden without them, under a filter of names, it is red.
  it('the Title behind Main was walked on one window at least (read last, after the cases above: red where it is ridden without them)', () => {
    expect(walked.length, 'the windows on which Main offered the way back and the Title was asked').toBeGreaterThan([].length);
  }, RIDES_REAL_LOOP_MS);
});
