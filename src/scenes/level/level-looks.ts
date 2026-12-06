// THE BODIES OF A LEVEL AS THE SCENE LISTS THEM (the lead's ruling of Dec 5, 2026, 11:22 AM MT, "YES for
// T49"; the sheets' builder's mail of 1:22 PM MT: the world's door takes the list from its caller, since
// src/world imports nothing of src/sim): each body a level can bear (the director's levelBodies) as the look,
// the form and the picture the scene will say of it on a body's item, so that the door can make its sheets
// stand at the level's start and none goes to the card in mid play.
// A PLAIN READING of levelBodies: the same bodies in the same order, the same forms; nothing added, nothing
// left out. The one thing of the scene's own is `picture`, said by the same rule as a body's item says it
// (model.ts, pictureOf): a regular on a level of its land's tougher tier says the further picture.
import { buildData, parseLevelId } from '../../sim/contract/index';
import type { LevelId, SimData } from '../../sim/contract/index';
import { levelBodies } from '../../sim/director/index';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from './kinds';

/** A body of a level as its item says it: WorldItem.look, WorldItem.form and WorldItem.picture (undefined: the first). */
export interface LevelLook { look: string; form: string; picture: number | undefined }

/** The form whose bodies say the further picture on a tougher level (model.ts, pictureOf). */
const TOUGHER_FORM = 'regular';

/**
 * The looks of every body the level can bear, one row a (body, form) of levelBodies, in its order.
 * NOT HELD, as levelBodies holds them not: the level's boss, giant or lord and what their cards bear, what a
 * named elite's card bears, a land rule's own; and a lord's later pictures (the fight's phase).
 * `data`: the rules' data; the build's own unless a test hands another.
 */
export function levelLooks(level: string, data: SimData = buildData()): LevelLook[] {
  const id = level as LevelId;
  const tougher = parseLevelId(id).level >= tougherFromLevel();
  return levelBodies(data, data.level(id)).map((b) => ({ look: bodyLook(b.body).id, form: b.form, picture: b.form === TOUGHER_FORM && tougher ? FURTHER_PICTURE : undefined }));
}
