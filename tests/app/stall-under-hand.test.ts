// A STALLED FRAME UNDER A HAND RAISES NO PAUSE (the lead's row of Dec 5, 2026, 9:05 PM MT, after Brandon's
// play: "a single frame stall over 0.50 s while the run already stands under a hand, a chest, a prompt or a
// results screen raises no Pause; a stall in a running field pauses as built; a page or app gone to the
// background pauses as built"). The plan's stall is the field's (game-plan/BALANCE-feel.md l.412, l.536): where
// no world tick runs there is nothing a stall could cost the player, and a Pause laid over the hand is one more
// press between him and his card.
//
// The app's half: src/app/core.ts `frame`. What is read is the contract's own state: `run.overlay` (a hand, a
// chest or the revive prompt, whatever its kind) and the run's phases after the ride (victory, defeat, ended).
// RIDDEN HERE: the hand (the first Level Up of a first launch), the ride ended from Pause, the running field
// and the page out of sight. NOT RIDDEN HERE: a chest and the revive prompt; they are the same one field.
// No number of the game is typed here.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { frameStallPauseS } from '../../src/data/index';
import { flagWords } from '../../src/ui/settings-rows';
import { makeCore, quietField, SEED, toHand } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON] = flagWords();
/** Longer than the stall by the stall itself: the rules ask a frame longer than it (src/sim/loop/accumulator.ts). */
const stall = (): number => frameStallPauseS() + frameStallPauseS();
/** How many times the ride was told its focus was lost. */
const lost = (core: Core): number => core.replay()!.inputs.filter((i) => i.type === 'focusLost').length;
/** A page with the player's switch on: a focus lost pauses wherever the rules take it. */
function page(modules?: typeof quietField): Core {
  const core = makeCore('wide', SEED, modules);
  core.store.setSetting(SWITCH, ON!);
  return core;
}

describe('a frame that stalls while the run stands under a hand', () => {
  it('raises no Pause: the hand stands as it stood and takes its one step, however often the frame stalls', () => {
    const core = page();
    toHand(core);
    const hand = core.state()!.run.overlay;
    expect(hand).not.toBeNull();
    const tick = core.state()!.run.gateTick;
    core.frame(stall());
    expect(lost(core)).toBe(0);
    expect(core.state()!.run.pause).toBeNull();
    expect(core.screen().id).toBe('level_up');
    expect(core.state()!.run.overlay).toEqual(hand);
    // The stalled frame is still one step of the app (the screen is laid anew), and no more than one.
    expect(core.state()!.run.gateTick).toBe(tick + 1);
    // Again and again: never a Pause.
    core.frame(stall());
    core.frame(stall());
    expect(lost(core)).toBe(0);
    expect(core.state()!.run.pause).toBeNull();
  });

  it('the page out of sight under the same hand pauses as built', () => {
    const core = page();
    toHand(core);
    core.away();
    expect(core.state()!.run.pause).not.toBeNull();
  });
});

describe('a frame that stalls elsewhere', () => {
  it('in a running field pauses as built', () => {
    const core = page(quietField);
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    expect(core.state()!.run.overlay).toBeNull();
    core.frame(stall());
    expect(lost(core)).toBe(1);
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.screen().id).toBe('pause');
  });

  it('after the ride has ended raises no Pause', () => {
    const core = page(quietField);
    core.act('menu.title.ride');
    while (core.screen().id !== 'hud') core.step();
    core.step();
    core.act('pause');
    core.step();
    const told = lost(core);
    for (const id of ['run.pause.leave', 'run.pause.leave_end_btn', 'run.pause.leave_end_btn']) { core.act(id); core.step(); }
    expect(core.state()!.run.end).not.toBeNull();
    const screen = core.screen().id;
    core.frame(stall());
    expect(lost(core)).toBe(told);
    expect(core.screen().id).toBe(screen);
  });
});
