// A STALLED FRAME UNDER A PAUSE THAT STANDS PRESSES NOTHING (the lead's order of Dec 9, 2026, 12:53 AM MT, sa8
// (4): "no field runs under a Pause, so a stalled frame under a Pause that stands presses nothing; a stall in a
// field that runs pauses as built. The test: a Pause stands, a frame over the line, Resume pressed: the Pause
// ends in that step.").
//
// WHAT WENT WRONG: a stalled frame is told to the rules as a focus lost (game-plan/BALANCE-feel.md l.412;
// src/app/core.ts `frame`), and the rules take a focus lost as the input `pause` (src/sim/loop/sim.ts). Where
// Resume was pressed and the frame it was taken in was itself over the line (a slow machine, a software
// drawing), the step took Resume and then the focus lost: the Pause ended and was laid again in one step, and
// the button did nothing the player could see.
//
// No number of the game is typed here: the frame's length is the rules' own stall length, doubled.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { frameStallPauseS } from '../../src/data/index';
import { flagWords } from '../../src/ui/settings-rows';
import { RIDES_LOOP_MS } from '../ui/fit/patience';
import { makeCore, quietField, SEED } from './helpers';

const SWITCH = 'pause_on_focus_loss';
const [ON] = flagWords();
/** Longer than the stall by the stall itself: the rules ask a frame longer than it (src/sim/loop/accumulator.ts). */
const stall = (): number => frameStallPauseS() + frameStallPauseS();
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

describe('a stalled frame under a Pause that stands presses nothing', () => {
  it('a Pause by the player\'s press stands, Resume is pressed, the frame that takes it is over the line: the Pause ends in that step', () => {
    const core = riding();
    core.act('pause');
    core.step();
    expect(core.screen().id).toBe('pause');
    expect(core.act('run.pause.resume')).not.toBe('none');
    core.frame(stall());
    expect(core.state()!.run.pause, 'the Pause after the frame that took Resume').toBeNull();
    expect(core.ui().selfPause ?? null).toBeNull();
  }, RIDES_LOOP_MS);

  it('a Pause laid by a stalled frame stands, Resume is pressed, the next frame is over the line too: the Pause ends in that step', () => {
    const core = riding();
    core.frame(stall());
    expect(core.screen().id).toBe('pause');
    expect(core.ui().selfPause ?? null).not.toBeNull();
    expect(core.act('run.pause.resume')).not.toBe('none');
    core.frame(stall());
    expect(core.state()!.run.pause, 'the Pause after the frame that took Resume').toBeNull();
    expect(core.ui().selfPause ?? null).toBeNull();
  }, RIDES_LOOP_MS);

  // THE FRAME AFTER THE ONE THAT TOOK RESUME IS SPARED TOO (row O3066; the lead's ruling of Dec 11, 2026, 3:39 AM
  // MT: "time spent under a Pause, under a screen over the ride or at an end is never told as a stall of the
  // ride"; tests/app/stall-after-screen.test.ts rides it): this test asked a Pause of that frame until then.
  // The frame after it began in a running field, and the plan's rule stands for it as written.
  it('a stall in a field that runs pauses as built: the second frame after the Pause ended, over the line, lays Pause again', () => {
    const core = riding();
    core.act('pause');
    core.step();
    core.act('run.pause.resume');
    core.frame(stall());
    expect(core.state()!.run.pause).toBeNull();
    core.frame(stall());
    expect(core.state()!.run.pause, 'the frame whose time was spent under the Pause').toBeNull();
    const tick = core.state()!.clock.tick;
    core.frame(stall());
    expect(core.state()!.run.pause).not.toBeNull();
    expect(core.ui().selfPause ?? null).toEqual({ seconds: stall(), tick });
  }, RIDES_LOOP_MS);

  it('a frame over the line under a Pause that stands, with no press, leaves the Pause as it stood and its cause as it was', () => {
    const core = riding();
    core.act('pause');
    core.step();
    const before = structuredClone(core.state()!.run.pause);
    core.frame(stall());
    expect(core.state()!.run.pause).toEqual(before);
    expect(core.ui().selfPause ?? null).toBeNull();
  }, RIDES_LOOP_MS);
});
