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
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { composed, handLimit, SEED, stepTo, WINDOW_NAMES, windowOf } from './helpers';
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
const FIRST_CARD = 'card:0';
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
  return { core, store, tick };
}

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
