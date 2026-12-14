// NO STEER STANDS THAT NO DEVICE HOLDS: THE REST THE PAGE OWES THE CORE.
// game-plan/GAME-PLAN-exact-rules.md l.195, I6: "always clear stale input". l.193, I5: "Consume that action,
// flush steering and require neutral then a fresh movement when live; no accidental card choice, chest
// Collect, or movement."
//
// WHY. The page tells the core a device's steer only while that device is the one used last (a key's steer
// while the keys are, the stick's while the pointer is, the controller's while it is: src/app/game.ts). A Move
// key held, the mouse pressed, the key lifted: the lift was told to no one, and the steer told before it stood:
// the knight rode on with no key held (MEASURED on the built page, Dec 11, 2026; tests/app/
// old-steer-page-check.mjs). And after Controller lost is put away the core takes no steer until one at rest
// was told (`Core.steerWaits`; row O3221): a device at rest that is not the last one tells nothing, so a fresh
// press after a clearing by a device that steers nothing would be taken for a held one.
//
// THE RULE, asked once a picture after every device has told its own: where every steering device of the page
// is at rest, and either a steer one of them told still stands or the core waits for a rest, the page tells
// the core a rest. A steer no device of the page told (a driver's own, by the core's door) is left to stand.
// This file holds no number of the game and reads no device: the page says what is held.

/** A steer on the grid of the contract. */
export interface Steer { x: number; y: number }

/** What the page's steering devices hold at one picture. */
export interface Held {
  /** The Move keys down, as the keys' reader sums them (src/app/inputs/keyboard.ts `KeySteer.steer`). */
  keys: Steer;
  /** A thumb is on the touch stick. */
  thumb: boolean;
  /** The lean of the controller's stick or D-pad as last read; null: no controller is there. */
  lean: Steer | null;
  /** The mouse steers the knight somewhere at this picture (Mouse control: Steer). */
  mouse: boolean;
}

const still = (steer: Steer | null): boolean => steer === null || (steer.x === 0 && steer.y === 0);

/** True where no steering device of the page is held. */
export function atRest(held: Held): boolean {
  return still(held.keys) && !held.thumb && still(held.lean) && !held.mouse;
}

/** The page's memory of the steer its devices told last, and the rest it owes for it. */
export class SteerRest {
  /** A steer one of the page's devices told stands in the core. */
  private stands = false;

  /** A device of the page told the core this steer. */
  told(x: number, y: number): void {
    this.stands = x !== 0 || y !== 0;
  }

  /**
   * After every device has told its own at one picture: true where the page owes the core a rest, which the
   * page then tells. `waits`: the core takes no steer until a rest is told (`Core.steerWaits`).
   */
  owed(held: Held, waits: boolean): boolean {
    if (!atRest(held) || !(this.stands || waits)) return false;
    this.stands = false;
    return true;
  }
}
