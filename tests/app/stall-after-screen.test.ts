// TIME UNDER A SCREEN IS NO STALL OF THE RIDE (row O3066; the lead's ruling of Dec 11, 2026, 3:39 AM MT: "time
// spent under a Pause, under a screen over the ride or at an end is never told as a stall of the ride. The
// 0.50 s of the plan stays; no number moves."; the finding is floor reader 10's, row O3052: on a seat that draws
// the Pause screen slower than the stall length, 32 of 57 Resumes were paused again one tick later).
//
// THE ORDER THAT FAILED: a Pause stands; a picture over the stall length comes and its step takes the Resume;
// the picture after it is as long, and its time was spent while the Pause screen stood and came down; no Pause
// stands now, so it was told as a stall of the field, and the Pause stood again one tick on.
//
// RIDDEN HERE, on the loop's own clock (`core.frame`, the seconds handed in; no page, no machine's speed): the
// frame after a Pause comes down (one the game laid, one the player pressed), the frame after a hand comes
// down, and that the plan's rule stands as written for the frame after that one (game-plan/BALANCE-feel.md
// l.412: a single frame over the stall length in a running field pauses the ride).
// No number of the game is typed here: the frame's length is the rules' own stall length, doubled.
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

describe('the plan\'s rule stands as written past that one picture', () => {
  it('the second long picture after the Pause came down began in a running field: it pauses the ride and says why', () => {
    const core = riding();
    core.frame(stall());
    core.act('run.pause.resume');
    slowUntilNoPause(core);
    core.frame(stall());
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
