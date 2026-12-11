// The bed's line of a fight with no place for the Hierarch's standard (the keeper's row O698; the lead's
// ruling of Dec 10, 2026, 3:24 PM MT: "the bed prints the line"; kit/addenda/014-the-hierarchs-standard.md,
// rule 4: "Where no place in the ring passes, no square is laid in that fight. ... Such a fight is one line
// to the manager: the level, the seed and the field"; the row adds "the ring's middle beside each").
//
// A pure reading of the state after each call of the loop. It writes nothing of the state and draws no
// number of the run: no ride's hash moves by it. It prints a line ONLY for a fight in which a place was
// sought and none passed, so the lines of every other ride are what they were.
//
// Where the words come from, none typed here:
//  - the level and the seed: state.meta (the contract's);
//  - the ring's middle: state.boss.ring (the contract's);
//  - the field: the map shape of the level in the plan's words, the field's own mapShape
//    (src/sim/field/maps.ts; GAME-PLAN-systems.md l.437 to l.449);
//  - whether a place was sought and found: a READER handed in. STANDARD below is the bed's: the contract's
//    own word, BossFight.standard (src/sim/contract/types.ts; the lead's ct73 of Dec 10, 2026, and the word
//    of the bed's owner, 4:09 PM MT). The bed reaches into no module's bag (the owner's bound of 3:29 PM MT):
//    while no file of the rules writes that word, the reader says nothing and the bed prints no line.
import { mapShape } from '../../../src/sim/field/maps';
import type { State } from '../../../src/sim/index';

/**
 * What a reader says of the fight that stands in the state:
 *  - undefined: no place of a standard is sought in it (no fight of the Hierarch), or none was sought yet;
 *  - null: a place was sought and none passes (addendum 014, rule 4);
 *  - a place: the one found (rule 1).
 */
export type StandardReader = (state: State) => { x: number; y: number } | null | undefined;

/**
 * The bed's reader of the standard's place: the contract's word of the fight that stands, and nothing else.
 * Absent (or no fight): nothing is sought. Null: sought when the ring locked and none passes (rule 4).
 */
export const STANDARD: StandardReader = (state) => state.boss?.standard;

/** A fight with no place: what rule 4 owes of it, and the ring's middle beside. */
export interface NoPlace {
  /** The level ridden, as the plan writes it (LA8.9). */
  level: string;
  seed: number;
  /** The level's map shape, in the plan's words. */
  field: string;
  /** The fight's place in the level's row. */
  fight: number;
  /** The middle of the ring in which no place passed, in L on the state's ground. */
  ring: { x: number; y: number };
}

export interface PlaceFacts {
  /** The states looked at: one after each call of the loop. */
  looks: number;
  /** The fights in which a place was sought, each counted once for each ring it was sought in. */
  sought: number;
  /** Those among them in which none passed, in the order seen. */
  none: NoPlace[];
  /** The family's own bookkeeping: the fights counted already, each by its place in the row and its ring's middle. */
  seen: string[];
}

export function newPlaceFacts(): PlaceFacts {
  return { looks: 0, sought: 0, none: [], seen: [] };
}

/** After each call of the loop: the fight that stands, counted once for a ring, and kept where it has no place. */
export function notePlace(facts: PlaceFacts, state: State, reader: StandardReader | null = STANDARD): void {
  facts.looks += 1;
  if (reader === null) return;
  const fight = state.boss;
  if (fight === null || fight.ring === null) return;
  const at = reader(state);
  if (at === undefined) return;
  const key = JSON.stringify([fight.fight, fight.ring.x, fight.ring.y]);
  if (facts.seen.includes(key)) return;
  facts.seen.push(key);
  facts.sought += 1;
  if (at !== null) return;
  const { land, level } = state.meta.level;
  facts.none.push({ level: `LA${land}.${level}`, seed: state.meta.seed, field: mapShape(state), fight: fight.fight, ring: { x: fight.ring.x, y: fight.ring.y } });
}

/** One line for each fight with no place; none where there was no such fight. */
export function placeLines(f: PlaceFacts): string[] {
  return f.none.map((n) => `  the standard: NO PLACE in the ring, no square is laid in this fight (addendum 014, rule 4): level ${n.level}, seed ${n.seed}, field ${n.field}, fight ${n.fight} of the level's row, the ring's middle (${n.ring.x}, ${n.ring.y})`);
}
