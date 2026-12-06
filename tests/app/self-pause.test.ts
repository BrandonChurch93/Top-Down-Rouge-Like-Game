// THE PAUSE THAT SAYS WHY (the lead's ruling of Dec 6, 2026, 7:39 AM MT: "the loop hands the cause and the
// figure to the screen (src/app alone ...)"; "Red first: a pause by a long frame carries the cause; a pause by
// the player's press does not"). The plan's rule is kept as written (game-plan/BALANCE-feel.md l.412: "Any
// single frame stall longer than `0.50 s` (or tab/app backgrounding) triggers `pause_on_focus_loss = on`"): the
// ride pauses as it did, and the app now keeps WHY for the screen: `RunFacts.selfPause` (src/ui/run-moments.ts),
// the frame's own length in seconds and the world's tick it stalled at, set by src/app/core.ts `frame` where the
// stalled frame laid the Pause, and gone when that Pause ends.
//
// The fact is the app's alone: no state of the rules, no contract field, no ride's hash moves by it.
// RIDDEN HERE: the running field (the stall, the player's press, the window's focus lost, the switch off), the
// hand. NOT RIDDEN HERE: the line on the Pause screen (the binder's, src/ui/binders: the second helper's).
// No number of the game is typed here: the frame's length is the rules' own stall length, doubled.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { frameStallPauseS } from '../../src/data/index';
import { flagWords } from '../../src/ui/settings-rows';
import { makeCore, quietField, SEED, toHand } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON, OFF] = flagWords();
/** Longer than the stall by the stall itself: the rules ask a frame longer than it (src/sim/loop/accumulator.ts). */
const stall = (): number => frameStallPauseS() + frameStallPauseS();
/** A page with the player's switch as named. */
function page(value: string, modules?: typeof quietField): Core {
  const core = makeCore('wide', SEED, modules);
  core.store.setSetting(SWITCH, value);
  return core;
}
/** A ride on a field with no foe, one step into the HUD: nothing stands over it. */
function riding(value: string): Core {
  const core = page(value, quietField);
  core.act('menu.title.ride');
  while (core.screen().id !== 'hud') core.step();
  core.step();
  expect(core.state()!.run.overlay).toBeNull();
  expect(core.state()!.run.pause).toBeNull();
  return core;
}
/** What the screen is handed of the self pause: null where none stands. */
const cause = (core: Core): { seconds: number; tick: number } | null => core.ui().selfPause ?? null;

describe('a pause laid by a long frame carries its cause', () => {
  it('a frame over the stall in a running field lays Pause, and the screen is handed the frame\'s length and the tick it stalled at', () => {
    const core = riding(ON!);
    expect(cause(core)).toBeNull();
    const tick = core.state()!.clock.tick;
    core.frame(stall());
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen().id).toBe('pause');
    expect(cause(core)).toEqual({ seconds: stall(), tick });
  });

  it('the cause stands as long as that Pause stands, whatever the frames after it are', () => {
    const core = riding(ON!);
    const tick = core.state()!.clock.tick;
    core.frame(stall());
    const first = cause(core);
    expect(first).toEqual({ seconds: stall(), tick });
    // A second stalled frame under the standing Pause, and a step: the cause is the first frame's still.
    core.frame(stall() + stall());
    core.step();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(cause(core)).toEqual(first);
  });

  it('it is gone when that Pause ends, and a Pause by the player\'s press after it carries none', () => {
    const core = riding(ON!);
    core.frame(stall());
    expect(cause(core)).not.toBeNull();
    expect(core.act('run.pause.resume')).not.toBe('none');
    while (core.state()!.run.pause !== null) core.step();
    expect(cause(core)).toBeNull();
    while (core.screen().id !== 'hud') core.step();
    core.act('pause');
    core.step();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(cause(core)).toBeNull();
  });
});

describe('a pause that no long frame laid carries no cause', () => {
  it('the player\'s own press', () => {
    const core = riding(ON!);
    core.act('pause');
    core.step();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen().id).toBe('pause');
    expect(cause(core)).toBeNull();
    // A frame that stalls under the player's own Pause makes it no self pause.
    core.frame(stall());
    expect(core.state()!.run.pause).not.toBeNull();
    expect(cause(core)).toBeNull();
  });

  it('the window\'s focus lost while the page is still seen', () => {
    const core = riding(ON!);
    core.focusLost();
    core.step();
    expect(core.state()!.run.pause).not.toBeNull();
    expect(cause(core)).toBeNull();
  });

  it('with the player\'s switch off a long frame lays no Pause and hands no cause', () => {
    const core = riding(OFF!);
    core.frame(stall());
    expect(core.state()!.run.pause).toBeNull();
    expect(cause(core)).toBeNull();
  });

  it('under a hand a long frame lays no Pause and hands no cause', () => {
    const core = page(ON!);
    toHand(core);
    core.frame(stall());
    expect(core.state()!.run.pause).toBeNull();
    expect(cause(core)).toBeNull();
  });

  it('the ride ended from that Pause: none stands under the results', () => {
    const core = riding(ON!);
    core.frame(stall());
    expect(cause(core)).not.toBeNull();
    for (const id of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
    expect(core.state()!.run.end).not.toBeNull();
    expect(cause(core)).toBeNull();
  });
});
