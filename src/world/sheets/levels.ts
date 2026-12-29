// What a level shows of its land's bodies, read from the made data (src/data/): the door loads the groups of
// a pack that a level's bodies lie in and no other (PACK.md, The groups). No picture is asked for here and no
// rule is run: the tests and the bots read this file freely.
//
// PICK (the lead's ruling of Dec 5, 2026, 3:51 AM MT: "Your reading of the rosters, the fights and
// eliteSlotBodies until the enemies' builder's word stands: YES"). The three readings:
//   the rosters   game-plan/ENEMIES-rosters.md, a body's `First met`: a body is shown from the level that first
//                 meets it to the land's last (src/sim/director/plan-of-level.ts, taughtBodies, reads it so);
//   the slots     game-plan/ENEMIES-behaviours.md, "Body per clock slot": the body of each elite slot of a
//                 level (src/sim/director/plan.ts l.29, eliteSlotBodies, reads the same two tables;
//                 tests/world/sheets/groups.test.ts holds this file's reading to that one, every land and level);
//   the fights    src/data/levels.json, a level's fights by their card's name, and the land's lord where a
//                 fight is the lord's.
// A body a level shows that is on none of the three (a rule that births another body) is asked for by the
// door at its first sight (src/world/index.ts, `sight`) and is counted there.
// To undo: `needsOf` answers null, and every level loads its land whole, as before the groups.
import { catalogue, levels, planTable, rosters, settingNumber } from '../../data/index';
import { groupOfPart } from './pack';
import type { PackJson } from './pack';

/**
 * A body a level shows: the look's id (the catalogue's), the form (`null`: every form the pack holds of it)
 * and the picture of its Bestiary entry (src/contracts/world.ts, an item's `picture`; `null`: every picture
 * the pack holds). A regular's tougher form is the form `regular` in the picture TOUGHER, as the scene hands
 * it to a painter; a level of the tougher tier names a regular twice, in the picture FIRST and in TOUGHER.
 */
export interface Need { readonly look: string; readonly form: string | null; readonly picture: number | null }

/** The kind of every look a need names: a body of the field (src/contracts/world.ts). */
const BODY_KIND = 'enemy';
/** The forms of the contract a need names (src/sim/contract/types.ts, the form of a body). */
const REGULAR = 'regular';
const ELITE = 'elite';
/** The health class of a named elite in the rosters: its body is a slot's, not the roster's own (taughtBodies). */
const NAMED_CLASS = 'Elite';
/** The first picture of a body's entry, and a regular's tougher form (src/contracts/world.ts, `picture`: "A regular: 2 on a level of its land from the setting `tier2_from_level` on"). */
const FIRST = 1;
const TOUGHER = 2;
/** The setting that names the level the tougher tier begins on (game-plan/BALANCE.md l.958; src/sim/enemies/reads.ts reads the same). */
const TOUGHER_FROM = 'tier2_from_level';

/** A level's name as the app gives it (`LA1.1`): the land's code and the level's number in its land. Null for a land's code alone. */
export function levelOf(level: string): { code: string; level: number } | null {
  const dot = level.indexOf('.');
  if (dot < 0) return null;
  const n = Number(level.slice(dot + 1));
  return Number.isInteger(n) && n > 0 ? { code: level.slice(0, dot).toUpperCase(), level: n } : null;
}

let ids: Map<string, string> | null = null;
/** The catalogue's id of a body of a land by its shown name (src/sim/enemies/bodies.ts, bodyId, reads it so); null where there is no such row. */
function idOf(code: string, name: string): string | null {
  if (ids === null) {
    ids = new Map();
    for (const group of Object.values(catalogue)) {
      for (const id of group.order) {
        const item = group.items[id]!;
        const land = item['Land']?.raw, shown = item['Shown name']?.raw;
        if (land !== undefined && shown !== undefined && !ids.has(`${land}\n${shown}`)) ids.set(`${land}\n${shown}`, id);
      }
    }
  }
  return ids.get(`${code}\n${name}`) ?? null;
}

let lordLooks: ReadonlySet<string> | undefined;
/** Lords share the boss form with ordinary bosses, but only lords have standing phase cuts. */
export function isLordLook(look: string): boolean {
  lordLooks ??= new Set(levels.flatMap(land => {
    const id = land.code && land.lord && idOf(land.code, land.lord.name);
    return id ? [id] : [];
  }));
  return lordLooks.has(look);
}

/** A row label of the plan's levels (`1`, `3 to 5`) holds a level. */
function holds(label: string, level: number): boolean {
  const m = /^(\d+)(?: to (\d+))?$/.exec(label.trim());
  if (!m) return false;
  const from = Number(m[1]);
  const to = m[2] === undefined ? from : Number(m[2]);
  return level >= from && level <= to;
}

/** The body of each elite slot of a level, by name, and whether it is a named elite; empty where the plan holds no such row. */
export function slotBodies(code: string, level: number): { name: string; named: boolean }[] {
  const tables = planTable('ENEMIES-behaviours').tables;
  const letters = tables.find((t) => t.header[0] === 'Level' && t.header.some((h) => h.startsWith('Slot ')));
  const bodies = tables.find((t) => t.header[0] === 'Land' && t.header.some((h) => h.startsWith('E1')));
  const row = letters?.rows.find((r) => holds(r[0]!, level));
  const land = bodies?.rows.find((r) => r[0] === code);
  if (!bodies || !row || !land) return [];
  const out: { name: string; named: boolean }[] = [];
  for (const letter of row.slice(1)) {
    const column = bodies.header.findIndex((h) => h.split(',')[0]!.trim() === letter);
    const name = land[column];
    // E1 and E2 are the named bodies; A to D are regular silhouettes in their elite form.
    if (column >= 0 && name) out.push({ name, named: letter.startsWith('E') });
  }
  return out;
}

/**
 * The bodies a level shows, by the three readings at the head of this file. Null where the name is no level
 * of a land the data holds (a land's code alone, a dev page's pack): the asker then takes the pack whole.
 */
export function needsOf(level: string): Need[] | null {
  const at = levelOf(level);
  if (at === null) return null;
  const roster = rosters.find((l) => l.code === at.code);
  const land = levels.find((l) => l.code === at.code);
  const row = land?.levels.find((l) => l.level === at.level);
  if (!roster || !land || !row) return null;
  const out: Need[] = [];
  const add = (name: string | undefined, form: string | null, picture: number | null = null): void => {
    const look = name === undefined ? null : idOf(at.code, name);
    if (look !== null && !out.some((n) => n.look === look && n.form === form && n.picture === picture)) out.push({ look, form, picture });
  };
  // game-plan/GAME-PLAN-systems.md l.453: "the tougher tier from level 6". From that level on a regular is listed
  // in BOTH pictures, the first before the tougher (the lead's ruling of Dec 7, 2026, 9:40 AM MT): the tougher
  // forms arrive one role at a time beside plain ones (game-plan/ENEMIES-behaviours.md l.717 to l.719), and a
  // body keeps the tier of its spawn (l.643, l.645), so a level of the tier draws both. The level's new regular
  // too: the list does not know which roles turn.
  const tougher = at.level >= settingNumber(TOUGHER_FROM);
  for (const body of roster.bodies) {
    const met = body.fields['First met']?.level;
    if (met === undefined || met > at.level) continue;
    if (body.fields['Stats']?.classes?.['health']?.class === NAMED_CLASS) continue;
    add(body.name, REGULAR, FIRST);
    if (tougher) add(body.name, REGULAR, TOUGHER);
  }
  for (const slot of slotBodies(at.code, at.level)) add(slot.name, slot.named ? null : ELITE);
  for (const fight of row.fights) add(fight.lord === true ? land.lord?.name : fight.cardName ?? fight.body, null);
  return out;
}

/**
 * Whether a look's row is the picture a need names: the row of that picture, or, where the pack holds no row
 * of that picture for the look and form, the row of the first ("A painter that has no further picture of a
 * body draws its first", src/contracts/world.ts).
 */
function pictured(json: Pick<PackJson, 'looks'>, row: PackJson['looks'][number], picture: number | null): boolean {
  if (picture === null) return true;
  const of = row.picture ?? FIRST;
  if (of === picture) return true;
  return of === FIRST && !json.looks.some((l) => l.kind === row.kind && l.look === row.look && l.form === row.form && (l.picture ?? FIRST) === picture);
}

/**
 * A body the caller of the door says its level can show (the scene's `levelLooks`, src/scenes/level/: a plain
 * reading of the director's `levelBodies`): the look and the form of a body's item and its picture (absent:
 * the first), as the scene says them to a painter. src/world/ imports nothing of the rules, so the list comes
 * in by the door (`enter(level, shown)`).
 */
export interface Shown { readonly look: string; readonly form: string; readonly picture?: number | undefined }

/** A boss phase or an elite's second portrait is not a tougher regular. */
export function usesToughField(body: Pick<Shown, 'form' | 'picture'>): boolean {
  return body.picture === TOUGHER && (body.form === REGULAR || body.form === 'event' || body.form === 'child');
}

/**
 * The parts a shown body's painter draws from, by the rule of a painter's line (src/world/sheets/pack.ts,
 * groupOfLine): the pack's rows of that look in that very form; where the pack names no row of the form, the
 * look's `regular` rows; where it has none, its first row. Of those, the row of the picture said (`pictured`).
 * Empty for a look the pack does not hold: nothing is loaded for it and the scene lays its stand-in.
 */
function partsOfShown(json: Pick<PackJson, 'looks'>, shown: Shown): string[] {
  const rows = json.looks.filter((l) => l.kind === BODY_KIND && l.look === shown.look);
  const ofForm = rows.some((l) => l.form === shown.form) ? rows.filter((l) => l.form === shown.form)
    : rows.some((l) => l.form === REGULAR) ? rows.filter((l) => l.form === REGULAR) : rows.slice(0, 1);
  return ofForm.filter((l) => pictured(json, l, shown.picture ?? FIRST)).map((l) => l.part);
}

/**
 * The groups of a pack that a level loads, in the pack's order of its looks: every group that holds a look
 * a need names (the form a need names, or every form), JOINED to the groups of the bodies its caller says
 * the level can show (`shown`; the scene's builder's seam of Dec 5, 2026, 12:13 PM MT, the lead's yes of
 * 11:22 AM MT): a body of an event, a helper, a body a rule births, which the three readings of this file's
 * head do not name, then stands at the level's start and does not come at its first sight in mid play.
 * Nothing is taken away by the list: with none, or an empty one, the answer is the needs' own.
 * Null where the pack has no groups or the level names none (`needsOf`): the pack is then loaded whole.
 */
export function groupsOf(json: Pick<PackJson, 'groups' | 'looks'>, level: string, shown: readonly Shown[] | null = null): string[] | null {
  if (!json.groups) return null;
  const needs = needsOf(level);
  if (needs === null) return null;
  return groupsFor(json, level, needs, shown);
}

/** The groups of a pack that hold a look some need names or a shown body draws from, in the pack's order of its looks (`groupsOf`'s words). */
function groupsFor(json: Pick<PackJson, 'groups' | 'looks'>, level: string, needs: readonly Need[], shown: readonly Shown[] | null): string[] {
  const parts = new Set<string>();
  for (const look of json.looks) {
    if (look.kind !== BODY_KIND) continue;
    if (needs.some((n) => n.look === look.look && (n.form === null || n.form === look.form) && pictured(json, look, n.picture))) parts.add(look.part);
  }
  for (const body of shown ?? []) for (const part of partsOfShown(json, body)) parts.add(part);
  const out: string[] = [];
  for (const look of json.looks) {
    if (!parts.has(look.part)) continue;
    const group = groupOfPart(json, look.part);
    if (group !== null && !out.includes(group)) out.push(group);
  }
  // The field painter selects the alternate cut after resolving the pose.
  // These sheets have no look rows of their own to select them above.
  const tough = 'field-tough';
  if (json.groups?.[tough] && !out.includes(tough) &&
      (needs.some(n => n.form === REGULAR && n.picture === TOUGHER) || shown?.some(usesToughField))) {
    out.push(tough);
  }
  // A lord uses the boss form in the scene. Its second phase and a Dread
  // boss both say picture 2, but only the latter uses the Dread sheet.
  const finale = 'lord-finale';
  const dread = 'field-dread';
  const at = levelOf(level);
  const land = at && levels.find(l => l.code === at.code);
  if (!at || !land) return out;
  // Ordinary elites never turn veteran. The director changes only named
  // slots, while a preview can explicitly request a local veteran early.
  const veteran = 'field-veteran';
  if (json.groups?.[veteran] && !out.includes(veteran)) {
    const scheduled = at.level >= settingNumber('elite_veteran_from_level') &&
      slotBodies(at.code, at.level).some(slot => slot.named);
    if (scheduled || shown?.some(b => b.form === 'veteran' &&
      rosters.find(l => l.code === at.code)?.bodies.some(body =>
        body.fields['Stats']?.classes?.['health']?.class === NAMED_CLASS && idOf(at.code, body.name) === b.look)
    )) out.push(veteran);
  }
  const lord = land.lord && idOf(at.code, land.lord.name);
  if (json.groups?.[finale] && !out.includes(finale) && lord &&
      (needs.some(n => n.look === lord) || shown?.some(b => b.look === lord))) out.push(finale);
  if (json.groups?.[dread] && !out.includes(dread)) {
    // The first stronger fight varies by land, independently of the regular tier.
    const row = land.levels.find(l => l.level === at.level);
    if (row?.fights.some(f => f.strongerForm) || shown?.some(b =>
      b.form === 'boss' && b.picture === TOUGHER && b.look !== lord &&
      land.levels.some(l => l.fights.some(f => f.strongerForm && f.cardName && idOf(at.code, f.cardName) === b.look))
    )) out.push(dread);
  }
  return out;
}

/**
 * THE LEVELS THAT LOAD IN STAGES (the lead's rulings of Dec 7, 2026, 9:35 PM and 11:33 PM MT: "STAGED
 * LOADING: YES ..., in your narrow form, on LA1.10 alone"). A level's name, not a number of the game: the
 * ruling's own word. Every other level loads its whole list at its start, as before.
 */
export const STAGED: readonly string[] = ['LA1.10'];
/** The settings that name the length of the warning before a fight (game-plan/ENEMIES-lords.md l.26; ENEMIES-bosses.md, The warning): a lord's, and every other boss's. */
const LORD_WARNING = 'lord_entry_warning_s';
const BOSS_WARNING = 'boss_warning_s';

/**
 * How a staged level's groups stand on the card, by its fights (src/data/levels.json, read by name). No two
 * fights stand at once (game-plan/ENEMIES-bosses.md l.117; GAME-PLAN-exact-rules.md l.81, F2: the wave clock
 * stops from a warning to the boss's death, and a fight falls due by the wave clock alone), so the bodies of
 * the fights before the last and the body of the last are never drawn together:
 *   `early`  the groups that hold the bodies of the fights before the last and nothing else the level shows:
 *            on the card from the level's start until the last of those fights is over;
 *   `late`   the groups that hold the body of the last fight and nothing else the level shows: fetched at
 *            the level's start and kept packed, on the card once the early ones have left;
 *   `last`   the index of the last fight in the level's list (the state's `fightsDone` and `boss.fight` say it);
 *   `atS`    the time of the wave clock the last fight falls due at, in seconds, as the data names it;
 *   `leadS`  the length of that fight's warning, in seconds, by its setting: the last resort begins one such
 *            length before `atS` (the lead's ruling of Dec 7, 2026, 11:40 PM MT, (2)).
 * A group that anything else of the level needs (a regular of the same sheet, a slot's body) is in neither:
 * it stands the whole level. Null for a level that is not staged, a pack without groups, a level with one
 * fight or with no time for its last, and where one of the two lists would be empty: the level then loads whole.
 */
export interface Stages { readonly early: readonly string[]; readonly late: readonly string[]; readonly last: number; readonly atS: number; readonly leadS: number }

export function stagesOf(json: Pick<PackJson, 'groups' | 'looks'>, level: string, shown: readonly Shown[] | null = null): Stages | null {
  if (!STAGED.includes(level) || !json.groups) return null;
  const at = levelOf(level);
  const needs = needsOf(level);
  const whole = groupsOf(json, level, shown);
  if (at === null || needs === null || whole === null) return null;
  const land = levels.find((l) => l.code === at.code);
  const fights = land?.levels.find((l) => l.level === at.level)?.fights ?? [];
  const last = fights.length - 1;
  if (!land || last < 1) return null;
  const lookOf = (fight: (typeof fights)[number]): string | null => {
    const name = fight.lord === true ? land.lord?.name : fight.cardName ?? fight.body;
    return name === undefined ? null : idOf(at.code, name);
  };
  const final = fights[last]!;
  const lateLook = lookOf(final);
  const atS = final.at_s;
  if (lateLook === null || atS === null) return null;
  const earlyLooks = new Set<string>();
  for (const fight of fights.slice(0, last)) { const look = lookOf(fight); if (look !== null && look !== lateLook) earlyLooks.add(look); }
  // what the level loads without the fights of these looks: a fight's need names every form of its look, and
  // a shown body of the look is the fight's own unless another need names that very form
  const without = (looks: ReadonlySet<string>): string[] => groupsFor(
    json, level,
    needs.filter((n) => !(n.form === null && looks.has(n.look))),
    (shown ?? []).filter((b) => !looks.has(b.look) || needs.some((n) => n.look === b.look && n.form === b.form)),
  );
  const besideLate = without(new Set([lateLook]));
  const late = whole.filter((g) => !besideLate.includes(g));
  const besideEarly = without(earlyLooks);
  const early = whole.filter((g) => !besideEarly.includes(g) && !late.includes(g));
  if (late.length === 0 || early.length === 0) return null;
  return { early, late, last, atS, leadS: settingNumber(final.lord === true ? LORD_WARNING : BOSS_WARNING) };
}

/** The level that follows a level in its own land (`LA1.1` gives `LA1.2`); null after a land's last and for a name that is no level. */
export function levelAfter(level: string): string | null {
  const at = levelOf(level);
  if (at === null) return null;
  const land = levels.find((l) => l.code === at.code);
  return land?.levels.some((l) => l.level === at.level + 1) ? `${at.code}.${at.level + 1}` : null;
}
