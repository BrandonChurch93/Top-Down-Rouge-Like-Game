// THE DOOR OF THE CHEST'S PLACES (the lead's ruling of Dec 6, 2026, 5:11 PM MT, on the mapper's row O1785: "A
// CHEST'S PLACE THAT BRINGS A STAGE: YES, the same fact by the same reader for a chest's reward, red first, the
// fact alone; whether the Treasure summary draws the line is a row of the screens, not built now"): the stage
// of the mount's line each place of an open chest would show at Collect. Read-only, as src/sim/cards/told.ts
// is: no field of the state, no event, no hashed key, no draw, so no stored ride moves.
//
// The plan's words: game-plan/GAME-PLAN-systems.md l.321 ("A new stage shows with a short glow on the mount
// and a line on the card"); exact-rules D4, D5, D8 (a chosen change takes the first place, each other place
// is one rank, Collect gives them as one operation in their order).
//
// No rule is written here. The places are gone through as Collect goes through them (index.ts, collect): a
// change is made by the weapons' own pure recipeAfter, a rank is placed by the cards' own `place` (hand.ts:
// what grant does), and after each the stages are the weapons' own pure mutationAfter (what their rebuild
// runs after every grant and every recipe), read by the hand's own reader (cards/told.ts, stagesTold). So a
// change of either rule changes the door with it.
import type { Build, ChestOverlay, State } from '../contract/index';
import { place } from '../cards/hand';
import { stagesTold } from '../cards/told';
import type { MountTold } from '../cards/told';
import { mutationAfter, readyIn, recipeAfter } from '../weapons/recipes';

/**
 * The stages each place of the chest would show, one list a place, in the places' order: empty for a place
 * that shows none (the overflow's gold, a relic's rank, a rank that reaches no stage, a stage its line shows
 * already); two for a fusion whose parents are of two elements. A chest with no place yet (its choice stands)
 * gives no list.
 *
 * The build is copied and its stages settled first, so that a stage the build shows already is never said a
 * place's; then each place is given to the copy and the stages settled again.
 *
 * PICK (exact-rules D8, game-plan/GAME-PLAN-exact-rules.md l.61, names no chest whose chosen change is not
 * ready: the build cannot change while the chest is open, and Collect throws there): the door tells none for
 * such a place and goes on, as weaponsAfter (after.ts) gives the row as it stands; a door a screen asks
 * every frame does not throw where the press would. Undone by throwing in Collect's words at the line marked.
 */
export function chestTold(state: State, overlay: ChestOverlay): MountTold[][] {
  return chestGains(state, overlay).map(gain => gain.stages);
}

/** Choices freeze at opening. Preview readiness on the exact rank that earns it, before Collect. */
export function chestGains(state: State, overlay: ChestOverlay) {
  let build: Build = mutationAfter(state.build).build;
  return overlay.places.map((given) => {
    if (given.kind === 'evolve' || given.kind === 'fuse') {
      const recipe = readyIn(build).find((ready) => ready.into === given.item);
      // The PICK's line: a change that is not ready is passed by.
      if (recipe !== undefined) build = recipeAfter(build, state.clock.tick, recipe).build;
    } else if (given.kind === 'rank' && given.item !== null) {
      build = structuredClone(build);
      place({ ...state, build }, given.item);
    }
    const after = mutationAfter(build);
    build = after.build;
    const ready = given.kind === 'rank' && readyIn(build).some(recipe =>
      recipe.kind === 'evolve' && recipe.from[0] === given.item);
    return { stages: stagesTold(after.events), ready };
  });
}
