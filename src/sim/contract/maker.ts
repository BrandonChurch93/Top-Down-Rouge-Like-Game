// The maker of a mark (the lead's order of Dec 6, 2026, 10:03 PM MT, for the marks' edges over the weapons'
// effects, game-plan/ENEMIES-lords.md l.31: "maker on a bosss and a lords mark (Hazard.ownerId names the
// body)"): the ONE reading of `Hazard.ownerId` of types.ts and its guard, so that the scene that hands a
// mark's maker to a painter and a rule that asks whose a mark is ask the same question of it, whichever
// module owns the mark.
//
// Pure functions: they read and write nothing; no rule reads the machine.
import type { Hazard } from './types';

/**
 * What Hazard.ownerId says of a mark no body made (one of the field, an event's warning, a flock's sweep):
 * a number under every id the state gives a body. A word of the contract, as NO_TICK is; no number of the game.
 */
export const NO_MAKER = -1;

/**
 * The id of the body that made the mark, whichever module owns it (an enemy's, a boss's, a lord's, a
 * helper's of either), or null where no body did. The body may be gone from the state while its mark stands:
 * the id is read all the same.
 */
export function makerOf(hazard: Hazard): number | null {
  return hazard.ownerId > NO_MAKER ? hazard.ownerId : null;
}

/**
 * What a list's marks break of the form of Hazard.ownerId, a line a fault, each naming its mark; none where
 * every mark names a body the state has made, or nobody. `nextEnemy` is the id the state gives its next body
 * (state.nextId.enemy): the ids only rise, so a maker at or over it is a body that never was. A fault: a
 * maker that is no whole number, one under NO_MAKER, one at or over `nextEnemy`. Read loosely on purpose, so
 * that a mark a save gave back is asked as it stands.
 * Not asked: whether the body still stands (it may be gone while its mark stands), and whose it is.
 */
export function makerStrays(hazards: readonly Hazard[], nextEnemy: number): string[] {
  const faults: string[] = [];
  for (const hazard of hazards) {
    const said = (hazard as { ownerId: unknown }).ownerId;
    if (typeof said === 'number' && Number.isInteger(said) && said >= NO_MAKER && said < nextEnemy) continue;
    faults.push(`hazard ${hazard.id} (${hazard.attack}): its ownerId is ${typeof said === 'number' ? String(said) : JSON.stringify(said)}: the maker is the id of a body the state has made (under ${nextEnemy}), or NO_MAKER (${NO_MAKER})`);
  }
  return faults;
}
