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
  const due = (): void => {
    if (asked) return;
    asked = true;
    void kit.bring?.();
  };
  return {
    none: () => { asked = false; },
    due,
    // The order as it stood: the level after is asked at the ride's first step, before the menus' bytes.
    stepped: () => true,
  };
}
