// THE NEXT HAND OF A RIDE, BROUGHT ABOUT BY THE TEST'S OWN HAND (the keeper's row O3780; the lead's ruling lb257
// of Dec 13, 2026, 1:09 PM MT: "THE WATCH GIVES GROUND; THE GAME STANDS", its (2): "the rider of the three files
// comes to its second hand by a way that does not lean on a standing knight outliving the fight. By ld227 a test
// that needs a step brings that step about by its own making").
//
// WHAT STOOD: tests/app/first-hand-lesson.test.ts, tests/app/first-hand-lesson-windows.test.ts and
// tests/app/tools-lesson-entrance-only.test.ts read the lessons of the hand on the first two hands of a first
// ride. Their rider presses Ride, takes the first card of the first hand, never steers, and WAITED for the fight
// to earn the second hand. A knight who is never ridden is meant to fall (lb257, of kit text 042): the three ran
// a race that no clause of theirs holds, the second hand before the fall, and lost it on some windows at some
// Text sizes when the enemies of row O969 came (src/sim/enemies/index.ts; which lines, NOT MEASURED).
// THE WAY: when the first hand is gone and its chain is over, the test lays the next level as earned, by its own
// hand, as tests/app/hand-chain-counter.test.ts lays its hands (l.43 to l.47 of its blob 518d7866: `const cost =
// xpNeed(state.xp.level); state.xp.level += 1; state.xp.handQueue.push({ level: state.xp.level, cost });`): the
// level one up, and its hand on the rules' own queue at the cost the rules name for it (src/sim/cards/xp.ts
// `xpNeed`). The rules open that hand at their own gate, number it and deal it by the ride's own seed
// (src/sim/cards/index.ts `openHand`); the app lays it as it lays any hand. Where the ride owes a hand of its
// own by then, nothing is laid.
// WHAT AN EARNED LEVEL DOES THAT THE LAID ONE DOES NOT (src/sim/cards/index.ts `gainXp`, l.116 to l.137 of the
// blob 93dc71ce): it pays the level's cost out of `xp.current`, notes the level by the clock's minute
// (`noteLevel`, `stats.levelByMinute`) and sends `xpGained` and `levelEarned`. The laid level leaves the XP held
// as it was, notes nothing and sends nothing. No clause of the three files reads one of them (READ: `xp`,
// `level`, `stats` and the two events stand in none of their lines of code).
// THE RIDE PLAYED BACK (tests/app/first-hand-lesson.test.ts, "the same presses on the same steps: one state"):
// the record of the ridden ride holds no trace of the laid level, and the ride played back lays it once more by
// the same call. That clause holds where the level is laid on the same step in both rides; where it were not,
// it turns red, not green: nothing of it is loosened.
// WHAT IT LEAVES ALONE: the first hand, which the ride earns itself; the knight, his health and the fight; every
// clause of the three files, and the words their riders speak when a hand does not come (the screen the ride
// stands on, a Defeat among them): a fall before a hand still reads as a fall.
//
// PICK (lb257 (2): "Which way is your pick with floor reader 5s read: the ride played back that
// first-hand-lesson.test.ts knows already, a rider that moves, or what else the tests own tools give"): the level
// laid by the test's hand. The ride played back there is the standing ride itself and shows no lesson (its own
// control); a rider that moves still races the fight. Undo: the three calls of `oweHand` and this file.
// No number of the game is typed here.
import type { Core } from '../../src/app/core';
import { xpNeed } from '../../src/sim/cards/xp';
import type { State } from '../../src/sim/contract/index';
import { handLimit } from './helpers';

/** How many hands a ride owes when it owes none. */
const NONE = [].length;
/** The overlay of a hand, by the rules' own word for it. */
const HAND = 'hand';

/**
 * The next hand of a ride that stands between two hands, owed by the test's hand. Steps first until no hand is
 * held and the chain of the hand that went is over (src/app/core.ts `handChains`: none owed, and no moment of a
 * hand on the page), so that the hand laid here begins a chain of its own as an earned one does. Returns whether
 * a level was laid: false where the ride owed a hand of its own.
 * A RIDE THAT IS OVER IS LEFT TO ITS RIDER (lb257 (3): "The words the rider speaks when the knight falls before
 * the second hand stay, so that a fall reads as a fall"): where no ride stands, or the rules have told its end,
 * or the core takes no step (src/app/core.ts `step`: "false outside a run and after its end"), or a page that is
 * no hand stands over the ride (the fallen knight's prompt among them), nothing is laid, nothing is said and
 * false is returned, and the rider's own wait speaks as it did. The throw here is for a ride that lives, with no
 * page over it, whose hand that went does not leave the page.
 * On a ride with such a page over it nothing is laid: its rider is back on the fight to earn the second hand (the old race), on that ride alone.
 */
export function oweHand(core: Core): boolean {
  /** The ride that lives, or null: no ride stands, or its end is told. */
  const lives = (): State | null => {
    const state = core.state() ?? null;
    return state === null || state.run.end !== null ? null : state;
  };
  const between = (state: State): boolean => state.run.overlay === null && (core.ui().handMoment ?? null) === null && (core.ui().handChain ?? null) === null;
  for (let n = NONE; ; n += 1) {
    const state = lives();
    if (state === null || state.xp.handQueue.length > NONE) return false;
    if (state.run.overlay !== null && state.run.overlay.kind !== HAND) return false;
    if (between(state)) break;
    if (n >= handLimit()) throw new Error(`the ride lives and the hand that went does not leave its page in ${n} steps; the screen is ${JSON.stringify(core.screen())}`);
    if (!core.step()) return false;
  }
  const xp = lives()!.xp;
  const cost = xpNeed(xp.level);
  xp.level += 1;
  xp.handQueue.push({ level: xp.level, cost });
  return true;
}
