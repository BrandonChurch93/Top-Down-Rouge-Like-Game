// A piece of one drawn thing (the lead's ruling of Dec 6, 2026, 12:29 PM MT, asked by the second boss roles'
// builder with the scene builder): the word `Hazard.pieceOf` of types.ts, its ONE reading and its guard, so
// that the scene, a painter and a maker's test put the same hazards together in the same order.
//
// Pure functions: they read the list and write nothing; no rule reads the machine, and no rule reads the word.
import type { Hazard } from './types';

/**
 * The drawn thing a hazard is a piece of, named by the id of its first piece: what the hazard says
 * (`pieceOf`), and its own id where it says none: a hazard that says none is a thing of one piece, and a
 * first piece that says none reads as one that says its own id.
 */
export function thingOf(hazard: Hazard): number {
  return hazard.pieceOf ?? hazard.id;
}

/**
 * The pieces of one drawn thing among a list's hazards (state.hazards), in the list's order: first piece
 * first, the order laid (addHazard keeps the list in id order). `thing` is thingOf of any piece. The first
 * piece is not among them once it is over and taken out; the rest are the thing still.
 */
export function piecesOf(hazards: readonly Hazard[], thing: number): Hazard[] {
  return hazards.filter((hazard) => thingOf(hazard) === thing);
}

/**
 * What a list's hazards break of the sentence at Hazard.pieceOf, one line for each; empty when they break
 * none, and for a list in which no hazard says the word. The bed asks it of the hazards of every ride.
 *  - the word is an id: a whole number, nought or more;
 *  - the first piece is laid first: no piece names a hazard laid after it (an id above its own);
 *  - a thing has one first piece: the hazard a piece names, where it is in the list, says no other thing
 *    (it says none, or its own id);
 *  - the pieces of one thing stand in the list in the order laid (rising ids): first piece first.
 * Not asked: that the first piece is still in the list. It may be over before the rest (see piecesOf).
 */
export function pieceStrays(hazards: readonly Hazard[]): string[] {
  const faults: string[] = [];
  const byId = new Map<number, Hazard>();
  for (const hazard of hazards) byId.set(hazard.id, hazard);
  /** For each thing, the id of its piece last met in the list. */
  const met = new Map<number, number>();
  for (const hazard of hazards) {
    const said = hazard.pieceOf;
    if (said !== undefined) {
      if (!(Number.isInteger(said) && said >= 0)) {
        faults.push(`hazard ${hazard.id} (${hazard.attack}) says it is a piece of ${String(said)}, which is no id`);
        continue;
      }
      if (said > hazard.id) faults.push(`hazard ${hazard.id} (${hazard.attack}) says its first piece is hazard ${said}, laid after it: the first piece is laid first`);
      const first = byId.get(said);
      if (first !== undefined && first !== hazard && thingOf(first) !== first.id) faults.push(`hazard ${hazard.id} (${hazard.attack}) says its first piece is hazard ${first.id}, which says it is a piece of ${String(first.pieceOf)}: a thing has one first piece`);
    }
    const thing = thingOf(hazard);
    const before = met.get(thing);
    if (before !== undefined && before > hazard.id) faults.push(`hazard ${hazard.id} (${hazard.attack}) stands in the list after hazard ${before} of the same thing (${thing}), which was laid after it: first piece first`);
    met.set(thing, hazard.id);
  }
  return faults;
}
