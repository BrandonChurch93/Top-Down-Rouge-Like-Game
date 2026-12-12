// O1168: what a player sees when the loop throws in a ride (the manager's BUILD-55, point 2, which the lead
// holds as its own: its order of Dec 4, 2026, 9:11 PM MT).
// "the frames callback catches the throw; the loop stops for good; a plain plate of the games own kit stands
// over the stilled picture; it says only what is true; ONE action, in focus, reached by every input the game
// takes: back to the Title, and that Title is a fresh launchs, nothing of the thrown pages state carried into
// it; no sound of the ride plays on behind the plate; the faults own words stay in the console and are not
// shown; from the throw on the page writes no record of the ride and none of the account".
// "Red first, with a throw made by a test door, in the four windows".
// THE TEST DOOR is the core's own `onStep` (src/app/core.ts: called at the end of every step of the rules): a
// test sets it to a function that throws, and the step of the next frame throws in the frame's callback.
// The app's half under Node: the catch (src/app/ride-fault.ts) and the core from `halt()` on. The page's half
// (the loop that is not asked again, the plate painted, the launch anew) is tests/app/page-check.mjs `fault`.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { Focus, takeIntent } from '../../src/app/inputs/intents';
import type { Intent } from '../../src/app/inputs/intents';
import { underCatch } from '../../src/app/ride-fault';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import type { Saves } from '../../src/app/save/index';
import { stepHz } from '../../src/sim/index';
import { pctOf } from '../../src/ui/chest-extras';
import { FAULT_BACK, FAULT_MOMENT, FAULT_WORDS, RIDE_STOPPED } from '../../src/ui/fault-plate';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import showcase from '../../config/showcase.json';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from './helpers';

/** The reference windows (the table's `note` is a line of words, not a window). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const BACK = 'back';
/** The fault of the test door. */
const FAULT = new Error('the test door\'s throw');
/** One frame of the display at the rules' own rate: one step. */
const frameS = (): number => 1 / stepHz();
const settled = (saves: Saves): Promise<unknown> => saves.retry();
const whole = (map: Map<string, string>): string[] => [...map.entries()].map(([k, v]) => `${k}=${v}`).sort();
type Asked = (event: 'asked' | 'lost') => void | Promise<void>;

interface Page { saves: Saves; core: Core; map: Map<string, string>; told: unknown[]; launched: () => number; claim: Asked; frame: () => boolean }

/** A page on a store with a ride of the profile under way at its hud, in a window; its frame runs under the catch as the page's does. */
async function riding(window: string): Promise<Page> {
  const map = new Map<string, string>();
  const saves = createSaves({ door: memoryDoor(map) });
  await saves.open();
  // The listener the core gives the save for a Take over asked of this page: kept, to be called as the save calls it.
  let claim: Asked = () => {};
  const listen = saves.onClaim.bind(saves);
  saves.onClaim = (listener) => { claim = listener; listen(listener); };
  const core = createCore({ window: windowOf(window), seed: SEED, saves, modules: quietField });
  expect(core.act(RIDE)).toBe('screen');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  await settled(saves);
  const told: unknown[] = [];
  let launches = 0;
  core.onRelaunch = () => { launches += 1; };
  const doors = { riding: () => core.state() !== null && core.state()!.run.end === null, tell: (fault: unknown) => { told.push(fault); }, halt: () => core.halt() };
  return { saves, core, map, told, launched: () => launches, claim: (event) => claim(event), frame: () => underCatch(doors, () => { core.frame(frameS()); }) };
}
/** What a page opened on a copy of the store finds of the ride. */
async function found(map: Map<string, string>): Promise<{ why: string; tick: number } | null> {
  const opened = await createSaves({ door: memoryDoor(new Map(map)) }).open();
  return opened.run.kind === 'ready' ? { why: opened.run.why, tick: opened.run.state.clock.tick } : null;
}
/** The test door: the next step of the rules throws. */
const openDoor = (core: Core): void => { core.onStep = () => { throw FAULT; }; };

describe('O1168: the frame\'s callback under a catch', () => {
  const doors = (riding: boolean) => {
    const seen = { told: [] as unknown[], halts: 0 };
    return { seen, doors: { riding: () => riding, tell: (fault: unknown) => { seen.told.push(fault); }, halt: () => { seen.halts += 1; } } };
  };
  it('a frame that does not throw is a frame as before: nothing is told and nothing halted, and the loop is asked again', () => {
    const { seen, doors: d } = doors(true);
    let ran = 0;
    expect(underCatch(d, () => { ran += 1; })).toBe(true);
    expect([ran, seen.told, seen.halts]).toEqual([1, [], 0]);
  });
  it('a throw in a ride is caught: the fault is told once, as it was thrown, the page is halted once, and the loop is not asked again', () => {
    const { seen, doors: d } = doors(true);
    expect(underCatch(d, () => { throw FAULT; })).toBe(false);
    expect(seen.told).toEqual([FAULT]);
    expect(seen.told[0]).toBe(FAULT);
    expect(seen.halts).toBe(1);
  });
  it('the fault is told before the page is halted: a halt that throws leaves the fault\'s own words told', () => {
    const order: string[] = [];
    expect(underCatch({ riding: () => true, tell: () => { order.push('told'); }, halt: () => { order.push('halted'); } }, () => { throw FAULT; })).toBe(false);
    expect(order).toEqual(['told', 'halted']);
  });
  it('a throw with no ride on hand is caught the same way (row O1379; tests/app/fault-no-ride.test.ts): told once, halted once, and not thrown on', () => {
    const { seen, doors: d } = doors(false);
    expect(underCatch(d, () => { throw FAULT; })).toBe(false);
    expect([seen.told, seen.halts]).toEqual([[FAULT], 1]);
  });
});

describe('O1168: the loop throws in a ride', () => {
  it.each(WINDOWS)('%s: the throw of the test door is caught in the frame; the page is halted; the plate is the screen, with its three words, one control, in focus', async (window) => {
    const { core, told, frame } = await riding(window);
    expect(frame()).toBe(true);
    expect(core.halted()).toBe(false);
    const before = composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
    expect(before).not.toContain(FAULT_BACK);
    openDoor(core);
    expect(frame()).toBe(false);
    expect(told).toEqual([FAULT]);
    expect(core.halted()).toBe(true);
    expect(core.screen()).toEqual({ id: RIDE_STOPPED, moment: FAULT_MOMENT });
    // The picture stays the ride's: its state is still there to be read, and is the state the throw left.
    expect(core.state()).not.toBeNull();
    const plate = composed(core);
    expect(plate.controls.map((c) => [c.id, c.enabled])).toEqual([[FAULT_BACK, true]]);
    const drawn = plate.items.filter((item) => item.kind === 'text').map((item) => (item as { text: string }).text.replace(/\n/g, ' '));
    expect(drawn).toEqual([words(FAULT_WORDS.head), words(FAULT_WORDS.notice), words(FAULT_WORDS.back)]);
    // In focus: where a Confirm lands, with no key pressed before it.
    expect(new Focus().on(core.screen(), plate.controls)).toBe(FAULT_BACK);
    // At each Text size the plate is laid, with its one control.
    for (const scale of textScales()) {
      core.setTextSize(pctOf(scale));
      expect(composed(core).controls.map((c) => [c.id, c.enabled]), `${pctOf(scale)}%`).toEqual([[FAULT_BACK, true]]);
    }
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: the one action is reached by every input the game takes (Confirm, Back, Pause, a press on it) and leads to a launch anew; no other input and no control of the ride does anything', async (window) => {
    const { core, frame, launched } = await riding(window);
    const ofRide = composed(core).controls.map((c) => c.id);
    expect(ofRide.length).toBeGreaterThan(0);
    openDoor(core);
    expect(frame()).toBe(false);
    const focus = new Focus();
    const press = (intent: Intent) => takeIntent(core, focus, composed(core).controls, intent);
    const reach: Intent[] = [{ kind: 'confirm' }, { kind: 'back' }, { kind: 'pause' }];
    let n = 0;
    for (const intent of reach) {
      expect(press(intent), intent.kind).toBe('screen');
      n += 1;
      expect(launched(), intent.kind).toBe(n);
    }
    // A pointer's press, a finger's: the control by its id; and the way back by the id every screen names it with.
    for (const id of [FAULT_BACK, BACK]) {
      expect(core.act(id), id).toBe('screen');
      n += 1;
      expect(launched(), id).toBe(n);
    }
    // No other input does anything, and no control of the ride that stood.
    const others: Intent[] = [{ kind: 'focus', step: 1 }, { kind: 'focus', step: -1, across: true }, { kind: 'quick', position: 1 }, { kind: 'reroll' }, { kind: 'banish' }, { kind: 'hold' }, { kind: 'skip' }, { kind: 'tab', step: 1 }];
    for (const intent of others) { press(intent); expect(launched(), intent.kind).toBe(n); }
    for (const id of ofRide) { expect(core.act(id), id).toBe('none'); expect(launched(), id).toBe(n); }
    expect(core.screen()).toEqual({ id: RIDE_STOPPED, moment: FAULT_MOMENT });
    // The plate stays until the launch: the action carries nothing on and opens no screen of this page.
    expect(core.halted()).toBe(true);
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: from the throw on nothing steps and nothing is written: a frame, a step, the page out of sight, a lost context, a focus lost, a Take over asked, a claim lost; the store holds the last good checkpoint letter for letter', async (window) => {
    const { saves, core, map, frame, claim } = await riding(window);
    const good = await found(map);
    expect(good).not.toBeNull();
    openDoor(core);
    expect(frame()).toBe(false);
    await settled(saves);
    // The step that threw wrote nothing: the store's ride is the one before it.
    expect(await found(map)).toEqual(good);
    const kept = whole(map);
    const hash = core.stateHash();
    const tick = core.state()!.clock.tick;
    const sounds = JSON.stringify(core.soundCounts());
    // The door stays open: a step taken now would throw again. None is taken.
    expect(frame()).toBe(true);
    expect(core.frame(frameS() * WINDOWS.length)).toBe(0);
    expect(core.step()).toBe(false);
    expect(core.away()).toBeNull();
    expect(core.contextLost()).toBeNull();
    core.contextBack();
    core.focusLost();
    core.steer(1, 0);
    await claim('asked');
    await claim('lost');
    expect(core.step()).toBe(false);
    // Each door of the save that writes answers that it did not.
    expect((await saves.checkpoint(core.state()!, 'pick')).saved).toBe(false);
    expect((await saves.leave(core.state()!, 'background')).saved).toBe(false);
    await settled(saves);
    expect(core.stateHash()).toBe(hash);
    expect(core.state()!.clock.tick).toBe(tick);
    expect(core.state()!.run.pause).toBeNull();
    // "no sound of the ride plays on behind the plate": the ride's sounds are counted by the step, and none is counted.
    expect(JSON.stringify(core.soundCounts())).toBe(sounds);
    expect(whole(map)).toEqual(kept);
    expect(await found(map)).toEqual(good);
  }, RIDES_LOOP_MS);

  it.each(WINDOWS)('%s: the window changed under the plate is laid at once (no step is waited for), and the plate stands in it with its one control', async (window) => {
    const { core, frame } = await riding(window);
    openDoor(core);
    expect(frame()).toBe(false);
    for (const other of WINDOWS.filter((name) => name !== window)) {
      core.setWindow(windowOf(other));
      expect(core.window()).toEqual(windowOf(other));
      expect(composed(core).controls.map((c) => [c.id, c.enabled]), other).toEqual([[FAULT_BACK, true]]);
      expect(core.step()).toBe(false);
    }
  }, RIDES_LOOP_MS);

  it('under a Pause the same: a throw of the picture, with no step taken, halts the page and the plate stands in the place of the Pause', async () => {
    const { core, told, launched } = await riding(WINDOWS[0]!);
    expect(core.act('pause')).not.toBe('none');
    core.step();
    expect(core.screen().id).toBe('pause');
    const doors = { riding: () => core.state() !== null && core.state()!.run.end === null, tell: (fault: unknown) => { told.push(fault); }, halt: () => core.halt() };
    expect(underCatch(doors, () => { throw FAULT; })).toBe(false);
    expect(core.screen()).toEqual({ id: RIDE_STOPPED, moment: FAULT_MOMENT });
    expect(composed(core).controls.map((c) => c.id)).toEqual([FAULT_BACK]);
    // Resume, by its control and by the keys' route, is not taken.
    expect(core.act('run.pause.resume')).toBe('none');
    expect(launched()).toBe(0);
    expect(takeIntent(core, new Focus(), composed(core).controls, { kind: 'pause' })).toBe('screen');
    expect(launched()).toBe(1);
    expect(core.state()!.run.pause).not.toBeNull();
  }, RIDES_LOOP_MS);

  it('with no save the same plate and the same one action (with no ride on hand `halt` halts too, row O1379: tests/app/fault-no-ride.test.ts)', () => {
    const core = makeCore(WINDOWS[0]!, SEED, quietField);
    expect(core.halted()).toBe(false);
    expect(core.screen().id).toBe('title');
    expect(core.act(RIDE)).toBe('screen');
    while (core.screen().id !== 'hud') core.step();
    let launches = 0;
    core.onRelaunch = () => { launches += 1; };
    core.halt();
    expect(core.halted()).toBe(true);
    expect(core.screen()).toEqual({ id: RIDE_STOPPED, moment: FAULT_MOMENT });
    expect(core.step()).toBe(false);
    expect(core.away()).toBeNull();
    expect(core.act(FAULT_BACK)).toBe('screen');
    expect(launches).toBe(1);
    // With no hook of the page the action still answers, and throws nothing.
    core.onRelaunch = null;
    expect(core.act(FAULT_BACK)).toBe('screen');
  }, RIDES_LOOP_MS);
});
