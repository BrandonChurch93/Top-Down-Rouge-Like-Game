// The bed's line of the way out (the lead's order of Dec 3, 2026, 9:13 AM MT; ENEMIES-behaviours.md l.39,
// "Keep a way out"; contract 3A5, RiderModule.wayOut and tellWayOut). Printed in every ride of the bed:
// how the starts that asked a way out went, and how many are held as the run ends, so that
// asked = begun + cancelled + held stands in the print.
//
// Where the numbers come from, none typed here:
//  - begun, delayed, cancelled, begunWithNone: the rider's own counts of what the hands told
//    (src/sim/rider/way-out.ts, wayOutCounts; plain data in state.rider.own).
//  - held: the enemies' wayHeld(state) (src/sim/enemies/index.ts, ENEMIES 9): the starts told as delayed
//    that have neither begun nor been given up.
import * as enemiesFolder from '../../../src/sim/enemies/index';
import { wayOutCounts } from '../../../src/sim/rider/way-out';
import type { State } from '../../../src/sim/index';

/** Reads the starts held as the state stands. */
export type HeldReader = (state: State) => number;

/**
 * The enemies' wayHeld, where the tree holds it. It is read by its name off the folder and not imported by
 * name: ENEMIES 9 (c7e0aeed) is listed for trial t31 and this file is cut on main d2f4fe5b, which has no
 * such export yet, so an import by name would not build here. With it the line prints the sum; without it
 * the line says so and prints no sum. To undo, once main holds ENEMIES 9: import { wayHeld } by name and
 * drop the reading by name and the `null` branch of wayLine.
 */
export const HELD: HeldReader | null = ((): HeldReader | null => {
  const found: unknown = Reflect.get(enemiesFolder, 'wayHeld');
  return typeof found === 'function' ? (found as HeldReader) : null;
})();

export interface WayFacts {
  /** The rider's counts as the run ended. */
  begun: number;
  delayed: number;
  cancelled: number;
  begunWithNone: number;
  /** The starts held as the run ended; null where the tree has no reader of them. */
  held: number | null;
  /** The most starts held on one tick of the run; null as `held`. */
  mostHeld: number | null;
}

export function newWayFacts(): WayFacts {
  return { begun: 0, delayed: 0, cancelled: 0, begunWithNone: 0, held: null, mostHeld: null };
}

/** After each call of the loop: the counts as they stand, and the most held at once so far. */
export function noteWay(facts: WayFacts, state: State, held: HeldReader | null = HELD): void {
  const counts = wayOutCounts(state);
  facts.begun = counts.begun;
  facts.delayed = counts.delayed;
  facts.cancelled = counts.cancelled;
  facts.begunWithNone = counts.begunWithNone;
  if (held === null) return;
  facts.held = held(state);
  if (facts.mostHeld === null || facts.held > facts.mostHeld) facts.mostHeld = facts.held;
}

/**
 * The starts that asked: each is begun, cancelled or held (the enemies' own sum, wayHeld's words), and a
 * start that began with no way out asked too (the rider's words on tellWayOut: "the starts that asked are
 * begun + cancelled + begunWithNone"). null where held is not read.
 */
export function wayAsked(f: WayFacts): number | null {
  return f.held === null ? null : f.begun + f.cancelled + f.begunWithNone + f.held;
}

export function wayLine(f: WayFacts): string {
  const told = `delayed ${f.delayed}; begun with no way out ${f.begunWithNone}`;
  const asked = wayAsked(f);
  if (asked === null) {
    return `  the way out: begun ${f.begun}, cancelled ${f.cancelled}; ${told}; held NOT READ (this tree's enemies have no wayHeld), so the sum of the starts that asked is not printed`;
  }
  const none = f.begunWithNone === 0 ? '' : ` + begun with no way out ${f.begunWithNone}`;
  return `  the way out: asked ${asked} = begun ${f.begun} + cancelled ${f.cancelled} + held ${f.held}${none}; ${told}; most held at once ${f.mostHeld}`;
}
