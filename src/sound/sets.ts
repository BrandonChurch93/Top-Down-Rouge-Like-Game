// Which take of a row sounds in a land.
//
// game-plan/SOUND.md l.138: a row with more than 5 takes "is a set of different surfaces under one name, not a
// sound heard more often"; l.133: "Each take is the only take of its surface, so it is a first take and not a
// further take"; l.150: the entry through the ring wall is "one shared sound of 7 takes (B001), one for each wall
// outside land 4, each take with its wall named (`SETS.tsv`)". src/sound/sets.json names, for each set of
// game-plan/sound/SETS.tsv, the take of each land that has one. It is made by tests/sound/gen/sets-gen.ts from
// the plan's lines and the data's lands and held to them by tests/sound/sets.test.ts; it is never mended by hand.
//
// The engine is told no land (src/sound/engine.ts, `nextTake`: a row whose takes are one a thing plays the take
// handed first): whoever holds the files asks here which takes of a row to lay in for the land ridden.
import { soundCues } from '../data/index';
import setsJson from './sets.json';

/** Cue id to land code ("LA1") to the take of that land, by its number in SETS.tsv. */
export const setTakes = setsJson as unknown as Readonly<Record<string, Readonly<Record<string, number>>>>;

/** The rows that are a set by land, in the order of SETS.tsv. */
export const SET_CUES: readonly string[] = Object.keys(setTakes);

/** True for a row that is a set by land. */
export const isSetByLand = (cue: string): boolean => Object.hasOwn(setTakes, cue);

const cueRows = soundCues as Readonly<Record<string, Record<string, string | number | null> | undefined>>;
const TAKES_COLUMN = 'takes';
// PICK (game-plan/sound/SETS.tsv numbers a set's takes from one; the list numbers no other row's takes, it counts
// them): the takes of every row are numbered as a set's are, the first take one. To undo: this line.
const FIRST_TAKE = 1;

/**
 * The takes of a row that sound in a land, by their numbers: of a set by land the one take of that land, and none
 * where the set has no take for it (B001 in the land whose cards "have a family sound of their own", l.150); of
 * every other row all its takes, as many as the list counts. None for a cue the list does not have.
 */
// PICK (the plan names no place but a land for a set of SETS.tsv; the bell of two banks, B145, "one take for each
// of the TWO banks", is one a thing by no land and no signal of the rules tells its bank): a row that is one a
// thing by another thing than a land gives all its takes here, in every land. To undo: a table beside this one
// when a signal tells the bank.
export function takesAt(cue: string, land: string): number[] {
  if (isSetByLand(cue)) {
    const set = setTakes[cue]!;
    return Object.hasOwn(set, land) ? [set[land]!] : [];
  }
  const count = Number(cueRows[cue]?.[TAKES_COLUMN]);
  return Number.isInteger(count) ? Array.from({ length: count }, (_, take) => take + FIRST_TAKE) : [];
}
