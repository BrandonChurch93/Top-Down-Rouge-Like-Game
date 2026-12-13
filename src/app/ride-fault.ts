// The frame's callback under a catch (O1168; the manager's BUILD-55, point 2; the lead's order of Dec 4, 2026,
// 9:11 PM MT: "the frames callback catches the throw; the loop stops for good").

/** What the catch is handed by the page. */
export interface FaultDoors {
  /**
   * NOT ASKED since row O1379 (the catch halts with a ride on hand or with none; the core says which plate
   * stands). Left as a word a caller of before may still hand; undone by taking this member out.
   */
  riding?(): boolean;
  /** The fault's own words: they "stay in the console and are not shown". */
  tell(fault: unknown): void;
  /** The page is halted: nothing steps and nothing is written from here on (src/app/core.ts `halt`). */
  halt(): void;
}

/**
 * Run a frame's callback under the catch. True: it ran, and the loop is asked again. False: it threw; the
 * fault's own words were told (first: a halt that throws leaves them told), the page was halted, and the loop
 * is not asked again ("the loop stops for good").
 * WITH A RIDE ON HAND OR WITH NONE (work/OWED.md O1379, the lead's ruling of Dec 5, 2026, 1:21 AM MT: "a throw
 * outside a ride (a menu, a press handler, a tool's advance) leaves a dead page with no word"): the throw is
 * caught here either way, and which plate stands is the core's to say, which knows whether a ride stood
 * (src/app/core.ts `halt`, `screen`; src/app/fault-no-ride.ts). Before that row a throw with no ride on hand
 * was thrown on (a PICK of this file, undone by it).
 */
export function underCatch(doors: FaultDoors, run: () => void): boolean {
  try {
    run();
    return true;
  } catch (fault) {
    doors.tell(fault);
    doors.halt();
    return false;
  }
}
