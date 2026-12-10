// THE WAR BANNER'S OUTLINE, AS THE SCENE LISTS IT (kit/REQUESTS.md R129, ordered of the scene by the lead on
// Dec 4, 2026, 9:58 PM MT; the mapper's row O1315): "The scene lists the War Banner's outline: an item of kind
// `warning`, look `rally`, shape `circle`, or `octagon` on land 8; it asks `markOver` and is listed under
// every hazard's fill."
// The plan (game-plan/ENEMIES-behaviours.md l.415): "No danger mark. A broken, warm bone outline, circle by
// default or octagon for a formation skin, unfolds from the bearer's feet with raised corners; it is under all
// hazard fills."
// The lead's ruling on the mapper's row O36 (Dec 4, 2026, 9:58 PM MT; quoted whole in the painter's file,
// src/world/effects/banner.ts, RULED 8): "the scene lists a hazard whose own.hand is banner.outline with a
// look of its own under all hazard fills (R129 ...). ... the scene says the octagon from the lands rule as the
// data names it".
//
// WHAT IS HERE: the three reads the listing needs, each pure. The listing itself is model.ts, hazard.
//  - THE HAZARD: the rules' word in Hazard.own.hand (src/sim/enemies/banner.ts, OUTLINE; that file is the
//    enemies' builder's and does not export it, so the word is written once here and held to the rules' file by
//    tests/scenes/level/rally-outline.test.ts). A round hazard alone: the rules lay a circle.
//  - THE TWO WORDS OF THE ITEM are the painter's own (src/world/effects/banner.ts, RALLY_LOOK and
//    RALLY_OCTAGON), read from his file and written nowhere else.
//  - THE OCTAGON: on a land whose row of the data's land rule table (src/data, the table `landLessons`, a row a
//    land: "LA8: Geometric Formation") names the formation's rule, by the rules' own name of it
//    (src/sim/enemies/formation.ts, FORMATION_RULE). No land's number or code is typed here.
//
// UNDER EVERY FILL: nothing here. A hazard with an effect is laid before every other mark already (model.ts,
// underMarks, by the hazard and not by its look). CUT AWAY UNDER A DANGER MARK: the painter asks the sink
// (`markOver`, view.ts), nothing of the scene's item.
import { dataTableHas, dataTableRow } from '../../data/index';
import type { Hazard } from '../../sim/contract/index';
import { FORMATION_RULE } from '../../sim/enemies/formation';
import { RALLY_LOOK, RALLY_OCTAGON } from '../../world/effects/banner';

/** The word a rally's outline carries in Hazard.own.hand (the rules': src/sim/enemies/banner.ts, OUTLINE). */
export const RALLY_HAND = 'banner.outline';

/** The shape word of the outline on every land but the formation's: the hazard's own. */
export const RALLY_ROUND = 'circle';

/** True for the hazard the rules lay as a rally's outline: the hand's word, on a circle. */
export function isRallyOutline(h: Hazard): boolean {
  return h.own['hand'] === RALLY_HAND && h.shape.kind === RALLY_ROUND;
}

/**
 * The outline's shape word on a land, by its code of the data ("LA2"): RALLY_OCTAGON where the land's row of
 * the land rule table names the formation's rule, `circle` on every other land and on a code the table has not.
 */
export function rallyShapeOf(landCode: string): string {
  if (!dataTableHas('landLessons', landCode)) return RALLY_ROUND;
  const name = dataTableRow('landLessons', landCode).name;
  return name.slice(name.indexOf(':') + 1).trim() === FORMATION_RULE ? RALLY_OCTAGON : RALLY_ROUND;
}

export { RALLY_LOOK, RALLY_OCTAGON };
