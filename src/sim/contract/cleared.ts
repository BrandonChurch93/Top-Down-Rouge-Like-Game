// The field cleared before the warning (the mapper's row O158, the boss builder's read of Dec 12, 2026,
// 9:53 PM MT at the seam of the take-up): the ONE reading and the guard of the key `BossFight.clearedBefore`
// of types.ts, so that the boss, which writes it, and whoever clears something of its own in a warning, who
// reads it, hold one form.
//
// Pure functions: they read the fight and write nothing.
import type { BossFight } from './types';

/**
 * True where the field of this fight was cleared before its warning began (BossFight.clearedBefore): a
 * take-up from the store made the fight anew after its clearing, and no clearing is owed in the warning that
 * is replayed. False for no fight and for a fight that says no key: a fight of play.
 */
export function clearedBeforeOf(fight: BossFight | null): boolean {
  return fight?.clearedBefore === true;
}

/**
 * What the fight breaks of the form of BossFight.clearedBefore, a line a fault; none where the fight says no
 * key and where there is no fight. A fault: the key is written and is not `true` (a presence: it is never
 * said `false`, and never another value).
 */
export function clearedBeforeStrays(fight: BossFight | null): string[] {
  if (fight === null || !('clearedBefore' in fight)) return [];
  const said: unknown = fight.clearedBefore;
  return said === true ? [] : [`the fight says clearedBefore ${String(said)}: the key is true or absent`];
}
