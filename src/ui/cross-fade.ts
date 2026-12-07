// ONE SCREEN FADING INTO THE NEXT, as one composed picture (game-plan/GAME-PLAN-settings.md l.98, Reduce Motion's
// row of the Chest reveal: "Replaces animated spin and zoom with a calm open-chest frame and a 0.20 s opacity
// fade straight into the chest summary"; kit/addenda/030-the-chests-show.md, rule 10: "The chest stands as the
// calm open-chest frame, which fades for `chest_reduce_motion_fade_s` into the next decision").
//
// WHAT IT IS. A pure function of two composed screens and a share: what both hold alike stands as it is; what
// the screen before alone holds is drawn at the share of its light that is left; what the next alone holds at
// the share that has come. Nothing moves: every item stands where its own screen laid it. It reads no clock and
// no setting, and no number of the game is in it: the share is its caller's (the app's count of the fade).
//
// HOW IT IS LAID. The next screen's items keep their places in the list, so its depths, its controls and its
// lists stand as composed. The items of the screen before that the next does not hold are laid after them, in
// their own order: a fading picture lies over the one that comes, as in a fade of two whole pictures. A depth
// of the screen before that the caller names is carried among them (a guest seated at it fades with them).
import type { Composed } from './compose';

const WHOLE = 1;
const share01 = (share: number): number => Math.min(WHOLE, Math.max(0, share));

/**
 * The picture `share` of the way from `before` to `next` (0: before; 1: next, given back as it is).
 * `carry`: the names of depths of `before` to keep among its fading items, where `next` names none such.
 */
export function crossFade(before: Composed, next: Composed, share: number, carry: readonly string[] = []): Composed {
  // NOT BUILT YET (the red of the cross-fade): the first picture until the fade has gone whole.
  void carry;
  return share01(share) >= WHOLE ? next : before;
}
