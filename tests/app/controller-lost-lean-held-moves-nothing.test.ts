// OWED (the lead's ruling fr7r4 (C) of 4:36 PM MT, Dec 11, 2026, on floor reader 7's walk 271 of that day):
// ON A LIVE RIDE, A LEAN HELD THROUGH THE CLEARING OF CONTROLLER LOST MOVES THE KNIGHT. IT MAY NOT: THE KNIGHT
// MOVES ONLY AFTER THE STICK HAS BEEN AT REST AND LEANS ANEW.
//
// THE RULING, whole: "I5, your older question: THE LETTER OF l.193 STANDS OVER MY RULING OF DEC 2. On a live
// ride, after Controller lost is cleared, the action is consumed, steering is flushed, and the knight moves
// only after the stick has been at rest and leans anew; the words of the comment at
// src/app/inputs/gamepad.ts l.317 to l.319 (it still steers: a hold is a hold) fall for a live ride. If a walk
// of yours shows the knight moving on a lean held through the clearing, that is the red, and the cure is the
// owner of that file".
// THE PLAN. game-plan/GAME-PLAN-exact-rules.md l.193, I5: "A fresh keyboard, mouse, touch or connected
// controller action, including an explicit Resume tap, clears the interruption and restores the exact previous
// screen. Consume that action, flush steering and require neutral then a fresh movement when live; no
// accidental card choice, chest Collect, or movement."
//
// WHAT A PLAYER MEETS WHERE THIS FILE FAILS. He rides with a controller, the stick leaning. The controller
// drops out; the ride freezes under Controller lost. It comes back while his thumb still leans on the stick
// (or on the D-pad); he presses A to put the prompt away, and the knight rides off at once the way the thumb
// leans, into whatever stood there when the ride froze, before he has looked at the field again.
//
// THE TEST OF THE TREE THAT TURNS WITH THE CURE, named as the lead's rule asks: tests/app/inputs.test.ts,
// "a controller that comes back: a button or a lean held at that moment is held, not fresh, until it has been
// at rest", its lines "On the ride, what is held at its coming back steers at once (a hold is a hold) and
// pauses nothing" (l.227 to l.230 at 9fa3fcf9: `expect(back.steer).toEqual({ x: STEER_GRID, y: 0 })`). It was
// written to the lead's ruling of Dec 2, 11:18 PM MT, which his ruling above sets under the letter for a live
// ride.
//
// HOW IT IS HELD, under Node. The page's reading of the controller (src/app/game.ts `pollPad`, l.1579 to
// l.1607 at 9fa3fcf9) is MIRRORED here line for line, since the page itself does not run under Node: the
// controller gone -> the reader forgets, the core is told Controller lost, the steering is laid at rest; the
// controller there -> the reader reads it, its steering goes to the core where the ground is the ride, its
// words go to the taker of words. The reader (src/app/inputs/gamepad.ts `PadReader`), the taker
// (src/app/inputs/intents.ts `takeIntent`), `steerOn` and the core are the game's own.
// A cure in the reader or in the core turns this file. A cure laid in `pollPad` alone does not: then its owner
// says so and this mirror takes his line.
//
// TWO RIDES OF ONE SEED, step for step the same until the controller comes back:
//   THE HELD RIDE: the lean (the stick; the D-pad) is held from before the loss, through the coming back,
//     through the fresh press of A that clears the prompt, and on. A third case: the controller comes back at
//     rest and the stick is leant UNDER the prompt: that fresh lean is itself the action that clears it (walk
//     of this file, MEASURED: the prompt goes at that reading), and by the letter it is consumed and the
//     neutral is asked after it ("Consume that action, flush steering and require neutral then a fresh
//     movement when live"): held on, it moves the knight nowhere.
//   THE CONTROL: from the coming back the stick is at rest; a press of A clears the prompt at the same reading.
//   1. OWED: after the clearing the knight of the held ride is where the knight of the control is, poll for
//      poll: the lean that was held moves him nowhere.
//   2. Then the stick rests for one reading and leans anew in the held ride: now he moves (he is no longer
//      where the control's knight is). Green today and after.
// NOT HELD: a key of the keyboard or the touch stick held through the clearing (not ruled; named to the lead);
// the prompt over an overlay or Pause (I5: "go back to that overlay, not live combat"); the page's own
// `pollPad`; a built page.
// No number of the game is typed. What is typed: a full lean (the unit of the stick's axis), the counts of
// this file's own polls, and the first window of config/showcase.json's computer and iPad by name.
import '../ui/fit/limit-loop';
import { describe, expect, it } from 'vitest';
import type { Core } from '../../src/app/core';
import { PAD, PAD_AXES, PadReader } from '../../src/app/inputs/gamepad';
import type { PadLike } from '../../src/app/inputs/gamepad';
import { Focus, tabbed, takeIntent } from '../../src/app/inputs/intents';
import { steerOn } from '../../src/app/inputs/keyboard';
import type { KeyGround } from '../../src/app/inputs/keyboard';
import { RIDE } from '../../src/ui/binders/title';
import { LIVE_SCREENS } from '../../src/ui/flow';
import { RIDES_REAL_LOOP_MS } from './hand-head';
import { SEED, composed, makeCore, quietField } from './helpers';

/** The limit of a test of this file: two short rides on the real loop. */
const LEAN_HELD_MS = RIDES_REAL_LOOP_MS;
/** Sizes of this file, not numbers of the game: steps before the first lean; polls of each stretch. */
const SETTLE_STEPS = 30;
const POLLS = 6;
const LOST = 'controller_lost';
const NONE = 0;
/** A full lean of an axis, and its rest (the unit of the W3C Gamepad's axes). */
const FULL = 1;
const REST = 0;
const WINDOWS = ['wide', 'ipad'];

type Pad = PadLike | undefined;
const padOf = (down: readonly number[], leanX: number): PadLike => {
  const axes = [REST, REST, REST, REST];
  axes[PAD_AXES.leftX] = leanX;
  return { connected: true, axes, buttons: Array.from({ length: Math.max(...Object.values(PAD)) + 1 }, (_, i) => ({ pressed: down.includes(i) })) };
};
/** What is held: the stick leaning right, or the D-pad's Right. */
const HOLDS: readonly { name: string; clearsIt: boolean; pad: (also: readonly number[]) => PadLike }[] = [
  { name: 'the stick leaning since before the loss', clearsIt: false, pad: (also) => padOf(also, FULL) },
  { name: "the D-pad's Right held since before the loss", clearsIt: false, pad: (also) => padOf([PAD.right, ...also], REST) },
  // The controller comes back at rest; the stick is then leant under the prompt. That fresh lean is itself the
  // action that clears it ("A fresh ... connected controller action ... clears the interruption"), and is consumed.
  { name: 'the fresh lean that clears the prompt', clearsIt: true, pad: (also) => padOf(also, FULL) },
];
const atRest = (also: readonly number[] = []): PadLike => padOf(also, REST);

/** One ride with the page's reading of the controller mirrored (src/app/game.ts `pollPad`). */
function rider(window: string) {
  const core: Core = makeCore(window, SEED, quietField);
  expect(core.act(RIDE)).toBe('screen');
  for (let n = 0; n < SETTLE_STEPS; n += 1) core.step();
  const reader = new PadReader();
  const focus = new Focus();
  let padSteered = false;
  const ground = (): KeyGround => (core.state() !== null && LIVE_SCREENS.includes(core.screen().id) ? 'ride' : 'page');
  /** One reading of the controller, then one step of the game. */
  const poll = (found: Pad): void => {
    if (found === undefined) {
      if (padSteered) { padSteered = false; reader.forget(); core.setControllerLost(true); core.steer(NONE, NONE); }
    } else {
      const read = reader.read(found, ground() === 'ride', tabbed(core.screen().id), core.bindings(), false);
      if (read.active) padSteered = true;
      const s = steerOn(ground(), read.steer);
      core.steer(s.x, s.y);
      for (const intent of read.intents) takeIntent(core, focus, composed(core).controls, intent);
    }
    core.step();
  };
  const at = (): { x: number; y: number } => ({ ...core.state()!.rider.pos });
  return { core, poll, at };
}

describe('exact-rules l.193, I5: "Consume that action, flush steering and require neutral then a fresh movement when live; no accidental ... movement"', () => {
  for (const window of WINDOWS) for (const hold of HOLDS) {
    it(`${window}, ${hold.name} through the clearing of Controller lost: the knight moves nowhere by it, and moves when the stick has rested and leans anew`, { timeout: LEAN_HELD_MS }, () => {
      const held = rider(window), control = rider(window);
      // The same ride in both: he steers, the controller goes, the prompt stands and nothing moves.
      for (const ride of [held, control]) {
        for (let n = 0; n < POLLS; n += 1) ride.poll(hold.pad([]));
        const before = ride.at();
        for (let n = 0; n < POLLS; n += 1) ride.poll(undefined);
        expect(ride.core.screen().id).toBe(LOST);
        expect(ride.at(), 'frozen under the prompt').toEqual(before);
      }
      expect(held.at(), 'the two rides are one ride so far').toEqual(control.at());
      // It comes back: the hold is kept in the held ride; the control's stick is at rest. The prompt stands.
      for (let n = 0; n < POLLS; n += 1) { held.poll(hold.clearsIt ? atRest() : hold.pad([])); control.poll(atRest()); }
      expect(held.core.screen().id, 'reconnect alone does not resume').toBe(LOST);
      expect(control.core.screen().id).toBe(LOST);
      // The fresh action clears it, in both: the press of A (the control's always), or the fresh lean itself.
      held.poll(hold.pad(hold.clearsIt ? [] : [PAD.a])); control.poll(atRest([PAD.a]));
      expect(held.core.screen().id, 'the fresh action puts the prompt away').not.toBe(LOST);
      expect(control.core.screen().id).not.toBe(LOST);
      // 1. The hold goes on: it moves the knight nowhere.
      for (let n = 0; n < POLLS; n += 1) {
        held.poll(hold.pad([])); control.poll(atRest());
        expect(held.at(), `poll ${n + 1} after the clearing: ${hold.name}, held through it, moves the knight (the control's knight, the stick at rest, is the second)`).toEqual(control.at());
      }
      // 2. At rest once, then anew: he moves.
      held.poll(atRest()); control.poll(atRest());
      for (let n = 0; n < POLLS; n += 1) { held.poll(hold.pad([])); control.poll(atRest()); }
      expect(held.at(), 'after neutral, a fresh movement is taken').not.toEqual(control.at());
    });
  }
});
