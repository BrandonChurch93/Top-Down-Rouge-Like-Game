// THE TEACHING CHEST IS GIVEN ONCE: NO LATER RIDE HOLDS IT (the keeper's row O2194, a fault of the first ten
// minutes: "each restart of a first ride gives the teaching chest again"; lent to the Land 8 seat by the keeper's
// mail of Dec 10, 2026, 12:43 PM MT; the screens' app builder's yes of 12:46 PM MT: "the test alone, a new file
// tests/app/teaching-chest-once.test.ts ... Hold what a player meets on the app's own road: a first ride
// restarted (Restart from Pause, and Try again from Defeat) gives no second teaching chest").
//
// THE PLAN: game-plan/GAME-PLAN-exact-rules.md l.49, D2 ("On first opening of the first run, the first chest
// uses `first_chest_rank_count` instead of its baseline roll. ... If no chest was touched in that run, the
// teaching count is not transferred to a later run"); l.227, J21 ("First chest help can appear when a later
// chest is reached, but no later run gets the first-run count override").
// THE RULING: the lead's of Dec 9, 2026, 12:32 AM MT ("a Restart ends a run and begins a later one. Its start
// is the start of the ride before but for three things: firstRun is false ...").
//
// WHAT STOOD BEFORE THIS FILE: tests/app/restart-begins.test.ts and tests/sim/integration/restart-start.test.ts
// hold the START of the ride a Restart begins (`firstRun` false); the second names as not held "the first
// chest of the ride after a Restart (the chests' own reading of `firstRun`)". No test of main rode a later
// ride to its first chest, and none held Try again.
//
// THE ROAD: the page's own core in the wide window, the Title's Ride of a new profile (a first run), then the
// player's own presses: Pause, Restart and its confirm; or, after a death, Try again and the Loadout's Ride
// out. The death is the one helper's of tests/app/helpers.ts (`toDefeat`, the lead's ruling of Dec 9, 2026,
// 3:57 AM MT). The chest is dropped under the rider by the rules' own `chests.drop`, as
// tests/app/chest-lesson.test.ts lays one, at the step the test asks for it; the field holds no foe.
//
// WHAT A CHEST HOLDS AND WHAT WAS ROLLED FOR IT are both read from the ride: the count of the overlay that
// opens, and the outcome of the plan's draw `chestDrop` of that chest (src/sim/contract/ctx.ts keeps every
// draw in the state). A later ride's first chest must hold its roll. Where the roll IS the teaching count the
// two cannot be told apart, so each clause rides seed after seed until the later ride rolls another count,
// and says so if none does. No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { settingNumber } from '../../src/data/index';
import { buildModules } from '../../src/sim/index';
import type { Ctx, Modules, State } from '../../src/sim/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { createSaves, memoryDoor, type Saves } from '../../src/app/save/index';
import { CHEST_COLLECT } from '../../src/ui/binders/teach_captions';
import { words } from '../../src/ui/words';
import { SEED, composed, handLimit, toDefeat, windowOf } from './helpers';

const WINDOW = 'wide';
const RIDE = 'menu.title.ride';
const SKIP = 'run.chest.skip';
const COLLECT = 'run.chest.collect';
const SOURCE = 'elite';
/** The first operation of a draw (src/sim/chests/index.ts draws a chest's roll at it). */
const FIRST_OP = 0;
/** The test's own patience, no number of the game: the seeds ridden before a clause says no ride told the two counts apart. */
const SEEDS_TRIED = 40;

/** The count the first chest of a first run holds (exact-rules D2). */
const TEACH = settingNumber('first_chest_rank_count');

/** A ride on the page's core, and the test's hand on its one chest: while `ask` stands, a chest is dropped under the rider if the ride has had none. */
interface Ridden { core: Core; hand: { ask: boolean } }

function ridden(seed: number, window = WINDOW, saves?: Saves): Ridden {
  const hand = { ask: false };
  const modules = (): Modules => {
    const base = buildModules();
    return {
      ...base,
      enemies: {
        ...base.enemies,
        init() {},
        move(state: State, ctx: Ctx) {
          if (hand.ask && state.field.chests.length === 0 && state.run.overlay === null) ctx.modules.chests.drop(state, ctx, { ...state.rider.pos }, SOURCE);
        },
      },
    };
  };
  const core = createCore({ window: windowOf(window), seed, modules, saves });
  expect(core.act(RIDE)).toBe('screen');
  core.step();
  expect(core.state(), 'a ride stands').not.toBeNull();
  expect(core.state()!.meta.start.firstRun, 'the Title\'s Ride of a new profile begins a first run').toBe(true);
  return { core, hand };
}

/** Steps until `done` says so; throws past the hand's limit. */
function until(core: Core, done: () => boolean, what: string): void {
  for (let n = 0; n < handLimit(); n += 1) { if (done()) return; core.step(); }
  throw new Error(`${what}: not in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}

/** The ride's first chest asked for and opened: what it holds, and what the plan's draw rolled for it. */
function firstChest(r: Ridden): { held: number; rolled: number } {
  const { core } = r;
  expect(core.state()!.stats.chests, 'no chest was opened in this ride yet').toBe(0);
  r.hand.ask = true;
  until(core, () => core.state()!.run.overlay?.kind === 'chest', 'the chest opens');
  r.hand.ask = false;
  const overlay = core.state()!.run.overlay;
  if (overlay === null || overlay.kind !== 'chest') throw new Error('no chest is open');
  const drawn = core.state()!.draws.chestDrop.find((d) => d.object === overlay.chestId && d.op === FIRST_OP);
  if (drawn === undefined) throw new Error('the open chest has no roll among the ride\'s draws');
  return { held: overlay.count, rolled: (drawn.outcome as { count: number }).count };
}

/** The open chest skipped and collected by the player's own presses. */
function collected(core: Core): void {
  until(core, () => {
    const overlay = core.state()!.run.overlay;
    if (overlay === null) return true;
    if (overlay.kind === 'chest') core.act(overlay.stage === 'reveal' ? SKIP : COLLECT);
    return false;
  }, 'the chest is collected');
}

/** The later ride a road begins, by the player's presses: it stands, not ended, and is no first run. */
type Road = (core: Core) => void;

/** Pause's Restart and its confirm (as tests/app/restart-begins.test.ts presses them). */
const restart: Road = (core) => {
  if (core.state()!.run.pause === null) { expect(core.act('pause')).toBe('input'); core.step(); }
  expect(core.screen().id).toBe('pause');
  core.act('run.pause.restart');
  core.step();
  expect(core.screen()).toEqual({ id: 'restart_confirm', moment: 'restart_confirm' });
  const seed = core.state()!.meta.seed;
  core.act('run.pause.restart_btn');
  core.step();
  expect(core.state()!.run.end, 'a ride stands after the confirm').toBeNull();
  // A new ride: its seed is not the seed before (a Restart taken at a ride's first step has no earlier tick to tell by).
  expect(core.state()!.meta.seed, 'and it is a new one').not.toBe(seed);
};

/** A death, then Defeat's Try again and the Loadout's Ride out (as tests/app/doors.test.ts presses them). */
const tryAgain: Road = (core) => {
  const seed = core.state()!.meta.seed;
  toDefeat(core);
  expect(core.screen().id).toBe('defeat');
  expect(core.act('run.result.retry')).toBe('screen');
  expect(core.screen().id).toBe('loadout');
  expect(core.act('menu.loadout.ride_out')).toBe('screen');
  core.step();
  expect(core.state(), 'a ride stands after Ride out').not.toBeNull();
  expect(core.state()!.run.end, 'and it is not ended').toBeNull();
  expect(core.state()!.meta.seed, 'and it is a new one').not.toBe(seed);
};

const ROADS: readonly { name: string; go: Road }[] = [
  { name: 'Restart from Pause', go: restart },
  { name: 'Try again from Defeat', go: tryAgain },
];

/** What the first ride did with its chest before the road was taken. */
const BEFORE = [
  { name: 'no chest touched in the first ride', touch: false, twice: false },
  { name: 'the first ride\'s teaching chest opened and collected', touch: true, twice: false },
  { name: 'no chest touched, and the road taken twice', touch: false, twice: true },
] as const;

describe('the teaching chest is given once: no later ride holds it (O2194; exact-rules D2 and J21)', () => {
  it('remembers the visible lone Collect lesson after Skip on the first chest reached after Retry', async () => {
    const door = memoryDoor(new Map());
    const saves = createSaves({ door });
    await saves.open();
    const ride = ridden(SEED, 'phoneUpright', saves);
    const { core } = ride;
    toDefeat(core);
    await saves.retry();
    expect(saves.account().first_ride).not.toContain(CHEST_COLLECT);
    core.act('run.result.retry');
    core.act('menu.loadout.ride_out');
    core.step();
    expect(firstChest(ride).held).toBe(1);
    until(core, () => core.act(SKIP) !== 'none', 'Skip');
    until(core, () => composed(core).controls.some(c => c.id === COLLECT && c.enabled), 'summary');
    expect(composed(core).items.some(item => item.kind === 'text' && item.text === words(CHEST_COLLECT))).toBe(true);
    expect(saves.account().first_ride).not.toContain(CHEST_COLLECT);
    collected(core);
    await saves.retry();
    const reopened = createSaves({ door });
    await reopened.open();
    expect(reopened.account().first_ride.filter(key => key === CHEST_COLLECT)).toHaveLength(1);
  }, RIDES_LOOP_MS);

  it('THE CONTROL: the first chest of a first ride holds first_chest_rank_count whatever was rolled, on a seed whose roll is another count', () => {
    for (let n = 0; n < SEEDS_TRIED; n += 1) {
      const chest = firstChest(ridden(SEED + n));
      expect(chest.held, `seed ${SEED + n}: rolled ${chest.rolled}`).toBe(TEACH);
      if (chest.rolled !== TEACH) return;
    }
    throw new Error(`In ${SEEDS_TRIED} seeds every first chest rolled the teaching count: the control tells nothing`);
  }, RIDES_LOOP_MS);

  for (const road of ROADS) for (const before of BEFORE) {
    it(`${road.name}, ${before.name}: the later ride is no first run and its first chest holds its own roll, on a seed whose roll is not the teaching count`, () => {
      for (let n = 0; n < SEEDS_TRIED; n += 1) {
        const r = ridden(SEED + n);
        if (before.touch) {
          expect(firstChest(r).held, `seed ${SEED + n}: the first ride's chest is the teaching chest`).toBe(TEACH);
          collected(r.core);
        }
        road.go(r.core);
        if (before.twice) road.go(r.core);
        const chest = firstChest(r);
        // What the player meets comes first; the start's own word after it (exact-rules l.227, J21).
        expect(chest.held, `seed ${SEED + n}: the later ride's first chest rolled ${chest.rolled}`).toBe(chest.rolled);
        expect(r.core.state()!.meta.start.firstRun, `seed ${SEED + n}: no later run gets the first-run count override`).toBe(false);
        if (chest.rolled !== TEACH) return;
      }
      throw new Error(`In ${SEEDS_TRIED} seeds every later ride rolled the teaching count: the clause tells nothing`);
    }, RIDES_LOOP_MS);
  }
});
