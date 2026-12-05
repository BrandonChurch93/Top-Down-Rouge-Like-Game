// THE ONE LIST of the files that make a sim, or set a state of the rules, OUTSIDE the way a player's ride is
// made (the lead's ruling of Dec 5, 2026, 1:24 AM MT, on the survey of 1:23 AM MT, decision 283; part 3 (b) of
// the guard). A player's ride is made in two ways only: from a committed replay's WHOLE start, or from the
// app's own chain (windowStart and recordRide of tools/lib/judged-ride.mjs; barViewOf of bots/bar-view.ts).
// A file of the walk that makes a sim any other way, or that writes fightsDone, clock.wave, state.boss, a
// health or a place by hand, stands here with its reason and its owner; a new such file is red in
// outside-rides.test.ts until it is listed. The ruling: "a test bed may set a state by hand; a still or a
// figure of the game may not": a figure or a still that hangs on a file of this list is HAND-SET, and says so
// in its first words (part 4, the lead's line). The facts line beside each still (playersRide: false) is each
// owner's own, in the round it next touches its file: no file of this list is touched from here.
// No number of the game stands in this file.

/** The three makers of a sim or of a state (src/sim/loop/sim.ts; src/sim/contract/fixture.ts, state.ts). */
export const LOOP_MAKER = 'createSim';
export const BARE_MAKERS = ['makeFixture', 'makeState'] as const;
/** The two doors of the app's chain: a start made through one of them is the players'. */
export const APP_DOORS = ['windowStart', 'barViewOf'] as const;

/** Where the walk goes (the lead's words: "src/**\/dev, tools/, bots/, assets-src/, pipeline/, tests/**\/dev and tests/**\/measure"). */
export const WHOLE_ROOTS = ['tools', 'bots', 'assets-src', 'pipeline'] as const;
export const NAMED_FOLDERS = [{ under: 'src', named: ['dev'] }, { under: 'tests', named: ['dev', 'measure'] }] as const;

/**
 * What a file does that a player's ride does not:
 * start: it makes a sim of the loop from a start that is neither a replay's whole start nor made through a door of the app's chain;
 * bare: it makes a bare state or a fixture (no loop, no start of a ride);
 * fights, wave, boss, health, place: it writes fightsDone, clock.wave, state.boss, a health (.hp) or a place (.pos) by hand.
 */
export type Sets = 'start' | 'bare' | 'fights' | 'wave' | 'boss' | 'health' | 'place';

export interface Row {
  file: string;
  /** Its owner, by the folder's owner (kit/05-ARCHITECTURE.md, Folders) and the file's own head. */
  owner: string;
  /** What the walk reads in it today, in the order of Sets. */
  sets: readonly Sets[];
  /** Why it does so, and what hangs on it. */
  reason: string;
}

/** The files of the walk. */
export const ROWS: readonly Row[] = [];

/**
 * The test beds outside the walk that the ruling names (row 4 and the beds of row 15 of the survey): they
 * "stay as they are and stand in the list with their reason". The walk does not go through tests/ beyond its
 * dev and measure folders: a test bed may set a state by hand.
 */
export const BEDS: readonly Row[] = [];
