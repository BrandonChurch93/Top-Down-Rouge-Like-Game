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

/** RED: not built. */
export function underCatch(_doors: FaultDoors, run: () => void): boolean {
  run();
  return true;
}
