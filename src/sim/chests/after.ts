// THE DOOR OF THE FUSION'S STRIP (the lead's ruling of Dec 5, 2026, 9:46 AM MT): the weapons as they stand
// once a ready change is made, so that the screen works out no rule (src/ui/binders/fusion.ts worked the
// slots out by itself). Read-only, as src/sim/cards/told.ts is: no field, no event, no hashed key.
//
// No rule is written here: the change is made by the weapons' own recipeAfter (src/sim/weapons/recipes.ts:
// the pure form of applyRecipe; exact-rules D4), which writes nothing it is given and emits nothing, and the
// ready change is found on the weapons' own list (readyIn, the same file). The stand-in this door had until
// the weapons' builder gave the pure forms is gone (tests/sim/cards/pure-doors.test.ts).
import type { DataId, Slot, State } from '../contract/index';
import { readyIn, recipeAfter } from '../weapons/recipes';

/**
 * The weapons' row once the ready change into `into` (an evolved id or a fusion's) is made: a copy, the
 * caller's own. Where no such change is ready (it is made already, or it never was), the row as it stands.
 */
export function weaponsAfter(state: State, into: DataId): Slot[] {
  const recipe = readyIn(state.build).find((ready) => ready.into === into);
  return recipe ? recipeAfter(state.build, state.clock.tick, recipe).build.weapons : structuredClone(state.build.weapons);
}
