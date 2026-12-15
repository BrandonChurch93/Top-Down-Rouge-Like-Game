// ROW O1748, ITS SECOND LINE: A THROW WHILE RESUME'S ROAD IS RIDDEN (the fault plate's lines its builder named
// not done at the hand-in of O1168: "BUILD-55 (d), a throw while Resume's road is being ridden: waits on
// Resume's road", work/reports/screens_app_builder.md at agent/screens-fault-plate 81ad991f, l.53).
//
// THE PLAN: work/manager/BUILD-55.md, point 2 (d), l.20: "A RIDE THAT THROWS AGAIN FROM ITS CHECKPOINT must not
// hold the player: the next launch still lets him give the ride up by the plan's own way (GAME-PLAN-settings.md
// l.316 names `Abandon` among the prompts). ASKED, one test in words: throw, launch, Resume, throw, launch, the
// ride given up." And 2 (a), l.17: "From the throw on, that page changes no record of the ride and none of the
// account"; 2 (c), l.19: "the ride is offered again by the plan's own Resume (H4, I7), not by the plate."
//
// THIS FILE IS THAT ONE TEST, through the app's core on a real save (the save's own door of memory: what a
// page opened on a copy of the store reads is what a page loaded again would read), in each reference window:
//   throw   a ride of the profile, its checkpoint written at a Pause, rides on and the loop throws: caught,
//           the page halted, nothing of the store moved; the plate's one action asks the launch anew;
//   launch  a page opened on the store is offered that ride, at that checkpoint;
//   Resume  Main's card, the panel, RESUME: the ride stands as the rules' door of a take-up lays what the store holds;
//   throw   it rides on and throws again: caught, the page halted, the store as it stood before the throw,
//           the checkpoint the same one;
//   launch  a page opened on the store is offered the ride still, and Main's card is live;
//   the ride given up: the panel's ABANDON and the prompt's action: no ride is left, the card is gone, and
//           a page opened once more finds none.
// THE TEST DOOR is the core's own `onStep`, as tests/app/ride-fault.test.ts opens it; the frame runs under the
// catch the page's frame runs under (src/app/ride-fault.ts `underCatch`, with the doors src/app/game.ts hands it).
// The road walked is the one tests/app/resume-road.test.ts walks (row O1360): the Title's MAIN MENU, Main's
// card, the Resume panel.
// A TEST ALONE: no file of src is moved and no other file of tests. The page's own half (the loop not asked
// again, the plate painted, the launch anew in a browser) is not reached here: tests/app/page-check.mjs.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { underCatch } from '../../src/app/ride-fault';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { hashState, resumeRide, stepHz } from '../../src/sim/index';
import type { State } from '../../src/sim/index';
import { ACTION } from '../../src/ui/binders/abandon_confirm';
import { RESUME_CARD } from '../../src/ui/binders/main_menu';
import { ABANDON, RESUME } from '../../src/ui/binders/resume_panel';
import { MAIN_MENU, RIDE } from '../../src/ui/binders/title';
import { FAULT_BACK } from '../../src/ui/fault-plate';
import showcase from '../../config/showcase.json';
import { composed, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The time limit of every test of this file, in ms, its own named number: each rides the real loop and opens the save five times. */
const RIDES_THE_LOOP_MS = 240_000;
/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const PAUSE = 'pause';
const RIDE_ON = 'run.pause.resume';
/** The fault of the test door. */
const FAULT = new Error('the test door\'s throw');
/** One frame of the display at the rules' own rate: one step. */
const frameS = (): number => 1 / stepHz();
/** Everything asked of the store so far has been answered: the save answers its asks in their order. */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** Every entry the store holds. */
const whole = (map: Map<string, string>): string[] => [...map.entries()].map(([k, v]) => `${k}=${v}`).sort();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);

interface Page { saves: Saves; core: Core; map: Map<string, string>; told: unknown[]; launched: () => number; frame: () => boolean }

/** A page launched on a store, in a window: the save opened, the app's core over it, its frame under the catch as the page's is. */
async function launch(window: string, map: Map<string, string>): Promise<Page> {
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  const told: unknown[] = [];
  let launches = [].length;
  core.onRelaunch = () => { launches += [core].length; };
  const doors = { riding: () => core.state() !== null && core.state()!.run.end === null, tell: (fault: unknown) => { told.push(fault); }, halt: () => core.halt() };
  return { saves, core, map, told, launched: () => launches, frame: () => underCatch(doors, () => { core.frame(frameS()); }) };
}
/** The one place of a weapon's slot that the rules' door of a take-up lays anew (src/sim/contract/types.ts, `Slot`). */
const LAID_ANEW = 'own';
/**
 * The hash of the state of a ride WHOLE, by the rules' own hash as this file asked it before the door was turned,
 * with what the rules' door of a take-up lays anew LEFT OUT BY NAME and nothing else: `LAID_ANEW` of each weapon's
 * slot, laid empty in a copy, so that it is the same on both sides of a compare. The door (src/sim/loop/sim.ts,
 * `resumeRide`) calls each module's own clause of a take-up and lays nothing itself; with the modules this file
 * rides with (`quietField`) the places that differ after it were measured on Dec 14, 2026: four, all of the first
 * weapon's (startAt, side, circle, faced), and no other. Every other place the hash holds is asked as the store
 * holds it (game-plan/GAME-PLAN-exact-rules.md l.125, H4:
 * "Resume restores the saved wave clock, health, build, position, facing, XP and gold";
 * "Restore existing loot and ground chests without duplication"; "keep the encounter cursor";
 * "Preserve depleted revive charges"; "A cleared boss does not restart"; J23's spent charge).
 * The enemies, the director and the boss ride here in their stubs: what H4 has their clauses place, respawn and
 * replay anew at a take-up is not of this file.
 */
const kept = (state: State): string => {
  const copy = structuredClone(state);
  for (const slot of copy.build.weapons) slot[LAID_ANEW] = {};
  return hashState(copy);
};
/**
 * What a page opened on a copy of the store is offered of the ride: why it was kept, its tick and its hash; `kept`,
 * the hash of the state the store holds, whole but for what the door lays anew; and `taken`, the hash of that state
 * as the rules' own door of a take-up from the store lays it (row O158; src/sim/loop/sim.ts `resumeRide`;
 * exact-rules l.125, H4, orders the field laid anew there), called here on a copy with the modules the page rides
 * with. Null where none can be taken up.
 */
async function offered(map: Map<string, string>): Promise<{ why: string; tick: number; hash: string; kept: string; taken: string } | null> {
  const opened = await createSaves({ door: memoryDoor(new Map(map)) }).open();
  if (opened.run.kind !== 'ready') return null;
  const state = opened.run.state;
  return { why: opened.run.why, tick: state.clock.tick, hash: hashState(state), kept: kept(state), taken: hashState(resumeRide(structuredClone(state), quietField()).state) };
}
/** The ride that stands under Pause rides on, and the loop throws at its next step: what the page is left as. The tick the ride stood at when it threw. */
async function thrown(at: Page): Promise<number> {
  const { core, saves, map } = at;
  expect(core.screen().id, 'the ride stands under Pause').toBe(PAUSE);
  expect(core.act(RIDE_ON), 'the Pause is left for the ride').toBe('input');
  expect(at.frame(), 'a frame of the ride, as before').toBe(true);
  expect(core.state()!.run.end, 'the ride is under way').toBeNull();
  await settled(saves);
  const before = whole(map);
  core.onStep = () => { throw FAULT; };
  expect(at.frame(), 'the throw is caught and the loop is not asked again').toBe(false);
  expect(at.told, 'the fault is told once, as thrown').toEqual([FAULT]);
  expect(core.halted(), 'the page is halted').toBe(true);
  expect(composed(core).controls.map((c) => [c.id, c.enabled]), 'the plate\'s one action stands alone').toEqual([[FAULT_BACK, true]]);
  // From the throw on nothing is written: a frame more, a step more, the store's asks answered.
  at.frame();
  core.step();
  await settled(saves);
  expect(whole(map), 'the store as it stood before the throw').toEqual(before);
  // The plate's one action asks the launch anew, once, and writes nothing.
  expect(at.launched()).toBe([].length);
  core.act(FAULT_BACK);
  expect(at.launched(), 'the launch anew is asked once').toBe([core].length);
  await settled(saves);
  expect(whole(map), 'the store as it stood before the throw, after the plate\'s action').toEqual(before);
  return core.state()!.clock.tick;
}
/** On a page launched on a store that holds a ride: the Title's MAIN MENU, Main with its card live. */
function toCard(core: Core): void {
  expect(core.screen().id, 'a launch opens on the Title').toBe('title');
  expect(core.state(), 'no ride is on hand at a launch').toBeNull();
  expect(core.act(MAIN_MENU)).toBe('screen');
  expect(core.screen().id).toBe('main_menu');
  expect(live(core), 'Main\'s Resume card is live').toContain(RESUME_CARD);
}

describe('O1748, BUILD-55 2 (d): a ride that throws again from its checkpoint does not hold the player', () => {
  it.each(WINDOWS)('%s: throw, launch, Resume, throw, launch, the ride given up', async (window) => {
    // A RIDE OF THE PROFILE, its checkpoint written at a Pause (exact-rules H2).
    const first = await launch(window, new Map());
    expect(first.core.act(RIDE)).toBe('screen');
    while (first.core.screen().id !== 'hud') first.core.step();
    first.core.step();
    expect(first.core.act(PAUSE)).toBe('input');
    first.core.step();
    await settled(first.saves);
    const checkpoint = await offered(first.map);
    expect(checkpoint, 'the store holds the ride at its Pause').not.toBeNull();

    // THROW.
    const firstAt = await thrown(first);
    expect(firstAt, 'the ride had ridden on past its checkpoint').toBeGreaterThan(checkpoint!.tick);
    expect(await offered(first.map), 'the checkpoint is the one that stood').toEqual(checkpoint);

    // LAUNCH: a page opened on the store. RESUME: Main's card, the panel, RESUME.
    const second = await launch(window, new Map(first.map));
    toCard(second.core);
    expect(second.core.act(RESUME_CARD)).toBe('screen');
    expect(second.core.screen().id).toBe('resume_panel');
    expect(second.core.act(RESUME), 'RESUME takes the ride up').toBe('screen');
    expect(second.core.state(), 'the ride taken up is on hand').not.toBeNull();
    expect(hashState(second.core.state()!), 'the ride stands as the rules\' door of a take-up lays what the store holds').toBe(checkpoint!.taken);
    expect(kept(second.core.state()!), 'the ride stands whole as the store holds it, less what the door lays anew').toBe(checkpoint!.kept);

    // THROW AGAIN, from its checkpoint.
    const secondAt = await thrown(second);
    expect(secondAt, 'the ride taken up had ridden on past its checkpoint').toBeGreaterThan(checkpoint!.tick);
    expect(await offered(second.map), 'the checkpoint is the one that stood').toEqual(checkpoint);

    // LAUNCH: the ride is offered still. THE RIDE GIVEN UP, by the plan's own way: ABANDON and its prompt's action.
    const third = await launch(window, new Map(second.map));
    expect(third.saves.hasRun(), 'the ride is offered at the next launch').toBe(true);
    toCard(third.core);
    expect(third.core.act(RESUME_CARD)).toBe('screen');
    expect(third.core.act(ABANDON), 'ABANDON takes the press').not.toBe('none');
    expect(third.core.act(ACTION), 'the prompt\'s action is taken').toBe('screen');
    expect(third.core.screen().id).toBe('main_menu');
    expect(third.saves.hasRun(), 'no ride is left').toBe(false);
    expect(live(third.core), 'Main shows no Resume card').not.toContain(RESUME_CARD);
    expect(third.core.halted(), 'the page that gave the ride up is not halted').toBe(false);
    await settled(third.saves);
    expect(await offered(third.map), 'a page opened once more finds no ride').toBeNull();
    console.log(`fault-resume-road, ${window}: the checkpoint "${checkpoint!.why}" at tick ${checkpoint!.tick}; thrown at tick ${firstAt}, and taken up and thrown again at tick ${secondAt}; launches asked ${first.launched()}, ${second.launched()}, ${third.launched()}; the ride given up at the third launch`);
  }, RIDES_THE_LOOP_MS);
});
