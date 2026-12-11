// TIME UNDER A SCREEN IS NO STALL OF THE RIDE (row O3066; the lead's ruling of Dec 11, 2026, 3:39 AM MT: "time
// spent under a Pause, under a screen over the ride or at an end is never told as a stall of the ride. The
// 0.50 s of the plan stays; no number moves."; the finding is floor reader 10's, row O3052: on a seat that draws
// the Pause screen slower than the stall length, 32 of 57 Resumes were paused again one tick later).
//
// THE ORDER THAT FAILED: a Pause stands; a picture over the stall length comes and its step takes the Resume;
// the picture after it is as long, and its time was spent while the Pause screen stood and came down; no Pause
// stands now, so it was told as a stall of the field, and the Pause stood again one tick on.
//
// THE SECOND READING (floor reader 10, Dec 11, 2026, 4:13 AM MT, on the head that spared ONE picture): on the
// iPad and the phone on its side the Pause came back two steps after the Resume, 12 of 12; the gaps between
// his pictures: "the pictures just after a Pause comes DOWN still come at the Pause's pace (two of them over
// the stall length: for one Resume 533 then 650 ms)". THE LEAD'S BOUND (sa87, 4:17 AM MT): "NO bare count of
// spared pictures. After a screen comes down, no stall is told until the field has drawn ONE picture under the
// stall length; that picture arms the clock again; from then the rule on slow pictures holds as before."
//
// RIDDEN HERE, on the loop's own clock (`core.frame`, the seconds handed in; no page, no machine's speed): the
// pictures after a Pause comes down (one the game laid, one the player pressed) and after a hand comes down,
// long one after the other; and that the plan's rule stands as written from the first picture that came in time
// (game-plan/BALANCE-feel.md l.412: a single frame over the stall length in a running field pauses the ride).
// No number of the game is typed here: a long picture is the rules' own stall length, doubled; the seat's two
// gaps are floor reader 10's measures, in his milliseconds, and are asked to be over the stall length.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { frameStallPauseS } from '../../src/data/index';
import { stepHz } from '../../src/sim/index';
import { flagWords } from '../../src/ui/settings-rows';
import { handLimit, makeCore, quietField, SEED, toHand } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON] = flagWords();
/** Longer than the stall by the stall itself: the rules ask a frame longer than it (src/sim/loop/accumulator.ts). */
const stall = (): number => frameStallPauseS() + frameStallPauseS();
const MS_PER_S = 1000;
/** A picture of a quick seat: as long as one step of the rules, to the whole millisecond above (as tests/app/context-lost.test.ts has it). */
const PICTURE_S = Math.ceil(MS_PER_S / stepHz()) / MS_PER_S;
/** The gaps of floor reader 10's seat after one Resume, in his milliseconds (his mail of 4:13 AM MT; measures of a seat, no number of the game). */
const SEAT_GAPS_MS = [533, 650] as const;

/** A ride on a field with no foe, one step into the HUD, the player's switch on: nothing stands over it. */
function riding(): Core {
  const core = makeCore('wide', SEED, quietField);
  core.store.setSetting(SWITCH, ON!);
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.state()!.run.overlay).toBeNull();
  expect(core.state()!.run.pause).toBeNull();
  return core;
}
/** Long pictures, one after the other, until the Pause that stands is down: each as long as a slow seat draws the Pause screen. */
function slowUntilNoPause(core: Core): void {
  let n = 0;
  while (core.state()!.run.pause !== null) {
    if (n >= handLimit()) throw new Error('the Pause did not come down');
    core.frame(stall());
    n += 1;
  }
}

describe('the picture after a Pause comes down is no stall of the ride', () => {
  it('a Pause the game laid by a long frame: Resume holds though every picture under the Pause was over the stall length', () => {
    const core = riding();
    core.frame(stall());
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.ui().selfPause ?? null).not.toBeNull();
    expect(core.act('run.pause.resume')).not.toBe('none');
    slowUntilNoPause(core);
    // The picture after the one that took the Pause down: its time was spent while the Pause screen stood.
    core.frame(stall());
    expect(core.state()!.run.pause).toBeNull();
    expect(core.screen().id).toBe('hud');
    expect(core.ui().selfPause ?? null).toBeNull();
  });

  it('a Pause the player pressed: the same', () => {
    const core = riding();
    core.act('pause');
    core.step();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.act('run.pause.resume')).not.toBe('none');
    slowUntilNoPause(core);
    core.frame(stall());
    expect(core.state()!.run.pause).toBeNull();
    expect(core.ui().selfPause ?? null).toBeNull();
  });

  it('the ride went on in that picture: the world took its one step', () => {
    const core = riding();
    core.frame(stall());
    core.act('run.pause.resume');
    slowUntilNoPause(core);
    const tick = core.state()!.clock.tick;
    core.frame(stall());
    expect(core.state()!.clock.tick).toBeGreaterThan(tick);
  });
});

describe('the picture after a hand comes down is no stall of the ride', () => {
  it('a card is taken under long pictures; the picture after the hand is down lays no Pause', () => {
    const core = makeCore('wide', SEED);
    core.store.setSetting(SWITCH, ON!);
    toHand(core);
    expect(core.act('card:0')).toBe('input');
    let n = 0;
    while (core.state()!.run.overlay !== null) {
      if (n >= handLimit()) throw new Error('the hand did not come down');
      core.frame(stall());
      n += 1;
    }
    expect(core.state()!.run.pause).toBeNull();
    core.frame(stall());
    expect(core.state()!.run.pause).toBeNull();
    expect(core.ui().selfPause ?? null).toBeNull();
  });
});

describe('after a screen comes down no stall is told until the field has drawn one picture under the stall length', () => {
  it('floor reader 10\'s seat: after a Resume pictures of 533 and 650 ms lay no Pause, and the world steps in each', () => {
    const core = riding();
    core.frame(stall());
    core.act('run.pause.resume');
    slowUntilNoPause(core);
    for (const ms of SEAT_GAPS_MS) {
      const seconds = ms / MS_PER_S;
      expect(seconds, 'a gap of the seat is over the stall length').toBeGreaterThan(frameStallPauseS());
      const tick = core.state()!.clock.tick;
      core.frame(seconds);
      expect(core.state()!.run.pause, `the picture of ${ms} ms`).toBeNull();
      expect(core.ui().selfPause ?? null).toBeNull();
      expect(core.state()!.clock.tick).toBeGreaterThan(tick);
    }
    expect(core.screen().id).toBe('hud');
  });

  it('a Pause the player pressed, and a hand: long pictures one after the other lay no Pause either', () => {
    const paused = riding();
    paused.act('pause');
    paused.step();
    paused.act('run.pause.resume');
    slowUntilNoPause(paused);
    for (const _ of SEAT_GAPS_MS) { paused.frame(stall()); expect(paused.state()!.run.pause).toBeNull(); }
    const hand = makeCore('wide', SEED);
    hand.store.setSetting(SWITCH, ON!);
    toHand(hand);
    expect(hand.act('card:0')).toBe('input');
    let n = 0;
    while (hand.state()!.run.overlay !== null) {
      if (n >= handLimit()) throw new Error('the hand did not come down');
      hand.frame(stall());
      n += 1;
    }
    for (const _ of SEAT_GAPS_MS) { hand.frame(stall()); expect(hand.state()!.run.pause).toBeNull(); }
  });
});

describe('the first picture under the stall length arms the clock again: the plan\'s rule holds as before', () => {
  it('floor reader 10\'s seat: the late pictures, one picture in time, then a slow picture: that one pauses the ride and says why', () => {
    const core = riding();
    core.frame(stall());
    core.act('run.pause.resume');
    slowUntilNoPause(core);
    for (const ms of SEAT_GAPS_MS) core.frame(ms / MS_PER_S);
    expect(core.state()!.run.pause).toBeNull();
    core.frame(PICTURE_S);
    expect(core.state()!.run.pause).toBeNull();
    const tick = core.state()!.clock.tick;
    core.frame(stall());
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.ui().selfPause ?? null).toEqual({ seconds: stall(), tick });
  });

  it('a long picture in a field that has run since the Pause pauses the ride as before', () => {
    const core = riding();
    core.act('pause');
    core.step();
    core.act('run.pause.resume');
    slowUntilNoPause(core);
    // One picture of a quick seat in the running field (the length of one step of the rules), then the long one.
    const tick = core.state()!.clock.tick;
    core.frame(PICTURE_S);
    expect(core.state()!.run.pause).toBeNull();
    expect(core.state()!.clock.tick).toBeGreaterThan(tick);
    core.frame(stall());
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.ui().selfPause ?? null).not.toBeNull();
  });
});
