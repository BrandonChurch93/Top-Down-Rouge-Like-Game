// OWED (the keeper's row O3168; the lead's ruling fr7zy of Dec 11, 2026, 1:12 PM MT; floor reader 7): THE
// MOUSE WHEEL COMES TO REST AFTER A SCREEN OPENS BEFORE IT SCROLLS.
//
// The plan (game-plan/GAME-PLAN-settings.md l.318): "menu analog sticks and mouse wheels must return to
// neutral after a screen transition before scrolling".
// The ruling: "THE WHEEL: YES, a red. l.318 ... A working pick where the plan gives no number: neutral is
// 0.15 s without a wheel event; a wheel that was at rest when the screen opened scrolls at once. A number
// from the keeper; the cure is the app builders, who may name a better figure with his reason."
//
// THE FAULT A PLAYER MEETS: he turns the wheel down a long list and presses a row that opens a screen while
// the wheel still turns (a free-spinning wheel, a pad's glide). The screen that opens has a list under the
// pointer and it runs away at once, by a turn he gave the screen before. The stick has its rest already
// (src/app/inputs/gamepad.ts, `stickWas`: "a stick that was leaning when a screen opened moves no focus until
// it has been at rest"); the wheel has none: src/app/game.ts `onWheel` scrolls at every event.
//
// THE SEAM, named by the screens app builder (his mails of Dec 11, 2026, 1:55 PM and 1:58 PM MT): the page's
// wheel is taken in src/app/game.ts alone, which no test under Node reaches, so the rule lives whole in
// src/app/inputs/lists.ts: `wheelReader(restS)` makes a reader with its own memory; `opened(stamp)` is told
// when a screen opens and `turned(stamp)` at each wheel event, and answers whether that event may scroll;
// the stamps are the page's own milliseconds; the rest is `WHEEL_REST_S` of lists.ts, in seconds, a marked
// PICK. "game.ts only tells it the two stamps." NEITHER NAME STANDS TODAY: every test of this file is red.
//
// WHAT IS ASKED of the reader, the rest read by its name and never typed:
//   1. the seam stands: the reader is made, the rest is a time above nothing;
//   2. no wheel yet: the first turn after a screen opens scrolls, and so does the first turn of a page that
//      has been told of no screen;
//   3. at rest when the screen opened (the last turn more than the rest before it): the first turn scrolls at
//      once, and the turns after it;
//   4. turning through an opening: no turn scrolls while the wheel keeps turning, however long (four rests
//      long here), each turn nearer than the rest to the one before; after the rest and more with no turn the
//      next turn scrolls, and the turns after it;
//   5. a refused turn is a turn: turns three quarters of the rest apart never scroll, though more than the
//      rest has passed since the screen opened ("0.15 s without a wheel event", not 0.15 s after the opening);
//   6. a second opening under a wheel that scrolls again refuses it again until it rests;
//   7. a wheel that stopped half a rest before the opening: a turn a quarter of the rest after the opening is
//      refused (three quarters of the rest since the last turn); on a reader of its own, a turn a whole rest
//      after the opening scrolls (a rest and a half with no turn).
// NOT HELD HERE: that src/app/game.ts asks the reader before it scrolls and tells it every opening (the page's
// own, not reached under Node: the app builder's cure and his built page); a turn the very rest after the
// last, to the millisecond (the ruling's "0.15 s without a wheel event" is asked at more and at less, not on
// the line); the stick (tests/app/inputs.test.ts); the figure itself; tests/capture/scroll.test.ts, whose hand
// turns the wheel right after a screen is laid and whose wheel was at rest (case 3 keeps it).
//
// Typed here: the parts of the rest this file plays (an eighth, a quarter, a half, three quarters, two), sizes
// of this test and no numbers of the game, and the thousand milliseconds of a second.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import * as lists from '../../src/app/inputs/lists';
import { READS_FILES_MS } from '../ui/fit/patience';

/** The limit of a test of this file: it plays stamps on a reader and reads no file (the least limit of tests/ui/fit/patience.ts). */
const TEST_MS = READS_FILES_MS;
/** The seam as the screens app builder named it; read so, the file compiles before the names stand. */
interface WheelReader { opened(stamp: number): void; turned(stamp: number): boolean }
const seam = lists as unknown as { wheelReader?: (restS: number) => WheelReader; WHEEL_REST_S?: number };
const MS_IN_S = 1000;
/** The rest, in the page's milliseconds. */
const restMs = (): number => {
  expect(typeof seam.WHEEL_REST_S, 'src/app/inputs/lists.ts names WHEEL_REST_S').toBe('number');
  return seam.WHEEL_REST_S! * MS_IN_S;
};
const reader = (): WheelReader => {
  expect(typeof seam.wheelReader, 'src/app/inputs/lists.ts gives wheelReader').toBe('function');
  return seam.wheelReader!(seam.WHEEL_REST_S!);
};
/** A stamp the page might hold when this file begins: any time after the page began (a size of this test). */
const BEGAN = 2 * MS_IN_S;
/** The turns of a wheel that keeps turning: `n` stamps from `from`, `gap` apart. */
const turns = (from: number, gap: number, n: number): number[] => Array.from({ length: n }, (_, i) => from + i * gap);
/** How many turns an eighth of the rest apart fill four rests. */
const LONG = 4 * 8;
/** A reader on a screen that opened at BEGAN, turned an eighth of the rest apart until `until`, each turn scrolling: a wheel that turns on a list. Returns the stamp of the last turn. */
function turning(r: WheelReader, until: number): number {
  const rest = restMs();
  r.opened(BEGAN);
  let last = BEGAN + rest;
  for (; last + rest / 8 <= until; last += rest / 8) expect(r.turned(last), 'a wheel on a screen long open scrolls').toBe(true);
  expect(r.turned(last), 'a wheel on a screen long open scrolls').toBe(true);
  return last;
}

describe('OWED (O3168), the wheel comes to rest after a screen opens before it scrolls (l.318; the ruling fr7zy)', () => {
  it('1. the seam stands: lists.ts makes a reader and names the rest, a time above nothing', { timeout: TEST_MS }, () => {
    expect(restMs()).toBeGreaterThan(0);
    const r = reader();
    expect(typeof r.opened).toBe('function');
    expect(typeof r.turned).toBe('function');
  });

  it('2. no wheel yet: the first turn after a screen opens scrolls; so does the first turn of a page told of no screen', { timeout: TEST_MS }, () => {
    const rest = restMs();
    const told = reader();
    told.opened(BEGAN);
    expect(told.turned(BEGAN + rest / 8), 'the first turn, an eighth of the rest after the screen opened').toBe(true);
    const untold = reader();
    expect(untold.turned(BEGAN), 'the first turn of a page told of no screen').toBe(true);
  });

  it('3. at rest when the screen opened: the first turn scrolls at once, and the turns after it', { timeout: TEST_MS }, () => {
    const rest = restMs();
    const r = reader();
    const last = turning(r, BEGAN + 2 * rest);
    const open = last + 2 * rest;
    r.opened(open);
    for (const at of turns(open + rest / 8, rest / 8, LONG)) expect(r.turned(at), `the turn ${at - open} ms after the screen opened, the wheel two rests still before it`).toBe(true);
  });

  it('4. turning through an opening: no turn scrolls while the wheel keeps turning, four rests long; after the rest and more with no turn it scrolls again', { timeout: TEST_MS }, () => {
    const rest = restMs();
    const r = reader();
    const last = turning(r, BEGAN + 2 * rest);
    const open = last + rest / 16;
    r.opened(open);
    const through = turns(last + rest / 8, rest / 8, LONG);
    const scrolled = through.filter((at) => r.turned(at));
    expect(scrolled.map((at) => at - open), 'the turns that scrolled, in ms after the screen opened').toEqual([]);
    const rested = through[through.length - 1]! + 2 * rest;
    for (const at of turns(rested, rest / 8, LONG)) expect(r.turned(at), `the turn ${at - rested} ms after the wheel rested two rests`).toBe(true);
  });

  it('5. a refused turn is a turn: turns three quarters of the rest apart never scroll, though more than the rest has passed since the screen opened', { timeout: TEST_MS }, () => {
    const rest = restMs();
    const r = reader();
    const last = turning(r, BEGAN + 2 * rest);
    const open = last + rest / 16;
    r.opened(open);
    const slow = turns(last + (3 * rest) / 4, (3 * rest) / 4, 8);
    expect(slow[slow.length - 1]! - open, 'the last of them comes more than the rest after the opening').toBeGreaterThan(rest);
    expect(slow.filter((at) => r.turned(at)).map((at) => at - open), 'the turns that scrolled, in ms after the screen opened').toEqual([]);
  });

  it('6. a second opening under a wheel that scrolls again refuses it again until it rests', { timeout: TEST_MS }, () => {
    const rest = restMs();
    const r = reader();
    const last = turning(r, BEGAN + 2 * rest);
    r.opened(last + rest / 16);
    expect(r.turned(last + rest / 8), 'the turn through the first opening').toBe(false);
    const again = last + rest / 8 + 2 * rest;
    expect(r.turned(again), 'the turn after two rests').toBe(true);
    expect(r.turned(again + rest / 8), 'the turn after it').toBe(true);
    r.opened(again + (3 * rest) / 16);
    const through = turns(again + rest / 4, rest / 8, LONG);
    expect(through.filter((at) => r.turned(at)).length, 'the turns that scrolled through the second opening').toBe(0);
    expect(r.turned(through[through.length - 1]! + 2 * rest), 'the turn after two rests more').toBe(true);
  });

  it('7. a wheel that stopped half a rest before the opening: a turn a quarter of the rest after it is refused; a turn a whole rest after it scrolls', { timeout: TEST_MS }, () => {
    const rest = restMs();
    const soon = reader();
    const last = turning(soon, BEGAN + 2 * rest);
    soon.opened(last + rest / 2);
    expect(soon.turned(last + rest / 2 + rest / 4), 'three quarters of the rest since the last turn').toBe(false);
    const late = reader();
    const stopped = turning(late, BEGAN + 2 * rest);
    late.opened(stopped + rest / 2);
    expect(late.turned(stopped + rest / 2 + rest), 'a rest and a half since the last turn').toBe(true);
  });
});
