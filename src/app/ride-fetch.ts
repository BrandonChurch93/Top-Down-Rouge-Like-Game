// THE ORDER OF WHAT A RIDE ASKS OF THE NET BEHIND ITSELF (O1666).
// Two things are asked of the net from a ride's first step on, and nothing of the ride waits for either:
//   the BYTES of the menus' rows left (src/ui/paint.ts `Kit.bring`; the lead's ruling of Dec 6, 2026, 12:29 PM
//     MT: "the bytes alone from the first step of the ride, a gang of 6, no picture made, nothing to the card"),
//     which the screen after the ride's end is laid on; and
//   the sheets of the level after (src/app/world.ts `WorldBoot.stepped`, the door's `ahead`; the lead's ruling
//     of Dec 5, 2026, 9:10 PM MT, row (a): "ahead is called at the rides first step, not at the lands answer"),
//     which nothing shows before that level is played.
// This file says WHEN each is asked; src/app/game.ts asks. It holds no number of the game and reads no clock.
import type { Kit } from '../ui/paint';

/** What the order reads of the kit: the asking of the menus' bytes and the rows it would ask for now. */
export type MenusBytes = Pick<Kit, 'bring' | 'toBring'>;

export interface RideFetch {
  /** A picture drawn with no ride on hand: what the ride before asked is its own no more. */
  none(): void;
  /** The ride on hand may step, or has ended before it could: the menus' bytes are asked for, once a ride. */
  due(): void;
  /** The ride has taken a step: whether the level after may be asked of the door at this step. */
  stepped(): boolean;
}

export function rideFetch(kit: MenusBytes): RideFetch {
  /** The menus' bytes were asked for in the ride on hand. */
  let asked = false;
  /** They have come or failed, or none was owed: the level after may be asked for. */
  let come = false;
  /** The askings so far: an answer is its own ride's alone. */
  let asking = 0;
  const due = (): void => {
    if (asked) return;
    asked = true;
    asking += 1;
    const mine = asking;
    // A kit that brings bytes and does not say which is waited for all the same.
    const owed = kit.toBring === undefined || kit.toBring().length > 0;
    const coming = kit.bring?.();
    if (coming === undefined || !owed) { come = true; return; }
    const answered = (): void => { if (mine === asking) come = true; };
    // Bytes that fail hold nothing back (the kit's own `bring` never fails; a made-up one may).
    void coming.then(answered, answered);
  };
  return {
    none: () => { asked = false; come = false; asking += 1; },
    due,
    // THE MENUS' BYTES FIRST, THE LEVEL AFTER WHEN THEY HAVE COME (O1666; the lead's order sa39 of Dec 10, 2026,
    // 1:08 AM MT, on the sandbox prober's measure: "7 next-level sheets, 7,166,366 B, are drawn before the 79
    // files of the screens; the screen after a short rides end was laid 7,029 to 7,448 ms after it"). The screen
    // after a ride's end is laid on the menus' rows; the level after is played when this one is won at the
    // earliest, and its own beginning asks for what did not come (src/app/world.ts `ahead`).
    // PICK (the order names the fault and no cure; the ruling of Dec 5, 2026, 9:10 PM MT, row (a), names the
    // first step): a step asks for the bytes itself where the page has not yet, and the level after is asked at
    // the first step after they have come or failed. WHERE NOTHING IS TO BRING (the kit whole at the press, as
    // from every menu after the first screens; a loader that keeps no bytes) THE RULING STANDS AS WRITTEN: the
    // level after is asked at the ride's first step. A ride that ends before the bytes have come and steps no
    // more asks nothing ahead: the level's own beginning asks. Easiest to undo: `stepped` answering true.
    stepped: () => { due(); return come; },
  };
}
