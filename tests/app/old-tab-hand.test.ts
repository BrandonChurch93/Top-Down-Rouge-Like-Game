// THE PROFILE GOES TO ANOTHER PAGE WHILE A HAND STANDS OPEN: PAUSE STANDS OVER THE HAND, AND THE RIDE GOES NO
// FURTHER ON THE PAGE THAT READS ONLY (the lead's row of Dec 10, 2026, 2:39 PM MT, fault 1b: "the old tab after
// Take over is told nothing ... RESUME rides on"; game-plan/GAME-PLAN-exact-rules.md l.129, H6: "Losing the
// claim pauses the run and prevents any later change to its shared profile"; "starting, resuming ... is
// disabled there").
//
// tests/app/old-tab-told.test.ts (floor reader 6's) holds the ride on the open field. This file holds what
// that one names as not asked: the claim lost under a hand, at rest and in its choice, and the raw input of a
// resume (`Core.press`, the way a key of the page reaches the rules beside the screen's controls).
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS. A Level Up hand is open in the first tab; the second takes the
// profile. The first tab stands on Pause; RESUME is lit; pressed, the hand comes back, a card is picked and
// the ride goes on in a tab that writes nothing.
// AND THE PROFILE COMING BACK (H6: "After release or takeover reread storage before offering Resume, and never
// merge two runs"): the page whose ride lost the profile takes the profile again while that ride still stands
// paused in its memory. The ride of memory is not the profile's any more: it is dropped, the page stands on
// Main, and nothing of it is written over what the store holds. No screen offers that Take over over a ride
// today (the banner stands on the Title and on Main); the save is asked as the control would ask it, so the
// clause holds when the banner comes to Pause (fault 2b).
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { ACTION as ABANDON_ACTION, screens as ABANDON_SCREENS } from '../../src/ui/binders/abandon_confirm';
import { RIDE_OUT } from '../../src/ui/binders/loadout';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import type { Saves } from '../../src/app/save/index';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, quietField, SEED, stepTo, WINDOW_NAMES, windowOf } from './helpers';
import { lastingStore } from './save/kit';
import { browser, openPage, within } from './save/web';

/** The limit of a test of this file: each rides the real loop to a hand. */
const TEST_MS = RIDES_LOOP_MS;
/** The windows of the showcase: the rows that hold a size (the file also holds a note). */
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const RIDE = 'menu.title.ride';
const HAND = 'level_up';
const PAUSE_SCREEN = 'pause';
const RESUME = 'run.pause.resume';
const RESTART = 'run.pause.restart';
/** Restart's prompt: its confirm and its way back (src/app/core.ts, the stage `restart` of Pause). */
const RESTART_CONFIRM = 'run.pause.restart_btn';
const RESTART_CANCEL = 'run.pause.leave_cancel';
const FIRST_CARD = 'card:0';
const MAIN = 'main_menu';
/** The road from Main into a ride (as tests/app/kept-notice.test.ts walks it). */
const ABANDON_SCREEN = ABANDON_SCREENS[0];
const FROM_MAIN = ['level_select', 'menu.map.enter', 'menu.land.start', RIDE_OUT];
/** The store, letter for letter (tests/app/save/tabs.test.ts has the same). */
const whole = (kept: Map<string, string>): string[] => [...kept.entries()].map(([k, v]) => `${k}=${v}`).sort();
const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** The steps of one second of the ride, by the core's own data. */
const second = (core: Core): number => core.data.stepHz;

interface At { core: Core; store: ReturnType<typeof lastingStore>; tick: number }
/** A page whose ride stands on a hand, at rest or in the choice of a card, and another page that then takes the profile. */
async function takenUnderHand(window: string, chosen: boolean): Promise<At> {
  const store = lastingStore();
  const web = browser();
  const a = await openPage(store.door(), web.tab());
  const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, handMoment: true });
  expect(core.act(RIDE)).not.toBe('none');
  stepTo(core, HAND);
  while (core.ui().handMoment?.name !== 'rest') expect(core.step()).toBe(true);
  if (chosen) {
    expect(core.act(FIRST_CARD)).not.toBe('none');
    expect(core.step()).toBe(true);
    expect(core.ui().handMoment?.name, 'the choice plays after the pick').toBe('choice');
  }
  const b = await openPage(store.door(), web.tab());
  expect((await within(b.saves.takeOver())).status).toBe('saved');
  expect(a.saves.status()).toBe('elsewhere');
  const tick = core.state()!.clock.tick;
  core.step();
  // H6: "Losing the claim pauses the run": the rules hold the Pause at once. The choice of a card plays out
  // under it as the app's own picture (tests/app/hand-pause.test.ts: "the pick is the rules' at once, then the
  // Pause"), the field standing; then the Pause is the screen.
  expect(core.state()!.run.pause, 'the rules hold the Pause').not.toBeNull();
  for (let n = 0; core.screen().id !== PAUSE_SCREEN && n < handLimit(); n++) core.step();
  expect(core.state()!.clock.tick, 'no step of the field since the profile went').toBe(tick);
  // H6: "A deliberate Take over asks the old tab to checkpoint and release": what the other page is offered
  // is the ride as it stood at the taking, paused, and not an older checkpoint of it.
  const offered = b.saves.run();
  if (offered.kind !== 'ready') throw new Error('The page that took the profile was offered no ride.');
  expect(offered.state.run.pause, 'the ride given over is paused').not.toBeNull();
  expect(offered.state.clock.tick, 'the ride given over is the ride as it stood').toBe(tick);
  return { core, store, tick };
}

/** A save whose word of the profile's going never reaches the page (a listener that is not kept). */
const unheard = (saves: Saves): Saves => ({ ...saves, onClaim: () => undefined });

describe('the profile goes to another page while a hand stands open (exact rules H6, l.129)', () => {
  for (const window of WINDOWS) {
    for (const chosen of [false, true]) {
      const where = chosen ? 'in the choice of a card' : 'at rest';
      it(`${window}, the hand ${where}: Pause stands over it; RESUME and Restart are not drawn live and take no press; no raw resume is taken; the clock stands and the store is not written`, async () => {
        const { core, store, tick } = await takenUnderHand(window, chosen);
        expect(core.screen().id, 'H6: "Losing the claim pauses the run"').toBe(PAUSE_SCREEN);
        const kept = whole(store.kept);
        expect(live(core), 'H6: "resuming ... is disabled there"').not.toContain(RESUME);
        expect(live(core), 'H6: "starting ... is disabled there"').not.toContain(RESTART);
        expect(core.act(RESUME)).toBe('none');
        expect(core.act(RESTART)).toBe('none');
        // The way a key of the page reaches the rules beside the screen's controls.
        core.press({ type: 'resume' });
        for (let n = 0; n < second(core); n++) core.step();
        expect(core.state()?.run.pause ?? null, 'the Pause stands').not.toBeNull();
        expect(core.screen().id).toBe(PAUSE_SCREEN);
        expect(core.state()!.clock.tick).toBe(tick);
        expect(whole(store.kept)).toEqual(kept);
      }, TEST_MS);
    }
  }
});

describe('the profile comes back to the page whose ride lost it (exact rules H6, l.129: "never merge two runs")', () => {
  for (const window of WINDOWS) {
    it(`${window}: the ride of memory is dropped: no ride stands, the page is on Main, and its steps write nothing over the store`, async () => {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
      expect(core.act(RIDE)).not.toBe('none');
      while (core.screen().id !== 'hud') core.step();
      for (let n = 0; n < second(core); n++) core.step();
      const b = await openPage(store.door(), web.tab());
      expect((await within(b.saves.takeOver())).status).toBe('saved');
      core.step();
      expect(core.screen().id).toBe(PAUSE_SCREEN);
      // The other page rides the profile's ride on, past a checkpoint, and gives the profile back when asked.
      const offered = b.saves.run();
      if (offered.kind !== 'ready') throw new Error('The page that took the profile was offered no ride.');
      expect((await within(a.saves.takeOver())).status).toBe('saved');
      expect(b.saves.status()).toBe('elsewhere');
      const kept = whole(store.kept);
      // Before the page's next step the ride of memory still stands on its Pause: it is not to be ridden on.
      expect(core.state(), 'the ride stands until the step').not.toBeNull();
      expect(live(core)).not.toContain(RESUME);
      expect(core.act(RESUME)).toBe('none');
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.state(), 'the ride of memory is not taken up again').toBeNull();
      expect(core.screen().id).toBe(MAIN);
      expect(core.act(RESUME)).toBe('none');
      await a.saves.retry();
      expect(whole(store.kept), 'nothing of the dropped ride is written').toEqual(kept);
      // The page is the profile's again: a ride it then begins rides, as any page's.
      for (const id of FROM_MAIN) expect(core.act(id), id).not.toBe('none');
      // The stored ride is the profile's still: the page asks before a new ride is begun over it.
      expect(core.screen().id).toBe(ABANDON_SCREEN);
      expect(core.act(ABANDON_ACTION)).not.toBe('none');
      core.step();
      expect(core.state(), 'a ride stands').not.toBeNull();
      const tick = core.state()!.clock.tick;
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.state()?.clock.tick ?? tick, 'the new ride rides').toBeGreaterThan(tick);
    }, TEST_MS);
  }
});

describe('a page that was not told its profile went (exact rules H6, l.129: "Losing the claim pauses the run")', () => {
  for (const window of WINDOWS) {
    it(`${window}: the ride is paused at the first step that finds the page reads only, and rides no further`, async () => {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      const core = createCore({ window: windowOf(window), seed: SEED, saves: unheard(a.saves), modules: quietField });
      expect(core.act(RIDE)).not.toBe('none');
      while (core.screen().id !== 'hud') core.step();
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.state()!.run.pause).toBeNull();
      const b = await openPage(store.door(), web.tab());
      expect((await within(b.saves.takeOver())).status).toBe('saved');
      expect(a.saves.status()).toBe('elsewhere');
      expect(core.state()!.run.pause, 'the page was not told').toBeNull();
      const tick = core.state()!.clock.tick;
      core.step();
      expect(core.screen().id).toBe(PAUSE_SCREEN);
      expect(live(core)).not.toContain(RESUME);
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.state()!.clock.tick - tick, 'at most the one step that found it').toBeLessThanOrEqual(1);
    }, TEST_MS);
  }
});

describe('the profile goes while Restart\'s prompt stands open (exact rules H6, l.129: "starting ... is disabled there")', () => {
  for (const window of WINDOWS) {
    it(`${window}: the prompt's Restart is not drawn live and takes no press; its Cancel is; the ride stands paused`, async () => {
      const store = lastingStore();
      const web = browser();
      const a = await openPage(store.door(), web.tab());
      const core = createCore({ window: windowOf(window), seed: SEED, saves: a.saves, modules: quietField });
      expect(core.act(RIDE)).not.toBe('none');
      while (core.screen().id !== 'hud') core.step();
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.act('pause')).not.toBe('none');
      core.step();
      expect(core.act(RESTART)).not.toBe('none');
      core.step();
      expect(live(core), 'before the profile goes the prompt\'s Restart is live').toContain(RESTART_CONFIRM);
      const b = await openPage(store.door(), web.tab());
      expect((await within(b.saves.takeOver())).status).toBe('saved');
      core.step();
      const tick = core.state()!.clock.tick;
      expect(live(core)).not.toContain(RESTART_CONFIRM);
      expect(live(core)).toContain(RESTART_CANCEL);
      expect(core.act(RESTART_CONFIRM)).toBe('none');
      for (let n = 0; n < second(core); n++) core.step();
      expect(core.state()?.run.pause ?? null, 'the ride stands, paused').not.toBeNull();
      expect(core.state()!.clock.tick).toBe(tick);
      expect(core.act(RESTART_CANCEL)).not.toBe('none');
      core.step();
      expect(core.screen().id).toBe(PAUSE_SCREEN);
    }, TEST_MS);
  }
});
