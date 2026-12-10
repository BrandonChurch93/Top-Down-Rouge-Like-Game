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
import { needsOf } from '../../world/sheets/levels';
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

/** The bodies of each level asked for, by its name: the data of a build does not move. */
const loaded = new Map<string, ReadonlySet<string> | null>();

/**
 * THE BODIES THE LOADER LOADS FOR A LEVEL, by their looks (the lead's ruling of Dec 9, 2026, 3:57 AM MT, (1):
 * "ONE source: the list of a level asks the bodies the loader loads for that level (its own and those the
 * caller says the level can show; src/world/index.ts)"): the looks of the door's own list of the level
 * (src/world/sheets/levels.ts, needsOf: the rosters, the slots, the fights) joined to the looks of the list
 * the app hands the door (levelLooks, above; src/app/world.ts). The same two readings the door loads by
 * (levels.ts, groupsOf), and nothing of the scene's own beside them.
 * Null where the name is no level of a land the data holds (a land's code alone): the door then loads the
 * pack whole, and the asker takes the land whole.
 * Where levelLooks cannot read the level the door's own list stands alone, as the app then hands the door
 * no list (src/app/world.ts).
 * BY THE BODY, NOT BY THE PAIR OF BODY AND FORM (the ruling says "the bodies"): the two lists name a body in
 * the forms they know, and the rules field forms neither names (a boss's helper is a regular of the level
 * in the form `helper`, drawn from the regular's rows). The forms a body is asked in are the scene's table
 * of them (kinds.ts, FORMS_OF_KIND).
 */
export function levelBodyLooks(level: string): ReadonlySet<string> | null {
  const known = loaded.get(level);
  if (known !== undefined) return known;
  const own = needsOf(level);
  let looks: Set<string> | null = null;
  if (own !== null) {
    looks = new Set(own.map((need) => need.look));
    let shown: LevelLook[] = [];
    try { shown = levelLooks(level); } catch { shown = []; }
    for (const body of shown) looks.add(body.look);
  }
  loaded.set(level, looks);
  return looks;
}

/** The form the rules give a body by a level's own elite slot and by nothing else (the director's arriveElite). */
const SLOT_FORM = 'elite';

/** The bodies each level asked for fields as elites, by its name. */
const slotted = new Map<string, ReadonlySet<string> | null>();

/**
 * THE BODIES A LEVEL CAN FIELD AS ELITES, by their looks (the lead's ruling of Dec 9, 2026, 5:07 AM MT: the
 * residue of (1), a form the level cannot show still asked, "rides with (2)"): the rows of the form `elite`
 * in the list the scene hands the door (levelLooks, above: the director's levelBodies, the level's own elite
 * slots). The rules send a body in that form from the level's slot alone (src/sim/director/index.ts,
 * arriveElite and the return of a held elite, each by eliteSlots of the level in hand), so a Regular that
 * is an elite on another level of the land is none here.
 * Null where the name is no level of a land the data holds, or where levelLooks cannot read the level: the
 * asker then takes every body in the forms of its land.
 */
export function levelEliteLooks(level: string): ReadonlySet<string> | null {
  const known = slotted.get(level);
  if (known !== undefined) return known;
  let looks: Set<string> | null = null;
  if (levelBodyLooks(level) !== null) {
    try {
      looks = new Set(levelLooks(level).filter((body) => body.form === SLOT_FORM).map((body) => body.look));
    } catch { looks = null; }
  }
  slotted.set(level, looks);
  return looks;
}
