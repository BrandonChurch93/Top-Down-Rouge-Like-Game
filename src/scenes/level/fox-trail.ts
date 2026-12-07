// THE FOX'S DUST TRAIL, AS THE FIGHT'S BAG SAYS IT (the lead's order of Dec 6, 2026, 1:47 PM MT: "THE DUST
// TRAIL OF THE FOX IS LISTED BY NO BUILDER OF THE SCENE"; card game-plan/boss-cards/LA1-borderland-keep.md
// l.175 to l.178, Head Off: "a faint dust trail (neutral, not the danger colour) shows the path the Runner
// will take", "the trail is never a lie"). The row is the marks' painter's: a `warning` of the look `trail`
// (src/world/marks/numbers.ts, TRAIL.look; trail.ts l.5 to l.7): `x`, `y` the Runner's shown place, `size`
// its body's radius, and `path` (src/contracts/world.ts, WorldItem.path) the places it will stand on,
// nearest first.
//
// THE ONE READING OF fight.own, by name, ordered by name in that mail: under the signature's own key
// (src/sim/boss/runner-la1.ts, HEAD_OFF_KEY, HeadOffOwn) the list `trail`. No rule reads what the scene makes
// of it, and the scene writes nothing. A bag of another form says nothing and stops nothing. A need of the
// contract stands (the report): the trail as a thing of the state.
//
// PICKS (each the lead's yes of 2:14 PM MT; each the easiest to undo):
//  - the list of the state is handed as it stands, no copy (foxTrailOf): the painter reads it and never writes
//    it, and the rules write it only in their own step, never while a picture is laid. To undo: copy it into
//    a list of the scene's own in foxTrailOf;
//  - the Runner's place is the shown one of the picture (between its place of the tick before and this
//    tick's), while the list is this tick's: so between two ticks the nearest place lies at most one stride
//    farther ahead of the body drawn than at the tick itself;
//  - it is laid under every danger mark (model.ts, where it is listed): neutral dust on the floor.
// PICK (the painter's words name no form, no `t` and no ticks for the item, and trail.ts reads none): each is
// left as a blank item has it. And a list is said from its first place on: a list that holds none (the Fox
// does not flee) is no trail and nothing is listed; one place is listed, and the painter lays nothing for
// fewer than two (WorldItem.path: "Absent or fewer than two places: the painter lays nothing").
import { HEAD_OFF_KEY } from '../../sim/boss/runner-la1';
import type { BossFight, Json } from '../../sim/contract/index';
import { TRAIL } from '../../world/marks/numbers';

/**
 * The look of the trail's item: the marks' part's own word. As the gust's (roar-gust.ts, GUST_LOOK) it is
 * NOT of the scene's list of a warning's looks (kinds.ts, WARNING_LOOKS): it has no card and no stand-in, and
 * it is listed only where a painter answers it (model.ts, foxTrail).
 */
export const TRAIL_LOOK: string = TRAIL.look;
/**
 * The trail's id among the warnings: one trail at a time (one Runner a fight). As the gust's and the facing
 * mark's it is the first place; no reader of the picture tells two warnings apart by their id.
 */
export const TRAIL_ID = 0;

/** A place of the trail as the painter reads it (src/contracts/world.ts, WorldItem.path). */
export interface TrailPlace { readonly x: number; readonly y: number }

type Bag = { readonly [key: string]: Json };
const bagOf = (value: Json | undefined): Bag | null => (value !== undefined && value !== null && typeof value === 'object' && !Array.isArray(value) ? value : null);
const isPlace = (value: Json | undefined): boolean => {
  const bag = bagOf(value);
  return bag !== null && typeof bag['x'] === 'number' && typeof bag['y'] === 'number';
};

/**
 * The trail the fight's bag holds at this tick: the rules' own list, as it stands; null where the bag says
 * none (no fight, another role, another land's Runner, a bag of another form, a list with no place).
 * What is looked at: that the word is a list and that its first place and its last are places (each an x and
 * a y). The places between are the painter's to read as they come (trail.ts, placesOf: "a path that is no
 * list of places lays nothing").
 */
export function foxTrailOf(fight: BossFight | null): readonly TrailPlace[] | null {
  if (fight === null) return null;
  const bag = bagOf(fight.own[HEAD_OFF_KEY]);
  if (bag === null) return null;
  const trail = bag['trail'];
  if (!Array.isArray(trail) || trail.length === 0) return null;
  if (!isPlace(trail[0]) || !isPlace(trail[trail.length - 1])) return null;
  return trail as unknown as readonly TrailPlace[];
}
