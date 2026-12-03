#!/usr/bin/env node
// Dusk Knight: the parts register ("npm run parts"). Plain Node 20, no dependency.
//   node pipeline/parts.mjs            make parts/PARTS.json from src/data/, the stand-ins of the composed screens
//                                      and the level scene's own list of stand-ins
//   node pipeline/parts.mjs --check    make it in memory and fail if the committed parts/PARTS.json differs
//   node pipeline/parts.mjs --count    print the count by kind and by unit, and write nothing
// Options: --root <repo root>  --out <file>
//
// What a part is (kit/05-ARCHITECTURE.md, Placeholders; kit/00-README.md, Words): one thing that can be built on its
// own. The kit does not say which things those are. PICK of the lead and the mapper until the manager answers
// (work/PHASE-2-MAP.md, section 5.1, question 1): a part is a thing drawn or heard, the sound cues and the music lines
// included; no string and no setting. The pick lives in ONE list, KINDS below: a kind is struck by setting `on: false`
// on its line, and added by one line.
//
// Three rules of the register (kit/05-ARCHITECTURE.md, Placeholders):
//   1. One line a part: id, kind, unit, state, file, hash.
//   2. Nothing is removed. A part the sources no longer name keeps its line and gains `"gone": true`.
//   3. This script never moves a state. A new line is `stand-in`; a line that is there keeps the state it has.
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
export const SCENE_STAND_INS_FILE = 'src/scenes/level/STAND-INS.md';
export const REGISTER_FILE = 'parts/PARTS.json';
export const FILES_FILE = 'parts/FILES.tsv';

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

/** Where a sound cue belongs. PICK: by the cue's group and the first source row the data names for it. */
function cueUnit(cue) {
  const tag = /^([A-Z]{3}):/.exec(cue.from_rows ?? '')?.[1] ?? null;
  const land = landIn(cue.name);
  if (tag === 'WPN') return 'arsenal';
  if (tag === 'RUN') return 'screens-run';
  if (tag === 'MNU' || tag === 'STO') return 'screens-menus';
  if (tag === 'RID') return cue.group === 'P' ? 'arsenal' : 'rider'; // P: the pickups (the arsenal's, config units.arsenal.covers)
  return land ? landUnit(land) : 'game'; // a land's own, or shared by every land
}

/**
 * THE ONE LIST OF KINDS. Each line: the kind's name, whether it is registered (`on`), where the data holds it (words
 * for the reader), and `parts(d)`: the ids the data holds with the unit of each. No id and no count is typed here.
 * Units are the 15 of config/showcase.json (kit/PROGRESS.md, Units).
 */
export const KINDS = [
  { kind: 'body', on: true, from: 'src/data/catalogue.json, the groups "Bestiary / LA<n>: <land>"',
    parts: (d) => bestiaryGroups(d).flatMap((g) => items(d, g).map((id) => ({ id, unit: landUnit(landIn(g)) }))) },
  { kind: 'attack', on: true, from: 'src/data/catalogue.json, the group "Bestiary / Attacks" (the land is in the id)',
    parts: (d) => items(d, 'Bestiary / Attacks').map((id) => ({ id, unit: landUnit(landIn(id.replace(/_/g, ' '))) })) },
  { kind: 'land_ground', on: true, from: 'src/data/levels.json, lands: one line a land for its floor and props (the data names no prop by id)',
    parts: (d) => d.levels.lands.map((l) => ({ id: l.code, unit: landUnit(l.number) })) },
  { kind: 'weapon', on: true, from: 'src/data/weapons.json, weapons',
    parts: (d) => Object.keys(d.weapons.weapons).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'evolved_form', on: true, from: 'src/data/weapons.json, weapons.<id>.armoury["Evolved ID"]',
    parts: (d) => Object.values(d.weapons.weapons).map((w) => ({ id: w.armoury['Evolved ID'], unit: 'arsenal' })) },
  { kind: 'fusion', on: true, from: 'src/data/weapons.json, fusions',
    parts: (d) => Object.keys(d.weapons.fusions).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'relic', on: true, from: 'src/data/relics.json, items',
    parts: (d) => (d.relics.order ?? Object.keys(d.relics.items)).map((id) => ({ id, unit: 'arsenal' })) },
  { kind: 'mount', on: true, from: 'src/data/catalogue.json, the group "Stable"',
    parts: (d) => items(d, 'Stable').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'mutation_stage', on: true, from: 'src/data/text.json, strings "card.mutation.<id>.name" (the data holds no table of the stages)',
    parts: (d) => Object.keys(d.text.strings).map((k) => /^card\.mutation\.(.+)\.name$/.exec(k)?.[1]).filter(Boolean).map((id) => ({ id, unit: 'rider' })) },
  { kind: 'armour', on: true, from: 'src/data/catalogue.json, the group "Store and Outfitter / Armour"',
    parts: (d) => items(d, 'Store and Outfitter / Armour').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'dye', on: true, from: 'src/data/catalogue.json, the group "Store and Outfitter / Dyes"',
    parts: (d) => items(d, 'Store and Outfitter / Dyes').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'horse_cloth', on: true, from: 'src/data/catalogue.json, the group "Store and Outfitter / Horse Cloth"',
    parts: (d) => items(d, 'Store and Outfitter / Horse Cloth').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'banner', on: true, from: 'src/data/catalogue.json, the group "Store and Outfitter / Banners"',
    parts: (d) => items(d, 'Store and Outfitter / Banners').map((id) => ({ id, unit: 'rider' })) },
  { kind: 'card_frame', on: true, from: 'src/data/catalogue.json, the group "Store and Outfitter / Card Frames"',
    parts: (d) => items(d, 'Store and Outfitter / Card Frames').map((id) => ({ id, unit: 'screens-run' })) },
  { kind: 'screen', on: true, from: 'src/data/ui/screens_run.json and screens_menus.json, screens',
    parts: (d) => [
      ...d.screensRun.screens.map((s) => ({ id: s.id, unit: 'screens-run' })),
      ...d.screensMenus.screens.map((s) => ({ id: s.id, unit: 'screens-menus' })),
    ] },
  { kind: 'screen_stand_in', on: true, from: `${STAND_INS_FILE}, Part 2: the writers' stand-in lines, named "<screen> <line>"`,
    parts: (d) => {
      const run = new Set(d.screensRun.screens.map((s) => s.id));
      // A screen of neither list (the packs' two) is a menu's: the packs live in the menus (game-plan/PACKS.md).
      return standInLines(d.standIns).map((id) => ({ id: id.replace(' ', '.'), unit: run.has(id.split(' ')[0]) ? 'screens-run' : 'screens-menus' }));
    } },
  { kind: 'scene_stand_in', on: true, from: `${SCENE_STAND_INS_FILE}, the table: what a level's scene draws by code that stands for no one id of the data`,
    parts: (d) => sceneStandIns(d.sceneStandIns).map((id) => ({ id, unit: 'game' })) },
  { kind: 'sound_cue', on: true, from: 'src/data/sound.json, cues',
    parts: (d) => d.sound.cueOrder.map((id) => ({ id, unit: cueUnit(d.sound.cues[id]) })) },
  { kind: 'music_line', on: true, from: 'src/data/sound.json, music (a line has the id of its cue)',
    parts: (d) => d.sound.musicOrder.map((id) => ({ id, unit: d.sound.cues[id] ? cueUnit(d.sound.cues[id]) : 'game' })) },
  // Kinds of the pick that src/data/ holds no list of today. They register nothing until the data gives a table.
  { kind: 'status', on: false, waits: 'src/data/ holds no table of the statuses (game-plan/BALANCE-build.md names them); the data agent gives one', parts: () => [] },
  { kind: 'pickup', on: false, waits: 'src/data/ holds no table of the pickups (game-plan/GAME-PLAN-systems.md names them); the data agent gives one', parts: () => [] },
];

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

/** The ids of the scene's own list of stand-ins: the first cell of a row of its table, in code marks. */
export function sceneStandIns(text) {
  return text.split('\n').map((l) => /^\| `([^`]+)` \|/.exec(l)?.[1]).filter(Boolean);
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

export function readSources(root) {
  const config = readJson(root, 'config/showcase.json');
  const data = config.paths.data;
  return {
    units: Object.keys(config.units),
    catalogue: readJson(root, `${data}catalogue.json`),
    levels: readJson(root, `${data}levels.json`),
    weapons: readJson(root, `${data}weapons.json`),
    relics: readJson(root, `${data}relics.json`),
    text: readJson(root, `${data}text.json`),
    sound: readJson(root, `${data}sound.json`),
    screensRun: readJson(root, `${data}ui/screens_run.json`),
    screensMenus: readJson(root, `${data}ui/screens_menus.json`),
    standIns: recordText(root, STAND_INS_FILE),
    sceneStandIns: recordText(root, SCENE_STAND_INS_FILE),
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
  const before = new Map((previous?.parts ?? []).map((p) => [`${p.kind}:${p.id}`, p]));
  const parts = [];
  const seen = new Set();
  for (const k of kinds) {
    if (!k.on) continue;
    for (const { id, unit } of k.parts(sources)) {
      const key = `${k.kind}:${id}`;
      if (!id) throw new Error(`the kind ${k.kind} gave a part without an id`);
      if (seen.has(key)) throw new Error(`the part ${key} is named twice by the data`);
      if (!units.has(unit)) throw new Error(`the part ${key} has the unit "${unit}", which config/showcase.json does not name`);
      seen.add(key);
      const old = before.get(key);
      const file = files.get(key) ?? null;
      parts.push({ id, kind: k.kind, unit, state: old?.state ?? 'stand-in', file, hash: file ? hash(file) : null });
    }
  }
  // Nothing is removed: a line the sources no longer name stays, marked.
  for (const [key, old] of before) if (!seen.has(key)) parts.push({ ...old, gone: true });
  for (const p of parts) if (!STATES.includes(p.state)) throw new Error(`the part ${p.kind}:${p.id} has the state "${p.state}"`);
  return {
    made_by: 'pipeline/parts.mjs (npm run parts); do not edit by hand',
    what_a_part_is: 'PICK until the manager answers: a thing drawn or heard, the cues and the music lines included; no string, no setting',
    states: STATES,
    kinds: kinds.map((k) => (k.on ? { kind: k.kind, on: true, from: k.from } : { kind: k.kind, on: false, waits: k.waits ?? 'struck' })),
    counts: countsOf(parts),
    parts,
  };
}

export function countsOf(parts) {
  const by = (key) => {
    const out = {};
    for (const p of parts) out[p[key]] = (out[p[key]] ?? 0) + 1;
    return out;
  };
  return { parts: parts.length, gone: parts.filter((p) => p.gone).length, by_kind: by('kind'), by_unit: by('unit'), by_state: by('state') };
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
    missing: now.map(key).filter((k) => !heldKeys.has(k)),
    extra: held.map(key).filter((k) => !nowKeys.has(k)),
    gone: all.filter((p) => p.gone).map(key),
    badState: all.filter((p) => !STATES.includes(p.state)).map(key),
  };
}

/** One line a part, so that a change of one part is a change of one line. */
export function serialize(register) {
  const { parts, ...head } = register;
  const top = JSON.stringify(head, null, 2).replace(/\n\}$/, ',\n  "parts": [\n');
  return `${top}${parts.map((p) => `    ${JSON.stringify(p)}`).join(',\n')}\n  ]\n}\n`;
}

export function make(root) {
  const sources = readSources(root);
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
  const { register, text } = make(root);
  const c = register.counts;
  const table = () => {
    console.log(`parts: ${c.parts} parts in ${Object.keys(c.by_kind).length} kinds; by state: ${Object.entries(c.by_state).map(([s, n]) => `${s} ${n}`).join(', ')}; no longer named by the sources: ${c.gone}`);
    for (const k of register.kinds) console.log(`parts:   ${k.kind.padEnd(16)} ${k.on ? String(c.by_kind[k.kind] ?? 0).padStart(5) : '    -'}  ${k.on ? k.from : `NOT REGISTERED: ${k.waits}`}`);
    console.log(`parts: by unit: ${register.kinds.length ? Object.entries(c.by_unit).map(([u, n]) => `${u} ${n}`).join(', ') : ''}`);
  };
  if (args.includes('--count')) { table(); return; }
  if (args.includes('--check')) {
    // The record the gate's M2 reads (out/work/, never committed): the register as committed beside the data as read now.
    const committed = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : null;
    const record = compare(committed === null ? null : JSON.parse(committed), register);
    const recordFile = path.join(root, config.paths.work, 'parts/check.json');
    fs.mkdirSync(path.dirname(recordFile), { recursive: true });
    fs.writeFileSync(recordFile, `${JSON.stringify(record, null, 2)}\n`);
    const where = path.relative(root, out);
    console.log(`parts: by kind, the register beside the data (${where} beside ${config.paths.data} and ${STAND_INS_FILE}):`);
    for (const k of Object.keys(record.data.byKind)) console.log(`parts:   ${k.padEnd(16)} ${String(record.register.byKind[k] ?? 0).padStart(5)} ${String(record.data.byKind[k]).padStart(5)}  ${record.register.byKind[k] === record.data.byKind[k] ? 'equal' : 'DIFFERS'}`);
    console.log(`parts:   ${'total'.padEnd(16)} ${String(record.register.total).padStart(5)} ${String(record.data.total).padStart(5)}  ${record.register.total === record.data.total ? 'equal' : 'DIFFERS'}`);
    console.log(`parts: by state: ${Object.entries(record.register.byState).map(([s, n]) => `${s} ${n}`).join(', ') || 'none'}; lines kept of parts the data no longer names: ${record.gone.length}`);
    console.log(`parts: record ${path.relative(root, recordFile)}`);
    const faults = [];
    if (committed === null) faults.push(`${where} is not there`);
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
