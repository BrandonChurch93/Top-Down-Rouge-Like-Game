// THE DOOR OF THE FUSION'S STRIP (the lead's ruling of Dec 5, 2026, 9:46 AM MT): the weapons as they stand
// once a ready change is made, so that the screen works out no rule (src/ui/binders/fusion.ts worked the
// slots out by itself). Read-only, as src/sim/cards/told.ts is: no field, no event, no hashed key.
//
// No rule is written here: the change is made by the weapons' own applyRecipe (src/sim/weapons/recipes.ts;
// exact-rules D4) on a copy.
//
// STAND-IN, the same as told.ts says at its head: the weapons' function on a copy, with a context that only
// collects, until the weapons' builder gives its pure form.
import type { DataId, Slot, State } from '../contract/index';
import { collecting, copyOf } from '../cards/told';
import { applyRecipe, readyRecipes } from '../weapons/recipes';

/**
 * The weapons' row once the ready change into `into` (an evolved id or a fusion's) is made: a copy, the
 * caller's own. Where no such change is ready (it is made already, or it never was), the row as it stands.
 */
export function weaponsAfter(state: State, into: DataId): Slot[] {
  const copy = copyOf(state);
  const { ctx } = collecting();
  const recipe = readyRecipes(copy, ctx).find((ready) => ready.into === into);
  if (recipe) applyRecipe(copy, ctx, recipe);
  return copy.build.weapons;
}
