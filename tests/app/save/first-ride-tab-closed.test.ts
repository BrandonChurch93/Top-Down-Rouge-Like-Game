// THE FIRST RIDE LEFT IN ITS FIRST MINUTES BY A CLOSED TAB, AND THE NEXT LAUNCH (the keeper's LOT UG, clause 2:
// "the first ride left in its first minutes by a closed tab, and the next launch: what Resume offers and that
// the ride it gives is the ride left"). A FINDER'S FILE: tests alone, no file of src.
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.121 (H2): "Checkpoint at Ride start, before showing each drawn
// hand or chest, after each pick or Collect, ... Pause, background, and after `run_checkpoint_s` of otherwise
// live play"; "Use durable state, not a promise that a browser close callback will always run"; l.125 (H4):
// "Resume restores the saved wave clock, health, build, position, facing, XP and gold; no offline simulation";
// l.141 (I1): "only with a valid active ride, also to Resume"; l.143 (I2): "Remember each reached teaching event
// independently in the save"; game-plan/SCREENS-menus.md l.578: "do not swap the saved hand or chest".
//
// WHAT MAIN'S TESTS ALREADY HOLD, AND THIS FILE DOES NOT ASK AGAIN:
//  - tests/app/save/saves.test.ts l.72 and l.99: the save's own half, on the save's ride: a ride whose page
//    ended in live play is offered again and rides on to the state of a ride that never stopped;
//  - tests/app/save/saves.test.ts l.910 and l.959: the page HIDDEN (the browser's word given) is paused and
//    saved, and taken up paused where it was hidden;
//  - tests/app/resume-road.test.ts l.184, l.286, l.313, l.331: the card, the panel and RESUME of a ride SAVED AND
//    LEFT from Pause, on a quiet field, in the page that left and in a page opened again;
//  - tests/app/save/saves.test.ts l.1150: a lesson told is told still when the page ended with the ride unsettled.
//
// WHAT THIS FILE ADDS: the app's own page on the REAL field, the first ride of a profile that never rode, and a
// tab closed with NO word of the browser (no Pause, no hiding):
//  1. IN LIVE PLAY, PAST THE RULES' OWN CHECKPOINT: the next launch offers the ride on Main; RESUME gives the
//     ride as the store held it at the close, to the letter; that is no later than the ride left and no more
//     than `run_checkpoint_s` of play behind it; it is the profile's one ride and a first ride still; nothing was
//     paid; and it rides on and is saved on.
//  2. UNDER THE FIRST CAPTION: the ride offered is its start; the caption stands again, for its lesson was never
//     told, and is told once when its time has run.
//  3. ON THE FIRST HAND: RESUME gives the same hand, card for card; the pick is taken, and the first card's
//     lesson is the account's once.
//
// NOT ASKED HERE, AND NAMED: the returning Title offers MAIN MENU alone and no Resume (the keeper's row O2617,
// I1 l.141 "also to Resume as the primary action"): this file goes to the card by Main and asks nothing of the
// Title's offer.
//
// WHAT A PLAYER SEES WHERE THIS FILE FAILS: a new player's tab is closed by the browser a minute into the first
// ride; on coming back Resume is missing, or gives a ride minutes older than the one left, or another hand
// than the one that stood open, or the first ride's lessons a second time.
// No number, name or word of the game is typed here: the controls, screens and lessons are the code's own names.
import '../../ui/fit/limit-loop';
import { describe, expect, it, vi } from 'vitest';
import { createCore } from '../../../src/app/core';
import type { Core } from '../../../src/app/core';
import type { Saves } from '../../../src/app/save/index';
import { hashState } from '../../../src/sim/index';
import type { State } from '../../../src/sim/index';
import { emptyKept } from '../../../src/ui/binders/g2/account';
import { RESUME_CARD } from '../../../src/ui/binders/main_menu';
import { RESUME } from '../../../src/ui/binders/resume_panel';
import { FIRST_CARD, RIDE as RIDE_LESSON, rideCaptionSeconds, screens as CAPTIONS } from '../../../src/ui/binders/teach_captions';
import { MAIN_MENU as TO_MAIN, RIDE } from '../../../src/ui/binders/title';
import { ticksOf } from '../../../src/sim/contract/ticks';
import { RIDES_LOOP_MS } from '../../ui/fit/patience';
import { composed, SEED, windowOf } from '../helpers';
import { STRETCH, lastingStore } from './kit';
import { browser, openPage } from './web';
import type { Page, Web } from './web';

vi.setConfig({ testTimeout: RIDES_LOOP_MS });

const live = (core: Core): string[] => composed(core).controls.filter((c) => c.enabled).map((c) => c.id);
/** Everything asked of the store so far has been answered (tests/app/resume-road.test.ts). */
const settled = (saves: Saves): Promise<unknown> => saves.retry();
/** The ride the save offers, where it offers one that can be taken up (tests/app/resume-road.test.ts). */
function offered(saves: Saves): State {
  const run = saves.run();
  if (run.kind !== 'ready') throw new Error(`No ride is offered that can be taken up: ${run.kind}.`);
  return run.state;
}

interface At { store: ReturnType<typeof lastingStore>; web: Web; page: Page; core: Core }
async function launch(on?: At): Promise<At> {
  const store = on?.store ?? lastingStore();
  const web = on?.web ?? browser();
  const page = await openPage(store.door(), web.tab());
  return { store, web, page, core: createCore({ window: windowOf('wide'), seed: SEED, saves: page.saves }) };
}
/** A first launch, and RIDE pressed on its Title: the first ride of a profile that never rode, on the real field. */
async function firstRide(): Promise<At> {
  const at = await launch();
  expect(at.core.act(RIDE)).toBe('screen');
  expect(at.core.state()!.meta.start.firstRun).toBe(true);
  return at;
}
/** One step of a player who stands still and takes the first card of any hand that opens. */
function stepOn(core: Core): void {
  const run = core.state()!.run;
  if (run.overlay !== null && run.gateTick >= run.overlay.inputFrom) {
    const first = live(core)[0];
    if (first !== undefined) core.act(first);
  }
  core.step();
}
/** The tab is closed with no word: what the store was asked has been written, and the page hears nothing more. */
async function closed(at: At): Promise<{ left: State; held: State; lessons: string[] }> {
  await settled(at.page.saves);
  const got = { left: structuredClone(at.core.state()!), held: structuredClone(offered(at.page.saves)), lessons: [...at.page.saves.account().first_ride] };
  at.page.tab.end();
  return got;
}
/** The next launch, to its Main, the card, the panel, and RESUME. */
async function resumed(on: At): Promise<At> {
  const again = await launch(on);
  expect(again.page.saves.local()).toBe('loaded');
  expect(again.core.banner(), 'no banner at the next launch').toBeNull();
  expect(again.core.state(), 'no ride is on hand before RESUME').toBeNull();
  expect(again.core.act(TO_MAIN)).toBe('screen');
  expect(live(again.core), 'Main offers the ride').toContain(RESUME_CARD);
  expect(again.core.act(RESUME_CARD)).toBe('screen');
  expect(again.core.act(RESUME)).toBe('screen');
  return again;
}
/** What the resumed ride must be, whatever stood at the close. */
function theRideLeft(again: At, was: { left: State; held: State; lessons: string[] }): void {
  const now = again.core.state()!;
  expect(hashState(now), 'the ride as the store held it at the close').toBe(hashState(was.held));
  expect(now.clock.tick).toBeLessThanOrEqual(was.left.clock.tick);
  expect(was.left.clock.tick - now.clock.tick, 'no more than the rules\' stretch of live play is lost').toBeLessThanOrEqual(STRETCH);
  expect(now.meta.seed).toBe(was.left.meta.seed);
  expect(now.meta.level).toEqual(was.left.meta.level);
  expect(now.meta.start.firstRun, 'a first ride still').toBe(true);
  expect(again.page.saves.rides(), 'the profile\'s one ride').toBe(emptyKept().rides + 1);
  expect(again.page.saves.account().first_ride, 'the lessons told').toEqual(was.lessons);
  expect(again.page.saves.account().receipts, 'nothing was paid').toEqual({});
  expect(again.page.saves.account().gold).toBe(emptyKept().gold);
}

describe('LOT UG (2): the first ride left in its first minutes by a closed tab, and the next launch', () => {
  it('closed in live play past the rules\' own checkpoint: Main offers the ride, RESUME gives it as the store held it, no more than the rules\' stretch behind the ride left; one ride, a first ride still, nothing paid; it rides on and is saved on', async () => {
    const at = await firstRide();
    // Past one checkpoint of live play and a part of the next stretch: the close falls between two checkpoints.
    while (at.core.state()!.clock.tick < STRETCH + STRETCH / 2 && at.core.state()!.run.end === null) stepOn(at.core);
    while (at.core.state()!.run.overlay !== null || at.core.state()!.clock.sinceCheckpoint === 0) stepOn(at.core);
    expect(at.core.state()!.run.end, 'the rider lives at the close').toBeNull();
    expect(at.core.state()!.run.pause).toBeNull();
    const was = await closed(at);
    expect(was.left.clock.tick, 'the close falls after the last checkpoint').toBeGreaterThan(was.held.clock.tick);
    expect(was.held.clock.tick, 'a checkpoint was made since the start').toBeGreaterThan(0);

    const again = await resumed(at);
    theRideLeft(again, was);
    expect(again.core.state()!.run.pause, 'it was left in live play').toBeNull();
    // It rides on, and the next checkpoint of the rules is the one the store then holds.
    const from = again.core.state()!.clock.tick;
    while (again.core.state()!.clock.tick <= from + STRETCH && again.core.state()!.run.end === null) stepOn(again.core);
    await settled(again.page.saves);
    expect(again.core.state()!.run.end, 'the rider lives').toBeNull();
    expect(offered(again.page.saves).clock.tick).toBeGreaterThan(from);
    expect(again.page.saves.rides()).toBe(emptyKept().rides + 1);
  });

  it('closed under the first caption: the ride offered is its start, the caption stands again, and its lesson is told once when its time has run', async () => {
    const at = await firstRide();
    at.core.step();
    expect(at.core.screen().id).toBe(CAPTIONS[0]);
    const caption = at.core.screen();
    const was = await closed(at);
    expect(was.lessons).toEqual([]);
    expect(was.held.clock.tick).toBe(0);

    const again = await resumed(at);
    theRideLeft(again, was);
    again.core.step();
    expect(again.core.screen(), 'the caption stands again').toEqual(caption);
    while (again.core.state()!.clock.tick <= ticksOf(rideCaptionSeconds())) again.core.step();
    again.core.step();
    await settled(again.page.saves);
    expect(again.core.screen().id, 'the caption has gone').not.toBe(CAPTIONS[0]);
    expect(again.page.saves.account().first_ride).toEqual([RIDE_LESSON]);
  });

  it('closed on the first hand: RESUME gives the same hand, card for card; the pick is taken and the first card\'s lesson is the account\'s once', async () => {
    const at = await firstRide();
    while (at.core.state()!.run.overlay === null && at.core.state()!.run.end === null) at.core.step();
    const hand = structuredClone(at.core.state()!.run.overlay!);
    const screen = at.core.screen();
    const was = await closed(at);
    expect(was.held.clock.tick, 'the hand was saved before it was shown').toBe(was.left.clock.tick);

    const again = await resumed(at);
    theRideLeft(again, was);
    expect(again.core.state()!.run.overlay).toEqual(hand);
    expect(again.core.screen()).toEqual(screen);
    while (again.core.state()!.run.overlay !== null) stepOn(again.core);
    again.core.step();
    await settled(again.page.saves);
    expect(again.core.state()!.clock.tick).toBeGreaterThan(was.left.clock.tick);
    expect(again.page.saves.account().first_ride.filter((key) => key === FIRST_CARD)).toEqual([FIRST_CARD]);
    expect(again.page.saves.rides()).toBe(emptyKept().rides + 1);
  });
});
