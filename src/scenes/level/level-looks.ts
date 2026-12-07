// THE BODIES OF A LEVEL AS THE SCENE LISTS THEM (the lead's ruling of Dec 5, 2026, 11:22 AM MT, "YES for
// T49"; the sheets' builder's mail of 1:22 PM MT: the world's door takes the list from its caller, since
// src/world imports nothing of src/sim): each body a level can bear (the director's levelBodies) as the look,
// the form and the picture the scene will say of it on a body's item, so that the door can make its sheets
// stand at the level's start and none goes to the card in mid play.
// A PLAIN READING of levelBodies: the same bodies in the same order, the same forms; nothing left out. The
// one thing of the scene's own is `picture`, as a body's item says it (model.ts, pictureOf).
// WHAT THE SCENE ADDS (the lead's ruling of Dec 7, 2026, 3:07 PM MT: "On a level from tier2_from_level on,
// each row of the form regular is said twice, the first picture then the further; nothing else changes"):
// a body's item says the further picture by the body's own word (Enemy.tougher), and from the tier's first
// level on the tougher forms arrive beside plain ones, so both pictures of a regular can stand on one field
// there and the door must hold both at the level's start. Before it the list said the further picture alone,
// by the level's number, as the model did.
// PICK (the ruling names the form regular): a body of an event and a child may carry the word too (the
// director's tier, src/sim/director/; a tougher Splitter's child), and their rows are said once, with no
// picture. Where the look of such a body is no regular of the level, its further part comes at its first
// sight (src/world/index.ts, `sight`). To undo: one more form in TOUGHER_FORMS.
import { buildData, parseLevelId } from '../../sim/contract/index';
import type { LevelId, SimData } from '../../sim/contract/index';
import { levelBodies } from '../../sim/director/index';
import { FURTHER_PICTURE, bodyLook, tougherFromLevel } from './kinds';

/** A body of a level as its item says it: WorldItem.look, WorldItem.form and WorldItem.picture (undefined: the first). */
export interface LevelLook { look: string; form: string; picture: number | undefined }

/** The forms whose rows are said in both pictures on a level of the tougher tier (the ruling at the head of this file). */
const TOUGHER_FORMS: readonly string[] = ['regular'];

/**
 * The looks of every body the level can bear: one row a (body, form) of levelBodies, in its order, with no
 * picture said (the first); and on a level from `tier2_from_level` on, right after each row of a form of
 * TOUGHER_FORMS, the same row once more with the further picture.
 * NOT HELD, as levelBodies holds them not: the level's boss, giant or lord and what their cards bear, what a
 * named elite's card bears, a land rule's own; and a lord's later pictures (the fight's phase).
 * `data`: the rules' data; the build's own unless a test hands another.
 */
export function levelLooks(level: string, data: SimData = buildData()): LevelLook[] {
  const id = level as LevelId;
  const tier = parseLevelId(id).level >= tougherFromLevel();
  const out: LevelLook[] = [];
  for (const b of levelBodies(data, data.level(id))) {
    const look = bodyLook(b.body).id;
    out.push({ look, form: b.form, picture: undefined });
    if (tier && TOUGHER_FORMS.includes(b.form)) out.push({ look, form: b.form, picture: FURTHER_PICTURE });
  }
  return out;
}
