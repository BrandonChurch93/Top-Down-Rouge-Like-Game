// WHAT BECOMES OF THE CHESTS OF A LEVEL'S RIDE (level-ride.ts, chestEnds): the control of the clause the
// level files hold. The fighter's rides open chests (on LA1.5 one of them with a recipe ready: a choice,
// and an evolution made of it), and no clause of the bed held what the plan says of them:
// - "Touch opens it" and the collect closes it (game-plan/GAME-PLAN-exact-rules.md l.47, D1): a ride that
//   ended by a Clear left no chest open, so every chest opened was collected;
// - "If any are ready show each as a distinct choice plus Not now" (D3, l.51) and "A chosen evolution or
//   fusion uses the first position instead of a rank" (D4, l.53): a recipe is made at a chest alone, one
//   for each recipe chosen, and a chest takes one choice.
// A clause must call what it is for: this file hands the reader made counts, no real ride.
// No ride here and no view. No number of the game is typed: the counts are small counts of this file.
import { describe, expect, it } from 'vitest';
import * as helper from './level-ride';
import { rideLimit } from './limits';

// The ride's limit by the rule of limits.test.ts: a file that reads a helper which rides the loop names it,
// though no test of this file rides.
rideLimit();

interface Chests { dropped: number; opened: number; collected: number; chosen: number }
/** The helper's reader, taken by name so that the file runs where the helper has none yet. */
const { chestEnds } = helper as unknown as { chestEnds: (chests: Chests, made: number) => string[] };

/** Small counts of the made rides, in rising order: read by no rule of the game. */
const [NONE, ONE, TWO, THREE] = [0, 1, 2, 3] as const;

describe('what becomes of the chests of a level\'s ride', () => {
  it('no chest at all is no fault; nor chests dropped and left where they fell', () => {
    expect(chestEnds({ dropped: NONE, opened: NONE, collected: NONE, chosen: NONE }, NONE)).toEqual([]);
    expect(chestEnds({ dropped: THREE, opened: NONE, collected: NONE, chosen: NONE }, NONE)).toEqual([]);
  });

  it('chests opened and each collected, with no recipe ready or with one chosen and made: no fault', () => {
    expect(chestEnds({ dropped: THREE, opened: TWO, collected: TWO, chosen: NONE }, NONE)).toEqual([]);
    expect(chestEnds({ dropped: THREE, opened: THREE, collected: THREE, chosen: ONE }, ONE)).toEqual([]);
    expect(chestEnds({ dropped: TWO, opened: TWO, collected: TWO, chosen: TWO }, TWO)).toEqual([]);
  });

  it('a chest opened and never collected is a fault, and one collected that was never opened', () => {
    expect(chestEnds({ dropped: THREE, opened: TWO, collected: ONE, chosen: NONE }, NONE)).not.toEqual([]);
    expect(chestEnds({ dropped: THREE, opened: ONE, collected: TWO, chosen: NONE }, NONE)).not.toEqual([]);
  });

  it('more chests opened than dropped is a fault', () => {
    expect(chestEnds({ dropped: ONE, opened: TWO, collected: TWO, chosen: NONE }, NONE)).not.toEqual([]);
  });

  it('a recipe chosen and not made is a fault, and one made that no chest chose', () => {
    expect(chestEnds({ dropped: TWO, opened: TWO, collected: TWO, chosen: ONE }, NONE)).not.toEqual([]);
    expect(chestEnds({ dropped: TWO, opened: TWO, collected: TWO, chosen: NONE }, ONE)).not.toEqual([]);
    expect(chestEnds({ dropped: TWO, opened: TWO, collected: TWO, chosen: ONE }, TWO)).not.toEqual([]);
  });

  it('more recipes chosen than chests opened is a fault: a chest takes one choice', () => {
    expect(chestEnds({ dropped: THREE, opened: ONE, collected: ONE, chosen: TWO }, TWO)).not.toEqual([]);
  });
});
