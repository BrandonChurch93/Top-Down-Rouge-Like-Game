// THE HINT OVER THE CARDS OF A LEVEL UP HAND, WHERE A FINGER WAS THE LAST INPUT, IS SHOWN ON NO SCREEN
// (the keeper's row O1786, marked for the first ten minutes; LOT HH of floor reader 8, the keeper's order of
// Dec 11, 2026, 4:43 PM MT: "where a test can hold it and none stands: write the failing test, one new file a
// row ... red first; you cure nothing").
//
// THE PLAN. kit/addenda/037-level-up-is-a-moment.md l.141, rule 15: "One line is new: the hint on a hand where a
// finger was the last input, `Keep a finger on a card to read everything it does`, under the key
// `run.card.hint_read_all` ... The hint and the first hand's teaching caption share one place and never stand
// together: the lesson, when one is due, stands there." kit/addenda/038-level-up-keeps-one-margin.md l.21, the
// word's own row: "The hint over the cards of a level-up hand, on a hand where a finger was the last input. No
// full stop. It never stands with the first hand's teaching caption: the lesson, when one is due, stands in its
// place". Its l.34 to l.37, the planning chat's numbers: the sideways phone, the upright phone and the iPad each
// name the hint's place; the computer says "no hint".
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He plays by touch. A hand opens and nothing tells him that a finger
// kept on a card reads everything the card does: the word is a string of the data (src/data/text.json) and no
// file of src/ui or src/app names it (floor reader 3's reading on the row, rg; the same on main c8fa7029).
//
// WHAT IS HELD, on the app's core, a ride from the start of the first level ridden to the step its first hand
// takes a press, the device told as the page tells it (`setRideDevice`), at each Text size:
//   1. On each window but the computer's, touch the device last used, an account that has seen both lessons of
//      the hand (so no lesson is due): the hint's words stand on the page as it is composed (FAILS today).
//   2. THE BOUND ON A CURE, which holds today: on a new save's first hand, wherever the first card's lesson
//      stands, the hint does not stand with it (rule 15).
//   3. THE BOUND ON A CURE, which holds today: on the computer's window with the keys the device last used the
//      hint does not stand (addendum 038 l.35: "no hint"; the hint is of a finger).
// NOT HELD HERE: where the hint stands (addendum 038 gives its place in each window: the cure's to lay and its
// owner's to hold); that it is one line at Text 100 and 125; the second hand of a new save; a controller; a
// change of device while a hand stands; the moment's entrance (`handMoment`); a built page.
// WHOSE THE CURE IS, by the row (the data's builder's line, STATED): "the second helper, with the Level Up
// layout, after the letter of Brandon"; which letter is UNKNOWN to this seat. This file is the failing test alone.
// The page is asked where the player reads it, as tests/app/first-hand-lesson.test.ts asks it: the words of the
// screen showing, composed (`composed(core)`), whatever screen or binder lays them. No number of the game is
// typed and no word of it: what is typed is the code's own name of a device, of a window and of a key of the words.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import showcase from '../../config/showcase.json';
import { createCore } from '../../src/app/core';
import type { Core } from '../../src/app/core';
import { createSaves, memoryDoor } from '../../src/app/save/index';
import { firstRideStart } from '../../src/sim/index';
import type { HandOverlay } from '../../src/sim/contract/index';
import { CARD_TOOLS, FIRST, FIRST_CARD } from '../../src/ui/binders/teach_captions';
import type { RideDevice } from '../../src/ui/binders/teach_captions';
import { pctOf } from '../../src/ui/chest-extras';
import { textScales } from '../../src/ui/window-rule';
import { words } from '../../src/ui/words';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { SEED, WINDOW_NAMES as NAMED, composed, handLimit, windowOf } from './helpers';

/** The key of the hint (kit/addenda/038, l.21). */
const HINT = 'run.card.hint_read_all';
/** The computer's window, by its name in config/showcase.json; the others are the windows of touch. */
const COMPUTER = 'wide';
/** The windows of the showcase (its list holds a note beside them). */
const WINDOW_NAMES = NAMED.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const TOUCH_WINDOWS = WINDOW_NAMES.filter((name) => name !== COMPUTER);
/** The devices as the page tells them to the app (src/ui/binders/teach_captions.ts `RideDevice`). */
const BY_TOUCH: RideDevice = 'touch';
const BY_KEYS: RideDevice = 'keys';

/** The hand that stands open, or null. */
function handOf(core: Core): HandOverlay | null {
  const overlay = core.state()?.run.overlay ?? null;
  return overlay !== null && overlay.kind === 'hand' ? overlay : null;
}
/** To the ride's first hand, on the step it takes a press (the rules' gate open; the app's moment at rest where it counts one). */
function toFirstHand(core: Core): HandOverlay {
  const takes = (hand: HandOverlay): boolean => {
    const moment = core.ui().handMoment ?? null;
    return core.state()!.run.gateTick >= hand.inputFrom && (moment === null || moment.name === 'rest');
  };
  for (let n = 0; n < handLimit(); n += 1) {
    const hand = handOf(core);
    if (hand !== null && takes(hand)) return hand;
    core.step();
  }
  throw new Error(`no hand takes a press in ${handLimit()} steps; the screen is ${JSON.stringify(core.screen())}`);
}
/** The words of the screen showing that a player can read, as the page composes them, each with its spaces made one. */
const read = (core: Core): string[] => composed(core).items.flatMap((item) => (item.kind === 'text' && item.alpha > 0 ? [item.text.replace(/\s+/g, ' ').trim()] : []));
/** Whether the words of a key stand on the page now. */
const stands = (core: Core, key: string): boolean => read(core).includes(words(key));

/** A ride of the first level from its start, at a window and a Text size, the device told; `seen`: an account that has seen both lessons of the hand. */
async function ride(window: string, scale: number, device: RideDevice, seen: boolean): Promise<Core> {
  const saves = createSaves({ door: memoryDoor(new Map<string, string>()) });
  await saves.open();
  if (seen) await saves.changeAccount((draft) => { draft.first_ride.push(FIRST_CARD, CARD_TOOLS); });
  const core = createCore({ window: windowOf(window), seed: SEED, saves });
  core.setTextSize(pctOf(scale));
  if (device === BY_KEYS) core.setAttached({ keyboard: true });
  core.setRideDevice(device);
  core.startRun(firstRideStart(), SEED, core.capRow());
  const hand = toFirstHand(core);
  expect(hand.handNo, 'the ride\'s first hand').toBe(FIRST);
  core.setRideDevice(device);
  return core;
}

/** The first hands of a new save on which the first card's lesson stood: a count of this file. */
let lessonStood = 0;

describe('the hint of a finger stands over the cards of a Level Up hand (addendum 037 rule 15; addendum 038 l.21; row O1786)', () => {
  it('the hint is a word of the data, and the windows of touch are found', () => {
    expect(words(HINT).length, 'the hint\'s words').toBeGreaterThan(0);
    expect(TOUCH_WINDOWS.length, 'the windows of touch of the showcase').toBeGreaterThan(0);
    expect(WINDOW_NAMES, 'the computer\'s window').toContain(COMPUTER);
  });

  for (const window of TOUCH_WINDOWS) for (const scale of textScales()) {
    it(`${window}, Text ${pctOf(scale)}: touch last used and no lesson due, the hint's words stand on the hand`, async () => {
      const core = await ride(window, scale, BY_TOUCH, true);
      expect([stands(core, FIRST_CARD), stands(core, CARD_TOOLS)], 'no lesson stands on the hand of an account that has seen both').toEqual([false, false]);
      expect(stands(core, HINT), `the words of ${HINT} stand on the hand`).toBe(true);
    }, RIDES_LOOP_MS);

    it(`${window}, Text ${pctOf(scale)}: on a new save's first hand the hint does not stand with the first card's lesson`, async () => {
      const core = await ride(window, scale, BY_TOUCH, false);
      if (!stands(core, FIRST_CARD)) return;
      lessonStood += 1;
      expect(stands(core, HINT), 'the hint beside the lesson').toBe(false);
    }, RIDES_LOOP_MS);
  }

  it('the bound is not empty: the first card\'s lesson stood on a first hand of touch in one window at least', () => {
    expect(lessonStood, 'first hands of touch on which the lesson stood').toBeGreaterThan(0);
  });

  for (const scale of textScales()) {
    it(`${COMPUTER}, Text ${pctOf(scale)}: the keys last used, the hint does not stand`, async () => {
      const core = await ride(COMPUTER, scale, BY_KEYS, true);
      expect(stands(core, HINT), `the words of ${HINT} on the computer's hand`).toBe(false);
    }, RIDES_LOOP_MS);
  }
});
