// THE BODIES OF A LEVEL AS THE SCENE LISTS THEM (the lead's ruling of Dec 5, 2026, 11:22 AM MT, "YES for
// T49"; the sheets' builder's mail of 1:22 PM MT: the world's door takes the list from its caller, since
// src/world imports nothing of src/sim): each body a level can bear (the director's levelBodies) as the look,
// the form and the picture the scene will say of it on a body's item, so that the door can make its sheets
// stand at the level's start and none goes to the card in mid play.
// A PLAIN READING of levelBodies: the same bodies in the same order, the same forms; no body added, none
// left out. The one thing of the scene's own is `picture`, every picture a body's item can say of it on that
// level (model.ts, pictureOf).
// A REGULAR FROM THE LEVEL OF THE TOUGHER TIER ON IS LISTED TWICE, the first picture and then the further one
// (the lead's order of Dec 7, 2026, 9:40 AM MT, and his yes of 9:44 AM MT: "both rows of a regular listed from
// the tougher level on"): a body's item says the picture by the body's own word (Enemy.tougher; model.ts, pictureOf), and
// on such a level the tougher forms come in beside plain ones (game-plan/ENEMIES-behaviours.md l.717 to
// l.719), so both can stand on the field at once and neither sheet may go to the card in mid play. Under
// that level the rules bear no tougher regular: the first picture alone.
// PICK (the plan's table of l.717 to l.719 keeps the level's new regular plain, and which role turns when is
// the director's by the clock; levelBodies tells neither): BOTH rows for EVERY regular of such a level, the
// one that never turns there too. To undo: ask the director which regulars a level can bear tougher.
import { buildData, parseLevelId } from '../../sim/contract/index';
import type { LevelId, SimData } from '../../sim/contract/index';
import { levelBodies } from '../../sim/director/index';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from './kinds';

/** A body of a level as its item says it: WorldItem.look, WorldItem.form and WorldItem.picture (undefined: the first). */
export interface LevelLook { look: string; form: string; picture: number | undefined }

/** The form whose bodies say the further picture where they are born tougher (model.ts, pictureOf). */
const TOUGHER_FORM = 'regular';

/**
 * The looks of every body the level can bear, a row a (body, form) of levelBodies for each picture it can be
 * drawn as there, in levelBodies' order (a regular of a tougher level: the first picture, then the further).
 * NOT HELD, as levelBodies holds them not: the level's boss, giant or lord and what their cards bear, what a
 * named elite's card bears, a land rule's own; and a lord's later pictures (the fight's phase).
 * `data`: the rules' data; the build's own unless a test hands another.
 */
export function levelLooks(level: string, data: SimData = buildData()): LevelLook[] {
  const id = level as LevelId;
  const tougher = parseLevelId(id).level >= tougherFromLevel();
  return levelBodies(data, data.level(id)).flatMap((b) => {
    const row: LevelLook = { look: bodyLook(b.body).id, form: b.form, picture: undefined };
    return b.form === TOUGHER_FORM && tougher ? [row, { ...row, picture: FURTHER_PICTURE }] : [row];
  });
}
