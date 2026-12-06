// The frame's callback under a catch (O1168; the manager's BUILD-55, point 2; the lead's order of Dec 4, 2026,
// 9:11 PM MT: "the frames callback catches the throw; the loop stops for good").

/** What the catch is handed by the page. */
export interface FaultDoors {
  /** A ride stands: the throw is one "in a ride". */
  riding(): boolean;
  /** The fault's own words: they "stay in the console and are not shown". */
  tell(fault: unknown): void;
  /** The page is halted: nothing steps and nothing is written from here on (src/app/core.ts `halt`). */
  halt(): void;
}

/**
 * Run a frame's callback under the catch. True: it ran, and the loop is asked again. False: it threw in a ride;
 * the fault's own words were told (first: a halt that throws leaves them told), the page was halted, and the
 * loop is not asked again ("the loop stops for good").
 * PICK (work/manager/BUILD-55.md l.14 to l.17 rules the throw "in a ride"; (e) there only asks what a throw
 * outside a ride shows, and rules nothing): a throw with no ride on hand is thrown on, as before this file.
 * The plate's words ("stopped this ride") would not be true there. Undone by one line here.
 */
export function underCatch(doors: FaultDoors, run: () => void): boolean {
  try {
    run();
    return true;
  } catch (fault) {
    if (!doors.riding()) throw fault;
    doors.tell(fault);
    doors.halt();
    return false;
  }
}
