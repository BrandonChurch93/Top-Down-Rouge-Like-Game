// THE BANNER OF A STORE THAT REFUSES STANDS OVER THE OTHER TWO PROMPTS OF A RIDE AND OVER THE PAUSE: A FAILING TEST, NO CURE.
// Floor reader 7, Dec 11, 2026, 11:08 PM MT, on 9fa3fcf9, for the keeper's lot OJ (save notices under a prompt
// on a ride).
//
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.131, H7: "On failure keep a persistent `Progress cannot be
// saved` banner ... The banner has no X: it stays while the condition holds and goes when a save succeeds. Over
// a prompt it stands outside the prompt, and it is not drawn over live play (LR408)." game-plan/LEAD-RULINGS.md
// l.447, rule BN: "It never takes focus ... and has no X: it stays while the condition holds ... Over a prompt it
// stands outside the prompt (LR365). It is not drawn over live play."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. His browser stops keeping the save in the middle of a ride. He
// pauses and presses Leave: the banner says `Progress cannot be saved` (row O2619, cured; it holds here). He
// presses End the run, or goes back and presses Restart: the confirm asks him to end or restart the ride and the
// banner is gone, though nothing was saved and the condition holds. He decides with the fact out of sight.
//
// WHY, by reading. src/app/leave-banner.ts lays the banner on the Leave prompt alone (`bannerStands` asks for
// the screen `leave_prompt`), and says so itself: "NOT DONE HERE: the banner over the End the run confirm, the
// Restart confirm and the Pause". THE CURE LIES IN FILES THAT ARE NOT FLOOR READER 7's: this file is the measure
// alone.
//
// THE PAUSE, added Dec 11, 2026, 11:40 PM MT, by the lead's ruling fr7r12 of 11:36 PM MT: "THE PAUSE TAKES THE
// BANNER. ... the exact rule H7 says that over a prompt it stands outside the prompt, and that it is not drawn
// over live play; the rule BN ... sets it at the top of the design box and says the same of live play; the Pause
// is not live play. So it stands there over the Pause too, outside the Pauses panel." This file measures that
// the Pause SAYS the banner while the store refuses; where it stands on the Pause is not measured here.
//
// THE WAY TO THE PROMPTS is that of tests/app/leave-refused.ts (`leaveRefused`): a ride begun on a store that
// keeps, the store shut, the Pause, the Leave prompt.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import type { Saves } from '../../src/app/save/index';
import { RIDES_REAL_LOOP_MS, WINDOWS } from './hand-head';
import { stepTo } from './helpers';
import { BANNER, CANCEL, LEAVE_SCREEN, PAUSED, leaveRefused, said, settled } from './leave-refused';

/** The count of nothing. */
const NONE = [].length;
/**
 * The press that ends the Pause, by its id. Named here and not taken from './leave-refused' (Dec 11, 2026,
 * 11:55 PM MT, by the keeper's word of 11:54 PM MT): that file on main e6621f0f exports no RESUME, so the control
 * of this file pressed nothing there and never left the Pause. With the id here the file reads the same on both.
 */
const RESUME = 'run.pause.resume';
/** The live ride, by its screen's id. */
const HUD = 'hud';
/** The two prompts of a ride that the Leave prompt is not, each with the press that opens it and where that press stands. */
const PROMPTS: { name: string; id: string; from: string; press: string }[] = [
  { name: 'the End the run confirm', id: 'end_run_confirm', from: LEAVE_SCREEN, press: 'run.pause.leave_end_btn' },
  { name: 'the Restart confirm', id: 'restart_confirm', from: PAUSED, press: 'run.pause.restart' },
];
/** The prompt opened from the Leave prompt of a ride whose store refuses. */
async function opened(core: Core, saves: Saves, prompt: (typeof PROMPTS)[number]): Promise<void> {
  if (prompt.from === PAUSED) { core.act(CANCEL); stepTo(core, PAUSED); await settled(saves); }
  expect(core.screen().id, 'where the press stands').toBe(prompt.from);
  expect(core.act(prompt.press), `the press that opens ${prompt.name}`).not.toBe('none');
  stepTo(core, prompt.id);
  await settled(saves);
}

describe('a store that refuses in the middle of a ride: the banner on the Leave prompt, none on live play (holds today: the control of the reading)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Leave prompt says the banner; the ride resumed says none`, async () => {
      const { core, saves } = await leaveRefused(window);
      expect(saves.status()).toBe('cannotSave');
      expect(said(core, BANNER()), `the Leave prompt says "${BANNER()}"`).toBeGreaterThan(NONE);
      core.act(CANCEL); stepTo(core, PAUSED);
      expect(core.act(RESUME), 'the press that ends the Pause').not.toBe('none');
      stepTo(core, HUD);
      await settled(saves);
      expect(saves.status(), 'the store still refuses').toBe('cannotSave');
      expect(said(core, BANNER()), 'the banner over live play').toBe(NONE);
    }, RIDES_REAL_LOOP_MS);
  }
});

describe('a store that refuses in the middle of a ride: the banner stands over each other prompt of the ride (H7; rule BN)', () => {
  for (const window of WINDOWS) for (const prompt of PROMPTS) {
    it(`${window}, ${prompt.name}: the prompt says the banner while the store refuses`, async () => {
      const { core, saves } = await leaveRefused(window);
      await opened(core, saves, prompt);
      expect(core.screen().id).toBe(prompt.id);
      expect(saves.status(), 'the store still refuses').toBe('cannotSave');
      expect(said(core, BANNER()), `${prompt.name} says "${BANNER()}"`).toBeGreaterThan(NONE);
    }, RIDES_REAL_LOOP_MS);
  }
});

describe('a store that refuses in the middle of a ride: the banner stands over the Pause (H7; rule BN; the lead\'s ruling fr7r12)', () => {
  for (const window of WINDOWS) {
    it(`${window}: the Pause says the banner while the store refuses`, async () => {
      const { core, saves } = await leaveRefused(window);
      core.act(CANCEL); stepTo(core, PAUSED);
      await settled(saves);
      expect(core.screen().id).toBe(PAUSED);
      expect(saves.status(), 'the store still refuses').toBe('cannotSave');
      expect(said(core, BANNER()), `the Pause says "${BANNER()}"`).toBeGreaterThan(NONE);
    }, RIDES_REAL_LOOP_MS);
  }
});
