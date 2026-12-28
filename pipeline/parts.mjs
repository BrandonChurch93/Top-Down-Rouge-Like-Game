#!/usr/bin/env node
// Dusk Knight: the parts register ("npm run parts"). Plain Node 20, no dependency.
//   node pipeline/parts.mjs            make parts/PARTS.json from src/data/, references/kit/kit_parts.json, the
//                                      stand-ins of the composed screens and the level scene's own stand-ins
//   node pipeline/parts.mjs --check    make it in memory and fail if the committed parts/PARTS.json differs
//   node pipeline/parts.mjs --count    print the count by kind, by row of the kit's table and by unit; write nothing
//   node pipeline/parts.mjs --state <kind>:<id>=<state> [...]   move the state of parts (the one way a state moves,
//                                      but for the screens' stand-in lines: parts/struck/<owner>.tsv, see STRUCK_DIR)
//   node pipeline/parts.mjs --state <kind>:<id>@<land>=<state> [...]   move the state a part of the scene has in
//                                      ONE land (a state by land, see BY_LAND_LIST), the part's own state standing
//   node pipeline/parts.mjs --painted  print the bodies a committed pack paints beside their state, and the one
//                                      line of --state that moves those still counted a stand-in; write nothing
//   node pipeline/parts.mjs --first-run <screen>=<way> [...] --by "<who proves it>"   name the screens a first run
//                                      meets (parts/FIRST-RUN.json), then make the register again
// Options: --root <repo root>  --out <file>
//
// What a part is (kit/03-METHOD.md, the table "Part or group" and the lines under it): one thing the plan names by
// its id: one enemy, one prop, one weapon, one screen, one interface kit piece. A thing of that table to which the
// plan gives no id (the pieces of the shared look, the knight, the film) is a part by the id a stand-in list gives
// it (the manager, BUILD-19, Dec 3, 2026, 1:16 AM MT, STATED by the lead). No string and no setting is a part.
// The kinds live in ONE list, KINDS below: a kind is struck by setting `on: false` on its line, and added by one line.
// Every part stands in one row of the kit's table (ROWS below); the table is read from kit/03-METHOD.md itself, and
// the script fails on a row of it that no part stands in.
//
// Three rules of the register (kit/05-ARCHITECTURE.md, Placeholders):
//   1. One line a part: id, kind, row, unit, state, file, hash (and `sample: true` on a part the first level meets;
//      and `by_land` on a part of the scene that has another state in a named land, see BY_LAND_LIST).
//   2. Nothing is removed. A part the sources no longer name keeps its line and gains `"gone": true`.
//   3. Making the register never moves a state. A new line is `stand-in`; a line that is there keeps the state it
//      has. A state moves by `--state` alone, so that a painted piece is `built` and passes.
//      ONE KIND IS OTHERWISE, by the lead's order of Dec 9, 2026, 2:33 PM MT: the state of a `screen_stand_in` is
//      read, each time the register is made, from its owners' tables (STRUCK_DIR below) and from nothing else.
// The file and its hash: parts/FILES.tsv (id, tab, path) names the one file a part is drawn or heard from, where it
// has one of its own. A part with no file of its own has `file: null` and `hash: null`.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const STATES = ['stand-in', 'built', 'fallback'];
export const STAND_INS_FILE = 'research/round7/compose/STAND-INS.md';
export const SCENE_STAND_INS_FILE = 'src/scenes/level/standins.ts';
/**
 * THE SCREENS' STAND-IN LINES, STRUCK BY THEIR OWNERS (the lead's order of Dec 9, 2026, 2:33 PM MT, his thing 450:
 * "its table a file of the repo outside research/, written by each lines owner: built with the path of the test
 * that holds it, or no stand-in in the game with its reason ...; the register reads the state from it, so
 * research/ is never edited. The form is your pick, such that two owners never write the same file").
 * THE FORM (PICK, the mapper's): a file an owner, `parts/struck/<owner>.tsv`, the owner's name in small letters,
 * digits and _; a line an id, three cells with a tab between:
 *   <screen>.<line>   built   <the path of the test that holds the line built: a *.test.* file under tests/>
 *   <screen>.<line>   gone    <why the game holds no stand-in of it>
 * A line that begins with # is words; an empty line is nothing. An id stands in ONE line of ONE file: the script
 * stops on a second. An owner writes his own file alone (the mapper's yes for each owner's own file in this
 * folder), then runs `npm run parts`, which writes the state into parts/PARTS.json; `--state` moves no part of
 * this kind. Where two owners' heads meet in parts/PARTS.json at a join, `npm run parts` on the joined tree
 * makes the lines of this kind right again from the two files, whichever side was taken.
 * NOT HELD HERE: that the named test proves what its owner says. That is the owner's word and the lead's look.
 */
export const STRUCK_DIR = 'parts/struck';
/** The two words of the second cell: `built`, and `gone` for "no stand-in in the game". */
export const STRUCK_SAYS = ['built', 'gone'];
export const KIT_PARTS_FILE = 'references/kit/kit_parts.json';
export const METHOD_FILE = 'kit/03-METHOD.md';
export const REGISTER_FILE = 'parts/PARTS.json';
export const FILES_FILE = 'parts/FILES.tsv';
/** The folder of the committed packs, one folder a pack with its `pack.json` (the sheets' builder's; read, never written). */
export const PACKS_DIR = 'public/assets';
/**
 * The words of a pack's `looks` that say a body is painted. A line of `looks` whose `kind` is PAINTED_KIND paints
 * the enemy its `look` names, in the form its `form` names. PICK (kit/05-ARCHITECTURE.md, Placeholders, rule 3 above:
 * "so that a painted piece is `built` and passes"; the plan names no form a body must be painted in to count): a
 * body is painted when a pack holds a look of it in a form of its own; the form TOUGHER_FORM is a further picture
 * of a regular body and does not paint the body by itself. To undo: empty the list.
 */
export const PAINTED_KIND = 'enemy';
export const TOUGHER_FORMS = ['elite'];
/**
 * HELD BY ANOTHER OWNER'S TEST. tests/world/bodies/big/prepared.test.ts l.119 to l.122 (the giants' painter's) holds
 * a giant whose folder of SOURCES_DIR carries a HELD_FILE to the state `stand-in` for as long as that file has no
 * word HELD_UNTIL ("a prepared body no key is cut of is still a stand-in"). That file is not this script's owner's
 * to change: a painted body so held is named apart and its state is left as it stands. Once the file carries the
 * word, that test takes either state (l.121: "stand-in until a pack paints it, built after"), and a giant a pack
 * paints is free to move like any other body; tests/tools/parts-painted.test.ts reads those two lines by their
 * words, so that a change of them is red there.
 */
export const SOURCES_DIR = 'assets-src';
export const HELD_FILE = 'prepared.json';
export const HELD_UNTIL = 'built';

/** The unit of a land by its number: the config names them `land-<number>`. */
const landUnit = (n) => `land-${n}`;
/** The land a name speaks of, as the data writes it (`LA3`, `la3`), or null. */
const landIn = (s) => { const m = /(?:^|[^A-Za-z0-9])LA([0-9]+)(?![0-9])/i.exec(s ?? ''); return m ? Number(m[1]) : null; };
const items = (d, group) => {
  const g = d.catalogue.groups[group];
  if (!g) throw new Error(`the catalogue has no group "${group}"`);
  return g.order ?? Object.keys(g.items);
};
const bestiaryGroups = (d) => Object.keys(d.catalogue.groups).filter((g) => /^Bestiary \/ LA[0-9]+:/.test(g));

const slug = (s) => String(s).toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
/** A name without the words in brackets after it: "Bleed (a falling drop)" is Bleed. */
const bare = (s) => String(s).replace(/\s*\(.*$/, '').trim();

/**
 * THE ROWS OF THE KIT'S TABLE (kit/03-METHOD.md, "List every part and its unit here"). The table itself is read from
 * the file; this list only gives each row a short key, found by words of its first cell. A row of the file that no
 * key finds, a key that finds no row, and a row that no part stands in each stop the script.
 */
export const ROWS = [
  { row: 'look', has: /^The shared look/ },
  { row: 'first_level', has: /^The first level/ },
  { row: 'ground', has: /^The floor and the props of a land/ },
  { row: 'bodies', has: /^The bodies of a land/ },
  { row: 'rider', has: /^The knight, the mounts/ },
  { row: 'mutations', has: /^The mutation lines/ },
  { row: 'weapons', has: /^The weapons, their evolved forms/ },
  { row: 'field_things', has: /^Relics, pickups, chests/ },
  { row: 'screens_run', has: /^The screens of a run/ },
  { row: 'screens_menus', has: /^The menu screens/ },
  { row: 'icons', has: /^Icons/ },
  { row: 'sound', has: /^Sound events/ },
  { row: 'film', has: /^The showcase film/ },
];
/** The row of the first level: its parts stand in their own rows and carry `sample: true` (PICK: a part has one row and one unit). */
export const FIRST_LEVEL_ROW = 'first_level';

/**
 * The screens a first run meets (the table's second row): parts/FIRST-RUN.json, one line a screen with the way a
 * first run comes to it and who proves it. The data holds no such list; it is written by one command,
 * `npm run parts -- --first-run <screen>=<way> [...] --by "<who proves it>"`, never by hand.
 */
export const FIRST_RUN_FILE = 'parts/FIRST-RUN.json';
/** The ways: met in every first run; met by chance; met by the player's choice; met after the run; proven not of a first run; proven by nobody. */
export const FIRST_RUN_WAYS = ['always', 'chance', 'choice', 'after', 'later', 'unknown'];
/** PICK list: the ways whose screens are marked `sample`. A screen of no line of the file is UNKNOWN and is not marked. */
export const FIRST_RUN_MARKED = ['always', 'chance', 'choice'];

/** The table of kit/03-METHOD.md as rows `{ row, name, units }`, in the file's order. */
export function methodRows(text) {
  const lines = text.split('\n');
  const at = lines.findIndex((l) => /^\| Part or group \| Unit \|/.test(l));
  if (at < 0) throw new Error(`${METHOD_FILE} has no table "| Part or group | Unit |"`);
  const out = [];
  for (let i = at + 2; i < lines.length && lines[i].startsWith('|'); i += 1) {
    const [name, unitCell] = lines[i].split('|').slice(1).map((c) => c.trim());
    const found = ROWS.filter((r) => r.has.test(name));
    if (found.length !== 1) throw new Error(`${METHOD_FILE}: the row "${name}" is found by ${found.length} keys of ROWS (pipeline/parts.mjs); it needs one`);
    const units = [];
    const range = /`([a-z-]+)-([0-9]+)` to `([a-z-]+)-([0-9]+)`/.exec(unitCell);
    if (range) for (let n = Number(range[2]); n <= Number(range[4]); n += 1) units.push(`${range[1]}-${n}`);
    else for (const m of unitCell.matchAll(/`([^`]+)`/g)) if (!units.includes(m[1])) units.push(m[1]);
    out.push({ row: found[0].row, name, units });
  }
  for (const r of ROWS) if (out.filter((o) => o.row === r.row).length !== 1) throw new Error(`${METHOD_FILE}: no one row of the table is found by the key "${r.row}" of ROWS (pipeline/parts.mjs)`);
  return out;
}

/** A table of a plan file as the data holds it (src/data/plan-tables/), found by words of its header, not by its line. */
function planTable(d, file, ...header) {
  const found = d.planTables[file].tables.filter((t) => header.every((h) => t.header.includes(h)));
  if (found.length !== 1) throw new Error(`src/data/plan-tables/${file}.json holds ${found.length} tables with the header ${header.join(', ')}; the register needs one`);
  return found[0];
}
const column = (t, name) => t.rows.map((r) => r[t.header.indexOf(name)]);
const isChest = (name) => /chest/i.test(name);
/** The ids of a table of its own of the data (src/data/tables.json), in the plan's order. */
function tableIds(d, name) {
  const table = d.tables.tables[name];
  if (!table?.order?.length) throw new Error(`src/data/tables.json holds no table "${name}"; the register needs it`);
  return table.order;
}
/** The stages of one line of the mutations, by the data's ids, in the plan's order (the table `mutations`). */
function mutationStages(d, line) {
  const stages = d.tables.tables.mutations.rows?.[line]?.stages;
  if (!stages?.length) throw new Error(`src/data/tables.json, the table "mutations": the line "${line}" holds no stage; the register needs them`);
  return stages.map((s) => s.id);
}

/**
 * The scene's stand-ins, each in its row and unit. PICK list (kit/03-METHOD.md, the table): the first line that
 * finds an id wins; an id that no line finds stops the script, so that a new stand-in is never left out of a row.
 * `game`: a thing every land uses (the lead's ruling on R1, Dec 3, 2026, 12:47 AM MT).
 */
export const SCENE_ROWS = [
  { has: /^level\.ground$/, row: 'ground', unit: (d) => landUnit(d.levels.lands[0].number) },
  { has: /^level\.ground\.(.+)$/, row: 'ground', unit: (d, m) => landUnit(d.levels.lands.find((l) => l.code === m[1]).number) },
  { has: /^level\.(solid\..+|prop)$/, row: 'ground', unit: () => 'game' },
  { has: /^level\.rider$/, row: 'rider', unit: () => 'rider' },
  { has: /^level\.(enemy|enemy\.form|enemy\.health|elite\.going|shot)$/, row: 'bodies', unit: () => 'game' },
  { has: /^level\.weapon\.trace$/, row: 'weapons', unit: () => 'arsenal' },
  { has: /^level\.(gem|coin|pickup|chest)$/, row: 'field_things', unit: () => 'arsenal' },
  { has: /^level\.(hazard|warning|arena|enemy\.flash|weapon\.spark|guard\.spark|burst|ring|number)$/, row: 'look', unit: () => 'sample' },
];

/**
 * The icons of references/kit/kit_parts.json, class by class. PICK list: the unit of a class (the table: the icons
 * of weapons and relics with `arsenal`, the others with the screens) and, for a class the kit names no icon of, the
 * list of the data its icons stand one for one with. A class that no line finds stops the script. An icon's id is
 * `<class>.<name>`; where the kit gives a class a count and not one name an icon, the icons are numbered.
 */
export const ICON_CLASSES = [
  { has: /^Evolved weapons$/, unit: 'arsenal', ids: (d) => Object.values(d.weapons.weapons).map((w) => w.armoury['Evolved ID']) },
  { has: /^Fused weapons$/, unit: 'arsenal', ids: (d) => Object.keys(d.weapons.fusions) },
  { has: /^Base weapons$/, unit: 'arsenal', ids: (d) => Object.keys(d.weapons.weapons) },
  { has: /^Relics$/, unit: 'arsenal', ids: (d) => d.relics.order ?? Object.keys(d.relics.items) },
  { has: /^Achievement medals$/, unit: 'screens-menus', ids: (d) => items(d, 'Achievements') },
  { has: /^Mutation elements$/, unit: 'screens-run' },
  { has: /^Currency$/, unit: 'screens-run' },
  { has: /^Status marks$/, unit: 'screens-run' },
  { has: /^Roast Haunch/, unit: 'screens-run' },
  { has: /^Button icons$/, unit: 'screens-run' },
  { has: /^Input icons$/, unit: 'screens-run' },
  { has: /^Stats$/, unit: 'screens-menus', words: (d, c) => [...tableIds(d, 'upgrades'), ...c.names.slice(1)] },
  { has: /^Marks$/, unit: 'screens-menus' },
  { has: /^Menu icons$/, unit: 'screens-menus' },
];

/**
 * What the kit calls each icon, by the icon's id: the kit's own words where it names each icon of a class, the
 * data's id where the class stands one for one with a list of the data, and for a class the kit counts and does
 * not name one by one the words its line gives (`words`). PICK (the mapper's; references/kit/KIT-PARTS.md l.281,
 * the class Stats: "upgrade 1 to 10 (ten icons, names from the Upgrades table)"): the first name of Stats stands
 * for the rows of the data's table `upgrades`, in the plan's order, and the kit's other names follow it. A class
 * whose words do not come to its count stops the script.
 */
export function iconNames(d) {
  const out = new Map();
  for (const c of d.kit.icons) {
    const line = ICON_CLASSES.find((l) => l.has.test(c.cls));
    if (!line) throw new Error(`${KIT_PARTS_FILE}: the icon class "${c.cls}" is in no line of ICON_CLASSES (pipeline/parts.mjs)`);
    const cls = slug(bare(c.cls));
    const named = c.names?.length === c.count;
    const ids = line.ids ? line.ids(d) : named ? c.names.map((n) => slug(bare(n))) : Array.from({ length: c.count }, (_, i) => String(i + 1));
    const words = line.ids ? ids : named ? c.names : line.words?.(d, c);
    if (words?.length !== c.count) throw new Error(`${KIT_PARTS_FILE}: the icon class "${c.cls}" counts ${c.count} icons and its words name ${words?.length ?? 0} (ICON_CLASSES, pipeline/parts.mjs)`);
    ids.forEach((n, i) => out.set(`${cls}.${n}`, words[i]));
  }
  return out;
}

export function iconParts(d) {
  return d.kit.icons.flatMap((c) => {
    const line = ICON_CLASSES.find((l) => l.has.test(c.cls));
    if (!line) throw new Error(`${KIT_PARTS_FILE}: the icon class "${c.cls}" is in no line of ICON_CLASSES (pipeline/parts.mjs)`);
    const cls = slug(bare(c.cls));
    let names;
    if (line.ids) names = line.ids(d);
    else if (c.names?.length === c.count) names = c.names.map((n) => slug(bare(n)));
    else names = Array.from({ length: c.count }, (_, i) => String(i + 1));
    if (names.length !== c.count) throw new Error(`${KIT_PARTS_FILE}: the icon class "${c.cls}" counts ${c.count} icons and the data names ${names.length}`);
    return names.map((n) => ({ id: `${cls}.${n}`, unit: line.unit }));
  });
}

/** Every form of a weapon the data names: the weapons, their evolved forms, the fusions. */
const weaponForms = (d) => [...Object.keys(d.weapons.weapons), ...Object.values(d.weapons.weapons).map((w) => w.armoury['Evolved ID']), ...Object.keys(d.weapons.fusions)];

/**
 * The parts the first level meets (`sample: true`), as keys `<kind>:<id>`, read from the data: the first land's
 * floor; the bodies src/data/first-run.json names for level 1 and their attacks; the knight and the mount a new
 * save starts with; the weapons the plan calls starters, with their effects; the screens a first run meets, by the
 * list of FIRST_RUN_FILE (the data holds none), each with its stand-in lines.
 */
export function firstLevelKeys(d) {
  const keys = new Set();
  const land = d.levels.lands[0];
  keys.add(`land_ground:${land.code}`);
  const group = bestiaryGroups(d).find((g) => landIn(g) === land.number);
  const shown = new Map(Object.entries(d.catalogue.groups[group].items).map(([id, v]) => [v['Shown name'].raw, id]));
  const names = [...d.firstRun.levelEnemies.bodies.map((b) => b.name), ...Object.keys(d.firstRun.levelEnemies.cardsOfBody), ...d.firstRun.levelBosses.fights.map((f) => f.body)];
  for (const name of names) {
    const id = shown.get(name);
    if (!id) throw new Error(`src/data/first-run.json names the body "${name}", which "${group}" of the catalogue does not show`);
    keys.add(`body:${id}`);
    const stem = `attack_${id.replace(/^enemy_/, '')}_`;
    for (const a of items(d, 'Bestiary / Attacks')) if (a.startsWith(stem)) keys.add(`attack:${a}`);
  }
  keys.add('scene_stand_in:level.rider');
  for (const [id, v] of Object.entries(d.catalogue.groups.Stable.items)) if (v['Opened by'].raw === 'Start') keys.add(`mount:${id}`);
  const table = planTable(d, 'GAME-PLAN-systems', 'Weapon', 'Starter or found');
  const idOf = new Map(Object.entries(d.weapons.weapons).map(([id, w]) => [w.armoury['Shown name'], id]));
  column(table, 'Weapon').forEach((name, i) => {
    if (!/^Starter/.test(column(table, 'Starter or found')[i])) return;
    const id = idOf.get(name);
    if (!id) throw new Error(`the plan's table of weapons names "${name}", which src/data/weapons.json does not show`);
    keys.add(`weapon:${id}`);
    keys.add(`weapon_effect:${id}`);
  });
  // The screens a first run meets, with the stand-in lines of each: by the list of FIRST_RUN_FILE.
  const screens = new Set([...d.screensRun.screens, ...d.screensMenus.screens].map((x) => x.id));
  const lines = standInLines(d.standIns);
  for (const { id, way } of d.firstRunScreens ?? []) {
    if (!screens.has(id)) throw new Error(`${FIRST_RUN_FILE} names the screen "${id}", which neither list of src/data/ui/ holds`);
    if (!FIRST_RUN_WAYS.includes(way)) throw new Error(`${FIRST_RUN_FILE}: the screen "${id}" has the way "${way}", which is none of ${FIRST_RUN_WAYS.join(', ')}`);
    if (!FIRST_RUN_MARKED.includes(way)) continue;
    keys.add(`screen:${id}`);
    for (const line of lines) if (line.split(' ')[0] === id) keys.add(`screen_stand_in:${line.replace(' ', '.')}`);
  }
  return keys;
}

/**
 * THE ONE LIST OF KINDS. Each line: the kind's name, whether it is registered (`on`), the row of the kit's table it
 * stands in (`row`, a key of ROWS; a part may give its own), where the sources hold it (words for the reader), and
 * `parts(d)`: the ids the sources hold with the unit of each. No id and no count is typed here.
 * Units are the 15 of config/showcase.json (kit/PROGRESS.md, Units).
 */
export const KINDS = [
  { kind: 'body', on: true, row: 'bodies', from: 'src/data/catalogue.json, the groups "Bestiary / LA<n>: <land>"',
    parts: (d) => bestiaryGroups(d).flatMap((g) => items(d, g).map((id) => ({ id, unit: landUnit(landIn(g)) }))) },
  { kind: 'attack', on: true, row: 'bodies', from: 'src/data/catalogue.json, the group "Bestiary / Attacks" (the land is in the id)',
    parts: (d) => items(d, 'Bestiary / Attacks').map((id) => ({ id, unit: landUnit(landIn(id.replace(/_/g, ' '))) })) },
  { kind: 'land_ground', on: true, row: 'ground', from: 'src/data/levels.json, lands: one line a land for its floor and props (the data names no prop by id)',
    parts: (d) => d.levels.lands.map((l) => ({ id: l.code, unit: landUnit(l.number) })) },
  { kind: 'weapon', on: true, row: 'weapons', from: 'src/data/weapons.json, weapons',
    parts: (d) => Object.keys(d.weapons.weapons).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'evolved_form', on: true, row: 'weapons', from: 'src/data/weapons.json, weapons.<id>.armoury["Evolved ID"]',
    parts: (d) => Object.values(d.weapons.weapons).map((w) => ({ id: w.armoury['Evolved ID'], unit: 'arsenal' })) },
  { kind: 'fusion', on: true, row: 'weapons', from: 'src/data/weapons.json, fusions',
    parts: (d) => Object.keys(d.weapons.fusions).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'weapon_effect', on: true, row: 'weapons', from: 'src/data/weapons.json: the effect on the field of each weapon, evolved form and fusion, under that form\'s id (PICK: one effect a form)',
    parts: (d) => weaponForms(d).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'relic', on: true, row: 'field_things', from: 'src/data/relics.json, items',
    parts: (d) => (d.relics.order ?? Object.keys(d.relics.items)).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'pickup', on: true, row: 'field_things', from: 'src/data/tables.json, the table `pickups`: its rows but the chests, by the data\'s ids',
    parts: (d) => tableIds(d, 'pickups').filter((id) => !isChest(id)).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'field_chest', on: true, row: 'field_things', from: 'src/data/tables.json, the same table: the rows of the chests on the field',
    parts: (d) => tableIds(d, 'pickups').filter(isChest).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'status', on: true, row: 'field_things', from: 'src/data/tables.json, the table `statuses`: one line a status, by the data\'s id',
    parts: (d) => tableIds(d, 'statuses').map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'mount', on: true, row: 'rider', from: 'src/data/catalogue.json, the group "Stable"',
    parts: (d) => items(d, 'Stable').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'mutation_stage', on: true, row: 'mutations', from: 'src/data/tables.json, the table `mutations`: a line a row, a stage a part, by the data\'s ids',
    parts: (d) => tableIds(d, 'mutations').flatMap((line) => mutationStages(d, line).map((id) => ({ id, unit: 'rider' }))) },
  { kind: 'armour', on: true, row: 'rider', from: 'src/data/catalogue.json, the group "Store and Outfitter / Armour"',
    parts: (d) => items(d, 'Store and Outfitter / Armour').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'dye', on: true, row: 'rider', from: 'src/data/catalogue.json, the group "Store and Outfitter / Dyes"',
    parts: (d) => items(d, 'Store and Outfitter / Dyes').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'horse_cloth', on: true, row: 'rider', from: 'src/data/catalogue.json, the group "Store and Outfitter / Horse Cloth"',
    parts: (d) => items(d, 'Store and Outfitter / Horse Cloth').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'banner', on: true, row: 'rider', from: 'src/data/catalogue.json, the group "Store and Outfitter / Banners"',
    parts: (d) => items(d, 'Store and Outfitter / Banners').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'card_frame', on: true, row: 'screens_run', from: 'src/data/catalogue.json, the group "Store and Outfitter / Card Frames"',
    parts: (d) => items(d, 'Store and Outfitter / Card Frames').map((id) => ({ id, unit: 'screens-run' })) },
  { kind: 'screen', on: true, from: 'src/data/ui/screens_run.json and screens_menus.json, screens',
    parts: (d) => [
      ...d.screensRun.screens.map((s) => ({ id: s.id, unit: 'screens-run', row: 'screens_run' })),
      ...d.screensMenus.screens.map((s) => ({ id: s.id, unit: 'screens-menus', row: 'screens_menus' })),
    ] },
  { kind: 'screen_stand_in', on: true, from: `${STAND_INS_FILE}, Part 2: the writers' stand-in lines, named "<screen> <line>", less the lines an owner's table says are no stand-in in the game (${STRUCK_DIR}/<owner>.tsv, which also gives the state of each)`,
    parts: (d) => {
      const run = new Set(d.screensRun.screens.map((s) => s.id));
      // A screen of neither list (the packs' two) is a menu's: the packs live in the menus (game-plan/PACKS.md).
      // A line its owner says is gone is named no more: it keeps its line of the register, marked gone (rule 2).
      return standInLines(d.standIns).filter((id) => d.struck?.get(id.replace(' ', '.'))?.says !== 'gone').map((id) => (run.has(id.split(' ')[0])
        ? { id: id.replace(' ', '.'), unit: 'screens-run', row: 'screens_run' }
        : { id: id.replace(' ', '.'), unit: 'screens-menus', row: 'screens_menus' }));
    },
    // The one kind whose state the register reads (rule 3): built where its owner's line says so, else a stand-in.
    state: (d, id) => (d.struck?.get(id)?.says === 'built' ? 'built' : 'stand-in') },
  { kind: 'kit_piece', on: true, row: 'screens_run', from: `${KIT_PARTS_FILE}, parts: the pieces of the interface kit (PICK: both halves of the screens use them; they stand with the run's, which the sample needs first)`,
    parts: (d) => d.kit.parts.map((p) => ({ id: p.id, unit: 'screens-run' })) },
  { kind: 'icon', on: true, row: 'icons', from: `${KIT_PARTS_FILE}, icons: one line an icon of each class (ICON_CLASSES)`,
    parts: (d) => iconParts(d) },
  { kind: 'scene_stand_in', on: true, from: `${SCENE_STAND_INS_FILE} and the floors of the lands after the first (src/scenes/level/lands.ts): what a level's scene draws by code; the plan gives these no id (SCENE_ROWS)`,
    parts: (d) => d.sceneStandIns.map((id) => {
      for (const line of SCENE_ROWS) { const m = line.has.exec(id); if (m) return { id, unit: line.unit(d, m), row: line.row }; }
      throw new Error(`the scene's stand-in "${id}" is in no line of SCENE_ROWS (pipeline/parts.mjs)`);
    }) },
  { kind: 'sound_cue', on: true, row: 'sound', from: 'src/data/sound.json, cues (the music lines are cues among them and are counted here, once)',
    parts: (d) => d.sound.cueOrder.map((id) => ({ id, unit: 'game' })) },
  { kind: 'film', on: true, row: 'film', from: 'config/showcase.json, units: the unit of the film, one part by its key until the film addendum names its shots (PICK)',
    parts: (d) => d.filmUnits.map((id) => ({ id, unit: id })) },
  // Struck. A struck kind registers nothing; lines it once held stay in the register, marked gone.
  { kind: 'music_line', on: false, waits: 'struck by the manager (BUILD-19, Dec 3, 2026, 1:16 AM MT, STATED by the lead): the music is counted once; every music line is a row of the cues', parts: () => [] },
];

/**
 * THE ONE RULE's kinds (the lead's mails of Dec 6, 2026, 1:03 and 1:13 AM MT): a kind enters by ONE LINE here that
 * names the game's own table its rule reads and the test that holds its line to the pack. A part of a kind with no
 * line is moved by no rule and stands a stand-in whatever is painted; the count says each such kind in its printed
 * head (notRuled). `classes` (the icons): the classes a line rules, each by how: `item`, the item's single picture
 * (an icon's picture builds the icon alone, never the weapon, the relic or the effect of the same id),
 * `<the head of the kit register's rows>|<the head the icon's own name drops>`, or `map`: the row of the kit's
 * register that the icon's line of ICONS_FILE names; an icon with no row there stands a stand-in, and a row the
 * register draws by code builds its icon only when it is judged final (FINAL_STATUSES).
 */
const RULE_TEST = 'tests/tools/parts-rule.test.ts';
/**
 * THE ICONS' MAP (the lead's ruling of Dec 6, 2026, 4:23 AM MT, on the mapper's pick G: "build G (parts/ICONS.json,
 * a pick by name a line, held by a test)"). One line an icon of the classes the kit names one by one: `icon` the
 * id, `is` the kit's own words for it (iconNames), `row` the row of public/assets/ui/kit/register.json that draws
 * it, or null where none does, `pick` why. Every line is a PICK of the mapper's, by name; written by hand,
 * held line by line by the test of the icons' line of RULED.
 */
export const ICONS_FILE = 'parts/ICONS.json';
/** The first words of that file's head (the lead's word of Dec 6, 2026, 4:37 AM MT), so that no reader takes built for approved. */
export const ICONS_BUILT = 'BUILT says the picture is in the site and nothing of judgement';
/** The screens' table, piece by piece, as tests/tools/parts-screens.test.ts makes and holds it. */
export const SCREENS_FILE = 'parts/SCREENS.md';
/** The word at the head of that table (the lead's mail of Dec 6, 2026, 1:24 AM MT): what BUILT says of a screen, and what it does not. */
export const SCREENS_HEAD = 'BUILT here means "every listed piece is a painted piece of the pack": every item of the screen that carries a part, in every carried file of it, is laid by the kit as a picture that is in the site, or drawn by a by-code row of the kit\'s register that is judged final. It says nothing of the lay, the words\' fit or Brandon\'s eye: a screen whose pieces are all painted may still be laid wrong. A word and a plain shape name no part and are counted on neither side; the lines of screen_stand_in are not ruled and stay stand-ins.';
/**
 * The words of the register's `status` that say a row is judged final (the lead's mail of Dec 6, 2026, 1:37 AM MT,
 * point 2: a piece its by-code row draws counts as painted only when the row is judged final by his look).
 * PICK (the mapper's; the mail names no word): the two words of public/assets/ui/kit/register.json that say the
 * lead looked and kept the row. A row with another word, or with none, is not judged.
 */
export const FINAL_STATUSES = ['passed', 'kept by the lead'];
/** How the line of the three numbers begins, in the table and in the count's head (the same mail, point 3). */
export const SCREENS_NUMBERS = 'THE SCREENS, THREE NUMBERS, never one sum,';
export const RULED = [
  { kind: 'body', table: `${PACKS_DIR}/<pack>/pack.json: the parts and the looks of each pack (paintedBodies)`, test: 'tests/tools/parts-painted.test.ts' },
  { kind: 'attack', table: 'src/world/bodies/big (a body\'s clips.attacks); src/world/bodies/lord.ts with src/sim/boss/lords/numbers.ts', test: 'tests/tools/parts-attacks.test.ts' },
  { kind: 'land_ground', table: 'src/world/floors/index.ts, paintFloors and the land’s own packed floor', test: 'tests/tools/parts-ground.test.ts' },
  { kind: 'mount', table: 'src/world/rider/index.ts, MOUNT, with the keys of src/world/rider/rig.json', test: RULE_TEST },
  { kind: 'weapon_effect', table: 'src/world/effects/weapons.ts, shapeLines: a line a weapon, by its id of the data', test: RULE_TEST },
  { kind: 'kit_piece', table: 'public/assets/ui/kit/register.json, parts (src/ui/kit-register.ts, COMMITTED and lay)', test: RULE_TEST },
  { kind: 'screen', table: 'src/ui/layouts/<screen>/, composed by src/ui/compose.ts, each piece asked of public/assets/ui/kit/register.json (src/ui/kit-register.ts, lay)', test: 'tests/tools/parts-screens.test.ts' },
  { kind: 'icon', table: `src/ui/item-art.ts, ITEM_IDS (an item's single picture); public/assets/ui/kit/register.json, the rows icon.achievement.* and icon.element.*, and for the other classes the row that the icon's line of ${ICONS_FILE} names`, test: RULE_TEST,
    classes: { evolved_weapons: 'item', fused_weapons: 'item', base_weapons: 'item', relics: 'item', achievement_medals: 'icon.achievement.|achievement_', mutation_elements: 'icon.element.|',
      currency: 'map', stats: 'map', status_marks: 'map', roast_haunch: 'map', button_icons: 'map', marks: 'map', menu_icons: 'map', input_icons: 'map' } },
  // The lead's word of Dec 9, 2026, 2:26 PM MT, on the ask of the look sample's keeper: "the kind weapon has no
  // picture of its own and is built when its effect and its icon are built". Neither leg alone builds it.
  { kind: 'weapon', table: 'no picture of its own: two lines of this register, weapon_effect:<id> and the icon of the weapons\' class under the same id, each built by its own rule; the weapon is built when both are', test: RULE_TEST },
  // The lead's word of Dec 9, 2026, 3:05 PM MT, on the mapper's ask: "the same rule for evolved_form and fusion: no
  // picture of its own, built when the rule of its effect and the rule of its icon both say built, neither alone".
  { kind: 'evolved_form', table: 'no picture of its own: two lines of this register, weapon_effect:<id> and the icon of the evolved weapons\' class under the same id, each built by its own rule; the evolved form is built when both are', test: RULE_TEST },
  { kind: 'fusion', table: 'no picture of its own: two lines of this register, weapon_effect:<id> and the icon of the fused weapons\' class under the same id, each built by its own rule; the fusion is built when both are', test: RULE_TEST },
  // The lead's order of Dec 9, 2026, 2:33 PM MT (thing 450): the state is read from the owners' tables (STRUCK_DIR).
  { kind: 'screen_stand_in', table: `${STRUCK_DIR}/<owner>.tsv: a file an owner, a line an id: built with the path of the test that holds it, or gone (no stand-in in the game) with its reason; the register reads the state from it`, test: 'tests/tools/parts-struck.test.ts' },
];

/**
 * THE KINDS THAT WAIT ON BRANDON (the lead's ruling of Dec 6, 2026, 4:23 AM MT, on the mapper's pick F: "F (sound
 * cues and the film under a heading of their own, waiting on Brandon)"). No builder owes a rule for these: what
 * would build them is his to give (the lead's mail to the builders of Dec 4, 2026, 10:32 PM MT, point 2: "It is
 * NOT leave to spend ElevenLabs credits (0), to make the final render of the film"; Brandon's words in the same
 * mail, that he may have picked the audio he wants for the game). So the count says them under a heading of
 * their own, apart from the kinds no rule holds yet. PICK (the mapper's, with the plan's lines): `sound_cue` is
 * the row "Sound events" of the table of kit/03-METHOD.md (l.58) and `film` its row "The showcase film" (l.59).
 * A kind leaves this list by a line of RULED, on the lead's word.
 */
export const WAITS = [
  { kind: 'sound_cue', on: 'Brandon', what: 'the audio he picks for the game, and his leave to spend the credits that make a sound' },
  { kind: 'film', on: 'Brandon', what: 'his leave for the final render of the film' },
];

/** The kinds that wait, each with the number of its lines that stand. */
export function waiting(register, kinds = KINDS, waits = WAITS) {
  const live = register.parts.filter((p) => !p.gone);
  const on = new Set(kinds.filter((k) => k.on).map((k) => k.kind));
  return waits.filter((w) => on.has(w.kind)).map((w) => ({ ...w, parts: live.filter((p) => p.kind === w.kind).length }));
}

/**
 * What no rule holds yet, by name and number: every kind of the register with no line of RULED, and of a kind
 * ruled by classes the classes with none (`of`). The lines that stand are counted; a line marked gone is not.
 * A kind of WAITS is not said here: it waits on Brandon, not on a rule. A part in the state `fallback` is not
 * counted here either: it is said under its own heading (fallbackLines) and is no stand-in left.
 */
export function notRuled(register, kinds = KINDS, ruled = RULED, waits = WAITS) {
  const live = register.parts.filter((p) => !p.gone && p.state !== FALLBACK_STATE);
  const lines = new Map(ruled.map((r) => [r.kind, r]));
  const held = new Set(waits.map((w) => w.kind));
  const out = [];
  for (const k of kinds) {
    if (!k.on || (held.has(k.kind) && !lines.has(k.kind))) continue;
    const mine = live.filter((p) => p.kind === k.kind);
    const line = lines.get(k.kind);
    if (!line) { out.push({ kind: k.kind, parts: mine.length }); continue; }
    if (!line.classes) continue;
    const by = new Map();
    for (const p of mine) { const cls = p.id.slice(0, p.id.indexOf('.')); if (!(cls in line.classes)) by.set(cls, (by.get(cls) ?? 0) + 1); }
    for (const [of, parts] of by) out.push({ kind: k.kind, of, parts });
  }
  return out;
}

/**
 * THE FALLBACKS (the lead's ruling of Dec 6, 2026, 2:10 AM MT, to the mapper: "level.ground (the first land's
 * ground drawn by code) is a FALLBACK, kept and marked, not a stand-in left"; "your tool lists fallbacks under a
 * heading of their own, with the reason each is kept, and never counts one among the stand-ins left"). The list
 * is the scene's own: `FALLBACKS` of src/scenes/level/standins.ts, read here from the file's text, an id a line;
 * the reason is what that id's line says ends it, behind the scene's FALLBACK_WORD. A list that names an id
 * with no such line stops the script. The state is the third of kit/05-ARCHITECTURE.md l.106 and moves, as
 * every state, by --state alone: tests/tools/parts-fallbacks.test.ts holds the register equal to the list and
 * says the line. PICK (the mapper's; kit/05-ARCHITECTURE.md l.106): the check says a difference in the line
 * of the heading and does not fail on it, as with the painted bodies: the test is what holds it.
 */
export const FALLBACK_STATE = 'fallback';
export const FALLBACK_KIND = 'scene_stand_in';
export const FALLBACKS_HEAD = 'FALLBACKS';
export function fallbacks(text) {
  const list = /export const FALLBACKS\b[^=]*=\s*\[([\s\S]*?)\];/.exec(text);
  const ids = list ? [...list[1].matchAll(/'([^']+)'/g)].map((m) => m[1]) : [];
  const lines = text.split('\n');
  return ids.map((id) => {
    const line = lines.find((l) => l.trimStart().startsWith(`{ id: '${id}',`));
    const why = line ? /endsWhen: `\$\{FALLBACK_WORD\}: ([^`$]*)`/.exec(line) : null;
    if (!why) throw new Error(`${SCENE_STAND_INS_FILE}: FALLBACKS names "${id}", and no line of that id says what ends it behind FALLBACK_WORD`);
    return { key: `${FALLBACK_KIND}:${id}`, id, why: why[1] };
  });
}

/** The fallbacks' line of the printed head: none where the scene names none. A part the register counts otherwise is said in it, with the line that moves it. */
export function fallbackLines(register, falls) {
  if (!falls.length) return [];
  const state = new Map(register.parts.filter((p) => !p.gone).map((p) => [`${p.kind}:${p.id}`, p.state]));
  const one = (f) => `${f.key}: ${f.why}${state.get(f.key) === FALLBACK_STATE ? '' : ` (COUNTED ${state.get(f.key) ?? 'NO PART'} IN THE REGISTER. Run: ${stateCommand([f.key], FALLBACK_STATE)})`}`;
  return [`parts: ${FALLBACKS_HEAD}, ${falls.length} of the parts (${SCENE_STAND_INS_FILE}, FALLBACKS): each is kept and marked, is drawn only where the painted piece that answers for it does not stand, and is never counted among the stand-ins left; each with the reason it is kept: ${falls.map(one).join('; ')}`];
}

/** The fallbacks as the tree's own file names them. */
export function fallbacksOf(root) {
  return fallbacks(recordText(root, SCENE_STAND_INS_FILE));
}

/**
 * A STATE BY LAND (row O2369 of work/OWED.md; the look sample's keeper's mail to the mapper of Dec 9, 2026,
 * 2:16 PM MT: "level.enemy.flash stays a stand-in in the register for the lands with no pack though it has left
 * LA1.1 on his head. If the register needs a state by land for the sample, that is your rule to write."; the
 * lead's k199 of 3:05 PM MT: "the state by land for level.enemy.flash stays open under you.").
 * THE RULE (PICK, the mapper's; kit/05-ARCHITECTURE.md l.106, the three states):
 *   1. A part keeps ONE state, the state it has while any land lays it: a line the scene still draws by code in
 *      one land is a stand-in left, and it is counted so, once. No count of the register moves by a land.
 *   2. Beside it a part of the scene (FALLBACK_KIND, no other kind) may hold `by_land`: a land's code, the state
 *      the part has in that land, written only where it is another than the part's own, in the data's order.
 *      `stateIn(part, land)` reads it; `statesIn(parts, land)` counts a land.
 *   3. The list is the scene's own, as FALLBACKS is: `FALLBACKS_BY_LAND` of src/scenes/level/standins.ts, read
 *      here from the file's text,
 *        export const FALLBACKS_BY_LAND: Readonly<Record<string, readonly string[]>> = {
 *          <a land's code>: ['<id>', '<id>'],
 *        };
 *      a land a line: the ids a painter lays in every level of that land wherever that land's pack stands. A
 *      file that names no such list reads as none (the tree of today). The script stops on a land the data does
 *      not name, an id that is no line of the file, an id of FALLBACKS (a fallback of every land needs no land),
 *      an id or a land named twice, and an id named in every land (it belongs in FALLBACKS).
 *   4. A state by land moves as every state moves, by --state alone: `<kind>:<id>@<land>=<state>`. Moved to the
 *      part's own state, the land leaves the line. tests/tools/parts-lands.test.ts holds the register equal to
 *      the list and says the line; the check says a difference in the heading's line and does not fail on it
 *      (the fallbacks' pick, above).
 * BY LAND AND NOT BY LEVEL (PICK): the order's word is "by land", and a pack is a land's. A line that has left
 * some levels of a land and not all of them is named in no line of the list and stays what it is.
 * NOT HELD HERE: that the scene draws no such line in that land. That is the scene's test (tests/scenes/level).
 */
export const BY_LAND_LIST = 'FALLBACKS_BY_LAND';
export const BY_LAND_HEAD = 'FALLBACKS BY LAND';
/** The mark between a part's key and a land's code in a word of --state. No id of the register holds it. */
export const LAND_MARK = '@';
export function fallbacksByLand(text, lands) {
  const list = new RegExp(`export const ${BY_LAND_LIST}\\b[^=]*=\\s*\\{([\\s\\S]*?)\\};`).exec(text);
  if (!list) return [];
  const where = `${SCENE_STAND_INS_FILE}: ${BY_LAND_LIST}`;
  const every = fallbacks(text).map((f) => f.id);
  const lines = text.split('\n');
  // Unlike the literal stand-ins, later floors are generated in lands.ts and
  // spread into STAND_INS. This permits a declaration, never a state change:
  // parts-ground.test.ts requires an actual loaded floor, parts-lands.test.ts
  // checks the separate, explicit register move for that one land.
  const floors = /^export const STAND_INS\b[^\n]*\.\.\.LAND_STAND_INS\b/m.test(text);
  const by = new Map();
  for (const m of list[1].matchAll(/^\s*['"]?([^\s'":\[\]]+)['"]?\s*:\s*\[([^\]]*)\]/gm)) {
    const [land, ids] = [m[1], [...m[2].matchAll(/'([^']+)'/g)].map((x) => x[1])];
    if (!lands.some((l) => l.code === land)) throw new Error(`${where} names the land "${land}", which is no land of the data (${lands.map((l) => l.code).join(', ')})`);
    if (by.has(land)) throw new Error(`${where} names the land "${land}" twice`);
    for (const id of ids) {
      const known = id.startsWith('level.ground.')
        ? floors && land !== lands[0].code && id === `level.ground.${land}`
        : lines.some((l) => l.trimStart().startsWith(`{ id: '${id}',`));
      if (!known) throw new Error(`${where} names "${id}" in ${land}, which is no line of the file for that land`);
      if (every.includes(id)) throw new Error(`${where} names "${id}" in ${land}, and FALLBACKS names it: a fallback of every land needs no land`);
      if (ids.indexOf(id) !== ids.lastIndexOf(id)) throw new Error(`${where} names "${id}" twice in ${land}`);
    }
    by.set(land, ids);
  }
  const all = [...new Set([...by.values()].flat())];
  for (const id of all) if (lands.every((l) => by.get(l.code)?.includes(id))) throw new Error(`${where} names "${id}" in every land: it belongs in FALLBACKS`);
  return lands.flatMap((l) => (by.get(l.code) ?? []).map((id) => ({ key: `${FALLBACK_KIND}:${id}`, id, land: l.code })));
}

/** The state a part has in a land: its state by land where it holds one, its own state elsewhere. */
export const stateIn = (part, land) => part.by_land?.[land] ?? part.state;

/** The count by state of the lines that stand, in one land. */
export function statesIn(parts, land) {
  const out = {};
  for (const p of parts) if (!p.gone) out[stateIn(p, land)] = (out[stateIn(p, land)] ?? 0) + 1;
  return out;
}

/**
 * A part's states by land as the register keeps them: the lands in the data's order, a land that says no more
 * than the part's own state left out; undefined where none is left. Stops on a kind that holds none, a land the
 * data does not name and a state that is none.
 */
export function byLandKept(key, kind, state, held, lands) {
  if (!held || !Object.keys(held).length) return undefined;
  if (kind !== FALLBACK_KIND) throw new Error(`the part ${key} holds a state by land, and only a part of the kind ${FALLBACK_KIND} may: its kind is ${kind}`);
  for (const [land, s] of Object.entries(held)) {
    if (!lands.some((l) => l.code === land)) throw new Error(`the part ${key} holds a state in "${land}", which is no land of the data`);
    if (!STATES.includes(s)) throw new Error(`the part ${key} has the state "${s}" in ${land}`);
  }
  const kept = lands.filter((l) => held[l.code] !== undefined && held[l.code] !== state).map((l) => [l.code, held[l.code]]);
  return kept.length ? Object.fromEntries(kept) : undefined;
}

/** The line of the printed head for the states by land: none where the scene names none and the register holds none. A difference is said in it, with the line that moves it. */
export function byLandLines(register, list) {
  const live = register.parts.filter((p) => !p.gone);
  const byKey = new Map(live.map((p) => [`${p.kind}:${p.id}`, p]));
  const said = new Set(list.map((f) => `${f.key}${LAND_MARK}${f.land}`));
  const extra = live.map((p) => ({ p, key: `${p.kind}:${p.id}`, lands: Object.keys(p.by_land ?? {}).filter((land) => !said.has(`${p.kind}:${p.id}${LAND_MARK}${land}`)) })).filter((x) => x.lands.length);
  if (!list.length && !extra.length) return [];
  const keys = [...new Set(list.map((f) => f.key))];
  const one = (key) => {
    const mine = list.filter((f) => f.key === key).map((f) => f.land);
    const part = byKey.get(key);
    const off = mine.filter((land) => !part || stateIn(part, land) !== FALLBACK_STATE);
    return `${key}: ${mine.join(', ')}${off.length ? ` (COUNTED ${part ? [...new Set(off.map((land) => stateIn(part, land)))].join(', ') : 'NO PART'} IN THE REGISTER IN ${off.join(', ')}. Run: ${stateCommand(off.map((land) => `${key}${LAND_MARK}${land}`), FALLBACK_STATE)})` : ''}`;
  };
  const named = [...new Set(list.map((f) => f.land))];
  const count = (land) => `in ${land}: ${Object.entries(statesIn(register.parts, land)).map(([s, n]) => `${s} ${n}`).join(', ')}`;
  return [`parts: ${BY_LAND_HEAD}, ${keys.length} of the parts (${SCENE_STAND_INS_FILE}, ${BY_LAND_LIST}): each is a stand-in left while any land lays it by code, and is counted so, once; in the lands named here a painter lays it wherever that land's pack stands, and there it is a fallback: ${keys.map(one).join('; ') || 'none'}${named.length ? `; the parts by state ${named.map(count).join('; ')}` : ''}${extra.length ? `; HELD BY THE REGISTER AND NAMED BY NO LINE OF THE LIST: ${extra.map((x) => `${x.key} in ${x.lands.join(', ')} (Run: ${stateCommand(x.lands.map((land) => `${x.key}${LAND_MARK}${land}`), x.p.state)})`).join('; ')}` : ''}`];
}

/** The states by land as the tree's own file names them. */
export function fallbacksByLandOf(root, lands) {
  return fallbacksByLand(recordText(root, SCENE_STAND_INS_FILE), lands);
}

/** The screens' table as committed, or null where it is not there. */
export function screensText(root) {
  const file = path.join(root, SCREENS_FILE);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

/** The lines of the printed head that say it: the kinds a rule holds, the screens' numbers, each kind and class no rule holds with its number, the kinds that wait, the fallbacks, and the states by land. */
export function ruleLines(register, screens = null, falls = [], struck = null, byLand = []) {
  const silent = notRuled(register);
  const whole = silent.filter((s) => s.of === undefined);
  const classes = silent.filter((s) => s.of !== undefined);
  const parts = silent.reduce((n, s) => n + s.parts, 0);
  const held = waiting(register);
  const names = [...new Set(held.map((h) => h.on))];
  return [
    `parts: RULED (a part of these kinds is built by its rule alone, each held by its test): ${RULED.map((r) => r.kind).join(', ')}`,
    `parts: of a screen, ${SCREENS_HEAD.split(':')[0]} and no more (${SCREENS_FILE})`,
    `parts: ${(screens ?? '').split('\n').find((line) => line.startsWith(SCREENS_NUMBERS)) ?? `${SCREENS_NUMBERS} not read: ${SCREENS_FILE} is not there or holds no such line`}`,
    `parts: NOT RULED YET, ${whole.length} kinds${classes.length ? ` and ${classes.length} classes of the icons` : ''}, ${parts} parts: no rule says what builds them, so each stands a stand-in whatever is painted, and none is to be read as built or as owed: ${whole.map((s) => `${s.kind} ${s.parts}`).join(', ')}${classes.length ? `; of the icons: ${classes.map((s) => `${s.of} ${s.parts}`).join(', ')}` : ''}`,
    ...(held.length ? [`parts: WAITS ON ${names.join(' AND ').toUpperCase()}, ${held.length} kinds, ${held.reduce((n, h) => n + h.parts, 0)} parts: no builder owes a rule for these, so none is to be read as built, as owed or as not ruled: ${held.map((h) => `${h.kind} ${h.parts} (${h.what})`).join(', ')}`] : []),
    ...fallbackLines(register, falls),
    ...byLandLines(register, byLand),
    ...(struck ? struckLines(register, struck) : []),
  ];
}

/**
 * The owners' tables of the screens' stand-in lines (STRUCK_DIR), read whole: `files` is [{ file, text }], `ids` the
 * lines of Part 2 as the register writes them, `exists(path)` says whether a file of the repo is there. Gives a
 * Map of id -> { says, by, owner, file }: `by` is the test of a built line or the reason of a gone one. Stops on
 * a file that is no owner's, a line that is not three cells, an id that is no line, a word that is neither, a
 * built line with no test that is there, a gone line with no reason, and an id named twice.
 */
export function struckOf(files, ids, exists) {
  const known = new Set(ids);
  const out = new Map();
  for (const { file, text } of files) {
    const name = file.slice(file.lastIndexOf('/') + 1);
    const m = /^([a-z0-9_]+)\.tsv$/.exec(name);
    if (!m) throw new Error(`${file} is no <owner>.tsv (${STRUCK_DIR} holds a file an owner, its name in small letters, digits and _)`);
    text.split('\n').forEach((line, i) => {
      if (!line.trim() || line.startsWith('#')) return;
      const at = `${file}, line ${i + 1}`;
      const cells = line.split('\t');
      if (cells.length !== 3) throw new Error(`${at}: a line is three cells with a tab between (the id, built or gone, the test or the reason), and this has ${cells.length}`);
      const [id, says, by] = cells.map((c) => c.trim());
      if (!known.has(id)) throw new Error(`${at}: "${id}" is no line of ${STAND_INS_FILE}, Part 2 (an id is <screen>.<line>, as parts/PARTS.json writes it)`);
      if (!STRUCK_SAYS.includes(says)) throw new Error(`${at}: "${says}" is neither built nor gone`);
      if (says === 'built') {
        if (!/^tests\/.+\.test\.[a-z]+$/.test(by)) throw new Error(`${at}: "${by}" is no test (a built line names the *.test.* file under tests/ that holds it)`);
        if (!exists(by)) throw new Error(`${at}: the test ${by} is not there`);
      } else if (!by) throw new Error(`${at}: a gone line says no reason`);
      if (out.has(id)) throw new Error(`${at}: "${id}" is named twice (also in ${out.get(id).file}); an id stands in one line of one file`);
      out.set(id, { says, by, owner: m[1], file });
    });
  }
  return out;
}

/** The same from the tree: every file of STRUCK_DIR, in the order of their names; no folder, no line. */
export function readStruck(root, ids) {
  const dir = path.join(root, STRUCK_DIR);
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort().map((name) => ({ file: `${STRUCK_DIR}/${name}`, text: fs.readFileSync(path.join(dir, name), 'utf8') })) : [];
  return struckOf(files, ids, (p) => fs.existsSync(path.join(root, p)));
}

/** The line of the printed head that says them, apart from the stand-ins left. */
export function struckLines(register, struck = new Map()) {
  const live = register.parts.filter((p) => p.kind === 'screen_stand_in' && !p.gone);
  const all = [...struck.values()];
  const files = [...new Set(all.map((x) => x.file))];
  return [`parts: STRUCK BY THEIR OWNERS (the screens' stand-in lines; their state is read from ${STRUCK_DIR}/<owner>.tsv alone): ${live.filter((p) => p.state === 'built').length} built, each with the test that holds it; ${all.filter((x) => x.says === 'gone').length} no stand-in in the game, each with its reason; ${live.filter((p) => p.state === 'stand-in').length} left a stand-in; ${files.length ? `files: ${files.join(', ')}` : 'no owner has written a file yet'}`];
}

/** The stand-in lines of Part 2 of STAND-INS.md: the first cell of a row, `<screen> <line>`, up to the list `Open, by screen`. */
export function standInLines(text) {
  const lines = text.split('\n');
  const from = lines.findIndex((l) => /^## Part 2\./.test(l));
  if (from < 0) throw new Error(`${STAND_INS_FILE} has no "## Part 2."`);
  const out = [];
  for (let i = from + 1; i < lines.length; i += 1) {
    if (/^### Open, by screen/.test(lines[i]) || /^## /.test(lines[i])) break;
    const m = /^\| ([a-z0-9_]+ [0-9]+[a-z]?) \|/.exec(lines[i]);
    if (m) out.push(m[1]);
  }
  return out;
}

/**
 * The ids of the scene's stand-ins, as src/scenes/level/parts.ts gives them (`everyStandIn`): the list of
 * standins.ts, then the floor of each land after the first (lands.ts: `level.ground.<the land's code>`).
 * tests/tools/parts.test.ts holds this equal to `everyStandIn()` itself.
 */
export function sceneStandIns(text, lands) {
  const ids = [...text.matchAll(/^\s*\{ id: '([^']+)'/gm)].map((m) => m[1]);
  if (!ids.length) throw new Error(`${SCENE_STAND_INS_FILE} names no stand-in`);
  for (const land of lands.slice(1)) if (!ids.includes(`level.ground.${land.code}`)) ids.push(`level.ground.${land.code}`);
  return ids;
}

/** What STAND-INS.md itself counts: "Stand-in lines (...): <n>, on <m> screens". */
export function standInCountStated(text) {
  const m = /^- Stand-in lines \([^)]*\): ([0-9]+), on ([0-9]+) screens/m.exec(text);
  return m ? { lines: Number(m[1]), screens: Number(m[2]) } : null;
}

const readJson = (root, file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

/** A file of the planning record: from the tree, or from HEAD by `git show` when this clone does not hold it. */
export function recordText(root, file) {
  const p = path.join(root, file);
  if (fs.existsSync(p)) return fs.readFileSync(p, 'utf8');
  const r = spawnSync('git', ['show', `HEAD:${file}`], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(`${file} is not in this clone and git show HEAD:${file} failed: ${r.stderr}`);
  return r.stdout;
}

/** The list of FIRST_RUN_FILE: [{ id, way, by }], empty where the file is not there. */
export function readFirstRun(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).screens : [];
}

export function readSources(root, firstRunFile = path.join(root, FIRST_RUN_FILE)) {
  const config = readJson(root, 'config/showcase.json');
  const data = config.paths.data;
  const levels = readJson(root, `${data}levels.json`);
  const rows = methodRows(recordText(root, METHOD_FILE));
  const filmRow = rows.find((r) => r.row === 'film');
  const standIns = recordText(root, STAND_INS_FILE);
  return {
    units: Object.keys(config.units),
    rows,
    filmUnits: filmRow.units,
    catalogue: readJson(root, `${data}catalogue.json`),
    levels,
    weapons: readJson(root, `${data}weapons.json`),
    relics: readJson(root, `${data}relics.json`),
    text: readJson(root, `${data}text.json`),
    sound: readJson(root, `${data}sound.json`),
    firstRun: readJson(root, `${data}first-run.json`),
    firstRunScreens: readFirstRun(firstRunFile),
    planTables: { 'GAME-PLAN-systems': readJson(root, `${data}plan-tables/GAME-PLAN-systems.json`) },
    tables: readJson(root, `${data}tables.json`),
    screensRun: readJson(root, `${data}ui/screens_run.json`),
    screensMenus: readJson(root, `${data}ui/screens_menus.json`),
    kit: JSON.parse(recordText(root, KIT_PARTS_FILE)),
    standIns,
    struck: readStruck(root, standInLines(standIns).map((id) => id.replace(' ', '.'))),
    sceneStandIns: sceneStandIns(recordText(root, SCENE_STAND_INS_FILE), levels.lands),
  };
}

/** parts/FILES.tsv: `<kind>:<id>`, a tab, the path of the part's own file. Lines that start with # are words. */
export function readFiles(root) {
  const p = path.join(root, FILES_FILE);
  const map = new Map();
  if (!fs.existsSync(p)) return map;
  for (const line of fs.readFileSync(p, 'utf8').split('\n')) {
    if (!line.trim() || line.startsWith('#')) continue;
    const [key, file] = line.split('\t');
    if (!key || !file) throw new Error(`${FILES_FILE}: a line needs an id, a tab and a path: "${line}"`);
    map.set(key.trim(), file.trim());
  }
  return map;
}

export function hashOf(root, file) {
  const p = path.join(root, file);
  if (!fs.existsSync(p)) throw new Error(`${FILES_FILE} names ${file}, which is not there`);
  return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
}

/**
 * The register from the sources and the register as it stood. Pure but for `hash(file)`.
 * A part's key is `<kind>:<id>`: an id may stand in two kinds (a cue and its music line).
 */
export function buildRegister(sources, previous = null, files = new Map(), hash = () => null, kinds = KINDS) {
  const units = new Set(sources.units);
  const rowOf = new Map(sources.rows.map((r) => [r.row, r]));
  const sample = firstLevelKeys(sources);
  const before = new Map((previous?.parts ?? []).map((p) => [`${p.kind}:${p.id}`, p]));
  const parts = [];
  const seen = new Set();
  for (const k of kinds) {
    if (!k.on) continue;
    for (const { id, unit, row = k.row } of k.parts(sources)) {
      const key = `${k.kind}:${id}`;
      if (!id) throw new Error(`the kind ${k.kind} gave a part without an id`);
      if (seen.has(key)) throw new Error(`the part ${key} is named twice by the data`);
      if (!units.has(unit)) throw new Error(`the part ${key} has the unit "${unit}", which config/showcase.json does not name`);
      const tableRow = rowOf.get(row);
      if (!tableRow || row === FIRST_LEVEL_ROW) throw new Error(`the part ${key} stands in the row "${row}", which is no row of its own in the table of ${METHOD_FILE}`);
      // `game`: a thing every land, or every unit, uses (the lead's ruling on R1).
      if (unit !== 'game' && !tableRow.units.includes(unit)) throw new Error(`the part ${key} has the unit "${unit}", and its row "${tableRow.name}" has ${tableRow.units.join(', ')}`);
      seen.add(key);
      const old = before.get(key);
      const file = files.get(key) ?? null;
      // rule 3: a state is kept as it stands, but for a kind whose line says where its state is read
      const part = { id, kind: k.kind, row, unit, state: k.state ? k.state(sources, id) : (old?.state ?? 'stand-in'), file, hash: file ? hash(file) : null };
      if (sample.has(key)) part.sample = true;
      // a state by land is kept as it stands too (BY_LAND_LIST): it moves by --state alone
      const byLand = byLandKept(key, k.kind, part.state, old?.by_land, sources.levels?.lands ?? []);
      if (byLand) part.by_land = byLand;
      parts.push(part);
    }
  }
  // Nothing is removed: a line the sources no longer name stays, marked.
  for (const [key, old] of before) if (!seen.has(key)) parts.push({ ...old, gone: true });
  for (const p of parts) if (!STATES.includes(p.state)) throw new Error(`the part ${p.kind}:${p.id} has the state "${p.state}"`);
  return {
    made_by: 'pipeline/parts.mjs (npm run parts); do not edit by hand: a state moves by "npm run parts -- --state <kind>:<id>=<state>"',
    what_a_part_is: `one thing the plan names by its id, and a thing of the table of ${METHOD_FILE} to which the plan gives no id, by the id a stand-in list gives it (the manager, BUILD-19); no string, no setting`,
    states: STATES,
    kinds: kinds.map((k) => (k.on ? { kind: k.kind, on: true, from: k.from } : { kind: k.kind, on: false, waits: k.waits ?? 'struck' })),
    rows: rowTable(parts, sources.rows),
    counts: countsOf(parts),
    parts,
  };
}

/** The table of the kit, row by row, with the parts that stand in each: the first level's are the parts marked `sample`. */
export function rowTable(parts, rows) {
  const live = parts.filter((p) => !p.gone);
  return rows.map((r) => {
    const mine = r.row === FIRST_LEVEL_ROW ? live.filter((p) => p.sample) : live.filter((p) => p.row === r.row);
    const by = {};
    for (const p of mine) by[p.state] = (by[p.state] ?? 0) + 1;
    return { row: r.row, name: r.name, units: r.units, parts: mine.length, by_state: by };
  });
}

/** Counts of the lines that stand (a line marked gone is counted apart, in `gone`). */
export function countsOf(parts) {
  const live = parts.filter((p) => !p.gone);
  const by = (key) => {
    const out = {};
    for (const p of live) out[p[key]] = (out[p[key]] ?? 0) + 1;
    return out;
  };
  return { parts: live.length, gone: parts.length - live.length, sample: live.filter((p) => p.sample).length, by_kind: by('kind'), by_row: by('row'), by_unit: by('unit'), by_state: by('state') };
}

/**
 * The committed register beside the register the sources give now. A line marked `gone` is kept by rule and is no
 * fault; it is counted apart. Ids are written `<kind>:<id>`.
 */
export function compare(committed, fresh) {
  const key = (p) => `${p.kind}:${p.id}`;
  const count = (parts) => { const out = {}; for (const p of parts) out[p.kind] = (out[p.kind] ?? 0) + 1; return out; };
  const now = fresh.parts.filter((p) => !p.gone);
  const all = committed?.parts ?? [];
  const held = all.filter((p) => !p.gone);
  const heldKeys = new Set(held.map(key));
  const nowKeys = new Set(now.map(key));
  const byState = {};
  for (const p of held) byState[p.state] = (byState[p.state] ?? 0) + 1;
  return {
    register: { total: held.length, byKind: count(held), byState },
    data: { total: now.length, byKind: count(now) },
    rows: rowTable(all, fresh.rows.map(({ row, name, units }) => ({ row, name, units }))),
    emptyRows: rowTable(all, fresh.rows).filter((r) => r.parts === 0).map((r) => r.name),
    missing: now.map(key).filter((k) => !heldKeys.has(k)),
    extra: held.map(key).filter((k) => !nowKeys.has(k)),
    gone: all.filter((p) => p.gone).map(key),
    badState: all.filter((p) => !STATES.includes(p.state)).map(key),
  };
}

/** Whether a part's folder holds its body a stand-in: it carries a HELD_FILE that has no word HELD_UNTIL yet. */
function heldByItsFolder(root, part) {
  const file = path.join(root, SOURCES_DIR, part, HELD_FILE);
  return fs.existsSync(file) && !JSON.parse(fs.readFileSync(file, 'utf8'))[HELD_UNTIL];
}

/**
 * The bodies the committed packs paint: for each, its id (the look's own word) and the packs and forms that hold
 * it. A folder of PACKS_DIR with no `pack.json`, and a pack with no `looks`, paints none.
 */
export function paintedBodies(root) {
  const dir = path.join(root, PACKS_DIR);
  const found = new Map();
  if (!fs.existsSync(dir)) return [];
  for (const pack of fs.readdirSync(dir).sort()) {
    const file = path.join(dir, pack, 'pack.json');
    if (!fs.existsSync(file)) continue;
    const looks = JSON.parse(fs.readFileSync(file, 'utf8')).looks;
    if (!Array.isArray(looks)) continue;
    for (const l of looks) {
      if (l?.kind !== PAINTED_KIND || typeof l.look !== 'string' || TOUGHER_FORMS.includes(l.form)) continue;
      if (!found.has(l.look)) found.set(l.look, { where: [], held: false });
      const b = found.get(l.look);
      b.where.push({ pack, form: l.form });
      if (typeof l.part === 'string' && heldByItsFolder(root, l.part)) b.held = true;
    }
  }
  return [...found.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([id, b]) => ({ id, where: b.where, held: b.held }));
}

/**
 * The register's bodies beside what the packs paint: the painted bodies the register counts a stand-in (those
 * another owner's test holds there are named apart, in `held`), the bodies it counts built that no pack paints,
 * and the painted looks that are no body of the register.
 */
export function comparePainted(register, painted) {
  const bodies = new Map((register?.parts ?? []).filter((p) => p.kind === 'body' && !p.gone).map((p) => [p.id, p]));
  const ids = new Set(painted.map((b) => b.id));
  return {
    painted: painted.map((b) => b.id),
    standIn: painted.filter((b) => !b.held && bodies.get(b.id)?.state === 'stand-in').map((b) => b.id),
    held: painted.filter((b) => b.held).map((b) => b.id),
    builtUnpainted: [...bodies.values()].filter((p) => p.state === 'built' && !ids.has(p.id)).map((p) => p.id),
    unknown: painted.filter((b) => !bodies.has(b.id)).map((b) => b.id),
  };
}
/** The one line that moves named parts (`<kind>:<id>`) to a state: the one way a state moves. */
export const stateCommand = (keys, state = 'built') => `npm run parts -- --state ${keys.map((k) => `${k}=${state}`).join(' ')}`;
/** The one line that moves the painted bodies still counted a stand-in. */
export const paintedCommand = (ids) => stateCommand(ids.map((id) => `body:${id}`));

/** One line a part, so that a change of one part is a change of one line. */
export function serialize(register) {
  const { parts, ...head } = register;
  const top = JSON.stringify(head, null, 2).replace(/\n\}$/, ',\n  "parts": [\n');
  return `${top}${parts.map((p) => `    ${JSON.stringify(p)}`).join(',\n')}\n  ]\n}\n`;
}

export function make(root, firstRunFile = undefined) {
  const sources = readSources(root, firstRunFile);
  const p = path.join(root, REGISTER_FILE);
  const previous = fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
  const register = buildRegister(sources, previous, readFiles(root), (file) => hashOf(root, file));
  return { register, text: serialize(register), previous, sources };
}

function main() {
  const args = process.argv.slice(2);
  const opt = (name) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : undefined; };
  const root = path.resolve(opt('--root') ?? path.join(HERE, '..'));
  const out = path.resolve(opt('--out') ?? path.join(root, REGISTER_FILE));
  const config = readJson(root, 'config/showcase.json');
  const firstRunFile = path.resolve(opt('--first-run-file') ?? path.join(root, FIRST_RUN_FILE));
  // Every word after an option, up to the next option, is one of its moves.
  const wordsAfter = (name) => { const w = []; for (let i = args.indexOf(name) + 1; i > 0 && i < args.length && !args[i].startsWith('--'); i += 1) w.push(args[i]); return w; };
  if (args.includes('--first-run')) {
    // The one way the list of a first run's screens is written: screen by named screen, with who proves it.
    const marks = wordsAfter('--first-run');
    const by = opt('--by');
    if (!marks.length || !by) { console.error('parts: --first-run needs <screen>=<way> [...] and --by "<who proves it>"'); process.exit(1); }
    const d = readSources(root, firstRunFile);
    const order = [...d.screensRun.screens, ...d.screensMenus.screens].map((x) => x.id);
    const held = new Map(d.firstRunScreens.map((x) => [x.id, x]));
    for (const mark of marks) {
      const [id, way] = mark.split('=');
      if (!order.includes(id)) { console.error(`parts: FAIL: "${id}" is no screen of src/data/ui/screens_run.json or screens_menus.json`); process.exit(1); }
      if (!FIRST_RUN_WAYS.includes(way)) { console.error(`parts: FAIL: "${way}" is none of ${FIRST_RUN_WAYS.join(', ')}`); process.exit(1); }
      console.log(`parts: first run: ${id}: ${held.get(id)?.way ?? 'not named'} -> ${way}`);
      held.set(id, { id, way, by });
    }
    const list = {
      made_by: 'pipeline/parts.mjs (npm run parts -- --first-run <screen>=<way> [...] --by "<who proves it>"); do not edit by hand',
      what: `the screens a first run meets (${METHOD_FILE}, the table's second row): the way a first run comes to each and who proves it; a screen of no line is UNKNOWN`,
      ways: FIRST_RUN_WAYS,
      marked_sample: FIRST_RUN_MARKED,
      screens: order.filter((id) => held.has(id)).map((id) => held.get(id)),
    };
    const { screens, ...head } = list;
    fs.mkdirSync(path.dirname(firstRunFile), { recursive: true });
    fs.writeFileSync(firstRunFile, `${JSON.stringify(head, null, 2).replace(/\n\}$/, ',\n  "screens": [\n')}${screens.map((x) => `    ${JSON.stringify(x)}`).join(',\n')}\n  ]\n}\n`);
    console.log(`parts: wrote ${path.relative(root, firstRunFile)} (${screens.length} screens named of ${order.length})`);
  }
  const { register, text, sources } = make(root, firstRunFile);
  const c = register.counts;
  const table = () => {
    console.log(`parts: ${c.parts} parts in ${Object.keys(c.by_kind).length} kinds; by state: ${Object.entries(c.by_state).map(([s, n]) => `${s} ${n}`).join(', ')}; lines kept of parts the sources no longer name: ${c.gone}`);
    for (const line of ruleLines(register, screensText(root), fallbacksOf(root), sources.struck, fallbacksByLandOf(root, sources.levels.lands))) console.log(line);
    for (const k of register.kinds) console.log(`parts:   ${k.kind.padEnd(16)} ${k.on ? String(c.by_kind[k.kind] ?? 0).padStart(5) : '    -'}  ${k.on ? k.from : `NOT REGISTERED: ${k.waits}`}`);
    console.log(`parts: by row of the table of ${METHOD_FILE} (the first level's are the parts marked sample, which stand in their own rows too):`);
    for (const r of register.rows) console.log(`parts:   ${String(r.parts).padStart(5)}  ${r.name}`);
    console.log(`parts: by unit: ${Object.entries(c.by_unit).map(([u, n]) => `${u} ${n}`).join(', ')}`);
    const all = [...sources.screensRun.screens, ...sources.screensMenus.screens].map((x) => x.id);
    const named = new Map(sources.firstRunScreens.map((x) => [x.id, x.way]));
    console.log(`parts: the screens a first run meets (${FIRST_RUN_FILE}; marked sample: ${FIRST_RUN_MARKED.join(', ')}): ${FIRST_RUN_WAYS.map((w) => `${w} ${all.filter((id) => named.get(id) === w).length}`).join(', ')}, named by nobody (UNKNOWN) ${all.filter((id) => !named.has(id)).length}, of ${all.length}`);
  };
  const moves = wordsAfter('--state');
  if (args.includes('--state')) {
    // The one way a state moves: named part by named part. The register is made again around it.
    if (!moves.length) { console.error('parts: --state needs <kind>:<id>=<state>, or <kind>:<id>@<land>=<state> for the state in one land'); process.exit(1); }
    const held = JSON.parse(fs.readFileSync(out, 'utf8'));
    const byKey = new Map(held.parts.map((p) => [`${p.kind}:${p.id}`, p]));
    for (const move of [...new Set(moves)]) {
      const at = move.lastIndexOf('=');
      const [named, state] = [move.slice(0, at), move.slice(at + 1)];
      // `<kind>:<id>@<land>`: the state in one land (BY_LAND_LIST); no id of the register holds the mark
      const mark = byKey.has(named) ? -1 : named.lastIndexOf(LAND_MARK);
      const [key, land] = mark < 0 ? [named, null] : [named.slice(0, mark), named.slice(mark + 1)];
      const part = byKey.get(key);
      if (at < 0 || !part) { console.error(`parts: FAIL: the register holds no part "${key}"`); process.exit(1); }
      if (KINDS.find((k) => k.kind === part.kind)?.state) { console.error(`parts: FAIL: the state of a ${part.kind} is not moved by --state: it is read from its owner's line of ${STRUCK_DIR}/<owner>.tsv (a line an id: the id, a tab, built or gone, a tab, the test that holds it or the reason). Write the line, then run: npm run parts`); process.exit(1); }
      if (!STATES.includes(state)) { console.error(`parts: FAIL: "${state}" is none of ${STATES.join(', ')}`); process.exit(1); }
      if (land !== null) {
        if (part.kind !== FALLBACK_KIND) { console.error(`parts: FAIL: a state by land is held by a part of the kind ${FALLBACK_KIND} alone, and "${key}" is a ${part.kind}`); process.exit(1); }
        if (!sources.levels.lands.some((l) => l.code === land)) { console.error(`parts: FAIL: "${land}" is no land of the data (${sources.levels.lands.map((l) => l.code).join(', ')})`); process.exit(1); }
        console.log(`parts: ${key} in ${land}: ${stateIn(part, land)} -> ${state}`);
        part.by_land = { ...part.by_land, [land]: state };
        continue;
      }
      console.log(`parts: ${key}: ${part.state} -> ${state}`);
      part.state = state;
    }
    const again = buildRegister(readSources(root, firstRunFile), held, readFiles(root), (file) => hashOf(root, file));
    fs.writeFileSync(out, serialize(again));
    console.log(`parts: wrote ${path.relative(root, out)}; by state: ${Object.entries(again.counts.by_state).map(([s, n]) => `${s} ${n}`).join(', ')}`);
    return;
  }
  if (args.includes('--painted')) {
    // A reading alone: what the packs paint beside the register as committed. A state still moves by --state alone.
    const held = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : null;
    const painted = paintedBodies(root);
    const state = new Map((held?.parts ?? []).filter((p) => p.kind === 'body').map((p) => [p.id, p.state]));
    for (const b of painted) console.log(`parts:   ${(state.get(b.id) ?? 'NO BODY OF THE REGISTER').padEnd(9)} ${b.id}  (${b.where.map((w) => `${w.pack} ${w.form}`).join(', ')})${b.held ? `  HELD: its folder of ${SOURCES_DIR} carries ${HELD_FILE} with no word ${HELD_UNTIL}` : ''}`);
    const c = comparePainted(held, painted);
    console.log(`parts: bodies a pack of ${PACKS_DIR} paints: ${c.painted.length}; counted a stand-in among them and free to move: ${c.standIn.length}; held a stand-in by another owner's test (tests/world/bodies/big/prepared.test.ts): ${c.held.length}; counted built and painted by no pack: ${c.builtUnpainted.length}; looks that are no body of the register: ${c.unknown.length}`);
    if (c.standIn.length) console.log(`parts: to move them: ${paintedCommand(c.standIn)}`);
    return;
  }
  if (args.includes('--count')) { table(); return; }
  if (args.includes('--check')) {
    // The record the gate's M2 reads (out/work/, never committed): the register as committed beside the data as read now.
    const committed = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
    const record = compare(committed === null ? null : JSON.parse(committed), register);
    const recordFile = path.join(root, config.paths.work, 'parts/check.json');
    fs.mkdirSync(path.dirname(recordFile), { recursive: true });
    fs.writeFileSync(recordFile, `${JSON.stringify(record, null, 2)}\n`);
    const where = path.relative(root, out);
    console.log(`parts: by kind, the register beside the sources (${where} beside ${config.paths.data}, ${KIT_PARTS_FILE}, ${STAND_INS_FILE} and ${SCENE_STAND_INS_FILE}):`);
    for (const k of Object.keys(record.data.byKind)) console.log(`parts:   ${k.padEnd(16)} ${String(record.register.byKind[k] ?? 0).padStart(5)} ${String(record.data.byKind[k]).padStart(5)}  ${record.register.byKind[k] === record.data.byKind[k] ? 'equal' : 'DIFFERS'}`);
    console.log(`parts:   ${'total'.padEnd(16)} ${String(record.register.total).padStart(5)} ${String(record.data.total).padStart(5)}  ${record.register.total === record.data.total ? 'equal' : 'DIFFERS'}`);
    console.log(`parts: by row of the table of ${METHOD_FILE}, the parts of the register in each:`);
    for (const r of record.rows) console.log(`parts:   ${String(r.parts).padStart(5)}  ${r.parts ? 'has parts' : 'NO PART '}  ${r.name}`);
    if (committed !== null) for (const line of ruleLines(JSON.parse(committed), screensText(root), fallbacksOf(root), sources.struck, fallbacksByLandOf(root, sources.levels.lands))) console.log(line);
    console.log(`parts: by state: ${Object.entries(record.register.byState).map(([s, n]) => `${s} ${n}`).join(', ') || 'none'}; lines kept of parts the data no longer names: ${record.gone.length}`);
    // Said, not failed on (PICK: the gate's step stays the register beside the data; tests/tools/parts-painted.test.ts
    // is what holds a painted body out of the stand-ins, so that a new pack is red in a test and not in the gate's step).
    const paint = comparePainted(committed === null ? null : JSON.parse(committed), paintedBodies(root));
    console.log(`parts: bodies a pack of ${PACKS_DIR} paints: ${paint.painted.length}; counted a stand-in among them and free to move: ${paint.standIn.length}${paint.standIn.length ? ` (first: ${paint.standIn[0]}; npm run parts -- --painted)` : ''}; held a stand-in by another owner's test: ${paint.held.length}`);
    console.log(`parts: record ${path.relative(root, recordFile)}`);
    const faults = [];
    if (committed === null) faults.push(`${where} is not there`);
    if (record.emptyRows.length) faults.push(`${record.emptyRows.length} rows of the table of ${METHOD_FILE} with no part (first: ${record.emptyRows[0]})`);
    if (record.missing.length) faults.push(`${record.missing.length} parts the data names and the register lacks (first: ${record.missing[0]})`);
    if (record.extra.length) faults.push(`${record.extra.length} parts the register holds, not marked gone, that the data does not name (first: ${record.extra[0]})`);
    if (record.badState.length) faults.push(`${record.badState.length} parts with a state that is none of ${STATES.join(', ')} (first: ${record.badState[0]})`);
    if (committed !== null && !faults.length && committed !== text) {
      const x = committed.split('\n'); const y = text.split('\n');
      faults.push(`${where} differs from what the sources give, first at line ${x.findIndex((l, i) => l !== y[i]) + 1}`);
    }
    if (faults.length) { console.error(`parts: FAIL: ${faults.join('; ')}. Run: npm run parts`); process.exit(1); }
    console.log(`parts: PASS: ${where} and the data agree by kind, part by part.`);
    return;
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, text);
  table();
  console.log(`parts: wrote ${path.relative(root, out)} (${Buffer.byteLength(text)} bytes).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
