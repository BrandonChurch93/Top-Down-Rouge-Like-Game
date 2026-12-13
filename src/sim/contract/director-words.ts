// THE WORDS TWO MODULES SHARE IN A BAG (OWED O433, O43, O44, and O1884, the row of `pending` and `crossing`; the
// lead's yes of Dec 6, 2026, 10:05 PM MT: "the contract names the shared words and holds the one reader of
// each ...; the data stays where it lies; NO HASH MOVES").
//
// A module's own bag (`own`, `ai`) is its owner's to shape, and no other module reads it: but for the words
// named here. The enemies read six words the director keeps in `state.director.own`, and the director
// carries two words of a withdrawn elite's `ai` to the body that returns. Each was a typed string in the
// reader's file, a stand-in that named itself. Here each has its name and its ONE reading, so that the
// writer and the reader ask the same question, and a later move of a word to a field of the contract is
// this file and its writer, behind the same names.
//
// Nothing is moved by it: the words lie where they lay, in the form they had, so no hash of a ride moves.
// PICK (row O41 of work/OWED.md, the lesson's first beat "kept in the director's own bag", is the row of
// this pick; the plan settles no place for a word two modules share; work/OWED.md O433: "A field of the contract
// (A's) would replace three reads"): readers over the bag and not fields of the state, since `lessonUntil`
// and `gap` lie in the bag from tick 0 and a field would move the hash of every stored ride for a thing no
// player meets. To undo: give the state the fields, and turn the bodies of these functions alone.
//
// Pure functions but for carryBack, which writes the two words into the bag it is given; no rule reads the
// machine.
import { NO_TICK } from './state';
import type { Enemy, Json, JsonObject, State, Tick, Vec } from './types';

/** The words of the director's own bag (state.director.own) that the enemies read; the director writes each. */
export const DIRECTOR_WORDS = ['lessonUntil', 'lessonRole', 'lessonTold', 'gap', 'crossing', 'pending'] as const;

/** The words of a withdrawn elite's own bag (Enemy.ai) that the director carries to the body that returns; the enemies write each. */
export const CARRY_WORDS = ['left', 'note'] as const;

/** A lesson's beat that runs: the tick it ends, the role it teaches ('' where the bag names none), and whether its first tell was seen. */
export interface Lesson {
  until: Tick;
  role: string;
  told: boolean;
}

/** True for a plain object of a bag: not null, not a list. */
function isBag(said: Json | undefined): said is JsonObject {
  return typeof said === 'object' && said !== null && !Array.isArray(said);
}

/** True for a whole number from `least` on. */
function isCount(said: Json | undefined, least: number): said is number {
  return typeof said === 'number' && Number.isInteger(said) && said >= least;
}

/**
 * The lesson's beat that runs on the state's tick, or null where none does (ENEMIES-behaviours.md l.38,
 * "Give the first clear lesson tell its reserved place"; l.646, "The 18 s `lesson_beat_s` reserves the new
 * role's first display and at most one active warning of that new role"). Read from the director's words
 * `lessonUntil` (the tick the beat ends; 0 when none ran), `lessonRole` and `lessonTold` (the tick the first
 * tell of a body of that role was seen under way in the beat; absent until then).
 * A beat runs on every tick before its end. The enemies read it for the Cut-in's lesson cap (any beat) and
 * for the reserved place of the role's first tell (a beat with a role, not yet told).
 */
export function lessonOf(state: State): Lesson | null {
  const bag = state.director.own;
  const until = bag['lessonUntil'];
  if (typeof until !== 'number' || state.clock.tick >= until) return null;
  const role = bag['lessonRole'];
  return { until, role: typeof role === 'string' ? role : '', told: bag['lessonTold'] !== undefined };
}

/**
 * The bearing of the open gap of the ring that landed on `tick`, a pair as the director wrote it, or null
 * where no ring landed on that tick (BALANCE.md l.326, "a 2 L gap always open"). Read from the director's
 * word `gap` (the last ring that landed: its tick and its gap's bearing). A body of that landing asks it on
 * the tick it is born and keeps out of the gap's lane.
 */
export function ringGapAt(state: State, tick: Tick): Vec | null {
  const gap = state.director.own['gap'];
  if (!isBag(gap) || gap['tick'] !== tick) return null;
  const x = gap['x'];
  const y = gap['y'];
  return typeof x === 'number' && typeof y === 'number' ? { x, y } : null;
}

/**
 * The length in L of the crossing of the ground stampede that landed on `tick`, or null where none landed on
 * that tick. Read from the director's word `crossing`, which it writes on a level with walls alone (the
 * group forms whole, both ends of its crossing inside the walls). A body of that landing asks it on the tick
 * it is born and runs that far.
 */
export function crossingAt(state: State, tick: Tick): number | null {
  const crossing = state.director.own['crossing'];
  if (!isBag(crossing) || crossing['tick'] !== tick) return null;
  const len = crossing['len'];
  return typeof len === 'number' ? len : null;
}

/**
 * The bodies the director's running warnings have promised: the sum of the sizes of its word `pending`;
 * nought with none. The enemies leave that room under the event's cap to them, so that no warning is shown
 * for a body that is not born. A row that is no warning (no plain object, or one with no size) adds nothing.
 */
export function promisedBodies(state: State): number {
  const warned = state.director.own['pending'];
  if (!Array.isArray(warned)) return 0;
  let n = 0;
  for (const p of warned) {
    if (!isBag(p)) continue;
    const size = p['size'];
    if (typeof size === 'number') n += size;
  }
  return n;
}

/**
 * What a withdrawn elite leaves with, for the one that holds it: the words of CARRY_WORDS that its bag
 * holds, each as it lies there (the bag's own value, no copy), and no key for a word it does not hold
 * (ENEMIES-bosses.md l.71, "each keeping its own health and attack timers"). `left`: what is left of each
 * of its cooldowns, as the enemies wrote it when they let the body go; `note`: what a land rule keeps on
 * its carrier. The director reads neither: it keeps them and hands them back by carryBack.
 */
export function carryOf(enemy: Enemy): JsonObject {
  const carry: JsonObject = {};
  for (const word of CARRY_WORDS) {
    const said = enemy.ai[word];
    if (said !== undefined) carry[word] = said;
  }
  return carry;
}

/**
 * Hand what carryOf read back into the bag of the body that returns: the words of CARRY_WORDS that `carry`
 * holds, and nothing else of it (so the director may hand the row it kept them in, as it stands). A word
 * `carry` does not hold is not written.
 */
export function carryBack(enemy: Enemy, carry: JsonObject): void {
  for (const word of CARRY_WORDS) {
    const said = carry[word];
    if (said !== undefined) enemy.ai[word] = said;
  }
}

/**
 * What the director's bag breaks of the form of its shared words, a line a fault, each naming its word; none
 * where the bag holds no word or each has its form. `lessonUntil` and `lessonTold`: a whole number from
 * nought on. `lessonRole`: a text. `gap`: a tick (NO_TICK before the first ring) and a pair of finite
 * numbers. `crossing`: a tick and a length of nought or more. `pending`: a list whose every row is a plain
 * object with a size of nought or more. Read loosely on purpose, so that a bag a save gave back is asked as
 * it stands. One line a word, the first thing found of it.
 * Not asked: the director's other words, which are its own; and a carried word's form, which is its
 * writer's (the enemies').
 */
export function directorWordsStray(state: State): string[] {
  const bag = state.director.own;
  const faults: string[] = [];
  const fault = (word: (typeof DIRECTOR_WORDS)[number], form: string): void => {
    faults.push(`the director's ${word} is ${JSON.stringify(bag[word])}: ${form}`);
  };
  for (const word of ['lessonUntil', 'lessonTold'] as const) {
    if (bag[word] !== undefined && !isCount(bag[word], 0)) fault(word, 'a tick is a whole number from nought on');
  }
  if (bag['lessonRole'] !== undefined && typeof bag['lessonRole'] !== 'string') fault('lessonRole', 'a role is a text');
  const gap = bag['gap'];
  if (gap !== undefined && !(isBag(gap) && isCount(gap['tick'], NO_TICK) && typeof gap['x'] === 'number' && typeof gap['y'] === 'number' && Number.isFinite(gap['x']) && Number.isFinite(gap['y']))) {
    fault('gap', 'a ring\'s gap is a tick and a pair of finite numbers');
  }
  const crossing = bag['crossing'];
  if (crossing !== undefined && !(isBag(crossing) && isCount(crossing['tick'], 0) && typeof crossing['len'] === 'number' && Number.isFinite(crossing['len']) && crossing['len'] >= 0)) {
    fault('crossing', 'a crossing is a tick and a length of nought or more');
  }
  const pending = bag['pending'];
  if (pending !== undefined) {
    const sized = (row: Json): boolean => isBag(row) && typeof row['size'] === 'number' && Number.isFinite(row['size']) && row['size'] >= 0;
    if (!Array.isArray(pending) || !pending.every(sized)) fault('pending', 'the warnings are a list, each a plain object with a size of nought or more');
  }
  return faults;
}
